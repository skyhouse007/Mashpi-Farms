import { LOCATION_HEADING, LOCATION_STORY } from '../data/locationAbout';
import { mediaUrl } from '../lib/mediaUrl';

export function LocationAboutSection() {
  return (
    <section className="section-pad bg-sand-50 border-t border-sand-200" aria-labelledby="location-about-heading">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-start">
        <img
          src={mediaUrl('/images/location-lawn.jpg')}
          alt="Grassy lawns and trees at Mashpi Farms in Kotaladinne, Karnataka"
          className="w-full aspect-[4/3] sm:aspect-auto sm:h-[min(520px,70vw)] object-cover shadow-lg lg:sticky lg:top-56 order-1"
        />
        <div className="order-2">
          <h2 id="location-about-heading" className="section-heading mb-6">
            {LOCATION_HEADING}
          </h2>
          <div className="space-y-4 story-body">
            {LOCATION_STORY.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}