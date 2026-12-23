'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';
import { formatZAR } from '@/lib/catalogue';

export default function CheckoutForm({ cancelled }: { cancelled: boolean }) {
  const { lines, totalCents, ready } = useCart();
  const router = useRouter();
  const [delivery, setDelivery] = useState<'address' | 'pep'>('address');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(cancelled ? 'Your payment was cancelled and you were not charged. Your cart is still here.' : null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null); setBusy(true);
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) || '').trim();
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: get('name'), customerEmail: get('email'), customerPhone: get('phone'),
          shippingAddress: delivery === 'pep' ? `Collect at PEP: ${get('pep')}` : get('address'),
          paymentMethod: get('payment'), lines: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (!data.payfastFields) { router.push(`/order-confirmation/${data.orderId}`); return; }
      const form = document.createElement('form');
      form.method = 'POST'; form.action = data.payfastProcessUrl;
      for (const [name, value] of data.payfastFields as [string, string][]) form.append(Object.assign(document.createElement('input'), { type: 'hidden', name, value }));
      document.body.append(form); form.submit();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
      setBusy(false);
    }
  }

  if (!ready) return <div className="min-h-[60vh]" />;
  if (!lines.length) return <div className="page py-20 min-h-[60vh]"><h1 className="display">Your cart is empty.</h1><Link href="/shop" className="btn mt-8">Shop everything</Link></div>;
  return (
    <div className="page pt-10 sm:pt-16 pb-24">
      <h1 className="display mb-10">Checkout</h1>
      <div className="grid md:grid-cols-[1.4fr_1fr] gap-12 lg:gap-24 items-start">
        <form onSubmit={submit} className="space-y-10">
          <fieldset className="space-y-5">
            <legend className="text-2xl font-medium tracking-tight mb-5">Your details</legend>
            <div><label className="label" htmlFor="name">Full name</label><input className="field" id="name" name="name" autoComplete="name" maxLength={120} required /></div>
            <div><label className="label" htmlFor="email">Email</label><input className="field" id="email" name="email" type="email" autoComplete="email" maxLength={200} required /></div>
            <div><label className="label" htmlFor="phone">Phone</label><input className="field" id="phone" name="phone" type="tel" autoComplete="tel" maxLength={40} required /></div>
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="text-2xl font-medium tracking-tight mb-5">Delivery</legend>
            <label className="choice"><input type="radio" name="delivery" checked={delivery === 'address'} onChange={() => setDelivery('address')} /><span>Deliver to my address</span></label>
            <label className="choice"><input type="radio" name="delivery" checked={delivery === 'pep'} onChange={() => setDelivery('pep')} /><span>Collect from a PEP store</span></label>
            {delivery === 'address'
              ? <div className="pt-3" key="a"><label className="label" htmlFor="address">Delivery address</label><textarea className="field" id="address" name="address" rows={3} autoComplete="street-address" maxLength={500} required /></div>
              : <div className="pt-3" key="p"><label className="label" htmlFor="pep">Which PEP store is easiest for you?</label><input className="field" id="pep" name="pep" maxLength={200} required aria-describedby="peph" /><p id="peph" className="text-soft mt-2">Tell us the store or your suburb. We will confirm it with you before sending.</p></div>}
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="text-2xl font-medium tracking-tight mb-5">Payment</legend>
            <label className="choice"><input type="radio" name="payment" value="payfast" defaultChecked /><span>PayFast<span className="block text-soft">Card or instant EFT. You will be taken to PayFast to pay.</span></span></label>
            <label className="choice"><input type="radio" name="payment" value="eft" /><span>EFT<span className="block text-soft">We show you the bank details next. Your order is sent once we have your proof of payment.</span></span></label>
          </fieldset>
          <div role="alert">{error && <p className="rounded-2xl border border-red-800 text-red-800 p-4">{error}</p>}</div>
          <button className="btn w-full" disabled={busy}>{busy ? 'One moment' : `Place order, ${formatZAR(totalCents)}`}</button>
        </form>
        <aside className="bg-mist rounded-[28px] p-6 sm:p-8 md:sticky md:top-24">
          <h2 className="text-2xl mb-5">Your order</h2>
          {lines.map((l) => <p key={l.productId} className="flex justify-between gap-4 py-1.5"><span>{l.quantity} &times; {l.name}</span><span className="tabular-nums">{formatZAR(l.price_cents * l.quantity)}</span></p>)}
          <p className="flex justify-between gap-4 pt-4 mt-4 border-t border-ink/15 font-medium"><span>Total</span><span>{formatZAR(totalCents)}</span></p>
        </aside>
      </div>
    </div>
  );
}
