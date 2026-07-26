'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { formatZAR } from '@/lib/products';

export default function CheckoutPage() {
  const { lines, totalCents, clear } = useCart();
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<'payfast' | 'eft'>('payfast');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      customerName: form.get('name') as string,
      customerEmail: form.get('email') as string,
      customerPhone: form.get('phone') as string,
      shippingAddress: form.get('address') as string,
      paymentMethod,
      lines: lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        unitPriceCents: l.price_cents,
        quantity: l.quantity,
      })),
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      if (paymentMethod === 'payfast' && data.payfastFields) {
        // Build and auto-submit a form to PayFast's redirect endpoint.
        const payfastForm = document.createElement('form');
        payfastForm.method = 'POST';
        payfastForm.action = data.payfastProcessUrl;
        for (const [key, value] of Object.entries(data.payfastFields)) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value as string;
          payfastForm.appendChild(input);
        }
        document.body.appendChild(payfastForm);
        clear();
        payfastForm.submit();
        return;
      }

      clear();
      router.push(`/order-confirmation/${data.orderId}`);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <h1 className="font-display text-3xl text-forest mb-4">Your cart is empty</h1>
        <p className="text-ink/60">Add something from the shop before checking out.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="font-display text-3xl text-forest mb-8">Checkout</h1>

      <div className="mb-8 border border-forest/10 rounded-sm p-4">
        {lines.map((line) => (
          <div key={line.productId} className="flex justify-between text-sm py-1">
            <span>
              {line.name} × {line.quantity}
            </span>
            <span>{formatZAR(line.price_cents * line.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between font-medium text-forest pt-2 mt-2 border-t border-forest/10">
          <span>Total</span>
          <span>{formatZAR(totalCents)}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1" htmlFor="name">
            Full name
          </label>
          <input
            id="name"
            name="name"
            required
            className="w-full border border-forest/20 rounded-sm px-3 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full border border-forest/20 rounded-sm px-3 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1" htmlFor="phone">
            Phone
          </label>
          <input
            id="phone"
            name="phone"
            required
            className="w-full border border-forest/20 rounded-sm px-3 py-2 focus-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1" htmlFor="address">
            Delivery address
          </label>
          <textarea
            id="address"
            name="address"
            required
            rows={3}
            className="w-full border border-forest/20 rounded-sm px-3 py-2 focus-ring"
          />
        </div>

        <div>
          <p className="text-sm font-medium text-ink mb-2">Payment method</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('payfast')}
              className={`flex-1 border rounded-sm px-4 py-3 text-sm font-medium focus-ring ${
                paymentMethod === 'payfast'
                  ? 'border-forest bg-sand text-forest'
                  : 'border-forest/20 text-ink/70'
              }`}
            >
              PayFast (card / instant EFT)
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('eft')}
              className={`flex-1 border rounded-sm px-4 py-3 text-sm font-medium focus-ring ${
                paymentMethod === 'eft'
                  ? 'border-forest bg-sand text-forest'
                  : 'border-forest/20 text-ink/70'
              }`}
            >
              Manual EFT
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 disabled:opacity-60 focus-ring"
        >
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  );
}
