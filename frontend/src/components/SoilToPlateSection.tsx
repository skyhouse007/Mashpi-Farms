import { mediaUrl } from '../lib/mediaUrl';

export const SOIL_TO_PLATE_HEADING = 'What the soil gives, we serve';

export const SOIL_TO_PLATE_BODY =
  'We believe good food begins long before the kitchen. Our vegetables and dairy, and every raw ingredient we cook with, come from our own farm, grown the organic way. Nothing travels from the outside world. It is clean, fresh and honest, from our soil to your plate.';

export function SoilToPlateSection() {
  return (
    <section className="section-pad bg-white border-t border-sand-200" aria-labelledby="soil-to-plate-heading">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
        <div>
          <h2 id="soil-to-plate-heading" className="section-heading soil-to-plate-section__heading mb-6">
            {SOIL_TO_PLATE_HEADING}
          </h2>
          <p className="story-body">{SOIL_TO_PLATE_BODY}</p>
        </div>
        <img
          src={mediaUrl('/images/farm-papaya.png')}
          alt="Organic papaya harvested at Mashpi Farms"
          className="w-full aspect-[4/3] object-cover shadow-lg"
        />
      </div>
    </section>
  );
}