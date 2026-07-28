'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { formatZAR } from '@/lib/products';

type PepStore = { name: string; address: string; distance: string };

// Placeholder list — replace with the actual 3-5 PEP branches your mom
// wants to support as collection points once decided.
const PEP_STORES: PepStore[] = [
  { name: 'PEP Somerset West', address: 'Main Rd, Somerset West', distance: '1.2 km' },
  { name: 'PEP Somerset Mall', address: 'Somerset Mall, N2', distance: '3.1 km' },
  { name: 'PEP Strand', address: 'Strand Centre, Strand', distance: '4.8 km' },
];

export default function CheckoutPage() {
  const { lines, totalCents, clear } = useCart();
  const router = useRouter();
  const [paymentMethod, setPaymentMethod] = useState<'payfast' | 'eft'>('payfast');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pep'>('delivery');
  const [area, setArea] = useState('');
  const [pepStores, setPepStores] = useState<PepStore[] | null>(null);
  const [selectedStore, setSelectedStore] = useState<PepStore | null>(null);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function findPepStores() {
    setSearching(true);
    setSelectedStore(null);
    // In production this would call a places lookup near the entered area.
    // For now it shows the fixed list of branches configured above.
    setTimeout(() => {
      setPepStores(PEP_STORES);
      setSearching(false);
    }, 500);
  }

  const canSubmit = deliveryMethod === 'delivery' || !!selectedStore;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (deliveryMethod === 'pep' && !selectedStore) {
      setError('Please select a PEP store to collect from.');
      return;
    }

    setSubmitting(true);
    const form = new FormData(e.currentTarget);

    const shippingAddress =
      deliveryMethod === 'delivery'
        ? (form.get('address') as string)
        : `Collect at ${selectedStore!.name} — ${selectedStore!.address}`;

    const payload = {
      customerName: form.get('name') as string,
      customerEmail: form.get('email') as string,
      customerPhone: form.get('phone') as string,
      shippingAddress,
      deliveryMethod,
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
          <p className="text-sm font-medium text-ink mb-2">Delivery method</p>
          <div className="flex gap-3 mb-4">
            <button
              type="button"
              onClick={() => setDeliveryMethod('delivery')}
              className={`flex-1 border rounded-sm px-4 py-3 text-sm font-medium focus-ring ${
                deliveryMethod === 'delivery'
                  ? 'border-forest bg-sand text-forest'
                  : 'border-forest/20 text-ink/70'
              }`}
            >
              Deliver to my address
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMethod('pep')}
              className={`flex-1 border rounded-sm px-4 py-3 text-sm font-medium focus-ring ${
                deliveryMethod === 'pep'
                  ? 'border-forest bg-sand text-forest'
                  : 'border-forest/20 text-ink/70'
              }`}
            >
              Collect at PEP
            </button>
          </div>

          {deliveryMethod === 'delivery' ? (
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
          ) : (
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Suburb or area</label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  placeholder="e.g. Somerset West"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="flex-1 border border-forest/20 rounded-sm px-3 py-2 focus-ring"
                />
                <button
                  type="button"
                  onClick={findPepStores}
                  disabled={!area || searching}
                  className="px-4 py-2 rounded-sm text-sm font-medium bg-forest text-cream disabled:opacity-50 focus-ring"
                >
                  {searching ? 'Searching…' : 'Find stores'}
                </button>
              </div>

              {pepStores && (
                <div className="space-y-2">
                  {pepStores.map((store) => (
                    <button
                      key={store.name}
                      type="button"
                      onClick={() => setSelectedStore(store)}
                      className={`w-full text-left border rounded-sm px-4 py-3 flex items-center justify-between focus-ring ${
                        selectedStore?.name === store.name
                          ? 'border-forest bg-sand'
                          : 'border-forest/15'
                      }`}
                    >
                      <span>
                        <span className="block font-medium">{store.name}</span>
                        <span className="block text-xs text-ink/60">{store.address}</span>
                      </span>
                      <span className="text-xs text-sage">{store.distance}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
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
          disabled={submitting || !canSubmit}
          className="w-full bg-forest text-cream px-6 py-3 rounded-sm font-medium hover:bg-forest/90 disabled:opacity-60 focus-ring"
        >
          {submitting ? 'Placing order…' : 'Place order'}
        </button>
      </form>
    </div>
  );
}
