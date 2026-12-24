'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from './CartContext';
import SidePanel, { CloseButton } from './SidePanel';
import { CATEGORIES } from '@/lib/catalogue';

const LINK = 'py-3 underline-offset-[6px] decoration-1 hover:underline';

export default function Header() {
  const { itemCount } = useCart();
  const [menu, setMenu] = useState(false);
  const close = () => setMenu(false);
  return (
    <header className="sticky top-0 z-40 bg-ivory">
      <div className="page grid grid-cols-[1fr_auto_1fr] items-center gap-4 h-[72px] sm:h-[84px]">
        <nav aria-label="Shop" className="hidden lg:flex gap-8">
          <Link href="/shop" className={LINK}>Shop</Link>
          {CATEGORIES.map((c) => <Link key={c.value} href={`/shop/${c.value}`} className={LINK}>{c.label}</Link>)}
        </nav>
        <button type="button" onClick={() => setMenu(true)} aria-haspopup="dialog" className="lg:hidden justify-self-start -ml-3 px-3 h-12 inline-flex items-center gap-2.5">
          <svg viewBox="0 0 24 12" width="24" height="12" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M0 2h24M0 10h24" /></svg><span className="sr-only">Menu</span>
        </button>
        <Link href="/" className="font-serif text-[1.5rem] sm:text-[1.9rem] leading-none whitespace-nowrap">Rooted Wellness</Link>
        <nav aria-label="Main" className="flex justify-end gap-8">
          <Link href="/#story" className={`${LINK} hidden lg:inline`}>Our story</Link>
          <Link href="/#delivery" className={`${LINK} hidden lg:inline`}>Delivery</Link>
          <Link href="/cart" className={`${LINK} whitespace-nowrap`}>Cart{itemCount > 0 && ` (${itemCount})`}</Link>
        </nav>
      </div>
      <SidePanel open={menu} onClose={close} side="left" label="Menu">
        <div className="flex items-center justify-between px-6 h-[72px] shrink-0"><span className="font-serif text-[1.5rem]">Rooted Wellness</span><CloseButton onClick={close} /></div>
        <nav aria-label="Menu" className="flex-1 overflow-y-auto px-6 pt-6 pb-10 flex flex-col">
          {[['Shop everything', '/shop'], ...CATEGORIES.map((c) => [c.label, `/shop/${c.value}`])].map(([label, href]) => <Link key={href} href={href} onClick={close} className="font-serif text-[2.4rem] leading-tight py-2.5">{label}</Link>)}
          <div className="mt-auto pt-10 border-t border-line flex flex-col">
            {[['Our story', '/#story'], ['Delivery', '/#delivery'], ['Your cart', '/cart']].map(([label, href]) => <Link key={href} href={href} onClick={close} className="py-2.5 text-lg">{label}</Link>)}
          </div>
        </nav>
      </SidePanel>
    </header>
  );
}
