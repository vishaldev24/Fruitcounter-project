export interface FruitDeal {
  discountPct: number;
  tag: string;
}

/**
 * Curated Today's Deals overlay across the 30 Indian fruits catalog.
 * Original MRP is derived cleanly from the effective INR selling price.
 */
export const FRUIT_DEALS: Record<string, FruitDeal> = {
  strawberry: { discountPct: 18, tag: 'FRESH DEAL' },
  banana: { discountPct: 15, tag: 'DAILY PICK' },
  orange: { discountPct: 12, tag: 'CITRUS SAVE' },
  'alphonso-mango': { discountPct: 15, tag: 'SEASON DROP' },
  'shimla-apple': { discountPct: 16, tag: 'CRISP DEAL' },
  pomegranate: { discountPct: 14, tag: 'SUPERFRUIT' },
  watermelon: { discountPct: 22, tag: 'HOT DEAL' },
  'green-grapes': { discountPct: 20, tag: 'VINEYARD' },
  'dragon-fruit': { discountPct: 19, tag: 'EXOTIC OFFER' },
  'tender-coconut': { discountPct: 14, tag: 'HYDRATION' },
  kiwi: { discountPct: 17, tag: 'IMMUNITY' },
  lychee: { discountPct: 15, tag: 'LIMITED' },
};

export function getOriginalMRP(sellingPrice: number, discountPct?: number): number | null {
  if (!discountPct || discountPct <= 0) return null;
  return Math.round(sellingPrice / (1 - discountPct / 100));
}
