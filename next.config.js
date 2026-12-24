const dev = process.env.NODE_ENV === 'development';
// Product photos come from our own Supabase project only.
const photos = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : '';
// What the pages may load and where forms may go. Anything else is blocked,
// so a script slipped into the page can't send customers' details elsewhere.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${photos}`.trim(),
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self' https://app.netlify.com",
  `form-action 'self' https://www.payfast.co.za https://sandbox.payfast.co.za ${process.env.PAYFAST_BASE_URL || ''}`.trim(),
  "frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'",
].join('; ');

/** @type {import('next').NextConfig} */
module.exports = {
  poweredByHeader: false,
  // Photos are shrunk in the browser first; this leaves room for a large one.
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
  async redirects() {
    return [{ source: '/shop', has: [{ type: 'query', key: 'category', value: '(?<c>drink|nourish|care)' }], destination: '/shop/:c', permanent: true }];
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'Content-Security-Policy', value: csp },
      { key: 'X-Frame-Options', value: 'DENY' }, { key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }];
  },
};
