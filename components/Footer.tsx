import Link from 'next/link';
import QRCode from 'qrcode';
import Mist from './Mist';
import Newsletter from './Newsletter';
import { CATEGORIES } from '@/lib/catalogue';
import { CONTACT, whatsappLink } from '@/lib/contact';

const ICONS: Record<string, string> = {
  WhatsApp: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-2.9.8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.800Zm-3.3 4c-.2 0-.5.1-.7.4-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.2.200 1.800 2.900 4.500 3.900 2.200.9 2.700.7 3.200.6.5 0 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200l-.5-.3-1.700-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.500-.4-.500-.6-.500h-.4Z',
  Instagram: 'M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2Zm0 1.800a3.700 3.700 0 0 0-3.700 3.700v9a3.700 3.700 0 0 0 3.700 3.700h9a3.700 3.700 0 0 0 3.700-3.700v-9a3.700 3.700 0 0 0-3.700-3.700h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.800a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400Zm5.300-3.200a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z',
  Facebook: 'M12 2a10 10 0 0 0-1.600 19.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.200c-1.300 0-1.600.8-1.600 1.600V12h2.700l-.4 2.900h-2.300v7A10 10 0 0 0 12 2Z',
  TikTok: 'M16.500 2h-3.300v13.400a2.800 2.800 0 1 1-2.800-2.800l.8.1V9.300a6.200 6.200 0 1 0 5.300 6.100V8.600a7.500 7.500 0 0 0 4.500 1.500V6.800A4.500 4.500 0 0 1 16.500 2Z',
};

function Column({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-xl mb-4">{title}</h2>
      <ul>
        {links.map(([label, href]) => (
          <li key={label}><Link className="group inline-flex gap-2.5 py-1.5 focus-visible:outline-white" href={href}><span aria-hidden="true" className="text-fresh transition-transform duration-300 group-hover:translate-x-1">&rsaquo;</span><span className="group-hover:underline underline-offset-4">{label}</span></Link></li>
        ))}
      </ul>
    </nav>
  );
}

export default async function Footer() {
  const social = ([['WhatsApp', whatsappLink], ['Instagram', CONTACT.instagram], ['Facebook', CONTACT.facebook], ['TikTok', CONTACT.tiktok]] as const).filter(([, href]) => href);
  const qr = whatsappLink ? await QRCode.toString(whatsappLink, { type: 'svg', margin: 2, color: { dark: '#07351b', light: '#ffffff' } }) : '';
  const contact = ([['Phone', CONTACT.phone, `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`], ['WhatsApp', CONTACT.whatsapp, whatsappLink], ['Email', CONTACT.email, `mailto:${CONTACT.email}`]] as const).filter(([, value]) => value);
  return (
    <footer className="bg-deep text-white">
      <div className="relative overflow-hidden h-[340px] sm:h-[560px] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/forest.jpg" alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <Mist />
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep to-transparent" />
      </div>
      <div className="page pt-6 pb-10">
        <div className="grid gap-x-12 gap-y-12 grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr_1.25fr]">
          <div className="col-span-2 lg:col-span-1">
            <p className="font-semibold text-2xl tracking-tight mb-4">Rooted Wellness</p>
            <p className="text-white/80 max-w-[30ch]">An independent Edmark reseller.</p>
            <p className="text-white/80">{CONTACT.area}</p>
            {contact.length > 0 && <div className="mt-5">{contact.map(([label, value, href]) => <p key={label} className="py-0.5 break-words">{label}: <a className="hover:underline underline-offset-4" href={href}>{value}</a></p>)}</div>}
            {social.length > 0 && (
              <ul className="flex gap-1 mt-4 -ml-2.5">
                {social.map(([name, href]) => <li key={name}><a href={href} aria-label={name} className="grid place-items-center w-11 h-11 rounded-full transition-colors duration-300 hover:bg-white/15"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={ICONS[name]} /></svg></a></li>)}
              </ul>
            )}
          </div>
          <Column title="Shop" links={[['Splina', '/product/splina-liquid-chlorophyll'], ['Everything', '/shop'], ...CATEGORIES.map((c): [string, string] => [c.label, `/shop?category=${c.value}`])]} />
          <Column title="Help" links={[['Delivery', '/#delivery'], ['Payment', '/#delivery'], ['Your cart', '/cart'], ['Privacy', '/privacy']]} />
          <div className="col-span-2 lg:col-span-1 max-w-md">
            <h2 className="text-xl mb-4">Join our newsletter</h2>
            <p className="text-white/80 mb-5">Hear about new products and specials. You can leave whenever you like.</p>
            <Newsletter />
            {qr && (
              <a href={whatsappLink} className="flex items-center gap-4 mt-7">
                <span className="block w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-white" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />
                <span className="text-white/80">Scan to chat to us on WhatsApp.</span>
              </a>
            )}
          </div>
        </div>
        <div className="border-t border-white/20 mt-14 pt-8 text-center text-[15px]">
          <p className="text-white/75 max-w-[75ch] mx-auto">
            These products are not medicine and are not meant to diagnose, treat or cure anything. If you are pregnant, breastfeeding,
            on medication or under a doctor&rsquo;s care, check with your doctor or pharmacist first.
          </p>
          <p className="mt-6 flex flex-wrap justify-center gap-x-6">
            {[['Home', '/'], ['Privacy policy', '/privacy'], ['Photo credits', '/photo-credits']].map(([label, href]) => <Link key={href} className="py-1.5 hover:underline underline-offset-4" href={href}>{label}</Link>)}
          </p>
          <p className="mt-2 text-white/75">&copy; {new Date().getFullYear()} Rooted Wellness</p>
        </div>
      </div>
    </footer>
  );
}
