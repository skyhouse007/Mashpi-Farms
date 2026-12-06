import { CONTACT, whatsappHref } from '../data/contact';
import { WhatsAppIcon } from './WhatsAppIcon';

export function WhatsAppFab() {
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#20bd5a] focus:outline-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-2"
      aria-label={`Chat on WhatsApp at ${CONTACT.phoneDisplay}`}
    >
      <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
    </a>
  );
}