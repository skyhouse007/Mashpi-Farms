import { MASHPI_BONFIRE_PRIMARY } from './mashpiBonfireImages';
import { MASHPI_FARM_PRIMARY } from './mashpiFarmImages';
import { MASHPI_GARDEN_PRIMARY } from './mashpiGardenImages';
import { MASHPI_GROVE_PRIMARY } from './mashpiGroveImages';
import { MASHPI_POULTRY_PRIMARY } from './mashpiPoultryImages';
import { MASHPI_POND_PRIMARY } from './mashpiPondImages';
import { MASHPI_POOL_PRIMARY } from './mashpiPoolImages';
import { canonicalCottageGalleryPath } from './cottageGalleryDedupe';
import { resolveHomeGalleryPhotos } from './homePhotos';
import { MASHPI_RESORT_PUBLISHED_STILLS } from './mashpiResortImages';
import { isMashpiExcludedImageSrc } from './mashpiExcludedSiteImages';
import { mashpiGradedSrc, withMashpiGraded } from './mashpiGradedSrc';

export type MashpiViewerPhoto = {
  src: string;
  alt: string;
  thumbSrc?: string;
  width?: number;
  height?: number;
};

function dedupeByGradedSrc(items: { src: string; alt: string }[]): { src: string; alt: string }[] {
  const seen = new Set<string>();
  const out: { src: string; alt: string }[] = [];
  for (const item of items) {
    if (isMashpiExcludedImageSrc(item.src)) continue;
    const key = mashpiGradedSrc(item.src);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function withoutExcludedViewerPhotos(photos: MashpiViewerPhoto[]): MashpiViewerPhoto[] {
  return photos.filter((p) => !isMashpiExcludedImageSrc(p.src) && !isMashpiExcludedImageSrc(p.thumbSrc ?? ''));
}

export function viewerPhotoIdentityKey(src: string): string {
  const path = canonicalCottageGalleryPath(mashpiGradedSrc(src));
  const dji = path.match(/Photo_(\d+)_DJI/);
  if (dji) return `dji:${dji[1]}`;
  const base = path.split('/').pop()?.split('?')[0]?.toLowerCase() ?? path;
  return `file:${base}`;
}

function dedupeViewerPhotos(photos: MashpiViewerPhoto[]): MashpiViewerPhoto[] {
  const seen = new Set<string>();
  const out: MashpiViewerPhoto[] = [];
  for (const photo of photos) {
    if (!photo.src?.trim()) continue;
    const key = viewerPhotoIdentityKey(photo.src);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(photo);
  }
  return out;
}

/** Hero + thumb strip on `/resort` — curated graded grounds stills. */
export const MASHPI_RESORT_VIEWER_PHOTOS: MashpiViewerPhoto[] = withoutExcludedViewerPhotos(
  withMashpiGraded(MASHPI_RESORT_PUBLISHED_STILLS),
);

/** Home `#property-gallery`: brand/C API gallery plus resort stills (deduped). */
export function buildHomePropertyViewerPhotos(
  homeGallery?: { src: string; alt: string }[] | null,
): MashpiViewerPhoto[] {
  const home = resolveHomeGalleryPhotos(homeGallery).map(({ src, alt }) => ({ src, alt }));
  const combined: MashpiViewerPhoto[] = withMashpiGraded([
    ...home,
    ...MASHPI_RESORT_PUBLISHED_STILLS,
  ]);
  return withoutExcludedViewerPhotos(dedupeViewerPhotos(combined));
}

export const MASHPI_HOME_VIEWER_PHOTOS: MashpiViewerPhoto[] = buildHomePropertyViewerPhotos();

/** Themed sliders + lightbox on `/resort` (PRIMARY cards only — no extras or drone strip). */
export const MASHPI_THEME_LIGHTBOX_PHOTOS: MashpiViewerPhoto[] = withoutExcludedViewerPhotos(
  withMashpiGraded(
  dedupeByGradedSrc([
    ...MASHPI_RESORT_PUBLISHED_STILLS,
    ...MASHPI_POOL_PRIMARY.map(({ src, alt }) => ({ src, alt })),
    ...MASHPI_POND_PRIMARY.map(({ src, alt }) => ({ src, alt })),
    ...MASHPI_BONFIRE_PRIMARY.map(({ src, alt }) => ({ src, alt })),
    ...MASHPI_GARDEN_PRIMARY.map(({ src, alt }) => ({ src, alt })),
    ...MASHPI_FARM_PRIMARY.map(({ src, alt }) => ({ src, alt })),
    ...MASHPI_POULTRY_PRIMARY.map(({ src, alt }) => ({ src, alt })),
    ...MASHPI_GROVE_PRIMARY.map(({ src, alt }) => ({ src, alt })),
  ]),
  ),
);