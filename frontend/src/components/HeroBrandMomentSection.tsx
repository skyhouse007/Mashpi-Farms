import { useEffect, useState } from 'react';
import { SiteImage } from './SiteMedia';
import { mediaUrl } from '../lib/mediaUrl';

const HERO_DECOR_ICONS = [
  '/images/hero-brand-icon-sprig.png',
  '/images/hero-brand-icon-mountain.png',
  '/images/hero-brand-icon-spiral.png',
  '/images/hero-brand-icon-line.png',
  '/images/hero-brand-icon-dots.png',
] as const;

/** Edge anchors so all five icons span the band (logo stays clear in the center). */
const PLACEMENT_ZONES = [
  { topPct: 15, leftPct: 13 },
  { topPct: 15, leftPct: 87 },
  { topPct: 50, leftPct: 9 },
  { topPct: 85, leftPct: 15 },
  { topPct: 85, leftPct: 85 },
] as const;

type DecorPiece = {
  id: number;
  src: (typeof HERO_DECOR_ICONS)[number];
  topPct: number;
  leftPct: number;
  rotateDeg: number;
  scale: number;
};

function buildDecorLayout(): DecorPiece[] {
  const icons = [...HERO_DECOR_ICONS].sort(() => Math.random() - 0.5);
  return PLACEMENT_ZONES.map((zone, id) => ({
    id,
    src: icons[id]!,
    topPct: zone.topPct + (Math.random() - 0.5) * 5,
    leftPct: zone.leftPct + (Math.random() - 0.5) * 5,
    rotateDeg: Math.round(-20 + Math.random() * 40),
    scale: 0.92 + Math.random() * 0.22,
  }));
}

export function HeroBrandMomentSection() {
  const [decor, setDecor] = useState<DecorPiece[] | null>(null);

  useEffect(() => {
    setDecor(buildDecorLayout());
  }, []);

  return (
    <section className="hero-brand-moment" aria-label="Mashpi Farms — back to the roots">
      {decor && (
        <div className="hero-brand-moment__scatter" aria-hidden>
          {decor.map((piece) => (
            <SiteImage
              key={piece.id}
              src={piece.src}
              alt=""
              className="hero-brand-moment__scatter-icon"
              style={{
                top: `${piece.topPct}%`,
                left: `${piece.leftPct}%`,
                transform: `translate(-50%, -50%) rotate(${piece.rotateDeg}deg) scale(${piece.scale})`,
              }}
              decoding="async"
            />
          ))}
        </div>
      )}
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