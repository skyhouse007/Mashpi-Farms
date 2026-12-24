import { normalizeCottageAmenities } from '../data/cottagesFallback';
import { COTTAGE_AMENITY_ICONS } from './cottageAmenityIcons';

type Props = {
  amenities?: string[];
  title?: string;
};

export function CottageAmenityBadges({ amenities, title = 'What this place offers' }: Props) {
  const labels = normalizeCottageAmenities(amenities);

  return (
    <section className="cottage-amenity-highlights" aria-labelledby="cottage-amenity-highlights-heading">
      <h3 id="cottage-amenity-highlights-heading" className="cottage-amenity-highlights__title">
        {title}
      </h3>
      <ul className="cottage-amenity-highlights__grid">
        {labels.map((label) => (
          <li key={label} className="cottage-amenity-highlight">
            <span className="cottage-amenity-highlight__icon" aria-hidden>
              {COTTAGE_AMENITY_ICONS[label]}
            </span>
            <span className="cottage-amenity-highlight__label">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}