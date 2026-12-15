import { mediaUrl } from '../lib/mediaUrl';

type AccentPlacement = {
  src: string;
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  transform?: string;
};

/** Fixed scattered layout — reads organic, does not shift on re-render. */
const ACCENT_ICONS: AccentPlacement[] = [
  { src: '/images/hero-brand-icon-face.png', top: '12%', left: '6%' },
  { src: '/images/hero-brand-icon-eye.png', top: '7%', right: '10%' },
  { src: '/images/hero-brand-icon-sun.png', top: '21%', right: '17%' },
  { src: '/images/hero-brand-icon-butterfly.png', top: '18%', left: '19%' },
  { src: '/images/hero-brand-icon-celebration.png', top: '56%', left: '3.5%', transform: 'translateY(-38%)' },
  { src: '/images/hero-brand-icon-figure.png', top: '44%', right: '12%', transform: 'translateY(-62%)' },
  { src: '/images/hero-brand-icon.png', bottom: '9%', left: '13%' },
  { src: '/images/hero-brand-icon-meditation.png', bottom: '12%', right: '5%' },
];

export function HeroBrandMomentSection() {
  return (
    <section className="hero-brand-moment" aria-label="Mashpi Farms — back to the roots">
      {ACCENT_ICONS.map((icon) => (
        <div
          key={icon.src}
          className="hero-brand-moment__accent"
          style={{
            top: icon.top,
            left: icon.left,
            right: icon.right,
            bottom: icon.bottom,
            transform: icon.transform,
          }}
          aria-hidden
        >
          <img src={mediaUrl(icon.src)} alt="" decoding="async" />
        </div>
      ))}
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