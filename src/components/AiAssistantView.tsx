import { Camera, ImagePlus, Send, Sparkles, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { formatINR } from '../data/catalog.ts';
import type { Product } from '../types.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface AiAssistantViewProps {
  geminiConfigured: boolean;
  onAddToCart: (productId: string) => void;
  onViewDetails: (product: Product) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  stylingTip?: string;
  recommendedProducts?: Product[];
}

interface VisualSearchResult {
  analysis: {
    detectedCategory: string;
    designName: string;
    craftsmanshipNotes: string;
    keyElements: string[];
  };
  matchingProducts: Product[];
}

const STARTER_PROMPTS = [
  'Suggest a bridal haram and choker to pair with a maroon Kanjeevaram Muhurtham saree.',
  'What is the difference between a Kasu Mala and a Manga Mala?',
  'Recommend temple jewelry for a reception or Bharatanatyam arangetram.',
  'Help me build a complete bridal set including a Vaddanam and Netti Chutti.',
];

export function AiAssistantView({
  geminiConfigured,
  onAddToCart,
  onViewDetails,
}: AiAssistantViewProps) {
  const [activeMode, setActiveMode] = useState<'chat' | 'visual'>('chat');

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaskaram. I am the Sri Anandha Bridal Jewelry Concierge. Ask me about pairing 22K temple jewelry with your Kanjeevaram silk, choosing between Kasu Mala and Lakshmi Haram, or planning your Muhurtham suite.',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Visual search state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [visualNotes, setVisualNotes] = useState('');
  const [visualLoading, setVisualLoading] = useState(false);
  const [visualError, setVisualError] = useState<string | null>(null);
  const [visualResult, setVisualResult] = useState<VisualSearchResult | null>(null);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');
    setChatError(null);
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChatError(data.error || 'Unable to reach Gemini AI Concierge.');
        setChatLoading(false);
        return;
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        stylingTip: data.stylingTip,
        recommendedProducts: data.recommendedProducts || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setChatError('Network error while contacting the AI Jewelry Assistant.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputText);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setVisualError('Please select a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setVisualError('Please choose an image smaller than 5 MB.');
      return;
    }

    setVisualError(null);
    setVisualResult(null);
    setImageMime(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setPreviewUrl(result);
      setImageBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleImage = async () => {
    setVisualError(null);
    setVisualResult(null);
    try {
      const response = await fetch('/src/assets/images/kasu_mala_necklace_1797610529578.jpg');
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        setPreviewUrl(result);
        setImageBase64(result);
        setImageMime('image/jpeg');
        setVisualNotes('Find similar traditional coin necklaces or temple designs');
      };
      reader.readAsDataURL(blob);
    } catch {
      setVisualError('Could not load sample reference image.');
    }
  };

  const handleVisualSearch = async () => {
    if (!imageBase64 || visualLoading) return;
    setVisualError(null);
    setVisualLoading(true);
    try {
      const res = await fetch('/api/ai/visual-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: imageMime,
          notes: visualNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVisualError(data.error || 'Visual search failed.');
        setVisualLoading(false);
        return;
      }
      setVisualResult(data);
    } catch {
      setVisualError('Network error during visual jewelry search.');
    } finally {
      setVisualLoading(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DCCB] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
            Gemini Multimodal Bridal Studio
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
            AI Jewelry Concierge &amp; Visual Search
          </h1>
          <p className="mt-2 text-sm text-[#5A4A42] max-w-2xl">
            Receive personalized South Indian wedding styling guidance or upload a reference
            photograph to discover matching 22K gold pieces in our catalog.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#F3EDE2] p-1 rounded-md border border-[#E6DCCB]">
          <button
            type="button"
            onClick={() => setActiveMode('chat')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded transition-colors whitespace-nowrap ${
              activeMode === 'chat'
                ? 'bg-[#5C1222] text-[#FAF7F2]'
                : 'text-[#4A3B34] hover:text-[#1E1612]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Jewelry Assistant</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('visual')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded transition-colors whitespace-nowrap ${
              activeMode === 'visual'
                ? 'bg-[#5C1222] text-[#FAF7F2]'
                : 'text-[#4A3B34] hover:text-[#1E1612]'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Visual Image Search</span>
          </button>
        </div>
      </div>

      {!geminiConfigured && (
        <div className="bg-[#FDF8EE] border border-[#E2C98A] rounded-lg p-4 text-sm text-[#6B4A0E]">
          Gemini AI key is not detected in the server environment. Configure{' '}
          <span className="font-mono font-medium">GEMINI_API_KEY</span> in Settings &gt; Secrets to
          enable live AI responses.
        </div>
      )}

      {activeMode === 'chat' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Quick Occasion Prompts */}
          <aside className="lg:col-span-4 bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
              Bridal Occasion Prompts
            </h2>
            <p className="text-xs text-[#6B5A50] leading-relaxed">
              Select a styling inquiry or type your own question about wedding ceremonies, saree
              colors, or gold weight.
            </p>
            <div className="space-y-2.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={chatLoading}
                  className="w-full text-left p-3 text-xs sm:text-sm text-[#1E1612] bg-[#FAF7F2] border border-[#E6DCCB] rounded-md hover:border-[#B5882B] hover:bg-[#F3EDE2] transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </aside>

          {/* Right Chat Workspace */}
          <div className="lg:col-span-8 bg-white border border-[#E6DCCB] rounded-lg flex flex-col min-h-[540px] max-h-[700px]">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[11px] text-[#6B5A50] mb-1">
                    {msg.role === 'user' ? 'You' : 'Sri Anandha AI Concierge'}
                  </span>
                  <div
                    className={`max-w-2xl rounded-lg px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#5C1222] text-[#FAF7F2]'
                        : 'bg-[#FAF7F2] border border-[#E6DCCB] text-[#1E1612]'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.stylingTip && (
                      <p className="mt-2.5 pt-2.5 border-t border-[#E6DCCB] text-xs text-[#5C1222]">
                        <strong>Silk &amp; Drape Pairing:</strong> {msg.stylingTip}
                      </p>
                    )}
                  </div>

                  {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
                      {msg.recommendedProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="border border-[#E6DCCB] rounded-md p-3 bg-white flex items-center gap-3"
                        >
                          <div className="w-16 aspect-[4/3] rounded overflow-hidden bg-[#F3EDE2] shrink-0">
                            <ProductVisual
                              imageUrl={prod.imageUrl}
                              svgMotif={prod.svgMotif}
                              name={prod.name}
                              category={prod.category}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#1E1612] truncate">
                              {prod.name}
                            </p>
                            <p className="text-xs text-[#5C1222] tabular-nums mt-0.5">
                              {formatINR(prod.price)}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <button
                                type="button"
                                onClick={() => onViewDetails(prod)}
                                className="text-[11px] font-medium text-[#4A3B34] underline"
                              >
                                Details
                              </button>
                              <button
                                type="button"
                                onClick={() => onAddToCart(prod.id)}
                                className="text-[11px] font-medium px-2 py-0.5 bg-[#5C1222] text-white rounded"
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {chatLoading && (
                <div className="text-xs text-[#6B5A50]">
                  Consulting bridal archive and composing recommendations...
                </div>
              )}

              {chatError && (
                <div className="p-3 text-xs text-[#9B1C2E] bg-[#FDF2F3] border border-[#F5C6CB] rounded-md">
                  {chatError}
                </div>
              )}
            </div>

            <form
              onSubmit={handleChatSubmit}
              className="border-t border-[#E6DCCB] p-4 flex items-center gap-3 bg-[#FAF7F2]"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about Muhurtham sets, temple harams, gold weights, or saree pairings..."
                className="flex-1 px-4 py-2.5 text-sm bg-white border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
              />
              <button
                type="submit"
                disabled={chatLoading || !inputText.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Upload Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                Upload Reference Jewelry Photo
              </h2>
              <p className="mt-1 text-xs text-[#6B5A50]">
                Upload an inspiration photograph (JPEG, PNG, WebP) to identify its South Indian
                category, motifs, and matching pieces in our vault.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {previewUrl ? (
              <div className="space-y-3">
                <div className="aspect-[4/3] w-full rounded-md overflow-hidden border border-[#E6DCCB] bg-[#F3EDE2]">
                  <img
                    src={previewUrl}
                    alt="Uploaded jewelry reference"
                    className="w-full h-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-medium text-[#5C1222] underline"
                >
                  Choose a different photograph
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-[4/3] border-2 border-dashed border-[#DFD3C0] rounded-lg bg-[#FAF7F2] hover:bg-[#F3EDE2] transition-colors flex flex-col items-center justify-center p-6 text-center"
              >
                <ImagePlus className="w-8 h-8 text-[#B5882B]" />
                <span className="mt-3 text-sm font-medium text-[#1E1612]">
                  Click to upload jewelry photo
                </span>
                <span className="mt-1 text-xs text-[#6B5A50]">JPEG, PNG, or WebP up to 5 MB</span>
              </button>
            )}

            <div>
              <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                Optional Styling Preference
              </label>
              <input
                type="text"
                value={visualNotes}
                onChange={(e) => setVisualNotes(e.target.value)}
                placeholder="e.g. Looking for matching pieces under 4 lakhs"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
              />
            </div>

            {visualError && (
              <div className="p-3 text-xs text-[#9B1C2E] bg-[#FDF2F3] border border-[#F5C6CB] rounded-md">
                {visualError}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void handleVisualSearch()}
                disabled={!imageBase64 || visualLoading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] disabled:opacity-50 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{visualLoading ? 'Analyzing Craftsmanship...' : 'Identify & Match Jewelry'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleLoadSampleImage()}
                className="px-4 py-2.5 text-xs font-medium border border-[#DFD3C0] text-[#1E1612] rounded-md hover:bg-[#F3EDE2]"
              >
                Load Sample Photo
              </button>
            </div>
          </div>

          {/* Right Analysis & Matching Results */}
          <div className="lg:col-span-7 space-y-6">
            {!visualResult ? (
              <div className="bg-white border border-[#E6DCCB] rounded-lg p-10 text-center">
                <Camera className="w-8 h-8 text-[#B5882B] mx-auto" />
                <h3 className="mt-4 font-display text-2xl font-semibold text-[#1E1612]">
                  Visual Gemology &amp; Catalog Matching
                </h3>
                <p className="mt-2 text-sm text-[#5A4A42] max-w-md mx-auto">
                  Upload any South Indian necklace, jhumka, bangle, or vaddanam reference image on
                  the left to inspect its motif classification and matching store pieces.
                </p>
              </div>
            ) : (
              <>
                <div className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#8B621B] font-medium">
                    Detected Category: {visualResult.analysis.detectedCategory}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#1E1612]">
                    {visualResult.analysis.designName}
                  </h3>
                  <p className="text-sm text-[#4A3B34] leading-relaxed">
                    {visualResult.analysis.craftsmanshipNotes}
                  </p>
                  <p className="text-xs text-[#6B5A50]">
                    Identified Elements:{' '}
                    <span className="text-[#1E1612] font-medium">
                      {visualResult.analysis.keyElements.join(' · ')}
                    </span>
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#1E1612] mb-4">
                    Matching Sri Anandha Creations
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {visualResult.matchingProducts.map((product) => (
                      <div
                        key={product.id}
                        className="bg-white border border-[#E6DCCB] rounded-lg overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-[#F3EDE2]">
                          <ProductVisual
                            imageUrl={product.imageUrl}
                            svgMotif={product.svgMotif}
                            name={product.name}
                            category={product.category}
                          />
                        </div>
                        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                          <div>
                            <p className="text-xs text-[#6B5A50]">{product.category}</p>
                            <h4 className="font-display text-lg font-semibold text-[#1E1612]">
                              {product.name}
                            </h4>
                            <p className="mt-1 text-sm font-semibold text-[#5C1222] tabular-nums">
                              {formatINR(product.price)}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => onViewDetails(product)}
                              className="flex-1 px-3 py-2 text-xs font-medium border border-[#DFD3C0] rounded-md hover:bg-[#FAF7F2]"
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => onAddToCart(product.id)}
                              className="flex-1 px-3 py-2 text-xs font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18]"
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
