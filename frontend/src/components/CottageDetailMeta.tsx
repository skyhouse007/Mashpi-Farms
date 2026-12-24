import { COTTAGE_LOCATION_SUBTITLE } from '../data/cottagesFallback';
import type { Cottage } from '../types';

type Props = {
  cottage: Pick<Cottage, 'maxGuests' | 'bedrooms'>;
  className?: string;
};

function cottageMetaStatParts(cottage: Pick<Cottage, 'maxGuests' | 'bedrooms'>) {
  return [
    `${cottage.maxGuests} guests`,
    `${cottage.bedrooms} bedroom${cottage.bedrooms > 1 ? 's' : ''}`,
    `${cottage.bedrooms} bed${cottage.bedrooms > 1 ? 's' : ''}`,
    '1 bathroom',
  ];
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