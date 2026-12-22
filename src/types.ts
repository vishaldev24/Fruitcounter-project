export type UnitKey = 'piece' | 'g500' | 'kg1';

export type FruitCategory =
  | 'BERRIES'
  | 'TROPICAL FRUIT'
  | 'CITRUS'
  | 'MANGOES'
  | 'MELONS'
  | 'ORCHARD'
  | 'EXOTIC';

export type FruitModelType =
  | 'strawberry'
  | 'pineapple'
  | 'banana'
  | 'orange'
  | 'lime'
  | 'mango'
  | 'apple'
  | 'pomegranate'
  | 'watermelon'
  | 'muskmelon'
  | 'papaya'
  | 'guava'
  | 'grapes'
  | 'custard_apple'
  | 'chikoo'
  | 'dragon_fruit'
  | 'lychee'
  | 'mosambi'
  | 'kiwi'
  | 'avocado'
  | 'pear'
  | 'fig'
  | 'jackfruit'
  | 'coconut'
  | 'jamun'
  | 'plum'
  | 'peach';

export interface FruitTheme {
  heroBg: string;        // Background behind 3D model / image showcase card
  heroBgSecondary: string;
  accent: string;        // Accent color for active border/dot/text
  tintBg: string;        // Soft tint for "DID YOU KNOW?" card & active pill/card
  tintBorder: string;    // Border for active pill & shelf card
  labelText: string;     // Subtle eyebrow/tag color
  isDarkHero?: boolean;  // White badge vs dark contrast
}

export interface FruitNutrition {
  calories: number;      // kcal per 100g
  carbs: string;
  fiber: string;
  sugar: string;
  vitaminC: string;
  potassium: string;
  waterPct: number;
}

export interface FruitModelConfig {
  type: FruitModelType;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  leafColor?: string;
  scale?: number;
  roughness?: number;
}

export interface Fruit {
  id: string;
  indexLabel: string;    // '01' .. '30'
  name: string;
  localName: string;     // Hindi / Indian market name
  category: FruitCategory;
  featured: boolean;     // True for the 5 signature Fruit Counter fruits
  origin: string;        // Indian state / GI region
  season: string;
  availability: 'Year-round' | 'Seasonal' | 'Peak Now';
  description: string;
  didYouKnow: string;
  prices: {
    piece: number;       // INR per piece
    g500: number;        // INR per 500 g
    kg1: number;         // INR per 1 kg
  };
  unitNotes: {
    piece: string;
    g500: string;
    kg1: string;
  };
  mrpMultiplier?: number; // Optional subtle savings display for 1kg
  rating: number;
  reviewsCount: number;
  nutrition: FruitNutrition;
  taste: {
    sweetness: number;
    tartness: number;
    juiciness: number;
  };
  benefits: string[];
  storage: string;
  ripenessTip: string;
  servingIdeas: string[];
  theme: FruitTheme;
  imageUrl?: string;     // Local photorealistic studio image (whole fruit)
  cutImageUrl?: string;  // Local photorealistic cut / cross-section preview image
  model3d: FruitModelConfig;
  isOrganic?: boolean;
  giTag?: boolean;
}

export interface CartItem {
  fruitId: string;
  unit: UnitKey;
  quantity: number;      // number of packs of that unit
}

export interface Coupon {
  code: string;
  label: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount?: number;
}

export type DeliverySlotId = 'express' | 'evening' | 'morning';

export interface DeliverySlot {
  id: DeliverySlotId;
  label: string;
  timeWindow: string;
  fee: number;
  badge?: string;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  type: 'Home' | 'Work' | 'Other';
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export type OrderStatus =
  | 'confirmed'
  | 'picking'
  | 'packed'
  | 'out_for_delivery'
  | 'delivered';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  provider: 'email' | 'mobile' | 'google' | 'demo';
  joinedAt: string;
}

export interface Order {
  id: string;
  createdAt: string;
  items: {
    fruitId: string;
    name: string;
    localName: string;
    unit: UnitKey;
    unitPrice: number;
    quantity: number;
    heroBg: string;
    imageUrl?: string;
    model3d: FruitModelConfig;
  }[];
  address: Address;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  paymentDetail: string;
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  etaText: string;
  note?: string;
}

export const UNIT_LABELS: Record<UnitKey, { short: string; perLabel: string }> = {
  piece: { short: '1 piece', perLabel: 'per piece' },
  g500: { short: '500 g', perLabel: 'per 500 g' },
  kg1: { short: '1 kg', perLabel: 'per kg' },
};
