import crypto from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE = 'rw_admin';
const DAYS = 14;
const password = () => process.env.ADMIN_PASSWORD || '';
// A short password would be guessable, so the page stays shut until there is a real one.
export const adminReady = () => password().length >= 12;
const sign = (s: string) => crypto.createHmac('sha256', `rooted-admin:${password()}`).update(s).digest('hex');
const same = (a: string, b: string) => crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(), crypto.createHash('sha256').update(b).digest());

export const checkPassword = (given: string) => adminReady() && same(given, password());

export async function startSession() {
  const until = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${until}.${sign(until)}`, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https') !== false,
    path: '/admin', maxAge: DAYS * 86400,
  });
}
export async function endSession() { (await cookies()).set(COOKIE, '', { path: '/admin', maxAge: 0 }); }

export async function isAdmin() {
  const [until, mac] = ((await cookies()).get(COOKIE)?.value || '').split('.');
  return adminReady() && !!until && !!mac && same(mac, sign(until)) && Number(until) > Date.now();
}
// Every private page and every private action calls this first.
export async function requireAdmin() { if (!(await isAdmin())) redirect('/admin/login'); }
