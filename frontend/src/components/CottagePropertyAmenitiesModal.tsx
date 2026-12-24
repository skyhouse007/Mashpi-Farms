import { Ban } from 'lucide-react';
import { COTTAGE_PROPERTY_AMENITY_SECTIONS } from '../data/cottagePropertyAmenities';
import { CottagePropertyAmenityIcon } from './CottagePropertyAmenityIcon';
import { CottageDetailModal } from './CottageDetailModal';
import { MashpiIcon } from './ui/MashpiIcon';

type Props = {
  open: boolean;
  onClose: () => void;
};

export function CottagePropertyAmenitiesModal({ open, onClose }: Props) {
  return (
    <CottageDetailModal
      open={open}
      onClose={onClose}
      title="What this place offers"
      titleId="cottage-amenities-modal-title"
    >
      {COTTAGE_PROPERTY_AMENITY_SECTIONS.map((section) => (
        <section key={section.title} className="cottage-amenities-modal__section" aria-label={section.title}>
          <h3 className="cottage-amenities-modal__section-title">{section.title}</h3>
          <ul className="cottage-amenities-modal__list">
            {section.items.map((item) => (
              <li
                key={item.id}
                className={
                  item.unavailable
                    ? 'cottage-amenities-modal__item cottage-amenities-modal__item--unavailable'
                    : 'cottage-amenities-modal__item'
                }
              >
                <span className="cottage-amenities-modal__item-icon" aria-hidden>
                  {item.unavailable ? (
                    <MashpiIcon icon={Ban} />
                  ) : (
                    <CottagePropertyAmenityIcon label={item.label} amenityId={item.id} />
                  )}
                </span>
                <div className="cottage-amenities-modal__item-text">
                  <span className="cottage-amenities-modal__item-label">
                    {item.unavailable ? (
                      <>
                        <span className="cottage-amenities-modal__unavailable-prefix">Unavailable: </span>
                        <span className="cottage-amenities-modal__unavailable-name">{item.label}</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </span>
                  {item.detail ? <span className="cottage-amenities-modal__item-detail">{item.detail}</span> : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </CottageDetailModal>
  );
}