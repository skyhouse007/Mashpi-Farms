import { type ReactNode } from 'react';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

type Props = {
  children?: ReactNode;
  videoPath?: string;
  ariaLabel?: string;
};

export function HeroSlideshow({
  children,
  videoPath = '/hero/hero-fresh.mov',
  ariaLabel = 'Mashpi Farms cottage amid greenery',
}: Props) {
  return (
    <section
      className="relative w-full min-h-[100svh] h-[100svh] max-w-full overflow-hidden bg-forest-950"
      aria-label="Mashpi Farms estate photos"
    >
      <OptimizedBackgroundVideo
        videoPath={videoPath}
        ariaLabel={ariaLabel}
        priority
        pauseWhenOffscreen={false}
        maxWidth={1920}
        quality={48}
      />
      {children}
    </section>
  );
}