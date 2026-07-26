type OrderLine = {
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
};

type NotifyParams = {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: 'payfast' | 'eft';
  totalCents: number;
  lines: OrderLine[];
};

function formatZAR(cents: number): string {
  return `R${(cents / 100).toFixed(2)}`;
}

function buildSummary(params: NotifyParams): string {
  const itemLines = params.lines
    .map((l) => `  - ${l.name} x${l.quantity} — ${formatZAR(l.unitPriceCents * l.quantity)}`)
    .join('\n');

  return [
    `New order ${params.orderId}`,
    `Customer: ${params.customerName} (${params.customerEmail}, ${params.customerPhone})`,
    `Delivery: ${params.shippingAddress}`,
    `Payment method: ${params.paymentMethod === 'payfast' ? 'PayFast' : 'Manual EFT'}`,
    '',
    'Items:',
    itemLines,
    '',
    `Total: ${formatZAR(params.totalCents)}`,
    params.paymentMethod === 'eft'
      ? '\nAwaiting proof of payment before this order can be fulfilled.'
      : '\nAwaiting PayFast payment confirmation.',
  ].join('\n');
}

// Sends a plain-text order notification. If RESEND_API_KEY and
// NOTIFY_EMAIL_TO are set, this emails the notification via Resend.
// Otherwise it just logs the order to the server console so nothing is
// silently lost while email delivery isn't set up yet.
export async function sendOrderNotification(params: NotifyParams): Promise<void> {
  const summary = buildSummary(params);
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL_TO;
  const from = process.env.NOTIFY_EMAIL_FROM || 'orders@yourdomain.co.za';

  if (!apiKey || !to) {
    console.log('--- New order (email notifications not configured) ---');
    console.log(summary);
    return;
  }

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject: `New order ${params.orderId.slice(0, 8)} — ${formatZAR(params.totalCents)}`,
        text: summary,
      }),
    });
  } catch (err) {
    console.error('Failed to send order notification email:', err);
    console.log(summary);
  }
}
