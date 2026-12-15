import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

const DEFAULT_HERO_VIDEO = '/videos/glass-cottage.mov';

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
  return (
    <section className="cottage-detail-hero" aria-label={`${cottageName} video`}>
      <div className="cottage-detail-hero__frame">
        <OptimizedBackgroundVideo
          videoPath={heroVideoPath(cottageSlug)}
          videoClassName="cottage-detail-hero__video"
          ariaLabel={`${cottageName} at Mashpi Farms`}
          priority
          maxWidth={1920}
          quality={48}
        />
      </div>
    </section>
  );
}