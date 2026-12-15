import { type ReactNode, useEffect, useRef, useState } from 'react';
import { mediaUrl, videoMediaUrl } from '../lib/mediaUrl';

const HERO_VIDEO = '/hero/hero-fresh.mov';

type Props = {
  children?: ReactNode;
};

export function HeroSlideshow({ children }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const mp4Src = videoMediaUrl(HERO_VIDEO);
  const origSrc = mediaUrl(HERO_VIDEO);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const play = () => {
      void el.play().catch(() => {});
    };
    el.addEventListener('loadeddata', play);
    if (el.readyState >= 2) play();
    return () => el.removeEventListener('loadeddata', play);
  }, [mp4Src, origSrc]);

  const onMetadata = () => {
    const el = ref.current;
    if (el?.videoWidth && el.videoHeight) {
      setAspectRatio(el.videoWidth / el.videoHeight);
    }
  };

  return (
    <section
      className="relative w-full max-h-[100svh] overflow-hidden bg-forest-950"
      style={{ aspectRatio }}
      aria-label="Mashpi Farms estate photos"
    >
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Mashpi Farms cottage amid greenery"
        onLoadedMetadata={onMetadata}
      >
        {mp4Src !== origSrc && <source src={mp4Src} type="video/mp4" />}
        <source src={origSrc} type="video/quicktime" />
      </video>
      {children}
    </section>
  );
}