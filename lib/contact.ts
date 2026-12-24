// Your contact details, shown at the bottom of every page.
// Anything left empty is simply not shown. Write numbers like +27 82 123 4567.
export const CONTACT = {
  area: 'Cape Town, South Africa',
  phone: '',
  whatsapp: '+27 71 759 2222', // also makes the WhatsApp QR code
  email: '',
  instagram: '', // full links, like https://www.instagram.com/yourname
  facebook: '',
  tiktok: '',
};
export const whatsappLink = CONTACT.whatsapp ? `https://wa.me/${CONTACT.whatsapp.replace(/\D/g, '')}` : '';
export const WHATSAPP_ICON = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-2.9.8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.800Zm-3.3 4c-.2 0-.5.1-.7.4-.3.300-.9.900-.9 2.100s.9 2.400 1 2.600c.2.200 1.800 2.900 4.500 3.900 2.200.9 2.700.7 3.200.6.5 0 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200l-.5-.3-1.700-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.500-.4-.500-.6-.500h-.4Z';
