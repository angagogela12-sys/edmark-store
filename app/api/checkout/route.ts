import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { getServiceClient } from '@/lib/supabase';
import { buildPayfastFields, payfastConfigured, payfastProcessUrl } from '@/lib/payfast';
import { getOrder, UUID } from '@/lib/orders';
import { orderRef, sendOrderEmails } from '@/lib/notify';

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = text(body?.customerName, 120);
  const email = text(body?.customerEmail, 200);
  const phone = text(body?.customerPhone, 40);
  const address = text(body?.shippingAddress, 600);
  const method = body?.paymentMethod;
  const lines: { productId: string; quantity: number }[] = Array.isArray(body?.lines) ? body.lines : [];

  if (!name || !phone || !address || !/^\S+@\S+\.\S+$/.test(email)) return fail('Please fill in your name, email, phone and delivery details.');
  if (method !== 'payfast' && method !== 'eft') return fail('Please choose how you want to pay.');
  if (!lines.length || lines.length > 50) return fail('Your cart is empty.');
  if (lines.some((l) => !UUID.test(String(l?.productId)) || !Number.isInteger(l.quantity) || l.quantity < 1 || l.quantity > 99))
    return fail('Something in your cart is out of date. Please remove it and add it again.');

  const db = getServiceClient();
  if (!db) return fail('Ordering is not open yet. Please check back soon.', 503);
  if (method === 'payfast' && !payfastConfigured()) return fail('Card payment is not open yet. Please choose EFT.', 503);

  const orderId = randomUUID();
  // Only ids and quantities go in. The database looks up the prices.
  const { data: totalCents, error } = await db.rpc('shop_place_order', {
    p_id: orderId, p_name: name, p_email: email, p_phone: phone, p_address: address, p_method: method,
    p_lines: lines.map(({ productId, quantity }) => ({ productId, quantity })),
  });
  if (error) {
    const [code, a, ...rest] = error.message.split(':');
    if (code === 'STOCK') return fail(Number(a) > 0 ? `Only ${a} left of ${rest.join(':')}. Please change the quantity.` : `${rest.join(':')} has just sold out.`, 409);
    if (code === 'UNAVAILABLE') return fail(`${a} is not available right now. Please remove it from your cart.`, 409);
    console.error('place_order failed:', error.message);
    return fail('We could not save your order. Please try again.', 500);
  }

  if (method === 'payfast') {
    return NextResponse.json({
      orderId, payfastProcessUrl: payfastProcessUrl(),
      payfastFields: buildPayfastFields({ orderId, amountCents: totalCents, itemName: `Rooted Wellness order ${orderRef(orderId)}`, customerEmail: email, customerFirstName: name.split(' ')[0] }),
    });
  }
  const order = await getOrder(orderId);
  if (order) await sendOrderEmails(order, 'placed');
  return NextResponse.json({ orderId });
}
