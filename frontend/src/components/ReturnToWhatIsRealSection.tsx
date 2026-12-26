import { RETURN_INTRO_PARAGRAPHS } from '../data/returnToWhatIsReal';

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
        {RETURN_INTRO_PARAGRAPHS.map((paragraph) => (
          <p key={paragraph} className="story-farm-highlight">
            {paragraph}
          </p>
        ))}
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