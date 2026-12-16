import { useEffect, useRef, useState, type VideoHTMLAttributes } from 'react';
import { useInView } from '../hooks/useInView';
import { mediaUrl, videoDeliveryUrl, videoMediaUrl, videoPosterUrl, videoWebPath } from '../lib/mediaUrl';

type Props = {
  /** Public path e.g. `/videos/animal-farm.mov` — prefers `*-web.mp4` when present. */
  videoPath: string;
  videoClassName?: string;
  ariaLabel: string;
  /** Hero loads immediately; below-fold sections lazy-load. */
  priority?: boolean;
  /** Intersection root margin before `src` is attached (lazy sections only). */
  loadRootMargin?: string;
  /** Pause when scrolled out of view (saves decode work; keeps buffer). */
  pauseWhenOffscreen?: boolean;
  /** Parent-section signal to start loading before the clip enters the viewport. */
  forceEngage?: boolean;
  /** When set, play only while true (e.g. whole experience stack visible). */
  playWhen?: boolean;
  maxWidth?: number;
  quality?: number;
  /** `fill` = cover a fixed box; `natural` = full width, height from video aspect ratio. */
  layout?: 'fill' | 'natural';
  /** Fired with the rendered wrapper height when `layout` is `natural` (e.g. sync title band on mobile). */
  onNaturalHeight?: (height: number) => void;
} & Pick<VideoHTMLAttributes<HTMLVideoElement>, 'onLoadedData'>;

type SrcStage = 'cdnWeb' | 'cdnTranscode' | 'localWeb' | 'cdnOrig' | 'localOrig';

export function OptimizedBackgroundVideo({
  videoPath,
  videoClassName = 'absolute inset-0 h-full w-full object-cover',
  ariaLabel,
  priority = false,
  loadRootMargin = '400px 0px',
  pauseWhenOffscreen = true,
  forceEngage = false,
  playWhen,
  maxWidth = 1280,
  quality = 45,
  layout = 'fill',
  onNaturalHeight,
  onLoadedData,
}: Props) {
  const { ref, inView } = useInView<HTMLDivElement>({
    rootMargin: priority ? '0px 0px' : loadRootMargin,
    threshold: priority ? 0 : 0.05,
    once: false,
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<SrcStage>('cdnWeb');
  const [naturalAspect, setNaturalAspect] = useState<string | undefined>();
  const [engaged, setEngaged] = useState(priority);
  const [showPoster, setShowPoster] = useState(true);

  useEffect(() => {
    if (priority || forceEngage || inView) setEngaged(true);
  }, [priority, forceEngage, inView]);

  const shouldLoad = priority || engaged;
  const shouldPlay = priority
    ? shouldLoad
    : playWhen !== undefined
      ? shouldLoad && playWhen
      : pauseWhenOffscreen
        ? inView
        : shouldLoad;

  const webPath = videoWebPath(videoPath);
  const paths: Record<SrcStage, string> = {
    cdnWeb: videoMediaUrl(webPath, { maxWidth, quality }),
    cdnTranscode: videoMediaUrl(videoPath, { maxWidth, quality }),
    localWeb: webPath,
    cdnOrig: videoDeliveryUrl(videoPath),
    localOrig: videoPath,
  };

  const src = shouldLoad ? paths[stage] : undefined;
  const poster = videoPosterUrl(videoPath, { maxWidth: 960 });

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoad) return;
    if (shouldPlay) {
      void el.play().catch(() => {});
    } else if (pauseWhenOffscreen) {
      el.pause();
    }
  }, [shouldLoad, shouldPlay, pauseWhenOffscreen, src]);

  useEffect(() => {
    if (shouldLoad) setShowPoster(true);
  }, [shouldLoad, src]);

  useEffect(() => {
    if (layout !== 'natural' || !onNaturalHeight) return;
    const wrap = ref.current;
    if (!wrap) return;

    const report = () => {
      const h = wrap.getBoundingClientRect().height;
      if (h > 0) onNaturalHeight(h);
    };

    report();
    const ro = new ResizeObserver(report);
    ro.observe(wrap);
    window.addEventListener('resize', report);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', report);
    vv?.addEventListener('scroll', report);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', report);
      vv?.removeEventListener('resize', report);
      vv?.removeEventListener('scroll', report);
    };
  }, [layout, onNaturalHeight, shouldLoad, src, naturalAspect]);

  const captureNaturalAspect = () => {
    const el = videoRef.current;
    if (!el?.videoWidth || !el.videoHeight) return;
    setNaturalAspect(`${el.videoWidth} / ${el.videoHeight}`);
  };

  const advanceStage = () => {
    setStage((current) => {
      const order: SrcStage[] = ['cdnWeb', 'cdnTranscode', 'localWeb', 'cdnOrig', 'localOrig'];
      const i = order.indexOf(current);
      return i < order.length - 1 ? order[i + 1] : current;
    });
  };

  // Prefer plain CDN MP4 URL without ik-video when file is already .mp4 on ImageKit.
  const resolvedSrc =
    src && stage === 'cdnWeb' && webPath.endsWith('.mp4') && import.meta.env.VITE_USE_IMAGEKIT_CDN === 'true'
      ? mediaUrl(webPath)
      : src;

  const wrapClassName =
    layout === 'natural' ? 'luxury-rest__video-wrap site-responsive-video-wrap' : 'absolute inset-0 site-responsive-video-wrap--fill';

  const wrapStyle =
    layout === 'natural' && naturalAspect ? ({ aspectRatio: naturalAspect } as const) : undefined;

  const mergedVideoClassName = [
    'site-responsive-video',
    videoClassName,
    layout === 'natural' && naturalAspect ? 'luxury-rest__video--framed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} className={wrapClassName} style={wrapStyle}>
      <video
        ref={videoRef}
        className={mergedVideoClassName}
        src={resolvedSrc}
        poster={poster && (!shouldLoad || showPoster) ? poster : undefined}
        autoPlay={shouldPlay}
        muted
        loop
        playsInline
        preload={shouldLoad ? (shouldPlay || !pauseWhenOffscreen || forceEngage ? 'auto' : 'metadata') : 'none'}
        {...(priority ? ({ fetchpriority: 'high' } as const) : ({ fetchpriority: 'low' } as const))}
        aria-label={ariaLabel}
        onError={advanceStage}
        onLoadedMetadata={() => {
          if (layout === 'natural') captureNaturalAspect();
        }}
        onCanPlay={() => {
          if (shouldPlay) void videoRef.current?.play().catch(() => {});
        }}
        onPlaying={() => setShowPoster(false)}
        onLoadedData={(e) => {
          captureNaturalAspect();
          if (shouldPlay) void videoRef.current?.play().catch(() => {});
          onLoadedData?.(e);
        }}
      />
    </div>
  );
}