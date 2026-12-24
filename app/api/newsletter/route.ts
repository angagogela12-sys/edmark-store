import { NextResponse } from 'next/server';
import { allow, visitor } from '@/lib/limit';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!(await allow(`news:${await visitor()}`, 30, 600))) return NextResponse.json({ error: 'Too many tries. Please wait a few minutes.' }, { status: 429 });
  if (body?.website) return NextResponse.json({ ok: true }); // a robot
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Please check your email address.' }, { status: 400 });
  if (!supabase) return NextResponse.json({ error: 'Sign-up is not open yet. Please check back soon.' }, { status: 503 });
  const { error } = await supabase.from('shop_subscribers').insert({ email });
  // 23505: already on the list, which is fine and nobody else's business.
  if (error && error.code !== '23505') {
    console.error('Newsletter sign-up failed:', error.message);
    return NextResponse.json({ error: 'We could not sign you up. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
