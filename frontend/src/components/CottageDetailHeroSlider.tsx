import { cottageHeroVideoPath } from '../data/cottagesFallback';
import { OptimizedBackgroundVideo } from './OptimizedBackgroundVideo';

type Props = {
  cottageSlug: string;
  cottageName: string;
};

export function CottageDetailHeroSlider({ cottageSlug, cottageName }: Props) {
  return (
    <section className="cottage-detail-hero" aria-label={`${cottageName} video`}>
      <div className="cottage-detail-hero__frame">
        <OptimizedBackgroundVideo
          videoPath={cottageHeroVideoPath(cottageSlug)}
          videoClassName="cottage-detail-hero__video"
          ariaLabel={`${cottageName} at Mashpi Farms`}
          priority
          pauseWhenOffscreen={false}
          maxWidth={1920}
          quality={48}
        />
      </div>
    </section>
  );
}