export type CottagePhotoTourSection = {
  id: string;
  title: string;
  photoPaths: string[];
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

export function cottagePhotoTourSections(slug: string, galleryPhotos: string[]): CottagePhotoTourSection[] {
  if (!galleryPhotos.length) return [];

  const defs = TOUR_SECTIONS_BY_SLUG[slug];
  if (!defs?.length) {
    return [{ id: 'gallery', title: 'Gallery', photoPaths: [...galleryPhotos] }];
  }

  return resolveSections(defs, galleryPhotos);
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