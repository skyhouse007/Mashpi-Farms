import type { Cottage } from '../types';
import { cottageAboutSections } from '../data/cottagesFallback';
import { CottageAmenityChips } from './CottageAmenityChips';

type Props = {
  cottage: Cottage;
};

export function CottageAboutProperty({ cottage }: Props) {
  const sections = cottageAboutSections(cottage);

  return (
    <section className="cottage-about" aria-labelledby="cottage-about-heading">
      <h2 id="cottage-about-heading" className="cottage-about__title">
        About this property
      </h2>
      <p className="cottage-about__lead">
        {cottage.name} at Mashpi Farms
      </p>
      <div className="cottage-about__sections">
        {sections.map((section) => (
          <div key={section.heading} className="cottage-about__block">
            <h3 className="cottage-about__heading">{section.heading}</h3>
            <p className="cottage-about__prose">{section.body}</p>
          </div>
        ))}
      </div>
      <div className="cottage-about__trip">
        <h3 className="cottage-about__trip-title">Great for your stay</h3>
        <CottageAmenityChips amenities={cottage.amenities} />
      </div>
    </section>
  );
}