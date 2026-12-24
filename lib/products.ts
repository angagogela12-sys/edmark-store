import { unstable_cache } from 'next/cache';
import { getServiceClient, supabase } from './supabase';
import { PLACEHOLDER_PRODUCTS, type Product } from './catalogue';

// Reading products from the database. Server only.
export * from './catalogue';

// Asked for at most once a minute however busy the shop is. Saving a product on
// the private page refreshes it at once.
const load = unstable_cache(async (): Promise<Product[]> => {
  const { data, error } = await supabase!.from('shop_products').select('*').eq('in_stock', true)
    .order('created_at', { ascending: true }).order('name');
  // Never fall back to made-up products. Failing here keeps the last good page up.
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data as Product[];
}, ['products'], { revalidate: 60, tags: ['products'] });
export const getAllProducts = async (): Promise<Product[]> => (supabase ? load() : PLACEHOLDER_PRODUCTS);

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
