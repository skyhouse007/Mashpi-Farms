import { RETURN_PHILOSOPHY_LEAD } from '../data/returnToWhatIsReal';

export function HomePhilosophySection() {
  return (
    <section
      id="home-about-section"
      className="home-philosophy-section section-pad text-center home-scroll-target"
      aria-label="Welcome to Mashpi Farms"
    >
      <div className="max-w-4xl mx-auto px-2">
        <p className="philosophy-lead">{RETURN_PHILOSOPHY_LEAD}</p>
        <h2 className="story-welcome-heading mt-10 sm:mt-12 md:mt-14 m-0">
          Welcome to Mashpi Farms
        </h2>
      </div>
    </section>
  );
}