import crypto from 'crypto';

type PayfastFields = Record<string, string>;

// Builds the signed field set PayFast expects for a redirect-based
// "onsite" checkout. See https://developers.payfast.co.za for reference.
export function buildPayfastFields(params: {
  orderId: string;
  amountCents: number;
  itemName: string;
  customerEmail: string;
  customerFirstName: string;
}): PayfastFields {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const fields: PayfastFields = {
    merchant_id: process.env.PAYFAST_MERCHANT_ID || '',
    merchant_key: process.env.PAYFAST_MERCHANT_KEY || '',
    return_url: `${siteUrl}/order-confirmation/${params.orderId}?payment=success`,
    cancel_url: `${siteUrl}/checkout?payment=cancelled`,
    notify_url: `${siteUrl}/api/payfast/notify`,
    name_first: params.customerFirstName,
    email_address: params.customerEmail,
    m_payment_id: params.orderId,
    amount: (params.amountCents / 100).toFixed(2),
    item_name: params.itemName,
  };

  const passphrase = process.env.PAYFAST_PASSPHRASE || '';
  fields.signature = signFields(fields, passphrase);

  return fields;
}

function signFields(fields: PayfastFields, passphrase: string): string {
  const ordered = Object.keys(fields)
    .filter((key) => fields[key] !== '' && fields[key] !== undefined)
    .sort()
    .map((key) => `${key}=${encodeURIComponent(fields[key]).replace(/%20/g, '+')}`)
    .join('&');

  const withPassphrase = passphrase
    ? `${ordered}&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, '+')}`
    : ordered;

  return crypto.createHash('md5').update(withPassphrase).digest('hex');
}

export function payfastProcessUrl(): string {
  const sandbox = process.env.PAYFAST_SANDBOX !== 'false';
  return sandbox
    ? 'https://sandbox.payfast.co.za/eng/process'
    : 'https://www.payfast.co.za/eng/process';
}
