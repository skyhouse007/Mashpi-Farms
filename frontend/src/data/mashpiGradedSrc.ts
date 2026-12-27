import manifest from '../../public/images/mashpi/graded-manifest.json';

const GRADED_REL = new Set(manifest.paths as string[]);

/** Prefer auto-graded WebP when present under public/images/mashpi/graded/. */
export function mashpiGradedSrc(sitePath: string): string {
  if (!sitePath.startsWith('/images/mashpi/')) return sitePath;
  if (sitePath.includes('/graded/') || sitePath.includes('/raw/')) return sitePath;
  const rel = sitePath.replace(/^\/images\/mashpi\//, '');
  if (GRADED_REL.has(rel)) return `/images/mashpi/graded/${rel}`;
  return sitePath;
}

export function withMashpiGraded<T extends { src: string }>(items: T[]): T[] {
  return items.map((item) => ({ ...item, src: mashpiGradedSrc(item.src) }));
}