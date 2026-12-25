import { useEffect, useId, useRef, useState, type VideoHTMLAttributes } from 'react';
import { useInView } from '../hooks/useInView';
import { resolveVideoTransform } from '../lib/videoAdaptive';
import { acquireVideoSlot, releaseVideoSlot } from '../lib/videoPlaybackCoordinator';
import { safeVideoPlay } from '../lib/videoPlay';
import { resolveVideoPlaybackSources } from '../lib/videoResolveUrl';
import {
  imageKitFullSizeMp4Fallback,
  imageKitTranscodedWebMp4Sibling,
  isPrecompressedWebMp4,
  preferImageKitForSiteMedia,
  videoDeliveryUrl,
  videoMediaUrl,
  videoPosterUrl,
  videoWebPath,
} from '../lib/mediaUrl';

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
  /** When set, play only while true (e.g. active carousel slide). */
  playWhen?: boolean;
  /** Stagger background preload when many clips engage together. */
  engageDelayMs?: number;
  /** Carousel mode: cap concurrent decoders. Off for stacked scroll sections. */
  usePlaybackSlot?: boolean;
  maxWidth?: number;
  quality?: number;
  /** `fill` = cover a fixed box; `natural` = full width, height from video aspect ratio. */
  layout?: 'fill' | 'natural';
  /** Fired with the rendered wrapper height when `layout` is `natural` (e.g. sync title band on mobile). */
  onNaturalHeight?: (height: number) => void;
} & Pick<VideoHTMLAttributes<HTMLVideoElement>, 'onLoadedData'>;

type SrcStage = 'cdnWeb' | 'cdnTranscode' | 'ikWebSibling' | 'localWeb' | 'cdnOrig' | 'localOrig';

