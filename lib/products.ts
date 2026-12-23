import { getServiceClient, supabase } from './supabase';
import { PLACEHOLDER_PRODUCTS, type Product } from './catalogue';

// Reading products from the database. Server only.
export * from './catalogue';

export async function getAllProducts(): Promise<Product[]> {
  if (!supabase) return PLACEHOLDER_PRODUCTS;
  const { data, error } = await supabase.from('shop_products').select('*').eq('in_stock', true)
    .order('created_at', { ascending: true }).order('name');
  // Once connected, never fall back to made-up products.
  if (error) { console.error('Could not load products:', error.message); return []; }
  return data as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return (await getAllProducts()).find((p) => p.slug === slug) ?? null;
}

// Includes hidden products; only for the private page.
export async function getProductsForAdmin(): Promise<Product[]> {
  const db = getServiceClient();
  if (!db) return PLACEHOLDER_PRODUCTS;
  const { data, error } = await db.from('shop_products').select('*').order('created_at', { ascending: true }).order('name');
  if (error) throw new Error(error.message);
  return data as Product[];
}
