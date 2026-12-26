import { useEffect, useMemo, useState } from 'react';
import type { ExperienceSliderSlide } from '../../data/homeExperiencesSlider';
import {
  experienceSlidePosterCandidates,
  experienceSlideVideoFrameUrl,
} from '../../lib/experienceSliderPoster';

type Props = {
  slide: ExperienceSliderSlide;
};

/** Poster still with CDN → local → fallback image chain, then video frame. */
export function ExperienceSliderThumbnail({ slide }: Props) {
  const candidates = useMemo(() => experienceSlidePosterCandidates(slide), [slide]);
  const frameSrc = useMemo(() => experienceSlideVideoFrameUrl(slide), [slide]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [slide.id, candidates]);

  const src = candidates[index];

  if (src) {
    return (
      <img
        key={`${slide.id}-${index}`}
        src={src}
        alt=""
        className="experiences-slider__thumbnail"
        decoding="async"
        loading="eager"
        onError={() => setIndex((i) => i + 1)}
      />
    );
  }

  if (frameSrc) {
    return (
      <video
        className="experiences-slider__thumbnail experiences-slider__thumbnail--frame"
        src={frameSrc}
        preload="metadata"
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden
      />
    );
  }

  return null;
}