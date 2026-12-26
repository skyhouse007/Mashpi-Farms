import { useState } from 'react';
import { cottageGalleryPaths } from '../data/cottagesFallback';
import {
  cottagePropertyAmenityPreviewLabels,
  cottagePropertyAmenityTotalCount,
} from '../data/cottagePropertyAmenities';
import type { Cottage } from '../types';
import { CottagePropertyAmenityIcon } from './CottagePropertyAmenityIcon';
import { CottagePropertyAmenitiesModal } from './CottagePropertyAmenitiesModal';
import { SiteImage } from './SiteMedia';

const COLLAPSED_COUNT = 10;

type Props = {
  cottage?: Pick<Cottage, 'name' | 'heroImage' | 'gallery'>;
};

export function CottagePropertyAmenities({ cottage }: Props) {
  const labels = cottagePropertyAmenityPreviewLabels();
  const totalCount = cottagePropertyAmenityTotalCount();
  const [modalOpen, setModalOpen] = useState(false);
  const visible = labels.slice(0, COLLAPSED_COUNT);
  const gallery = cottage ? cottageGalleryPaths(cottage) : [];
  const backdropImage = gallery[1] ?? gallery[0];
  const imageAlt = cottage?.name ? `${cottage.name} at Mashpi Farms` : 'Cottage interior';

  return (
    <section
      className="cottage-amenity-highlights cottage-amenity-highlights--card-overlay"
      aria-labelledby="cottage-property-amenities-heading"
    >
      <div className="cottage-amenity-highlights__inner">
        <div className="cottage-amenity-highlights__stage">
          {backdropImage ? (
            <figure className="cottage-amenity-highlights__backdrop" aria-hidden>
              <SiteImage
                src={backdropImage}
                alt=""
                className="cottage-amenity-highlights__backdrop-image"
                loading="lazy"
                decoding="async"
              />
            </figure>
          ) : null}

          <div className="cottage-amenity-highlights__card">
            <h2 id="cottage-property-amenities-heading" className="cottage-amenity-highlights__title">
              Amenities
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
          </div>
          <span className="sr-only">{imageAlt}</span>
        </div>
      </div>
      <CottagePropertyAmenitiesModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}