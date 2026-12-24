'use client';

import { useEffect, useRef, useState } from 'react';
import Mist from './Mist';

export default function Breathe() {
  const [word, setWord] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function begin() {
    const at = (s: number, w: string | null) => timers.current.push(setTimeout(() => setWord(w), s * 1000));
    for (let i = 0; i < 3; i++) { at(i * 10, 'Breathe in'); at(i * 10 + 4, 'And out'); }
    at(30, 'That\u2019s it.');
    at(34, null);
  }
  return (
    <section className="relative overflow-hidden h-[min(900px,100svh)] min-h-[520px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/photos/valley.webp" alt="Mist lifting off a green forest valley" loading="lazy"
        className={`valley absolute inset-0 w-full h-full object-cover object-[50%_30%] ${word === 'Breathe in' ? 'in' : ''}`} />
      <Mist />
      <div className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-ivory to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ivory to-transparent" />
      <div className="page relative pt-14 sm:pt-20 text-center">
        <h2 className="title min-h-[2.2em] sm:min-h-[1.2em]" aria-live="polite">{word ?? 'Take three slow breaths with us.'}</h2>
        <button type="button" onClick={begin} disabled={word !== null} className="btn mt-6 disabled:!bg-transparent disabled:!text-transparent">Start breathing</button>
      </div>
    </section>
  );
}
