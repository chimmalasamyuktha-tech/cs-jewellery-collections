export type JewelryCategory =
  | 'Gold Necklaces'
  | 'Bridal Haram'
  | 'Temple Jewelry'
  | 'Antique Jewelry'
  | 'Gold Bangles'
  | 'Earrings'
  | 'Vaddanam (Waist Belts)'
  | 'Maang Tikka'
  | 'Bridal Sets';

export type SvgMotifType =
  | 'manga-mala'
  | 'grand-haram'
  | 'temple-choker'
  | 'kanthi-necklace'
  | 'kemp-addigai'
  | 'palakka-mala'
  | 'gold-bangles'
  | 'chandbali'
  | 'vaddanam-belt'
  | 'netti-chutti'
  | 'maang-tikka';

export interface Product {
  id: string;
  name: string;
  category: JewelryCategory;
  price: number;
  weightGrams: number;
  purity: string;
  stones: string;
  occasion: string;
  description: string;
  craftsmanship: string;
  imageUrl?: string;
  svgMotif?: SvgMotifType;
  featured?: boolean;
  trending?: boolean;
  newArrival?: boolean;
  inStock: boolean;
}

export interface UserProfile {
  userId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  addedAt: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  label: string;
  isUsed: boolean;
  issuedAt: string;
  expiresAt: string;
}

export interface QuizResult {
  id: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  couponCode?: string;
  completedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  category: JewelryCategory;
  price: number;
  quantity: number;
  imageUrl?: string;
  svgMotif?: SvgMotifType;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface Order {
  orderId: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  gstAmount: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'Card' | 'UPI' | 'Cash on Delivery';
  shippingAddress: ShippingAddress;
  status: 'Confirmed' | 'Insured Dispatch' | 'Delivered';
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SystemStatus {
  storageMode: 'dynamodb' | 'demo-local';
  geminiConfigured: boolean;
  tables: string[];
}
