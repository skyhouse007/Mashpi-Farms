import { FormEvent, useEffect, useState } from 'react';
import { CONTACT, whatsappHref } from '../data/contact';
import { MASHPI_OPEN_QUERY_EVENT } from '../utils/homeQuery';

function IndiaFlagIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 16" aria-hidden>
      <rect width="24" height="5.33" fill="#FF9933" />
      <rect y="5.33" width="24" height="5.33" fill="#fff" />
      <rect y="10.67" width="24" height="5.33" fill="#138808" />
      <circle cx="12" cy="8" r="2" fill="none" stroke="#000080" strokeWidth="0.6" />
    </svg>
  );
}

export function HomeQueryPanel() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onOpenRequest = () => {
      setOpen(true);
      setSubmitted(false);
    };
    window.addEventListener(MASHPI_OPEN_QUERY_EVENT, onOpenRequest);
    return () => window.removeEventListener(MASHPI_OPEN_QUERY_EVENT, onOpenRequest);
  }, []);

  const [dockAtTop, setDockAtTop] = useState(false);

  useEffect(() => {
    const section = document.getElementById('farm-experiences');
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setDockAtTop(Boolean(entry?.isIntersecting));
      },
      { rootMargin: '-8% 0px -35% 0px', threshold: 0 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    setOpen((v) => !v);
    if (submitted) setSubmitted(false);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    const fullPhone = digits.startsWith('91') ? `+${digits}` : `+91${digits}`;
    const text = [
      'Callback request — Mashpi Farms website',
      '',
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Phone: ${fullPhone}`,
      '',
      message.trim() || '(No message)',
    ].join('\n');

    window.open(whatsappHref(text), '_blank', 'noopener,noreferrer');
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  }

  return (
    <div
      className="home-query-widget"
      data-open={open || undefined}
      data-dock-top={dockAtTop || undefined}
    >
      {open && (
        <button
          type="button"
          className="home-query-widget__backdrop"
          aria-label="Close query form"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="home-query-widget__dock">
        {open && (
          <div
            id="home-query-panel"
            className="home-query-panel"
            role="dialog"
            aria-modal
            aria-labelledby="home-query-title"
          >
            <div className="home-query-panel__card">
              <h2 id="home-query-title" className="home-query-panel__title font-display">
                Get in touch with us
              </h2>

              {submitted ? (
                <p className="home-query-panel__success text-forest-700 text-center text-base leading-relaxed py-6">
                  Thank you — we&apos;ve opened WhatsApp with your details so our team can reach you. You can also call{' '}
                  <a href={`tel:${CONTACT.phoneE164}`} className="text-forest-950 underline underline-offset-2">
                    {CONTACT.phoneDisplay}
                  </a>
                  .
                </p>
              ) : (
                <form className="home-query-panel__form" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Enter Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="home-query-field"
                  />
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    placeholder="Enter Your Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="home-query-field"
                  />
                  <PhoneField phone={phone} onPhoneChange={setPhone} />
                  <textarea
                    name="message"
                    rows={4}
                    placeholder="Enter Your Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="home-query-field home-query-field--textarea resize-y min-h-[6.5rem]"
                  />
                  <button type="submit" className="home-query-panel__submit">
                    Request callback
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        <span className="home-query-widget__tabs" role="presentation">
          <button
            type="button"
            className="home-query-widget__chevron"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={open ? 'home-query-panel' : undefined}
            aria-label={open ? 'Close query form' : 'Open query form'}
          >
            <span className="home-query-widget__chevron-mark" aria-hidden>
              {open ? '<' : '>'}
            </span>
          </button>
          <button
            type="button"
            className="home-query-widget__label"
            onClick={toggle}
            aria-expanded={open}
            aria-label={open ? 'Close query form' : 'Open query form'}
          >
            <span className="home-query-widget__label-text" aria-hidden>
              {'Query'.split('').map((letter, index) => (
                <span key={`${letter}-${index}`} className="home-query-widget__label-letter">
                  {letter}
                </span>
              ))}
            </span>
          </button>
        </span>
      </div>
    </div>
  );
}

function PhoneField({ phone, onPhoneChange }: { phone: string; onPhoneChange: (v: string) => void }) {
  return (
    <div className="home-query-phone">
      <div className="home-query-phone__prefix" aria-label="Country code India +91">
        <IndiaFlagIcon className="w-6 h-4 shrink-0 rounded-sm" />
        <span className="text-sm text-forest-800 font-normal tabular-nums">+91</span>
        <svg className="w-3 h-3 text-forest-500 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <input
        type="tel"
        name="phone"
        required
        autoComplete="tel-national"
        inputMode="numeric"
        placeholder="Enter Your Phone"
        value={phone}
        onChange={(e) => onPhoneChange(e.target.value)}
        className="home-query-phone__input"
      />
    </div>
  );
}