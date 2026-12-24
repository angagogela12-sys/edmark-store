'use client';

import { useEffect } from 'react';

// Loads the liquid after the page is up, so it never holds up the shop.
export default function Ink() {
  useEffect(() => {
    const w = window as unknown as { startInk?: () => void };
    if (w.startInk) { w.startInk(); return; }
    const s = document.createElement('script');
    s.src = '/motion/ink.js';
    document.body.appendChild(s);
  }, []);
  return <canvas data-photo="/photos/hero-valley.webp" className="ink absolute inset-0 w-full h-full" aria-hidden="true" />;
}
