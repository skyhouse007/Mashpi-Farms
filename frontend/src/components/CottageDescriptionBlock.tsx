import type { Cottage } from '../types';
import { cottageDisplayName, cottageProseText } from '../data/cottagesFallback';
import { cottageMetaSpecFields } from './CottageDetailMeta';

type Props = {
  cottage: Pick<
    Cottage,
    'name' | 'nameKannada' | 'description' | 'longDescription' | 'maxGuests' | 'bedrooms' | 'slug' | 'areaSqFt'
  >;
};

export function CottageDescriptionBlock({ cottage }: Props) {
  const text = cottageProseText(cottage.longDescription || cottage.description || '');
  const specFields = cottageMetaSpecFields(cottage);
  const displayName = cottageDisplayName(cottage);

  return (
    <section className="cottage-description-block" aria-labelledby="cottage-detail-hero-title">
      <div className="cottage-description-block__layout">
        <header className="cottage-description-block__heading cottage-detail-shell__heading">
          <h1 id="cottage-detail-hero-title" className="cottage-detail-hero-grid__title m-0">
            <span className="cottage-detail-hero-grid__title-name">{displayName}</span>
          </h1>
        </header>
        {text ? (
          <div className="cottage-description-block__prose">
            <p className="cottage-description-block__text">{text}</p>
          </div>
        ) : null}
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