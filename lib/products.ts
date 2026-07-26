import { supabase, supabaseConfigured } from './supabase';

export type Category = 'drink' | 'nourish' | 'care';

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description: string;
  price_cents: number;
  image_url: string | null;
  in_stock: boolean;
};

// Used when Supabase isn't configured yet, so the storefront is browsable
// immediately. Swap for real products any time by adding rows in Supabase.
export const PLACEHOLDER_PRODUCTS: Product[] = [
  {
    id: 'demo-1',
    slug: 'alka-vitality-stick',
    name: 'Alka Vitality Stick',
    category: 'drink',
    description: 'Daily alkaline sachet for water, on the go.',
    price_cents: 24900,
    image_url: null,
    in_stock: true,
  },
  {
    id: 'demo-2',
    slug: 'herbal-vitality-coffee',
    name: 'Herbal Vitality Coffee',
    category: 'drink',
    description: 'Smooth herbal-blend coffee, no bitterness.',
    price_cents: 18900,
    image_url: null,
    in_stock: true,
  },
  {
    id: 'demo-3',
    slug: 'daily-greens-capsules',
    name: 'Daily Greens Capsules',
    category: 'nourish',
    description: '60-capsule bottle of daily plant nutrients.',
    price_cents: 32900,
    image_url: null,
    in_stock: true,
  },
  {
    id: 'demo-4',
    slug: 'omega-balance-softgels',
    name: 'Omega Balance Softgels',
    category: 'nourish',
    description: 'Essential fatty acids for everyday balance.',
    price_cents: 27900,
    image_url: null,
    in_stock: true,
  },
  {
    id: 'demo-5',
    slug: 'gentle-glow-soap',
    name: 'Gentle Glow Soap',
    category: 'care',
    description: 'Plant-based bar soap for daily use.',
    price_cents: 8900,
    image_url: null,
    in_stock: true,
  },
  {
    id: 'demo-6',
    slug: 'herbal-toothpaste',
    name: 'Herbal Toothpaste',
    category: 'care',
    description: 'Fluoride-free, herbal fresh toothpaste.',
    price_cents: 6900,
    image_url: null,
    in_stock: true,
  },
];

export async function getAllProducts(): Promise<Product[]> {
  if (!supabaseConfigured || !supabase) return PLACEHOLDER_PRODUCTS;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('in_stock', true)
    .order('created_at', { ascending: true });
  if (error || !data) return PLACEHOLDER_PRODUCTS;
  return data as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getAllProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export function formatZAR(cents: number): string {
  return `R${(cents / 100).toFixed(2)}`;
}
