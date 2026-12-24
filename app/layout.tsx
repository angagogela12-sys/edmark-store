import type { Metadata } from 'next';
import { Instrument_Sans, Libre_Caslon_Display } from 'next/font/google';
import './globals.css';

const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-sans' });
const serif = Libre_Caslon_Display({ subsets: ['latin'], weight: '400', variable: '--font-serif' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Rooted Wellness | Edmark products in Cape Town', template: '%s | Rooted Wellness' },
  description: 'Splina liquid chlorophyll and everyday Edmark products, sold and delivered in Cape Town.',
  openGraph: { images: ['/photos/splina-stone.webp'], siteName: 'Rooted Wellness', locale: 'en_ZA', type: 'website' },
  // Stay out of search results until the shop is really open.
  robots: { index: process.env.NEXT_PUBLIC_SHOP_OPEN === 'true', follow: process.env.NEXT_PUBLIC_SHOP_OPEN === 'true' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${sans.variable} ${serif.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
