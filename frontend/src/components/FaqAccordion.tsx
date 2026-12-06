import { useState } from 'react';
import type { Faq } from '../types';

export function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const sorted = [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [openId, setOpenId] = useState<string | null>(sorted[0]?._id ?? '0');

  if (!sorted.length) return null;

  return (
    <div className="divide-y divide-forest-800/10 border border-forest-800/10 bg-white">
      {sorted.map((faq, i) => {
        const id = faq._id ?? String(i);
        const open = openId === id;
        return (
          <div key={id}>
            <button
              type="button"
              className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-sand-50 transition"
              onClick={() => setOpenId(open ? null : id)}
              aria-expanded={open}
            >
              <span className="font-medium text-forest-900">{faq.question}</span>
              <span className="text-gold-500 text-xl shrink-0">{open ? '−' : '+'}</span>
            </button>
            {open && (
              <div className="px-6 pb-5 text-forest-700/90 text-sm leading-relaxed">{faq.answer}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}