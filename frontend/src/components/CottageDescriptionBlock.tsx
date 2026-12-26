import type { Cottage } from '../types';
import { cottageProseText } from '../data/cottagesFallback';
import { cottageMetaSpecFields } from './CottageDetailMeta';

type Props = {
  cottage: Pick<
    Cottage,
    'name' | 'description' | 'longDescription' | 'maxGuests' | 'bedrooms' | 'slug' | 'areaSqFt'
  >;
};

export function CottageDescriptionBlock({ cottage }: Props) {
  const text = cottageProseText(cottage.longDescription || cottage.description || '');
  const specFields = cottageMetaSpecFields(cottage);

  if (!text) return null;

  return (
    <section className="cottage-description-block" aria-labelledby="cottage-description-heading">
      <h2 id="cottage-description-heading" className="sr-only">
        About this stay
      </h2>
      <div className="cottage-description-block__layout">
        <div className="cottage-description-block__prose">
          <p className="cottage-description-block__text">{text}</p>
        </div>
        <dl className="cottage-description-block__specs" aria-label="Cottage details">
          {specFields.map((field) => (
            <div key={field.label} className="cottage-description-block__spec">
              <dt className="cottage-description-block__spec-label">{field.label}</dt>
              <dd className="cottage-description-block__spec-value">{field.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}