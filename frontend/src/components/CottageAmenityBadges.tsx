import { COTTAGE_AMENITIES, normalizeCottageAmenities } from '../data/cottagesFallback';
import { COTTAGE_AMENITY_ICONS, type AmenityLabel } from './cottageAmenityIcons';

const AMENITY_HIGHLIGHTS: Record<AmenityLabel, { title: string; detail: string }> = {
  'Farm animal tour': {
    title: 'Farm animal tour',
    detail: 'Meet ducks, cows & homestead animals',
  },
  'Swimming pool': {
    title: 'Outdoor swimming pool',
    detail: 'Estate pool access for guests',
  },
  '5 acres farm tour': {
    title: '5 acres farm tour',
    detail: 'Walk the regenerative homestead',
  },
  'Walking trails': {
    title: 'Walking trails',
    detail: 'Nature paths across the estate',
  },
  Bonfire: {
    title: 'Bonfire',
    detail: 'Evening fire pits on request',
  },
};

type Props = {
  amenities?: string[];
  title?: string;
};

export function CottageAmenityBadges({ amenities, title = 'Property highlights' }: Props) {
  const labels = normalizeCottageAmenities(amenities);

  return (
    <section className="cottage-amenity-highlights" aria-labelledby="cottage-amenity-highlights-heading">
      <h3 id="cottage-amenity-highlights-heading" className="cottage-amenity-highlights__title">
        {title}
      </h3>
      <ul className="cottage-amenity-highlights__grid">
        {labels.map((label) => {
          const copy = AMENITY_HIGHLIGHTS[label];
          return (
            <li key={label}>
              <div className="cottage-amenity-highlight">
                <span className="cottage-amenity-highlight__icon-wrap">{COTTAGE_AMENITY_ICONS[label]}</span>
                <span className="cottage-amenity-highlight__body">
                  <span className="cottage-amenity-highlight__label">{copy.title}</span>
                  <span className="cottage-amenity-highlight__detail">{copy.detail}</span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}