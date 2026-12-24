import type { ReactNode } from 'react';
import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Cottage } from '../types';
import { formatCheckTimeAirbnb } from '../lib/formatCheckTime';
import { CottageThingsToKnowModals, type ThingsToKnowModalId } from './CottageThingsToKnowModals';

type Props = {
  cottage: Cottage;
  className?: string;
};

type ThingsCard = {
  id: string;
  icon: ReactNode;
  heading: string;
  text: string;
  modal: ThingsToKnowModalId | null;
};

function ThingsEmojiIcon({ glyph }: { glyph: string }) {
  return (
    <span className="cottage-things-to-know__emoji" aria-hidden>
      {glyph}
    </span>
  );
}

function ThingsSafetyIcon() {
  return (
    <span className="cottage-things-to-know__safety-badge" aria-hidden>
      <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={2.25} />
    </span>
  );
}

export function CottageThingsToKnow({ cottage, className = '' }: Props) {
  const [openModal, setOpenModal] = useState<ThingsToKnowModalId | null>(null);
  const checkOut = formatCheckTimeAirbnb(cottage.checkOutTime || '11:00');
  const checkIn = formatCheckTimeAirbnb(cottage.checkInTime || '14:00');

  const items: ThingsCard[] = [
    {
      id: 'check-in',
      icon: <ThingsEmojiIcon glyph="🚪" />,
      heading: `Check-in: ${checkIn}`,
      text: `Check out before ${checkOut}, on-site Mashpi team for check-in.`,
      modal: null,
    },
    {
      id: 'house-rules',
      icon: <ThingsEmojiIcon glyph="📋" />,
      heading: 'House rules',
      text: 'Review these details for a smooth stay.',
      modal: 'house-rules',
    },
    {
      id: 'safety',
      icon: <ThingsSafetyIcon />,
      heading: 'Safety & property',
      text: 'No smoke alarm, no carbon monoxide alarm, exterior security cameras on property.',
      modal: 'safety',
    },
    {
      id: 'cancellation',
      icon: <ThingsEmojiIcon glyph="📅" />,
      heading:
        'Cancel 15+ days before arrival for an 18% fee. Within 24 hours of arrival, the full amount is charged.',
      text: 'Review Mashpi\u2019s full policy for details.',
      modal: 'cancellation',
    },
  ];

  return (
    <section
      className={`cottage-things-to-know${className ? ` ${className}` : ''}`}
      aria-labelledby="cottage-things-heading"
    >
      <h2 id="cottage-things-heading" className="cottage-things-to-know__title">
        Things to know
      </h2>
      <div className="cottage-things-to-know__grid">
        {items.map((item) => (
          <div key={item.id} className="cottage-things-to-know__card">
            <div className="cottage-things-to-know__icon">{item.icon}</div>
            <h3 className="cottage-things-to-know__heading">{item.heading}</h3>
            <p className="cottage-things-to-know__text">{item.text}</p>
            {item.modal ? (
              <button type="button" className="cottage-things-to-know__more" onClick={() => setOpenModal(item.modal)}>
                Show more
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <CottageThingsToKnowModals openId={openModal} onClose={() => setOpenModal(null)} cottage={cottage} />
    </section>
  );
}