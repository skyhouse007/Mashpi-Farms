import { MASHPI_BONFIRE_PRIMARY } from './mashpiBonfireImages';
import { MASHPI_FARM_PRIMARY } from './mashpiFarmImages';
import { MASHPI_GARDEN_PRIMARY } from './mashpiGardenImages';
import { MASHPI_GROVE_PRIMARY } from './mashpiGroveImages';
import { MASHPI_POULTRY_PRIMARY } from './mashpiPoultryImages';
import { MASHPI_POND_PRIMARY } from './mashpiPondImages';
import { MASHPI_POOL_PRIMARY } from './mashpiPoolImages';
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

/** Hero + thumb strip on home and `/resort` — core grounds stills only. */
export const MASHPI_RESORT_VIEWER_PHOTOS: MashpiViewerPhoto[] = withoutExcludedViewerPhotos(
  withMashpiGraded(MASHPI_RESORT_PUBLISHED_STILLS),
);

export const MASHPI_HOME_VIEWER_PHOTOS: MashpiViewerPhoto[] = MASHPI_RESORT_VIEWER_PHOTOS;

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