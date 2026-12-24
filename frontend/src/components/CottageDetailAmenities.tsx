import { cottageAmenitySlides } from '../data/cottagesFallback';
import type { Cottage } from '../types';
import { CottageDetailSlideshow } from './CottageDetailSlideshow';

type Props = {
  cottage: Pick<Cottage, 'heroImage' | 'gallery'>;
};

export function CottageDetailAmenities({ cottage }: Props) {
  const slides = cottageAmenitySlides(cottage);

  return (
    <div id="amenities" className="cottage-detail-content__amenities scroll-mt-28">
      <h2 className="cottage-faq-section__title mb-4 sm:mb-6">Farm experiences</h2>
      <CottageDetailSlideshow slides={slides} ariaLabel="Cottage amenities" captionPlacement="below" />
    </div>
  );
}