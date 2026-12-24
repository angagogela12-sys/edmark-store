export type Category = 'drink' | 'nourish' | 'care';

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  details: string;
  price_cents: number;
  image_url: string | null;
  in_stock: boolean;
  stock: number | null;
};

export const CATEGORIES: { value: Category; label: string; line: string; photo: string }[] = [
  { value: 'drink', label: 'Drink', line: 'To stir, sip and pour.', photo: '/photos/splina-beach.webp' },
  { value: 'nourish', label: 'Nourish', line: 'Capsules and softgels.', photo: '/photos/herbs.webp' },
  { value: 'care', label: 'Care', line: 'For the basin and the shower.', photo: '/photos/mint.webp' },
];

const demo = (slug: string, name: string, category: Category, description: string, price_cents: number): Product => ({
  id: `demo-${slug}`, slug, name, category, description, price_cents,
  details: '', image_url: null, in_stock: true, stock: null,
});

// Shown only until Supabase is connected, so the store can be looked at.
export const PLACEHOLDER_PRODUCTS: Product[] = [
  demo('splina-liquid-chlorophyll', 'Splina Liquid Chlorophyll', 'drink', 'A 500 ml bottle of liquid chlorophyll, to stir into water.', 79000),
  demo('alka-vitality-stick', 'Alka Vitality Stick', 'drink', 'Daily alkaline sachet for water, on the go.', 24900),
  demo('herbal-vitality-coffee', 'Herbal Vitality Coffee', 'drink', 'Smooth herbal-blend coffee, no bitterness.', 18900),
  demo('daily-greens-capsules', 'Daily Greens Capsules', 'nourish', '60-capsule bottle of daily plant nutrients.', 32900),
  demo('omega-balance-softgels', 'Omega Balance Softgels', 'nourish', 'Essential fatty acids for everyday balance.', 27900),
  demo('gentle-glow-soap', 'Gentle Glow Soap', 'care', 'Plant-based bar soap for daily use.', 8900),
  demo('herbal-toothpaste', 'Herbal Toothpaste', 'care', 'Fluoride-free, herbal fresh toothpaste.', 6900),
];

// Mood photos that stand in until a product has its own photo.
const STAND_INS: Record<string, string> = {
  'alka-vitality-stick': '/photos/water-glass.jpg',
  'herbal-vitality-coffee': '/photos/coffee.jpg',
  'daily-greens-capsules': '/photos/herbs.webp',
  'omega-balance-softgels': '/photos/amber.webp',
  'gentle-glow-soap': '/photos/soap.jpg',
  'herbal-toothpaste': '/photos/mint.webp',
};
const CATEGORY_STAND_INS: Record<Category, string> = {
  drink: '/photos/water-glass.jpg', nourish: '/photos/herbs.webp', care: '/photos/soap.jpg',
};

export function productPhoto(p: Product): { src: string; kind: 'photo' | 'scene' | 'mood' } {
  if (p.image_url) return { src: p.image_url, kind: 'photo' };
  if (p.slug === 'splina-liquid-chlorophyll') return { src: '/photos/splina-stone.webp', kind: 'scene' };
  return { src: STAND_INS[p.slug] ?? CATEGORY_STAND_INS[p.category], kind: 'mood' };
}

export type Availability = 'buy' | 'sold-out' | 'coming-soon';
export function availability(p: Product): Availability {
  if (p.price_cents <= 0) return 'coming-soon';
  if (p.stock !== null && p.stock <= 0) return 'sold-out';
  return 'buy';
}

export function formatZAR(cents: number): string {
  return `R${(cents / 100).toFixed(2).replace(/\.00$/, '')}`;
}
export function priceLabel(p: Product): string {
  return p.price_cents > 0 ? formatZAR(p.price_cents) : 'Price coming soon';
}
