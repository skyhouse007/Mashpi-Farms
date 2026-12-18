import { cottageGalleryPaths } from '../data/cottagesFallback';
import type { Cottage } from '../types';
import { CottageDetailSlideshow } from './CottageDetailSlideshow';

type Props = {
  cottage: Pick<Cottage, 'name' | 'heroImage' | 'gallery'>;
};

export function CottageDetailGallery({ cottage }: Props) {
  const photos = cottageGalleryPaths(cottage);
  if (photos.length === 0) return null;

  const slides = photos.map((src, index) => ({
    src,
    alt: index === 0 ? `${cottage.name} at Mashpi Farms` : '',
  }));

  return (
    <div className="cottage-detail-content__gallery">
      <h2 className="reservations-rate-row__heading mb-4 sm:mb-6">Gallery</h2>
      <CottageDetailSlideshow slides={slides} ariaLabel={`${cottage.name} photo gallery`} />
    </div>
  );
}