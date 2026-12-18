import type { JewelryCategory, Product } from '../types.ts';

export const JEWELRY_CATEGORIES: JewelryCategory[] = [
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

export const PRODUCTS: Product[] = [
  {
    id: 'lakshmi-temple-haram',
    name: 'Padmavati Lakshmi Temple Haram',
    category: 'Bridal Haram',
    price: 695000,
    weightGrams: 112.4,
    purity: '22K BIS 916 Gold',
    stones: 'Natural Kemp Rubies, Panna Emeralds & South Sea Pearl Drops',
    occasion: 'Muhurtham & Temple Wedding',
    description:
      'Long royal bridal haram centered with a hand-sculpted Ashtalakshmi medallion framed by peacocks and ruby Kemp work.',
    craftsmanship:
      'Hand-embossed in Madurai using traditional Nakshi repoussé chiseling with 22-karat antique matte gold finish.',
    imageUrl: '/src/assets/images/temple_lakshmi_haram_1797610527196.jpg',
    featured: true,
    trending: true,
    inStock: true,
  },
  {
    id: 'kasu-mala-22k',
    name: 'Ashtalakshmi Kasu Mala',
    category: 'Gold Necklaces',
    price: 385000,
    weightGrams: 64.8,
    purity: '22K BIS 916 Gold',
    stones: 'Cabochon Kemp Rubies',
    occasion: 'Muhurtham, Engagement & Pellikuthuru',
    description:
      'Classic overlapping gold coin necklace featuring Lakshmi-embossed sovereigns culminating in an ornate temple pendant.',
    craftsmanship:
      'Each coin is individually stamped and hinged by hand to drape seamlessly over high-neck Kanjeevaram silk blouses.',
    imageUrl: '/src/assets/images/kasu_mala_necklace_1797610529578.jpg',
    featured: true,
    trending: true,
    inStock: true,
  },
  {
    id: 'chola-temple-choker',
    name: 'Chola Devi Temple Choker',
    category: 'Temple Jewelry',
    price: 295000,
    weightGrams: 51.0,
    purity: '22K BIS 916 Gold',
    stones: 'Kemp Rubies & Pearl Fringes',
    occasion: 'Muhurtham & Bharatanatyam Arangetram',
    description:
      'Regal collar choker inspired by Chola bronze iconography, sitting cleanly at the collarbone above silk borders.',
    craftsmanship:
      'Backed with breathable silk-corded gold links for day-long bridal comfort.',
    imageUrl: '/src/assets/images/chola_temple_choker_1797612761613.jpg',
    featured: true,
    trending: true,
    newArrival: true,
    inStock: true,
  },
  {
    id: 'kemp-bell-jhumkas',
    name: 'Kumbakonam Kemp Pearl Jhumkas',
    category: 'Earrings',
    price: 118000,
    weightGrams: 21.5,
    purity: '22K BIS 916 Gold',
    stones: 'Crimson Kemp Rubies & Natural Pearl Clusters',
    occasion: 'Wedding, Sangeet & Festive Puja',
    description:
      'Heirloom dome-shaped temple jhumkas crowned with floral ruby studs and hand-strung pearl fringes.',
    craftsmanship:
      'Hollow-cast filigree bells minimize ear weight while preserving rich sculptural depth and acoustic chime.',
    imageUrl: '/src/assets/images/antique_gold_jhumkas_1797610526300.jpg',
    featured: true,
    trending: true,
    inStock: true,
  },
  {
    id: 'nakshi-kemp-kadas',
    name: 'Nakshi Kemp Temple Kadas (Pair)',
    category: 'Gold Bangles',
    price: 248000,
    weightGrams: 44.2,
    purity: '22K BIS 916 Gold',
    stones: 'Kemp Rubies & Emeralds',
    occasion: 'Bridal Trousseau & Gauri Puja',
    description:
      'Pair of hinged antique temple kadas sculpted with alternating floral rosettes and seated Lakshmi reliefs.',
    craftsmanship:
      'Equipped with concealed screw-pin clasps for secure fit across wrist sizes 2.2 to 2.8.',
    imageUrl: '/src/assets/images/kemp_gold_bangles_1797610530776.jpg',
    featured: true,
    trending: true,
    inStock: true,
  },
  {
    id: 'muhurtham-royal-suite',
    name: 'Arundhati Complete Muhurtham Suite',
    category: 'Bridal Sets',
    price: 1450000,
    weightGrams: 238.0,
    purity: '22K BIS 916 Gold',
    stones: 'Kemp Rubies, Emeralds & Natural Pearls',
    occasion: 'Full Bridal Muhurtham Ensemble',
    description:
      'Curated four-piece bridal heirloom suite pairing a Lakshmi temple choker, layered mango haram, and matching jhumkas.',
    craftsmanship:
      'Designed as a unified bridal parure in Coimbatore so gold tone, patina, and motif scale harmonize effortlessly.',
    imageUrl: '/src/assets/images/hero_bridal_collection_1797610528588.jpg',
    featured: true,
    trending: true,
    inStock: true,
  },
  {
    id: 'peacock-lakshmi-vaddanam',
    name: 'Rajalakshmi Peacock Vaddanam',
    category: 'Vaddanam (Waist Belts)',
    price: 860000,
    weightGrams: 142.0,
    purity: '22K BIS 916 Gold',
    stones: 'Kemp Rubies, Emeralds & Basra-Style Pearls',
    occasion: 'Bridal Muhurtham',
    description:
      'Sculpted bridal waist belt featuring twin dancing peacocks flanking a central temple arch of Goddess Lakshmi.',
    craftsmanship:
      'Articulated hinged panels allow comfortable waist contouring while securing heavy Kanjeevaram bridal drapes.',
    imageUrl: '/src/assets/images/bridal_vaddanam_belt_1797610526211.jpg',
    featured: true,
    inStock: true,
  },
  {
    id: 'manga-mala-22k',
    name: 'Chettinad Manga Mala',
    category: 'Gold Necklaces',
    price: 415000,
    weightGrams: 71.0,
    purity: '22K BIS 916 Gold',
    stones: 'Uncut Kemp Rubies & Seed Pearls',
    occasion: 'Wedding & Reception',
    description:
      'Traditional paisley-mango motif necklace symbolizing fertility and prosperity, richly inlaid with deep crimson rubies.',
    craftsmanship:
      'Hand-set closed-back Kemp setting inspired by 19th-century Karaikudi heritage vaults.',
    imageUrl: '/src/assets/images/chettinad_manga_mala_1797612761695.jpg',
    newArrival: true,
    inStock: true,
  },
  {
    id: 'madurai-nakshi-haram',
    name: 'Madurai Nakshi Grand Haram',
    category: 'Bridal Haram',
    price: 740000,
    weightGrams: 124.5,
    purity: '22K BIS 916 Gold',
    stones: 'Kemp Rubies, Emeralds & Pearl Drops',
    occasion: 'Bridal Muhurtham',
    description:
      'Architectural temple haram adorned with sculpted yali guardians, lotus buds, and golden bead borders.',
    craftsmanship:
      'Requires 240 master-artisan hours of hand-chiseled relief work and antique sulphur-free patina polishing.',
    imageUrl: '/src/assets/images/madurai_bridal_haram_pair_1797612763012.jpg',
    newArrival: true,
    inStock: true,
  },
  {
    id: 'travancore-palakka-mala',
    name: 'Travancore Emerald Palakka Mala',
    category: 'Antique Jewelry',
    price: 245000,
    weightGrams: 42.0,
    purity: '22K BIS 916 Gold',
    stones: 'Carved Emerald Leaf Stones & Kemp Centerpiece',
    occasion: 'Kerala Wedding, Vishu & Reception',
    description:
      'Iconic Kerala-style hood-shaped emerald leaf necklace suspended from fine hand-braided gold chains.',
    craftsmanship:
      'Precision bezel-set Palakka motifs finished with high-polish golden beading.',
    imageUrl: '/src/assets/images/palakka_emerald_mala_1797612761239.jpg',
    newArrival: true,
    inStock: true,
  },
  {
    id: 'chandbali-temple-drops',
    name: 'Kanchipuram Temple Chandbalis',
    category: 'Earrings',
    price: 134000,
    weightGrams: 24.0,
    purity: '22K BIS 916 Gold',
    stones: 'Uncut Kemp Rubies, Emerald Beads & Pearls',
    occasion: 'Reception & Sangeet',
    description:
      'Crescent-moon statement earrings framed with temple granulation and cascading pearl-emerald tassels.',
    craftsmanship:
      'Articulated suspension creates graceful movement with every turn.',
    imageUrl: '/src/assets/images/kanchipuram_gold_chandbalis_1797612762883.jpg',
    newArrival: true,
    inStock: true,
  },
  {
    id: 'surya-netti-chutti',
    name: 'Surya Prabha Bridal Netti Chutti',
    category: 'Maang Tikka',
    price: 94500,
    weightGrams: 16.8,
    purity: '22K BIS 916 Gold',
    stones: 'Kemp Rubies & Seed Pearls',
    occasion: 'Bridal Hair Ornamentation',
    description:
      'Complete three-strand South Indian forehead ornament uniting a sunburst central pendant with delicate pearl side chains.',
    craftsmanship:
      'Fitted with soft micro-hooks for effortless placement along braided jasmine hair.',
    imageUrl: '/src/assets/images/surya_netti_chutti_1797612762351.jpg',
    trending: true,
    newArrival: true,
    inStock: true,
  },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
