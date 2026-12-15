import { type ImgHTMLAttributes, type VideoHTMLAttributes, useState } from 'react';
import { mediaSources, mediaUrl } from '../lib/mediaUrl';

type ImgProps = ImgHTMLAttributes<HTMLImageElement> & { src: string };

export function SiteImage({ src, onError, ...rest }: ImgProps) {
  const [current, setCurrent] = useState(() => mediaUrl(src));
  const { fallback } = mediaSources(src);

  return (
    <img
      {...rest}
      src={current}
      onError={(e) => {
        if (fallback && current !== fallback) {
          setCurrent(fallback);
        }
        onError?.(e);
      }}
    />
  );
}

type VideoProps = VideoHTMLAttributes<HTMLVideoElement> & { src: string };

export function SiteVideo({ src, onError, ...rest }: VideoProps) {
  const [current, setCurrent] = useState(() => mediaUrl(src));
  const { fallback } = mediaSources(src);

  return (
    <video
      {...rest}
      src={current}
      onError={(e) => {
        if (fallback && current !== fallback) {
          setCurrent(fallback);
        }
        onError?.(e);
      }}
    />
  );
}