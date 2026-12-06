import { FARM_LOCATION } from '../data/farmLocation';
import { CONTACT, whatsappHref } from '../data/contact';
import { WhatsAppIcon } from './WhatsAppIcon';

const AIRPORTS = [
  '1 hr 30 min from Kempegowda International Airport, Bangalore',
  '2 hr 30 min from Mysuru Airport',
  '4 hr from Mangaluru International Airport',
];

function PinIcon() {
  return (
    <svg className="w-7 h-7 text-gold-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path strokeWidth={1.5} d="M12 21s7-4.5 7-11a7 7 0 10-14 0c0 6.5 7 11 7 11z" />
      <circle cx={12} cy={10} r={2} strokeWidth={1.5} />
    </svg>
  );
}

function PlaneIcon() {
  return (
    <svg className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg className="w-5 h-5 text-gold-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path
        strokeWidth={1.5}
        d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"
      />
    </svg>
  );
}

export function LocationSection() {
  return (
    <section className="relative min-h-0 py-8 sm:min-h-[480px] lg:min-h-[620px] flex items-center overflow-hidden">
      <img
        src="/hero/slide-4.jpg"
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-950/35 to-forest-950/15" />

      <div className="relative w-full section-pad">
        <div className="max-w-5xl mx-auto text-sand-50 px-2 sm:px-6 py-6 sm:py-10 md:px-12 md:py-14">
          <LocationHeader />
          <LocationGrid />
          <LocationFooter />
        </div>
      </div>
    </section>
  );
}

function LocationHeader() {
  return (
    <div className="text-center mb-10 md:mb-12">
      <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-wide">{FARM_LOCATION.name}</h2>
      <div className="flex items-center justify-center gap-4 mt-5 max-w-xs mx-auto">
        <span className="h-px flex-1 bg-gold-400/70" />
        <span className="text-gold-400 text-base" aria-hidden>
          ◆
        </span>
        <span className="h-px flex-1 bg-gold-400/70" />
      </div>
    </div>
  );
}

function LocationGrid() {
  return (
    <div className="grid md:grid-cols-2 md:divide-x md:divide-sand-50/20 gap-10 md:gap-0 items-start">
      <div className="md:pr-10 flex gap-4">
        <PinIcon />
        <div>
          <p className="text-xs uppercase tracking-widest text-gold-400 mb-3">Farm address</p>
          <address className="text-sm md:text-base leading-relaxed not-italic text-sand-100">
            {FARM_LOCATION.name}
            <br />
            {FARM_LOCATION.plusCode}, {FARM_LOCATION.line1}
            <br />
            {FARM_LOCATION.line2}
          </address>
          <a
            href={FARM_LOCATION.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-5 text-xs uppercase tracking-widest text-sand-50 border-b border-gold-400 pb-0.5 hover:text-gold-400"
          >
            Open in Google Maps
          </a>
        </div>
      </div>

      <div className="md:pl-10">
        <p className="text-xs uppercase tracking-widest text-gold-400 mb-3 text-center md:text-left">
          Getting here
        </p>
        <p className="font-mono text-sm text-sand-200 mb-5 text-center md:text-left">{FARM_LOCATION.plusCode}</p>
        <ul className="space-y-4">
          {AIRPORTS.map((line) => (
            <li key={line} className="flex gap-3 text-sm text-sand-100 leading-snug">
              <PlaneIcon />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function LocationFooter() {
  return (
    <div className="flex flex-col items-stretch sm:items-center sm:flex-row flex-wrap justify-center gap-4 sm:gap-5 mt-8 md:mt-12 pt-6 sm:pt-8 border-t border-sand-50/15 text-sm text-sand-100 text-center sm:text-left">
      <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
        <PhoneIcon />
        <span className="break-words">
          Telephone:{' '}
          <a href={`tel:${CONTACT.phoneE164}`} className="hover:text-gold-400">
            {CONTACT.phoneDisplay}
          </a>
        </span>
      </div>
      <span className="hidden sm:inline text-sand-200/35">|</span>
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 hover:text-[#5fe07a]"
      >
        <WhatsAppIcon className="w-5 h-5" />
        WhatsApp
      </a>
      <span className="hidden sm:inline text-sand-200/35">|</span>
      <a href={`mailto:${CONTACT.email}`} className="hover:text-gold-400 break-all sm:break-normal">
        {CONTACT.email}
      </a>
    </div>
  );
}