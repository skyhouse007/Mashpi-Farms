import { HOME_HERO_FARM_INTRO_HEADING, RETURN_FARM_HIGHLIGHT } from '../data/returnToWhatIsReal';

export function HomeHeroFarmIntroSection() {
  return (
    <section
      id="home-hero-farm-intro"
      className="home-hero-farm-intro section-pad home-scroll-target"
      aria-labelledby="home-hero-farm-intro-heading"
    >
      <div className="home-hero-farm-intro__inner max-w-4xl mx-auto">
        <h2 id="home-hero-farm-intro-heading" className="home-hero-farm-intro__heading font-display">
          {HOME_HERO_FARM_INTRO_HEADING}
        </h2>
        <p className="home-hero-farm-intro__text">{RETURN_FARM_HIGHLIGHT}</p>
      </div>
    </section>
  );
}