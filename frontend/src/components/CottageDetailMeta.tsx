import {
  COTTAGE_LOCATION_SUBTITLE,
  cottageAreaSqFt,
  cottageBedrooms,
  formatCottageAreaSqFt,
} from '../data/cottagesFallback';
import type { Cottage } from '../types';

type Props = {
  cottage: Pick<Cottage, 'maxGuests' | 'bedrooms' | 'slug' | 'areaSqFt'>;
  className?: string;
};

export type CottageMetaSpecField = { label: string; value: string };

export function cottageMetaSpecFields(
  cottage: Pick<Cottage, 'maxGuests' | 'bedrooms' | 'slug' | 'areaSqFt'>,
): CottageMetaSpecField[] {
  const bedrooms = cottageBedrooms(cottage);
  const fields: CottageMetaSpecField[] = [
    { label: 'Stay type', value: COTTAGE_LOCATION_SUBTITLE },
    { label: 'Guests', value: `${cottage.maxGuests} guests` },
    {
      label: 'Bedrooms',
      value: `${bedrooms} bedroom${bedrooms > 1 ? 's' : ''}`,
    },
    { label: 'Beds', value: `${bedrooms} bed${bedrooms > 1 ? 's' : ''}` },
    { label: 'Bathrooms', value: '1 bathroom' },
  ];
  const sqFt = cottageAreaSqFt(cottage);
  if (sqFt != null) {
    fields.push({ label: 'Area', value: formatCottageAreaSqFt(sqFt) });
  }
  return fields;
}

export function cottageMetaStatParts(cottage: Pick<Cottage, 'maxGuests' | 'bedrooms' | 'slug' | 'areaSqFt'>) {
  const bedrooms = cottageBedrooms(cottage);
  const parts = [
    `${cottage.maxGuests} guests`,
    `${bedrooms} bedroom${bedrooms > 1 ? 's' : ''}`,
    `${bedrooms} bed${bedrooms > 1 ? 's' : ''}`,
    '1 bathroom',
  ];
  const sqFt = cottageAreaSqFt(cottage);
  if (sqFt != null) {
    parts.push(formatCottageAreaSqFt(sqFt));
  }
  return parts;
}

/** “Entire cottage · 2 guests · …” for inline use beside the cottage name. */
export function cottageMetaSummaryLine(cottage: Pick<Cottage, 'maxGuests' | 'bedrooms' | 'slug' | 'areaSqFt'>) {
  return [COTTAGE_LOCATION_SUBTITLE, ...cottageMetaStatParts(cottage)].join(' · ');
}

export function CottageDetailMeta({ cottage, className = '' }: Props) {
  const heroSheet = className.includes('cottage-detail-meta--hero-sheet');
  const heroLine = [COTTAGE_LOCATION_SUBTITLE, ...cottageMetaStatParts(cottage)].join(' · ');

  if (heroSheet) {
    return (
      <header className={`cottage-detail-meta${className ? ` ${className}` : ''}`}>
        <p className="cottage-detail-meta__hero-line">{heroLine}</p>
      </header>
    );
  }

  return (
    <header className={`cottage-detail-meta${className ? ` ${className}` : ''}`}>
      <h2 className="cottage-detail-meta__subtitle">{COTTAGE_LOCATION_SUBTITLE}</h2>
      <ul className="cottage-detail-meta__stats">
        {cottageMetaStatParts(cottage).map((part) => (
          <li key={part}>{part}</li>
        ))}
      </ul>
    </header>
  );
}