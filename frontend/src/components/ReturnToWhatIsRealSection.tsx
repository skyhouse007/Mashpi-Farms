import {
  RETURN_CLOSING_LINE,
  RETURN_INTRO_PARAGRAPHS,
  RETURN_PHILOSOPHY_LEAD,
} from '../data/returnToWhatIsReal';

type Props = {
  showReadMore: boolean;
  onReadMore: () => void;
};

export function ReturnToWhatIsRealSection({ showReadMore, onReadMore }: Props) {
  return (
    <section
      id="mashpi-story-section"
      className="section-pad !pt-10 sm:!pt-14 bg-white text-center relative home-scroll-target"
      aria-label="Mashpi Farms story"
    >
      <div className="max-w-4xl mx-auto px-2">
        <p className="philosophy-lead">{RETURN_PHILOSOPHY_LEAD}</p>
        <div className="mt-10 sm:mt-12 space-y-6 story-body">
          {RETURN_INTRO_PARAGRAPHS.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-10 sm:mt-12 story-emphasis">{RETURN_CLOSING_LINE}</p>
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