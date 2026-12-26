import type { ExperienceSliderSlide } from '../data/homeExperiencesSlider';
import { mediaUrl, preloadImageUrl } from './mediaUrl';
import { resolveOptimizedVideoUrl } from './videoResolveUrl';

/** Build ordered poster URLs: CDN, local path, optional image fallbacks (deduped). */
export function experienceSlidePosterCandidates(slide: ExperienceSliderSlide): string[] {
  const out: string[] = [];
  const push = (path: string | undefined) => {
    const trimmed = path?.trim();
    if (!trimmed) return;
    const cdn = mediaUrl(trimmed);
    if (cdn && !out.includes(cdn)) out.push(cdn);
    if (!out.includes(trimmed)) out.push(trimmed);
  };

  push(slide.poster);
  push(slide.posterFallback);

  return out;
}

export function experienceSlidePosterUrl(slide: ExperienceSliderSlide): string | null {
  const [first] = experienceSlidePosterCandidates(slide);
  return first ?? null;
}

export function experienceSlideVideoFrameUrl(slide: ExperienceSliderSlide): string {
  const base = resolveOptimizedVideoUrl(slide.video, { maxWidth: 1280, quality: 45 });
  if (!base) return '';
  return base.includes('#') ? base.replace(/#.*$/, '#t=0.5') : `${base}#t=0.5`;
}

export function preloadExperiencePosters(slides: ExperienceSliderSlide[], activeIndex: number): void {
  const count = slides.length;
  if (count === 0) return;
  const mod = (n: number) => ((n % count) + count) % count;
  for (const step of [1, 2]) {
    const slide = slides[mod(activeIndex + step)];
    if (!slide) continue;
    for (const url of experienceSlidePosterCandidates(slide)) {
      preloadImageUrl(url);
    }
  }
}