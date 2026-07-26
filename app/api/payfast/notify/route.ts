import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getServiceClient } from '@/lib/supabase';

// PayFast calls this URL server-to-server after a payment completes. This is
// the source of truth for "was this actually paid" — never trust the
// browser redirect alone, since a customer could visit the return_url
// without actually paying.
// Reference: https://developers.payfast.co.za/docs#step_5_confirm_payment

function verifySignature(fields: Record<string, string>, passphrase: string): boolean {
  const { signature, ...rest } = fields;
  const ordered = Object.keys(rest)
    .sort()
    .map((key) => `${key}=${encodeURIComponent(rest[key]).replace(/%20/g, '+')}`)
    .join('&');
  const withPassphrase = passphrase
    ? `${ordered}&passphrase=${encodeURIComponent(passphrase).replace(/%20/g, '+')}`
    : ordered;
  const expected = crypto.createHash('md5').update(withPassphrase).digest('hex');
  return expected === signature;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const fields: Record<string, string> = {};
  formData.forEach((value, key) => {
    fields[key] = value.toString();
  });

  const passphrase = process.env.PAYFAST_PASSPHRASE || '';
  const validSignature = verifySignature(fields, passphrase);

  if (!validSignature) {
    console.error('PayFast ITN: invalid signature', fields);
    return NextResponse.json({ error: 'invalid signature' }, { status: 400 });
  }

  const orderId = fields.m_payment_id;
  const paymentStatus = fields.payment_status; // 'COMPLETE', 'FAILED', etc.

  const service = getServiceClient();
  if (service && orderId) {
    await service
      .from('orders')
      .update({ status: paymentStatus === 'COMPLETE' ? 'paid' : 'cancelled' })
      .eq('id', orderId);
  }

  // PayFast expects a 200 response with no particular body to consider the
  // notification acknowledged.
  return new NextResponse('OK', { status: 200 });
}
