import { mediaUrl } from '../lib/mediaUrl';

export function HeroBrandMomentSection() {
  return (
    <section className="hero-brand-moment" aria-label="Mashpi Farms — back to the roots">
      <div className="hero-brand-moment__content">
        <img
          src={mediaUrl('/mashpi-logo.png?v=3')}
          alt="Mashpi Farms — back to the roots"
          className="hero-brand-moment__logo"
          decoding="async"
        />
      </div>
    </section>
  );
}