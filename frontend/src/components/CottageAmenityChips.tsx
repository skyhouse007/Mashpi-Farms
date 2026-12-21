import { normalizeCottageAmenities } from '../data/cottagesFallback';
import { COTTAGE_AMENITY_ICONS } from './cottageAmenityIcons';

type Props = {
  amenities?: string[];
};

export function CottageAmenityChips({ amenities }: Props) {
  const labels = normalizeCottageAmenities(amenities);

  return (
    <ul className="cottage-amenity-chips" aria-label="Cottage amenities">
      {labels.map((label) => (
        <li key={label}>
          <span className="cottage-amenity-chip">
            <span className="cottage-amenity-chip__icon">{COTTAGE_AMENITY_ICONS[label]}</span>
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}