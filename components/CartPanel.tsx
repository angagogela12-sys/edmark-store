'use client';

import Link from 'next/link';
import { useCart } from './CartContext';
import CartLines from './CartLines';
import SidePanel, { CloseButton } from './SidePanel';
import { formatZAR } from '@/lib/catalogue';

export default function CartPanel() {
  const { lines, totalCents, panelOpen, setPanelOpen } = useCart();
  const close = () => setPanelOpen(false);
  return (
    <SidePanel open={panelOpen} onClose={close} side="right" label="Your cart">
      <div className="flex items-center justify-between px-6 h-20 shrink-0"><h2 className="text-[1.9rem]">Your cart</h2><CloseButton onClick={close} /></div>
      {lines.length ? (
        <>
          <div className="flex-1 overflow-y-auto px-6 border-t border-line"><CartLines onLeave={close} /></div>
          <div className="px-6 pt-5 pb-7 border-t border-line">
            <p className="flex justify-between text-xl mb-5"><span>Total</span><span className="tabular-nums">{formatZAR(totalCents)}</span></p>
            <Link href="/checkout" onClick={close} className="btn w-full">Go to checkout</Link>
            <Link href="/cart" onClick={close} className="link block text-center mt-3 py-2">Go to cart</Link>
          </div>
        </>
      ) : (
        <div className="px-6 pt-10 border-t border-line flex-1"><p className="text-soft mb-6">There is nothing in it yet.</p><Link href="/shop" onClick={close} className="btn">Shop everything</Link></div>
      )}
    </SidePanel>
  );
}
