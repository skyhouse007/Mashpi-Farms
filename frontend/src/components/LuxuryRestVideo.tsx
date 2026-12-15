import { useEffect, useRef, useState } from 'react';
import { videoDeliveryUrl, videoMediaUrl } from '../lib/mediaUrl';

type Props = {
  videoPath: string;
  active: boolean;
  ariaLabel: string;
};

export function LuxuryRestVideo({ videoPath, active, ariaLabel }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [useLocal, setUseLocal] = useState(false);
  const [useMp4Transcode, setUseMp4Transcode] = useState(true);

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
    if (active) {
      void el.play().catch(() => {});
    } else {
      el.pause();
      el.currentTime = 0;
    }
  }, [active, src]);

  const onError = () => {
    if (!useLocal) {
      if (useMp4Transcode) {
        setUseMp4Transcode(false);
        return;
      }
      setUseLocal(true);
    }
  };

  const onLoadedData = () => {
    if (active) void ref.current?.play().catch(() => {});
  };

  return (
    <video
      ref={ref}
      className={`luxury-rest__video${active ? ' luxury-rest__video--active' : ''}`}
      src={src}
      autoPlay={active}
      muted
      loop
      playsInline
      preload={active ? 'auto' : 'metadata'}
      aria-label={ariaLabel}
      aria-hidden={!active}
      onError={onError}
      onLoadedData={onLoadedData}
    />
  );
}