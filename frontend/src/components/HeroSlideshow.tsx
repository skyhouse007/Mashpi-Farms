const HERO_VIDEO = '/hero/NEW1.mov';

export function HeroSlideshow() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-forest-950">
      <video
        src={HERO_VIDEO}
        className="absolute inset-0 h-full w-full object-cover object-[center_38%]"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Mashpi Farms cottage amid greenery"
      />
    </div>
  );
}