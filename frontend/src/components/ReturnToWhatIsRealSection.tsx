import { RETURN_FARM_HIGHLIGHT } from '../data/returnToWhatIsReal';

type Props = {
  showReadMore: boolean;
  onReadMore: () => void;
};

export function ReturnToWhatIsRealSection({ showReadMore, onReadMore }: Props) {
  return (
    <section
      id="mashpi-story-section"
      className="mashpi-story-section section-pad text-center relative home-scroll-target"
      aria-label="Mashpi Farms story"
    >
      <div className="max-w-4xl mx-auto px-2">
        <p className="story-farm-highlight">{RETURN_FARM_HIGHLIGHT}</p>
        {showReadMore && (
          <button
            type="button"
            onClick={onReadMore}
            className="section-link mt-10"
            aria-expanded={false}
          >
            Read more
          </button>
        )}
      </div>
    </section>
  );
}