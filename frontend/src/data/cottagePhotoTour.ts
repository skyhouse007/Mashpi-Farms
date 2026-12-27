import type { CottagePhotoTourCategory } from '../types';

export type CottagePhotoTourSection = {
  id: string;
  title: string;
  photoPaths: string[];
  coverImage?: string;
};

type SectionDef = {
  id: string;
  title: string;
  /** Match gallery paths by filename (e.g. mauna-01.jpg). */
  filenames: string[];
};

const MAUNA_SECTIONS: SectionDef[] = [
  { id: 'living', title: 'Living room', filenames: ['mauna-01.jpg', 'mauna-02.jpg', 'mauna-03.jpg', 'mauna-04.jpg'] },
  { id: 'kitchen', title: 'Full kitchen', filenames: ['mauna-05.jpg'] },
  { id: 'bedroom', title: 'Bedroom', filenames: ['mauna-06.jpg'] },
  { id: 'bathroom', title: 'Full bathroom', filenames: ['mauna-07.jpg'] },
  { id: 'exterior', title: 'Exterior', filenames: ['mauna-08.jpg', 'mauna-09.jpg'] },
];

const TEJASVI_SECTIONS: SectionDef[] = [
  { id: 'living', title: 'Living room', filenames: ['tejasvi-01.jpg'] },
  { id: 'bedroom', title: 'Bedroom', filenames: ['tejasvi-02.jpg'] },
];

const TOUR_SECTIONS_BY_SLUG: Record<string, SectionDef[]> = {
  'lake-house': MAUNA_SECTIONS,
  'canopy-villa': TEJASVI_SECTIONS,
};

function pathBasename(src: string): string {
  const segment = src.split('/').pop() ?? src;
  return segment.split('?')[0] ?? segment;
}

function resolveSections(defs: SectionDef[], galleryPhotos: string[]): CottagePhotoTourSection[] {
  const byFile = new Map<string, string>();
  for (const path of galleryPhotos) {
    byFile.set(pathBasename(path), path);
  }

  const used = new Set<string>();
  const sections: CottagePhotoTourSection[] = [];

  for (const def of defs) {
    const photoPaths: string[] = [];
    for (const file of def.filenames) {
      const path = byFile.get(file);
      if (path) {
        photoPaths.push(path);
        used.add(path);
      }
    }
    if (photoPaths.length) {
      sections.push({ id: def.id, title: def.title, photoPaths });
    }
  }

  const extra = galleryPhotos.filter((p) => !used.has(p));
  if (extra.length) {
    sections.push({ id: 'additional', title: 'Additional photos', photoPaths: extra });
  }

  return sections;
}

function sectionsFromAdminCategories(categories: CottagePhotoTourCategory[]): CottagePhotoTourSection[] {
  return categories
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((cat) => {
      const photoPaths = (cat.photos ?? []).filter(Boolean);
      const coverImage =
        cat.coverImage && photoPaths.includes(cat.coverImage) ? cat.coverImage : photoPaths[0];
      return {
        id: cat.id,
        title: cat.title,
        photoPaths,
        coverImage,
      };
    })
    .filter((s) => s.photoPaths.length > 0);
}

export function cottagePhotoTourSections(
  slug: string,
  galleryPhotos: string[],
  adminCategories?: CottagePhotoTourCategory[] | null,
): CottagePhotoTourSection[] {
  if (adminCategories?.length) {
    const fromAdmin = sectionsFromAdminCategories(adminCategories);
    if (fromAdmin.length) return fromAdmin;
  }

  if (!galleryPhotos.length) return [];

  if (slug === 'earth-cottage') {
    return [{ id: 'aerial-estate', title: 'Estate from above', photoPaths: [...galleryPhotos] }];
  }

  if (slug === 'lake-house') {
    const interior = galleryPhotos.filter((p) => p.includes('/cottages/mauna/'));
    const aerial = galleryPhotos.filter((p) => p.includes('/mashpi/graded/gallery/'));
    const sections: CottagePhotoTourSection[] = [];
    if (interior.length) {
      sections.push({ id: 'cottage', title: 'Cottage', photoPaths: interior });
    }
    if (aerial.length) {
      sections.push({ id: 'aerial-estate', title: 'Estate from above', photoPaths: aerial });
    }
    return sections.length ? sections : [{ id: 'gallery', title: 'Gallery', photoPaths: [...galleryPhotos] }];
  }

  if (slug === 'canopy-villa') {
    const interior = galleryPhotos.filter((p) => p.includes('/cottages/tejasvi/'));
    const aerial = galleryPhotos.filter((p) => p.includes('/mashpi/graded/gallery/'));
    const grounds = galleryPhotos.filter(
      (p) => p.includes('/mashpi/graded/') && !p.includes('/mashpi/graded/gallery/'),
    );
    const sections: CottagePhotoTourSection[] = [];
    if (interior.length) {
      sections.push({ id: 'cottage', title: 'Cottage', photoPaths: interior });
    }
    if (grounds.length) {
      sections.push({ id: 'resort-grounds', title: 'Grounds & gardens', photoPaths: grounds });
    }
    if (aerial.length) {
      sections.push({ id: 'aerial-estate', title: 'Estate from above', photoPaths: aerial });
    }
    return sections.length ? sections : [{ id: 'gallery', title: 'Gallery', photoPaths: [...galleryPhotos] }];
  }

  const defs = TOUR_SECTIONS_BY_SLUG[slug];
  if (!defs?.length) {
    return [{ id: 'gallery', title: 'Gallery', photoPaths: [...galleryPhotos] }];
  }

  return resolveSections(defs, galleryPhotos);
}

export function photoTourSectionsToCategories(sections: CottagePhotoTourSection[]): CottagePhotoTourCategory[] {
  return sections.map((section, order) => ({
    id: section.id,
    title: section.title,
    photos: [...section.photoPaths],
    coverImage: section.coverImage ?? section.photoPaths[0],
    order,
  }));
}

export function photoTourSectionForPhotoIndex(
  sections: CottagePhotoTourSection[],
  galleryPhotos: string[],
  photoIndex: number,
): CottagePhotoTourSection | undefined {
  const path = galleryPhotos[photoIndex];
  if (!path) return undefined;
  return sections.find((section) => section.photoPaths.includes(path));
}

export type CottageHeroMosaicTile = {
  src: string;
  photoIndex: number;
  sectionId?: string;
  sectionTitle?: string;
};

/** Desktop hero mosaic: category covers first (up to 4), then gallery photos for any empty slots. */
export function cottageHeroMosaicTiles(
  slug: string,
  galleryPhotos: string[],
  adminCategories?: CottagePhotoTourCategory[] | null,
): CottageHeroMosaicTile[] {
  if (!galleryPhotos.length) return [];

  const sections = cottagePhotoTourSections(slug, galleryPhotos, adminCategories);
  const tiles: CottageHeroMosaicTile[] = [];
  const used = new Set<string>();

  for (const section of sections) {
    if (tiles.length >= 4) break;
    const cover = section.coverImage ?? section.photoPaths[0];
    if (!cover || used.has(cover)) continue;
    const photoIndex = galleryPhotos.indexOf(cover);
    tiles.push({
      src: cover,
      photoIndex: photoIndex >= 0 ? photoIndex : 0,
      sectionId: section.id,
      sectionTitle: section.title,
    });
    used.add(cover);
  }

  for (const path of galleryPhotos) {
    if (tiles.length >= 4) break;
    if (used.has(path)) continue;
    tiles.push({ src: path, photoIndex: galleryPhotos.indexOf(path) });
    used.add(path);
  }

  return tiles;
}