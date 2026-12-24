import { useState } from 'react';
import {
  cottagePropertyAmenityPreviewLabels,
  cottagePropertyAmenityTotalCount,
} from '../data/cottagePropertyAmenities';
import { CottagePropertyAmenityIcon } from './CottagePropertyAmenityIcon';
import { CottagePropertyAmenitiesModal } from './CottagePropertyAmenitiesModal';

const COLLAPSED_COUNT = 10;

export function CottagePropertyAmenities() {
  const labels = cottagePropertyAmenityPreviewLabels();
  const totalCount = cottagePropertyAmenityTotalCount();
  const [modalOpen, setModalOpen] = useState(false);
  const visible = labels.slice(0, COLLAPSED_COUNT);

  return (
    <section className="cottage-amenity-highlights" aria-labelledby="cottage-property-amenities-heading">
      <h2 id="cottage-property-amenities-heading" className="cottage-amenity-highlights__title">
        What this place offers
      </h2>
      <ul className="cottage-amenity-highlights__grid">
        {visible.map((label) => (
          <li key={label} className="cottage-amenity-highlight">
            <span className="cottage-amenity-highlight__icon" aria-hidden>
              <CottagePropertyAmenityIcon label={label} />
            </span>
            <span className="cottage-amenity-highlight__label">{label}</span>
          </li>
        ))}
      </ul>
      {totalCount > COLLAPSED_COUNT ? (
        <button type="button" className="cottage-property-amenities__show-all" onClick={() => setModalOpen(true)}>
          Show all {totalCount} amenities
        </button>
      ) : null}
      <CottagePropertyAmenitiesModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}