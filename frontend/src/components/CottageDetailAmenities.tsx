import { cottageAmenitySlides } from '../data/cottagesFallback';
import type { Cottage } from '../types';
import { CottageDetailSlideshow } from './CottageDetailSlideshow';

type Props = {
  cottage: Pick<Cottage, 'heroImage' | 'gallery'>;
};

export function CottageDetailAmenities({ cottage }: Props) {
  const slides = cottageAmenitySlides(cottage);

  return (
    <div className="cottage-detail-content__amenities">
      <h2 className="cottage-faq-section__title mb-4 sm:mb-6">Amenities</h2>
      <CottageDetailSlideshow slides={slides} ariaLabel="Cottage amenities" captionPlacement="below" />
    </div>
  );
}