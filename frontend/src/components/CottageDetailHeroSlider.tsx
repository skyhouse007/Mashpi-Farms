import { useEffect, useRef, useState } from 'react';
import { videoDeliveryUrl, videoMediaUrl } from '../lib/mediaUrl';

const DEFAULT_HERO_VIDEO = '/videos/glass-cottage.mov';

/** Per-cottage hero clips under `public/videos` / ImageKit `site/videos`. */
const COTTAGE_HERO_VIDEOS: Record<string, string> = {
  'earth-cottage': '/videos/cottage-01-web.mov',
};

function heroVideoPath(slug: string): string {
  return COTTAGE_HERO_VIDEOS[slug] ?? DEFAULT_HERO_VIDEO;
}

type Props = {
  cottageSlug: string;
  cottageName: string;
};

export function CottageDetailHeroSlider({ cottageSlug, cottageName }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [useLocal, setUseLocal] = useState(false);
  const [useMp4Transcode, setUseMp4Transcode] = useState(true);

  const videoPath = heroVideoPath(cottageSlug);
  const localSrc = videoPath;
  const cdnOrig = videoDeliveryUrl(videoPath);
  const cdnMp4 = videoMediaUrl(videoPath);

  let src = localSrc;
  if (!useLocal) {
    if (useMp4Transcode && cdnMp4 !== cdnOrig) src = cdnMp4;
    else src = cdnOrig;
  }

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    void el.play().catch(() => {});
  }, [src]);

  const onError = () => {
    if (!useLocal) {
      if (useMp4Transcode) {
        setUseMp4Transcode(false);
        return;
      }
      setUseLocal(true);
    }
  };

  return (
    <section className="cottage-detail-hero" aria-label={`${cottageName} video`}>
      <div className="cottage-detail-hero__frame">
        <video
          ref={ref}
          className="cottage-detail-hero__video"
          src={src}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label={`${cottageName} at Mashpi Farms`}
          onError={onError}
          onLoadedData={() => void ref.current?.play().catch(() => {})}
        />
      </div>
    </section>
  );
}