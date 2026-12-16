import { FormEvent, useId, useState } from 'react';
import { CONTACT, whatsappHref } from '../data/contact';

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

type Props = {
  title?: string;
  defaultMessage?: string;
  topicLabel?: string;
};

export function MashpiInlineQueryForm({
  title = 'Get in touch with us',
  defaultMessage = '',
  topicLabel = 'Callback request',
}: Props) {
  const titleId = useId();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(defaultMessage);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    const fullPhone = digits.startsWith('91') ? `+${digits}` : `+91${digits}`;
    const text = [
      `${topicLabel} — Mashpi Farms website`,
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
    setMessage(defaultMessage);
  }

  return (
    <div className="home-showcase-video__inline-form-card home-query-panel__card mx-auto mt-8 w-full max-w-md text-left shadow-lg">
      <h2 id={titleId} className="home-query-panel__title font-display">
        {title}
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
        <form className="home-query-panel__form" onSubmit={handleSubmit} aria-labelledby={titleId}>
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
  );
}