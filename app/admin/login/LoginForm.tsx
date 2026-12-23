'use client';

import { useActionState } from 'react';
import { login } from '../actions';

export default function LoginForm() {
  const [state, action, busy] = useActionState(login, {});
  return (
    <form action={action} className="space-y-5">
      <div><label className="label" htmlFor="password">Password</label><input className="field" id="password" name="password" type="password" autoComplete="current-password" required autoFocus /></div>
      <p role="alert" className="text-red-800">{state.error}</p>
      <button className="btn w-full" disabled={busy}>{busy ? 'Checking' : 'Sign in'}</button>
    </form>
  );
}
