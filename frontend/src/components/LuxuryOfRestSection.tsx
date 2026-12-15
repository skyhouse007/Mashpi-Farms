import { LUXURY_REST_SLIDES } from '../data/luxuryRestSlides';
import { LuxuryRestVideo } from './LuxuryRestVideo';

export function LuxuryOfRestSection() {
  return (
    <div className="luxury-rest-stack">
      {LUXURY_REST_SLIDES.map((slide) => (
        <section key={slide.video} className="luxury-rest" aria-label={slide.ariaLabel}>
          <div className="luxury-rest__media">
            <LuxuryRestVideo videoPath={slide.video} active ariaLabel={slide.ariaLabel} />
          </div>
          <div className="luxury-rest__panel">
            <div className="luxury-rest__panel-inner">
              <h2 className="luxury-rest__heading">{slide.heading}</h2>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}