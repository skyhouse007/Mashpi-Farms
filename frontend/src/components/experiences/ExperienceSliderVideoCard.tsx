import { useEffect, useRef, useState } from 'react';
import type { ExperienceSliderSlide } from '../../data/homeExperiencesSlider';
import { experienceSlidePosterUrl } from '../../lib/experienceSliderPoster';
import { ExperienceSliderThumbnail } from './ExperienceSliderThumbnail';
import { prefetchVideoPath } from '../../lib/videoPrefetch';
import { safeVideoPlay } from '../../lib/videoPlay';
import { resolveOptimizedVideoUrl } from '../../lib/videoResolveUrl';

export type ExperienceStackRole = 'front' | 'back' | 'other';

type Props = {
  slide: ExperienceSliderSlide;
  stackRole: ExperienceStackRole;
  shouldAttachVideo: boolean;
  videoPreload: 'none' | 'metadata' | 'auto';
  shouldPlay: boolean;
};

export function ExperienceSliderVideoCard({
  slide,
  stackRole,
  shouldAttachVideo,
  videoPreload,
  shouldPlay,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hideThumbnail, setHideThumbnail] = useState(false);

  const posterUrl = experienceSlidePosterUrl(slide);
  const videoSrc = shouldAttachVideo
    ? resolveOptimizedVideoUrl(slide.video, { maxWidth: 1280, quality: 45 })
    : undefined;

  const showThumbnail =
    stackRole === 'back' || (stackRole === 'front' && !hideThumbnail);

  useEffect(() => {
    setHideThumbnail(false);
  }, [slide.id, stackRole]);

  useEffect(() => {
    if (stackRole === 'back' && shouldAttachVideo) {
      prefetchVideoPath(slide.video, { maxWidth: 1280, quality: 45 });
    }
  }, [stackRole, shouldAttachVideo, slide.video]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (!shouldAttachVideo || !videoSrc) {
      el.pause();
      el.removeAttribute('src');
      el.load();
      return;
    }

    if (stackRole !== 'front' || !shouldPlay) {
      el.pause();
      if (stackRole === 'back') {
        el.currentTime = 0;
      }
      return;
    }

    setHideThumbnail(false);
    void safeVideoPlay(el);
  }, [shouldAttachVideo, shouldPlay, stackRole, videoSrc]);

  const onVideoPlaying = () => {
    if (stackRole === 'front') setHideThumbnail(true);
  };

  return (
    <div className="experiences-slider__card-inner">
      {showThumbnail ? <ExperienceSliderThumbnail slide={slide} /> : null}

      <video
        ref={videoRef}
        className="experiences-slider__video"
        src={videoSrc}
        poster={posterUrl ?? undefined}
        muted
        loop
        playsInline
        preload={shouldAttachVideo && videoSrc ? videoPreload : 'none'}
        disablePictureInPicture
        disableRemotePlayback
        aria-hidden
        onPlaying={onVideoPlaying}
      />
    </div>
  );
}