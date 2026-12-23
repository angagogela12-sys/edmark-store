import Link from 'next/link';
import Mist from './Mist';
import { CATEGORIES } from '@/lib/catalogue';

export default function Footer() {
  return (
    <footer className="bg-deep text-white">
      <div className="relative overflow-hidden h-[340px] sm:h-[560px] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photos/forest.jpg" alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <Mist />
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-deep to-transparent" />
      </div>
      <div className="page pt-4 pb-14 sm:pb-20 grid gap-10 sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-semibold text-xl mb-3">Rooted Wellness</p>
          <p className="text-white/80 max-w-sm">An independent Edmark reseller in Cape Town.</p>
        </div>
        <ul>
          <li><Link className="inline-block py-1.5 hover:underline" href="/shop">Everything</Link></li>
          {CATEGORIES.map((c) => <li key={c.value}><Link className="inline-block py-1.5 hover:underline" href={`/shop?category=${c.value}`}>{c.label}</Link></li>)}
        </ul>
        <ul>
          <li><Link className="inline-block py-1.5 hover:underline" href="/#delivery">Payment and delivery</Link></li>
          <li><Link className="inline-block py-1.5 hover:underline" href="/photo-credits">Photo credits</Link></li>
        </ul>
        <p className="sm:col-span-3 text-[15px] text-white/75 max-w-[75ch] border-t border-white/20 pt-6">
          These products are not medicine and are not meant to diagnose, treat or cure anything. If you are pregnant, breastfeeding,
          on medication or under a doctor&rsquo;s care, check with your doctor or pharmacist first.
        </p>
      </div>
    </footer>
  );
}
