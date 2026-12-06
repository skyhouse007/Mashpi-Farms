/** Guest-facing phone / WhatsApp. */
export const CONTACT = {
  phoneDisplay: '+91 91482 95680',
  phoneE164: '+919148295680',
  email: 'reservations@mashpifarms.com',
  whatsappDefaultMessage: "Hello, I'd like to enquire about Mashpi Farms.",
};

export function whatsappHref(message = CONTACT.whatsappDefaultMessage) {
  const digits = CONTACT.phoneE164.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}