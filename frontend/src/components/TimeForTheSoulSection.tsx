import { CONTACT, whatsappHref } from '../data/contact';
import { WhatsAppIcon } from './WhatsAppIcon';
import { openMashpiQueryPanel } from '../utils/homeQuery';

const contactLinkClass = 'text-[var(--header-book-fg)] no-underline hover:opacity-80 transition-opacity';

function MailIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

function PhoneIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"
      />
    </svg>
  );
}

export function TimeForTheSoulSection() {
  return (
    <section
      id="time-for-the-soul"
      className="time-for-the-soul-section section-pad border-t border-sand-200 bg-sand-50 text-center"
      aria-labelledby="time-for-the-soul-heading"
    >
      <div className="max-w-3xl mx-auto">
        <h2
          id="time-for-the-soul-heading"
          className="font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.2em] uppercase text-[var(--header-book-fg)]"
        >
          Time for the soul
        </h2>

        <p className="mt-8 text-forest-700 text-lg sm:text-xl leading-relaxed font-light">
          Beautiful weather, stunning views and a quick drive from Kempegowda International Airport, Bangalore. While we
          are perfectly located for a long layover, we are sure you will want to stay longer.
        </p>

        <p className="mt-6 text-forest-700 text-lg sm:text-xl leading-relaxed font-light">
          For more details, tariffs and availability, get in touch with us
        </p>

        <ul className="time-for-the-soul-section__contacts mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-x-8 text-sm sm:text-base text-forest-800 font-light">
          <li className="list-none">
            <a href={`mailto:${CONTACT.email}`} className={`inline-flex items-center gap-2 ${contactLinkClass}`}>
              <MailIcon className="w-4 h-4 shrink-0 text-forest-600" />
              <span>{CONTACT.email}</span>
            </a>
          </li>
          <li className="list-none">
            <a href={`tel:${CONTACT.phoneE164}`} className={`inline-flex items-center gap-2 ${contactLinkClass}`}>
              <PhoneIcon className="w-4 h-4 shrink-0 text-forest-600" />
              <span>{CONTACT.phoneDisplay}</span>
            </a>
          </li>
          <li className="list-none">
            <a
              href={whatsappHref("Hello, I'd like to enquire about tariffs and availability at Mashpi Farms.")}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 ${contactLinkClass}`}
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0 text-forest-600" />
              <span>WhatsApp</span>
            </a>
          </li>
        </ul>

        <button
          type="button"
          className="time-for-the-soul-section__cta mt-10 sm:mt-12"
          onClick={() => openMashpiQueryPanel()}
        >
          Request a callback
        </button>
      </div>
    </section>
  );
}