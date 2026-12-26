/** Guest-facing phone / WhatsApp. */
export const CONTACT = {
  phoneDisplay: '+91 91482 95680',
  phoneE164: '+919148295680',
  email: 'mashpifarms@gmail.com',
  whatsappDefaultMessage: "Hello, I'd like to enquire about Mashpi Farms.",
};

export function whatsappHref(message = CONTACT.whatsappDefaultMessage) {
  const digits = CONTACT.phoneE164.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telHref() {
  return `tel:${CONTACT.phoneE164}`;
}