const HERO_IMAGE = '/hero/slide-4.jpg';
const HERO_ALT = 'Mashpi Farms cottage at dusk with lit balcony and wooden roof';

export function HeroSlideshow() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-forest-950">
      <img
        src={HERO_IMAGE}
        alt={HERO_ALT}
        className="absolute inset-0 h-full w-full object-cover object-[center_38%]"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />
    </div>
  );
}