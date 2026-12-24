import 'server-only';
import { createHash } from 'crypto';
import { headers } from 'next/headers';
import { getServiceClient } from './supabase';

// Counts tries per visitor, so nobody can guess passwords or flood the shop.
// The address is scrambled before it is stored. Limits are generous because
// many people on the same mobile network can share one address.
const local = new Map<string, { n: number; until: number }>();

export async function visitor(): Promise<string> {
  // Set by Netlify itself. x-forwarded-for can be faked, so it isn't used.
  const ip = (await headers()).get('x-nf-client-connection-ip') || 'unknown';
  return createHash('sha256').update(`${process.env.SUPABASE_SERVICE_ROLE_KEY || 'rooted'}:${ip}`).digest('hex').slice(0, 32);
}

export async function allow(key: string, max: number, seconds: number): Promise<boolean> {
  if (local.size > 5000) local.clear();
  const now = Date.now(), seen = local.get(key);
  const mine = seen && seen.until > now ? seen : { n: 0, until: now + seconds * 1000 };
  mine.n++; local.set(key, mine);
  if (mine.n > max) return false;
  // The site runs as several copies at once; the database count covers them all.
  const db = getServiceClient();
  if (!db) return true;
  const { data, error } = await db.rpc('shop_allow', { p_key: key, p_max: max, p_seconds: seconds });
  if (error) { console.error('Limit check failed:', error.message); return true; }
  return data === true;
}
