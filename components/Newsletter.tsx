'use client';

import { useState } from 'react';

export default function Newsletter() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError(''); setState('busy');
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), website: f.get('website') }) });
      if (!res.ok) throw new Error((await res.json()).error);
      setState('done');
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.');
      setState('idle');
    }
  }

  return (
    <div aria-live="polite">
      {state === 'done' ? <p className="rounded-2xl bg-white/10 p-4">Thank you. You are on the list.</p> : (
        <form onSubmit={submit} className="space-y-3">
          <label className="sr-only" htmlFor="news-email">Email</label>
          <input id="news-email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="Email"
            className="w-full min-h-[50px] rounded-full bg-transparent border border-white/50 px-5 text-[17px] placeholder:text-white/70 focus:border-white focus-visible:outline-white" />
          {/* People never see this. Robots fill it in. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button disabled={state === 'busy'} className="w-full min-h-[50px] rounded-full bg-fresh text-deep font-medium transition-colors duration-300 hover:bg-white focus-visible:outline-white">{state === 'busy' ? 'One moment' : 'Subscribe'}</button>
          {error && <p>{error}</p>}
        </form>
      )}
    </div>
  );
}
