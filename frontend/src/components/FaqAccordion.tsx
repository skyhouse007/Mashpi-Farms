import { useState } from 'react';
import type { Faq } from '../types';

type Props = {
  faqs: Faq[];
  layout?: 'stack' | 'two-column';
};

function FaqColumn({
  items,
  openId,
  onToggle,
  startIndex,
}: {
  items: Faq[];
  openId: string | null;
  onToggle: (id: string) => void;
  startIndex: number;
}) {
  return (
    <div className="cottage-faq-column">
      {items.map((faq, i) => {
        const id = faq._id ?? String(startIndex + i);
        const open = openId === id;
        return (
          <div key={id} className="cottage-faq-item">
            <button
              type="button"
              className="cottage-faq-item__trigger"
              onClick={() => onToggle(open ? '' : id)}
              aria-expanded={open}
            >
              <span className="cottage-faq-item__question">{faq.question}</span>
              <span className={`cottage-faq-item__chevron${open ? ' cottage-faq-item__chevron--open' : ''}`} aria-hidden>
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            </button>
            {open && <div className="cottage-faq-item__answer">{faq.answer}</div>}
          </div>
        );
      })}
    </div>
  );
}

export function FaqAccordion({ faqs, layout = 'two-column' }: Props) {
  const sorted = [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [openId, setOpenId] = useState<string | null>(null);

  if (!sorted.length) return null;

  if (layout === 'stack') {
    return (
      <FaqColumn
        items={sorted}
        openId={openId}
        onToggle={(id) => setOpenId(id || null)}
        startIndex={0}
      />
    );
  }

  const splitAt = Math.ceil(sorted.length / 2);
  const left = sorted.slice(0, splitAt);
  const right = sorted.slice(splitAt);

  return (
    <div className="cottage-faq-columns">
      <FaqColumn items={left} openId={openId} onToggle={(id) => setOpenId(id || null)} startIndex={0} />
      {right.length > 0 && (
        <FaqColumn items={right} openId={openId} onToggle={(id) => setOpenId(id || null)} startIndex={splitAt} />
      )}
    </div>
  );
}