export function OptimizedBackgroundVideo({
  videoPath,
  videoClassName = 'absolute inset-0 h-full w-full object-cover',
  ariaLabel,
  priority = false,
  loadRootMargin = '400px 0px',
  pauseWhenOffscreen = true,
  forceEngage = false,
  playWhen,
  engageDelayMs = 0,
  usePlaybackSlot = true,
  maxWidth = 1280,
  quality = 45,
  layout = 'fill',
  onNaturalHeight,
  onLoadedData,
}: Props) {
  const playId = useId();
  const { ref, inView, node: wrapNode } = useInView<HTMLDivElement>({
    rootMargin: priority ? '0px 0px' : loadRootMargin,
    threshold: priority ? 0 : 0.12,
    once: false,
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const playGenRef = useRef(0);
  const webPathForStage = videoWebPath(videoPath);
  const precompressedAtMount =
    isPrecompressedWebMp4(videoPath) || isPrecompressedWebMp4(webPathForStage);
  const [stage, setStage] = useState<SrcStage>(() =>
    precompressedAtMount ? (preferImageKitForSiteMedia() ? 'cdnWeb' : 'localWeb') : 'cdnWeb',
  );
  const [naturalAspect, setNaturalAspect] = useState<string | undefined>();
  const [engaged, setEngaged] = useState(priority);
  const [showPoster, setShowPoster] = useState(true);

  const { maxWidth: effWidth, quality: effQuality } = resolveVideoTransform({ maxWidth, quality });

  useEffect(() => {
    const precompressed =
      isPrecompressedWebMp4(videoPath) || isPrecompressedWebMp4(webPathForStage);
    setStage(precompressed ? (preferImageKitForSiteMedia() ? 'cdnWeb' : 'localWeb') : 'cdnWeb');
    setShowPoster(true);
  }, [videoPath, webPathForStage]);

  useEffect(() => {
    if (priority || inView) {
      setEngaged(true);
      return;
    }
    if (!forceEngage) return;
    if (engageDelayMs <= 0) {
      setEngaged(true);
      return;
    }
    const timer = window.setTimeout(() => setEngaged(true), engageDelayMs);
    return () => window.clearTimeout(timer);
  }, [priority, forceEngage, inView, engageDelayMs]);

  const shouldLoad = priority || engaged;
  const shouldPlay = priority
    ? shouldLoad
    : playWhen !== undefined
      ? shouldLoad && playWhen
      : pauseWhenOffscreen
        ? inView
        : shouldLoad;

  const webPath = videoWebPath(videoPath);
  const delivery = resolveVideoPlaybackSources(videoPath, {
    maxWidth: effWidth,
    quality: effQuality,
  });
  const ikWebSiblingRaw =
    imageKitTranscodedWebMp4Sibling(videoPath) || imageKitTranscodedWebMp4Sibling(delivery.primary);
  const ikWebSibling =
    ikWebSiblingRaw && ikWebSiblingRaw !== delivery.primary ? ikWebSiblingRaw : '';
  const cdnOrigFallback =
    imageKitFullSizeMp4Fallback(delivery.primary) ||
    imageKitFullSizeMp4Fallback(ikWebSibling) ||
    videoDeliveryUrl(videoPath) ||
    delivery.fallback;

  const paths: Record<SrcStage, string> = {
    cdnWeb: delivery.primary,
    cdnTranscode: videoMediaUrl(videoPath, { maxWidth: effWidth, quality: effQuality }),
    ikWebSibling: ikWebSibling || delivery.primary,
    localWeb: webPath,
    cdnOrig: cdnOrigFallback,
    localOrig: videoPath,
  };

  const src = shouldLoad ? paths[stage] : undefined;
  const poster = videoPosterUrl(videoPath, { maxWidth: 960 });

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldLoad) return;

    if (!shouldPlay) {
      playGenRef.current += 1;
      el.pause();
      if (usePlaybackSlot) releaseVideoSlot(playId, priority);
      return;
    }

    const gen = ++playGenRef.current;
    let cancelled = false;

    const start = async () => {
      if (usePlaybackSlot) {
        try {
          await acquireVideoSlot(playId, priority);
        } catch {
          return;
        }
      }
      if (cancelled || gen !== playGenRef.current) {
        if (usePlaybackSlot) releaseVideoSlot(playId, priority);
        return;
      }
      const ok = await safeVideoPlay(el);
      if (!ok && usePlaybackSlot) releaseVideoSlot(playId, priority);
    };

    void start();
    return () => {
      cancelled = true;
      if (usePlaybackSlot) releaseVideoSlot(playId, priority);
    };
  }, [shouldLoad, shouldPlay, pauseWhenOffscreen, src, playId, priority, usePlaybackSlot]);

  useEffect(() => {
    return () => {
      if (usePlaybackSlot) releaseVideoSlot(playId, priority);
    };
  }, [playId, priority, usePlaybackSlot]);

  useEffect(() => {
    if (shouldLoad) setShowPoster(true);
  }, [shouldLoad, src]);

  useEffect(() => {
    if (layout !== 'natural' || !onNaturalHeight) return;
    const wrap = wrapNode;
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
  }, [layout, onNaturalHeight, shouldLoad, src, naturalAspect, wrapNode]);

  const captureNaturalAspect = () => {
    const el = videoRef.current;
    if (!el?.videoWidth || !el.videoHeight) return;
    setNaturalAspect(`${el.videoWidth} / ${el.videoHeight}`);
  };

  const advanceStage = () => {
    setStage((current) => {
      const precompressed = isPrecompressedWebMp4(videoPath) || isPrecompressedWebMp4(webPath);
      let order: SrcStage[] = precompressed
        ? preferImageKitForSiteMedia()
          ? ['cdnWeb', 'localWeb', 'cdnOrig', 'localOrig']
          : ['localWeb', 'cdnWeb', 'cdnOrig', 'localOrig']
        : ['cdnWeb', 'cdnTranscode', 'localWeb', 'cdnOrig', 'localOrig'];
      if (ikWebSibling) {
        const at = order.indexOf('localWeb');
        if (at >= 0) order = [...order.slice(0, at), 'ikWebSibling', ...order.slice(at)];
      }
      const i = order.indexOf(current);
      return i < order.length - 1 ? order[i + 1] : current;
    });
  };

  const resolvedSrc = src;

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

  const eagerPreload =
    shouldLoad && (priority || shouldPlay || !pauseWhenOffscreen || forceEngage);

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
        disablePictureInPicture
        disableRemotePlayback
        preload={shouldLoad ? (eagerPreload ? 'auto' : 'metadata') : 'none'}
        {...(priority ? ({ fetchpriority: 'high' } as const) : ({ fetchpriority: 'low' } as const))}
        aria-label={ariaLabel}
        onError={advanceStage}
        onLoadedMetadata={() => {
          if (layout === 'natural') captureNaturalAspect();
        }}
        onCanPlay={() => {
          if (shouldPlay && videoRef.current) void safeVideoPlay(videoRef.current);
        }}
        onPlaying={() => setShowPoster(false)}
        onLoadedData={(e) => {
          captureNaturalAspect();
          if (shouldPlay && videoRef.current) void safeVideoPlay(videoRef.current);
          onLoadedData?.(e);
        }}
      />
    </div>
  );
}