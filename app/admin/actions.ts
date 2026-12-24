'use server';

import { randomUUID } from 'crypto';
import { redirect } from 'next/navigation';
import { revalidatePath, revalidateTag } from 'next/cache';
import { adminReady, checkPassword, endSession, requireAdmin, startSession } from '@/lib/admin';
import { allow, visitor } from '@/lib/limit';
import { getServiceClient } from '@/lib/supabase';
import { STATUS_LABEL, UUID, type OrderStatus } from '@/lib/orders';
import { CATEGORIES } from '@/lib/products';

export type FormState = { error?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!adminReady()) return { error: 'Set ADMIN_PASSWORD (12 characters or more) where the site is hosted first.' };
  // Counted per visitor, so someone else guessing can't lock the owner out.
  if (!(await allow(`login:${await visitor()}`, 10, 900))) return { error: 'Too many tries. Please wait 15 minutes.' };
  if (!checkPassword(String(form.get('password') || ''))) {
    await new Promise((r) => setTimeout(r, 800));
    return { error: 'That password is not right.' };
  }
  await startSession();
  redirect('/admin');
}
export async function logout() { await endSession(); redirect('/admin/login'); }

export async function changeStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id')), status = String(form.get('status'));
  if (!UUID.test(id) || !(status in STATUS_LABEL)) return;
  const { error } = (await getServiceClient()?.rpc('shop_set_order_status', { p_id: id, p_status: status as OrderStatus })) ?? {};
  if (error) throw new Error(error.message);
  revalidatePath('/admin');
}

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const db = getServiceClient();
  if (!db) return { error: 'The database is not connected yet, so nothing can be saved.' };
  const get = (k: string) => String(form.get(k) || '').trim();
  const id = get('id'), name = get('name').slice(0, 120), category = get('category');
  const priceText = get('price').replace(/^R/i, '').replace(/\s/g, '').replace(',', '.'), stockText = get('stock');
  if (!name) return { error: 'Please give the product a name.' };
  if (!CATEGORIES.some((c) => c.value === category)) return { error: 'Please choose a category.' };
  if (priceText && !/^\d{1,6}(\.\d{1,2})?$/.test(priceText)) return { error: 'Please write the price like 249 or 249.50.' };
  if (stockText && !/^\d{1,6}$/.test(stockText)) return { error: 'Stock must be a whole number, or empty.' };

  const row: Record<string, unknown> = {
    name, category, description: get('description').slice(0, 300), details: get('details').slice(0, 5000),
    price_cents: Math.round(Number(priceText || 0) * 100), in_stock: form.get('visible') === 'on',
  };
  // Only write stock if it was changed here, so a sale made while this page was open isn't undone.
  if (stockText !== get('stock_was')) row.stock = stockText ? Number(stockText) : null;

  const photo = form.get('photo');
  if (photo instanceof File && photo.size) {
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[photo.type];
    if (!ext) return { error: 'Please use a JPG, PNG or WebP photo.' };
    const path = `${randomUUID()}.${ext}`;
    const { error } = await db.storage.from('product-photos').upload(path, photo, { contentType: photo.type, cacheControl: '31536000' });
    if (error) return { error: `The photo did not upload: ${error.message}` };
    row.image_url = db.storage.from('product-photos').getPublicUrl(path).data.publicUrl;
  }

  if (id) {
    if (!UUID.test(id)) return { error: 'This product could not be found.' };
    const { error } = await db.from('shop_products').update(row).eq('id', id);
    if (error) return { error: error.message };
  } else {
    const slug = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || randomUUID().slice(0, 8);
    const { error } = await db.from('shop_products').insert({ ...row, slug });
    if (error) return { error: error.code === '23505' ? 'You already have a product with that name.' : error.message };
  }
  revalidateTag('products'); // show it in the shop straight away
  redirect('/admin/products');
}
