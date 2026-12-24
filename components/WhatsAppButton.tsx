import { WHATSAPP_ICON, whatsappLink } from '@/lib/contact';

// Opens a normal WhatsApp chat. Not shown until there is a number in lib/contact.ts.
export default function WhatsAppButton() {
  if (!whatsappLink) return null;
  return (
    <a href={`${whatsappLink}?text=${encodeURIComponent('Hello Rooted Wellness, I have a question.')}`} target="_blank" rel="noopener noreferrer"
      aria-label="Chat to us on WhatsApp"
      className="fixed z-30 right-5 bottom-20 inline-flex items-center gap-2.5 h-14 px-4 sm:pr-5 rounded-full bg-leaf text-white font-medium ring-1 ring-white/30 shadow-[0_8px_24px_rgb(7_53_27/0.25)] transition-colors duration-300 hover:bg-deep">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={WHATSAPP_ICON} /></svg>
      <span className="hidden sm:inline">Chat to us</span>
    </a>
  );
}
