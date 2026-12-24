import crypto from 'crypto';

// PayFast custom integration: https://developers.payfast.co.za/docs#quickstart
// The signature covers the fields in the order they are sent (not A to Z),
// encoded the way PHP's urlencode does it.
export function payfastEncode(value: string): string {
  return encodeURIComponent(value.trim())
    .replace(/[!'()*~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, '+');
}

const md5 = (s: string) => crypto.createHash('md5').update(s).digest('hex');
const withPassphrase = (s: string) => {
  const passphrase = process.env.PAYFAST_PASSPHRASE;
  return passphrase ? `${s}&passphrase=${payfastEncode(passphrase)}` : s;
};

const baseUrl = () =>
  process.env.PAYFAST_BASE_URL ||
  (process.env.PAYFAST_SANDBOX === 'false' ? 'https://www.payfast.co.za' : 'https://sandbox.payfast.co.za');
export const payfastProcessUrl = () => `${baseUrl()}/eng/process`;
// The passphrase is what makes a payment notice impossible to fake, so it is required.
export const payfastConfigured = () => !!(process.env.PAYFAST_MERCHANT_ID && process.env.PAYFAST_MERCHANT_KEY && process.env.PAYFAST_PASSPHRASE);

export function buildPayfastFields(order: { orderId: string; amountCents: number; itemName: string; customerEmail: string; customerFirstName: string }) {
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const all: [string, string][] = [
    ['merchant_id', process.env.PAYFAST_MERCHANT_ID || ''],
    ['merchant_key', process.env.PAYFAST_MERCHANT_KEY || ''],
    ['return_url', `${site}/order-confirmation/${order.orderId}`],
    ['cancel_url', `${site}/checkout?payment=cancelled`],
    ['notify_url', `${site}/api/payfast/notify`],
    ['name_first', order.customerFirstName.slice(0, 100)],
    ['email_address', order.customerEmail],
    ['m_payment_id', order.orderId],
    ['amount', (order.amountCents / 100).toFixed(2)],
    ['item_name', order.itemName.slice(0, 100)],
  ];
  const fields = all.map(([k, v]) => [k, v.trim()] as [string, string]).filter(([, v]) => v !== '');
  const signature = md5(withPassphrase(fields.map(([k, v]) => `${k}=${payfastEncode(v)}`).join('&')));
  return [...fields, ['signature', signature] as [string, string]];
}

// Checks a payment notice: signed with our passphrase, for our shop, and
// confirmed by PayFast itself. Returns the fields, or null if it isn't genuine.
export async function verifyPayfastNotice(rawBody: string): Promise<Record<string, string> | null> {
  if (!payfastConfigured() || rawBody.length > 10_000) return null;
  const pairs = [...new URLSearchParams(rawBody)];
  const fields = Object.fromEntries(pairs);
  const end = pairs.findIndex(([k]) => k === 'signature');
  if (end < 0) return null;
  const signed = pairs.slice(0, end).map(([k, v]) => `${k}=${payfastEncode(v)}`).join('&');
  const expected = Buffer.from(md5(withPassphrase(signed)));
  const given = Buffer.from(fields.signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  if (fields.merchant_id !== process.env.PAYFAST_MERCHANT_ID) return null;

  const res = await fetch(`${baseUrl()}/eng/query/validate`, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: signed, cache: 'no-store', signal: AbortSignal.timeout(10_000),
  });
  return (await res.text()).trim().startsWith('VALID') ? fields : null;
}
