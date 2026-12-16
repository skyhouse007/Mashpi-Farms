import { type ReactNode } from 'react';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

const HERO_VIDEO = '/hero/hero-fresh.mov';

type Props = {
  children?: ReactNode;
};

export function HeroSlideshow({ children }: Props) {
  return (
    <section
      className="relative w-full min-h-[100svh] h-[100svh] max-w-full overflow-hidden bg-forest-950"
      aria-label="Mashpi Farms estate photos"
    >
      <OptimizedBackgroundVideo
        videoPath={HERO_VIDEO}
        ariaLabel="Mashpi Farms cottage amid greenery"
        priority
        pauseWhenOffscreen={false}
        maxWidth={1920}
        quality={48}
      />
      {children}
    </section>
  );
}