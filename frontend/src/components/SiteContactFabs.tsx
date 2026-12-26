import { CONTACT, telHref, whatsappHref } from '../data/contact';
import { WhatsAppIcon } from './WhatsAppIcon';

const fabBase =
  'flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gold-400 focus:ring-offset-2';

function PhoneIcon({ className = 'w-6 h-6 sm:w-7 sm:h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

export function SiteContactFabs() {
  return (
    <div className="site-contact-fabs" role="group" aria-label="Contact Mashpi Farms">
      <a
        href={telHref()}
        className={`${fabBase} site-contact-fabs__call bg-[#52100b] hover:bg-[#3d0c08]`}
        aria-label={`Call ${CONTACT.phoneDisplay}`}
      >
        <PhoneIcon />
      </a>
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        className={`${fabBase} site-contact-fabs__whatsapp bg-[#25D366] hover:bg-[#20bd5a]`}
        aria-label={`Chat on WhatsApp at ${CONTACT.phoneDisplay}`}
      >
        <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
      </a>
    </div>
  );
}