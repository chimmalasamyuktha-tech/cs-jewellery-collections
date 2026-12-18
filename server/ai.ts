import { GoogleGenAI } from '@google/genai';
import type { Product } from '../src/types.ts';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function buildCatalogContext(catalog: Product[]): string {
  return catalog
    .map(
      (p) =>
        `- ID: "${p.id}" | Name: "${p.name}" | Category: "${p.category}" | Price: INR ${p.price.toLocaleString('en-IN')} | Weight: ${p.weightGrams}g | Stones: ${p.stones} | Occasion: ${p.occasion}`
    )
    .join('\n');
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AssistantResponse {
  reply: string;
  recommendedProductIds: string[];
  stylingTip: string;
}

export async function chatWithJewelryStylist(
  messages: ChatTurn[],
  catalog: Product[]
): Promise<AssistantResponse> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to use the AI Jewelry Assistant.'
    );
  }

  const systemInstruction = `You are the Senior Bridal Jewelry Concierge at Sri Anandha Jewelers, a heritage South Indian 22K BIS-hallmarked gold and temple jewelry house.
Your expertise covers Tamil, Telugu, Kannada, and Malayalam wedding traditions (Muhurtham, Kanjeevaram silk sarees, Pellikuthuru, Engagement, Reception, and Bharatanatyam temple ornaments), including Kasu Mala, Manga Mala, Lakshmi Haram, Oddiyanam/Vaddanam, Kemp Jhumkas, Nakshi Kadas, and Netti Chutti.

Store Catalog (Recommend ONLY real IDs from this catalog when suggesting products):
${buildCatalogContext(catalog)}

Provide warm, knowledgeable, concise styling advice (2-4 sentences for the main reply, plus one short silk/drape pairing tip). Select 1 to 3 matching product IDs from the catalog above when relevant.`;

  const conversationInput = messages
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Concierge'}: ${m.text}`)
    .join('\n\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: conversationInput,
    system_instruction: systemInstruction,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          reply: {
            type: 'string',
            description: 'Warm, accurate answer to the customer about South Indian bridal jewelry and recommendations.',
          },
          recommendedProductIds: {
            type: 'array',
            items: { type: 'string' },
            description: 'Up to 3 exact product IDs from the store catalog that match the customer request.',
          },
          stylingTip: {
            type: 'string',
            description: 'One concise Kanjeevaram saree color or layering styling suggestion.',
          },
        },
        required: ['reply', 'recommendedProductIds', 'stylingTip'],
      },
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error('Empty response received from Gemini AI.');
  }

  const parsed = JSON.parse(raw) as AssistantResponse;
  const validIds = new Set(catalog.map((p) => p.id));
  return {
    reply: parsed.reply,
    recommendedProductIds: (parsed.recommendedProductIds || []).filter((id) => validIds.has(id)).slice(0, 3),
    stylingTip: parsed.stylingTip || '',
  };
}

export interface VisualSearchResponse {
  detectedCategory: string;
  designName: string;
  craftsmanshipNotes: string;
  keyElements: string[];
  recommendedProductIds: string[];
}

export async function visualJewelrySearch(
  base64Data: string,
  mimeType: string,
  customerNotes: string,
  catalog: Product[]
): Promise<VisualSearchResponse> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to use AI Visual Jewelry Search.'
    );
  }

  const validCategories = [
    'Gold Necklaces',
    'Bridal Haram',
    'Temple Jewelry',
    'Antique Jewelry',
    'Gold Bangles',
    'Earrings',
    'Vaddanam (Waist Belts)',
    'Maang Tikka',
    'Bridal Sets',
  ];

  const promptText = `Analyze this uploaded jewelry reference image for Sri Anandha Jewelers.
Identify the closest South Indian jewelry category from: ${validCategories.join(', ')}.
Describe the visible craftsmanship, motifs (such as Lakshmi, peacock, mango/paisley, coin/kasu, dome jhumka, netti chutti), and stones (Kemp rubies, emeralds, pearls, uncut polki).
${customerNotes ? `Customer note: ${customerNotes}` : ''}

Then match 2 to 4 most visually or stylistically similar product IDs from our store catalog below:
${buildCatalogContext(catalog)}`;

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: [
      {
        type: 'image',
        mime_type: mimeType,
        data: base64Data,
      },
      {
        type: 'text',
        text: promptText,
      },
    ],
    system_instruction:
      'You are an expert South Indian gold and temple jewelry gemologist and visual catalog matcher.',
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          detectedCategory: {
            type: 'string',
            description: 'Closest matching category from the Sri Anandha Jewelers catalog.',
          },
          designName: {
            type: 'string',
            description: 'Short descriptive title of the design seen in the uploaded image.',
          },
          craftsmanshipNotes: {
            type: 'string',
            description: 'Concise 2-sentence analysis of motifs, metal finish, and stone setting.',
          },
          keyElements: {
            type: 'array',
            items: { type: 'string' },
            description: '3 to 5 short visual traits detected (e.g. "22K Antique Gold", "Kemp Rubies").',
          },
          recommendedProductIds: {
            type: 'array',
            items: { type: 'string' },
            description: '2 to 4 matching product IDs from the store catalog.',
          },
        },
        required: [
          'detectedCategory',
          'designName',
          'craftsmanshipNotes',
          'keyElements',
          'recommendedProductIds',
        ],
      },
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error('Gemini AI could not analyze the uploaded image.');
  }

  const parsed = JSON.parse(raw) as VisualSearchResponse;
  const validIds = new Set(catalog.map((p) => p.id));
  let matchedIds = (parsed.recommendedProductIds || []).filter((id) => validIds.has(id));
  if (matchedIds.length === 0) {
    matchedIds = catalog
      .filter((p) => p.category === parsed.detectedCategory)
      .slice(0, 3)
      .map((p) => p.id);
  }

  return {
    detectedCategory: parsed.detectedCategory,
    designName: parsed.designName,
    craftsmanshipNotes: parsed.craftsmanshipNotes,
    keyElements: (parsed.keyElements || []).slice(0, 5),
    recommendedProductIds: matchedIds.slice(0, 4),
  };
}
