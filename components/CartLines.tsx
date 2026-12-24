'use client';

import Link from 'next/link';
import { useCart } from './CartContext';
import Quantity from './Quantity';
import { formatZAR } from '@/lib/catalogue';

// The list of things in the cart, used by the side panel and the cart page.
export default function CartLines({ onLeave }: { onLeave?: () => void }) {
  const { lines, updateQuantity, removeItem } = useCart();
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => (
        <li key={l.productId} className="py-6 flex gap-5">
          <Link href={`/product/${l.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true" className="block w-[92px] sm:w-[104px] aspect-[4/5] shrink-0 rounded-2xl overflow-hidden bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {l.image && <img src={l.image} alt="" className="w-full h-full object-cover object-[40%_50%]" />}
          </Link>
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
            <div className="flex justify-between gap-4">
              <Link href={`/product/${l.slug}`} onClick={onLeave} className="font-medium leading-snug hover:underline underline-offset-4">{l.name}</Link>
              <p className="tabular-nums">{formatZAR(l.price_cents * l.quantity)}</p>
            </div>
            <div className="flex items-center justify-between gap-3">
              <Quantity value={l.quantity} onChange={(n) => updateQuantity(l.productId, n)} label={`Quantity of ${l.name}`} />
              <button type="button" onClick={() => removeItem(l.productId)} className="link py-3 text-[15px]" aria-label={`Remove ${l.name}`}>Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
