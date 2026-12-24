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
      {state === 'done' ? <p className="font-serif text-2xl">Thank you. You are on the list.</p> : (
        <form onSubmit={submit} className="flex flex-wrap gap-3">
          <label className="sr-only" htmlFor="news-email">Email</label>
          <input id="news-email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="Your email"
            className="flex-1 basis-60 min-w-0 min-h-[54px] rounded-full bg-transparent border border-deep/60 px-6 text-[17px] text-deep placeholder:text-deep/80 focus:border-deep focus-visible:outline-deep" />
          {/* People never see this. Robots fill it in. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button disabled={state === 'busy'} className="btn grow sm:grow-0">{state === 'busy' ? 'One moment' : 'Subscribe'}</button>
          {error && <p className="basis-full">{error}</p>}
        </form>
      )}
    </div>
  );
}
