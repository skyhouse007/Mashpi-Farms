import { useState } from 'react';
import type { Cottage } from '../types';
import { cottageProseText } from '../data/cottagesFallback';

type Props = {
  cottage: Pick<Cottage, 'name' | 'description' | 'longDescription'>;
};

const PREVIEW_CHARS = 320;

export function CottageDescriptionBlock({ cottage }: Props) {
  const text = cottageProseText(cottage.longDescription || cottage.description || '');
  const [expanded, setExpanded] = useState(false);
  const needsToggle = text.length > PREVIEW_CHARS;
  const visible = expanded || !needsToggle ? text : `${text.slice(0, PREVIEW_CHARS).trim()}…`;

  if (!text) return null;

  return (
    <section className="cottage-description-block" aria-labelledby="cottage-description-heading">
      <h2 id="cottage-description-heading" className="sr-only">
        About this stay
      </h2>
      <p className="cottage-description-block__text">{visible}</p>
      {needsToggle && !expanded ? (
        <button type="button" className="cottage-description-block__more" onClick={() => setExpanded(true)}>
          Show more
        </button>
      ) : null}
    </section>
  );
}