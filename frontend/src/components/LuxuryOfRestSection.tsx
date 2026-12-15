import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { LuxuryRestVideo } from './LuxuryRestVideo';

export function LuxuryOfRestSection() {
  return (
    <div className="luxury-rest-stack">
      {LUXURY_REST_SLIDES.map((slide, index) => {
        const copyTheme = (['book', 'welcome', 'header', 'welcome', 'book'] as const)[index] ?? 'welcome';

        return (
          <article key={slide.video} className="luxury-rest-block">
            <section
              className={`luxury-rest__copy luxury-rest__copy-${copyTheme} section-pad text-center`}
              aria-labelledby={`luxury-rest-heading-${index}`}
            >
              <div className="max-w-4xl mx-auto px-2">
                <h2 id={`luxury-rest-heading-${index}`} className="luxury-rest__heading">
                  {slide.heading}
                </h2>
                {slide.lead ? <p className="luxury-rest__lead">{slide.lead}</p> : null}
              </div>
            </section>
            <section className="luxury-rest__media" aria-label={slide.ariaLabel}>
              <LuxuryRestVideo videoPath={slide.video} ariaLabel={slide.ariaLabel} />
            </section>
          </article>
        );
      })}
    </div>
  );
}