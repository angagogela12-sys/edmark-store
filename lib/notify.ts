import type { Order } from './orders';
import { formatZAR } from './products';

export const eftDetails = () => (process.env.EFT_DETAILS || '').replace(/\\n/g, '\n').trim();
export const orderRef = (id: string) => id.slice(0, 8).toUpperCase();

async function send(to: string | undefined, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_EMAIL_FROM;
  if (!key || !to || !from) { console.log(`[email not set up] ${subject}`); return; }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject, text, reply_to: process.env.NOTIFY_EMAIL_TO }),
    });
    if (!res.ok) console.error('Email was not sent:', res.status, await res.text());
  } catch (err) { console.error('Email was not sent:', err); }
}

function summary(o: Order) {
  return [
    ...o.order_items.map((i) => `${i.quantity} x ${i.product_name}: ${formatZAR(i.unit_price_cents * i.quantity)}`),
    `Total: ${formatZAR(o.total_cents)}`, '', `Delivery: ${o.shipping_address}`,
  ].join('\n');
}

// Tells the shop, and sends the customer a copy with what happens next.
export async function sendOrderEmails(o: Order, event: 'placed' | 'paid') {
  const ref = orderRef(o.id);
  const next = event === 'paid' ? 'Your payment came through. We will be in touch about delivery.'
    : `Please pay ${formatZAR(o.total_cents)} by EFT with ${ref} as the reference, then reply with your proof of payment.\n\n${eftDetails()}`;
  await Promise.all([
    send(process.env.NOTIFY_EMAIL_TO, `${event === 'paid' ? 'Paid' : 'New EFT order'} ${ref}: ${formatZAR(o.total_cents)}`,
      `${o.customer_name}\n${o.customer_phone}\n${o.customer_email}\n\n${summary(o)}`),
    send(o.customer_email, `Your Rooted Wellness order ${ref}`, `Hello ${o.customer_name},\n\nThank you for your order.\n\n${next}\n\n${summary(o)}`),
  ]);
}
