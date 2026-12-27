import catalog from '../../public/images/mashpi/gallery-catalog.json';
import { isMashpiExcludedImageSrc } from './mashpiExcludedSiteImages';

export type MashpiResortGalleryItem = {
  src: string;
  thumbSrc: string;
  alt: string;
  category: string;
  width: number;
  height: number;
  aspectRatio: number;
  flagged?: boolean;
};

const THUMB_DISPLAY_W = 144;

function itemToPhoto(entry: (typeof catalog.items)[number]): MashpiResortGalleryItem {
  const thumbSrc = entry.thumbSrc ?? entry.src;
  return {
    src: entry.src,
    thumbSrc,
    alt: entry.alt,
    category: entry.category,
    width: entry.width,
    height: entry.height,
    aspectRatio: entry.aspectRatio,
    flagged: entry.flagged,
  };
}

/** Drive archive aerials (`raw/gallery/`) — excludes auto-flagged review items. */
export const MASHPI_AERIAL_GALLERY: MashpiResortGalleryItem[] = catalog.items
  .filter(
    (i) =>
      i.category === 'gallery' &&
      !i.flagged &&
      !isMashpiExcludedImageSrc(i.src) &&
      !(i.thumbSrc && isMashpiExcludedImageSrc(i.thumbSrc)),
  )
  .map(itemToPhoto);

/** Thumbnail strip dimensions (h-20 w-28 / sm:h-24 sm:w-36) — avoids CLS. */
export function mashpiThumbDimensions(photo: MashpiResortGalleryItem) {
  const displayW = THUMB_DISPLAY_W;
  const displayH = Math.max(1, Math.round((displayW * photo.height) / photo.width));
  return { width: displayW, height: displayH };
}

export const MASHPI_AERIAL_STRIP_PHOTOS = MASHPI_AERIAL_GALLERY.map(({ src, thumbSrc, alt, width, height }) => ({
  src,
  thumbSrc,
  alt,
  width,
  height,
}));