'use client';

import { usePathname } from 'next/navigation';
import { WHATSAPP_ICON, whatsappLink } from '@/lib/contact';

// Opens a normal WhatsApp chat. Not shown until there is a number in lib/contact.ts.
export default function WhatsAppButton() {
  // On phones it would sit on top of the buttons people need to buy, so it steps aside there.
  const buying = /^\/(product|cart|checkout)/.test(usePathname());
  if (!whatsappLink) return null;
  return (
    <a href={`${whatsappLink}?text=${encodeURIComponent('Hello Rooted Wellness, I have a question.')}`} target="_blank" rel="noopener noreferrer"
      aria-label="Chat to us on WhatsApp"
      className={`${buying ? 'hidden lg:inline-flex' : 'inline-flex'} fixed z-30 right-5 bottom-20 items-center gap-2.5 h-14 px-4 sm:pr-5 rounded-full bg-leaf text-ivory font-medium ring-1 ring-ivory/30 shadow-[0_8px_24px_rgb(28_51_37/0.22)] transition-colors duration-300 hover:bg-deep`}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={WHATSAPP_ICON} /></svg>
      <span className="hidden sm:inline">Chat to us</span>
    </a>
  );
}
