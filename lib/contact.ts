// Your contact details, shown at the bottom of every page.
// Anything left empty is simply not shown. Write numbers like +27 82 123 4567.
export const CONTACT = {
  area: 'Cape Town, South Africa',
  phone: '',
  whatsapp: '', // also makes the WhatsApp QR code
  email: '',
  instagram: '', // full links, like https://www.instagram.com/yourname
  facebook: '',
  tiktok: '',
};
export const whatsappLink = CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}` : '';
