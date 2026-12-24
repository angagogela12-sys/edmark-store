import Link from 'next/link';
import QRCode from 'qrcode';
import Newsletter from './Newsletter';
import { CATEGORIES } from '@/lib/catalogue';
import { CONTACT, WHATSAPP_ICON, whatsappLink } from '@/lib/contact';

const ICONS: Record<string, string> = {
  WhatsApp: WHATSAPP_ICON,
  Instagram: 'M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2Zm0 1.800a3.700 3.700 0 0 0-3.700 3.700v9a3.700 3.700 0 0 0 3.700 3.700h9a3.700 3.700 0 0 0 3.700-3.700v-9a3.700 3.700 0 0 0-3.700-3.700h-9ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.800a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400Zm5.300-3.200a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400Z',
  Facebook: 'M12 2a10 10 0 0 0-1.600 19.900v-7H7.900V12h2.500V9.800c0-2.500 1.500-3.900 3.800-3.900 1.100 0 2.200.2 2.200.2v2.500h-1.200c-1.300 0-1.600.8-1.600 1.600V12h2.700l-.4 2.900h-2.300v7A10 10 0 0 0 12 2Z',
  TikTok: 'M16.500 2h-3.300v13.400a2.800 2.800 0 1 1-2.800-2.800l.8.1V9.300a6.200 6.200 0 1 0 5.300 6.100V8.600a7.500 7.500 0 0 0 4.500 1.500V6.800A4.500 4.500 0 0 1 16.500 2Z',
};

function Column({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-2xl mb-4">{title}</h2>
      <ul>
        {links.map(([label, href]) => (
          <li key={label}><Link className="group inline-block py-1.5 focus-visible:outline-ivory" href={href}><span className="group-hover:underline underline-offset-4">{label}</span></Link></li>
        ))}
      </ul>
    </nav>
  );
}

export default async function Footer() {
  const social = ([['WhatsApp', whatsappLink], ['Instagram', CONTACT.instagram], ['Facebook', CONTACT.facebook], ['TikTok', CONTACT.tiktok]] as const).filter(([, href]) => href);
  const qr = whatsappLink ? await QRCode.toString(whatsappLink, { type: 'svg', margin: 2, color: { dark: '#1C3325', light: '#F7F5EF' } }) : '';
  const contact = ([['Phone', CONTACT.phone, `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`], ['WhatsApp', CONTACT.whatsapp, whatsappLink], ['Email', CONTACT.email, `mailto:${CONTACT.email}`]] as const).filter(([, value]) => value);
  return (
    <footer>
      <section aria-labelledby="news" className="bg-fresh text-deep">
        <div className="page py-16 sm:py-24 grid lg:grid-cols-[1.2fr_1fr] gap-x-20 gap-y-8 items-end">
          <div><h2 id="news" className="title">Join our newsletter</h2><p className="mt-4 max-w-[44ch]">Hear about new products and specials. You can leave whenever you like.</p></div>
          <Newsletter />
        </div>
      </section>
      <div className="bg-deep text-ivory">
      <div className="page pt-16 sm:pt-24 pb-10">
        <div className="grid gap-x-12 gap-y-12 grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 lg:col-span-1">
            <p className="font-serif text-[2.4rem] leading-none mb-5">Rooted Wellness</p>
            <p className="text-ivory/80">An independent Edmark reseller.</p>
            <p className="text-ivory/80">{CONTACT.area}</p>
            {social.length > 0 && (
              <ul className="flex gap-1 mt-5 -ml-2.5">
                {social.map(([name, href]) => <li key={name}><a href={href} aria-label={name} className="grid place-items-center w-11 h-11 rounded-full transition-colors duration-300 hover:bg-ivory/15"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={ICONS[name]} /></svg></a></li>)}
              </ul>
            )}
          </div>
          <Column title="Shop" links={[['Everything', '/shop'], ...CATEGORIES.map((c): [string, string] => [c.label, `/shop/${c.value}`]), ['Splina', '/product/splina-liquid-chlorophyll']]} />
          <Column title="Help" links={[['Our story', '/#story'], ['Delivery', '/#delivery'], ['Your cart', '/cart'], ['Privacy', '/privacy']]} />
          <div className="col-span-2 lg:col-span-1">
            <h2 className="text-2xl mb-4">Talk to us</h2>
            {contact.map(([label, value, href]) => <p key={label} className="py-1 break-words text-ivory/80">{label}: <a className="text-ivory hover:underline underline-offset-4" href={href}>{value}</a></p>)}
            {qr && (
              <a href={whatsappLink} className="hidden sm:flex items-center gap-4 mt-5">
                <span className="block w-24 h-24 shrink-0 rounded-2xl overflow-hidden bg-ivory" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />
                <span className="text-ivory/80 max-w-[14ch]">Scan to chat on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
        <div className="border-t border-ivory/20 mt-16 pt-8 text-[15px] pb-16 sm:pb-0">
          <p className="text-ivory/75 max-w-[80ch]">
            These products are not medicine and are not meant to diagnose, treat or cure anything. If you are pregnant, breastfeeding,
            on medication or under a doctor&rsquo;s care, check with your doctor or pharmacist first.
          </p>
          <p className="mt-6 flex flex-wrap gap-x-6">
            {[['Home', '/'], ['Privacy policy', '/privacy'], ['Photo credits', '/photo-credits']].map(([label, href]) => <Link key={href} className="py-1.5 hover:underline underline-offset-4" href={href}>{label}</Link>)}
          </p>
          <p className="mt-2 text-ivory/75">&copy; {new Date().getFullYear()} Rooted Wellness</p>
        </div>
      </div>
      </div>
    </footer>
  );
}
