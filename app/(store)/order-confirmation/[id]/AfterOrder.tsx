'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartContext';

// Empties the cart, and keeps checking until PayFast has confirmed the payment.
export default function AfterOrder({ waiting, clearCart }: { waiting: boolean; clearCart: boolean }) {
  const { clear, ready } = useCart();
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => { if (ready && clearCart && !done.current) { done.current = true; clear(); } }, [ready, clearCart, clear]);
  useEffect(() => {
    if (!waiting) return;
    let n = 0;
    const t = setInterval(() => { if (++n > 40) clearInterval(t); else router.refresh(); }, 4000);
    return () => clearInterval(t);
  }, [waiting, router]);
  return null;
}
