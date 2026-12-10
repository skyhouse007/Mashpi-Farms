const HERO_VIDEO_SRC = '/hero/mashpi.mp4';
const HERO_POSTER = '/hero/slide-1.jpg?v=2';

export function HeroSlideshow() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-forest-950">
      <video
        className="absolute inset-0 h-full w-full min-h-full min-w-full object-cover object-[center_38%] scale-[1.12] origin-center"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={HERO_POSTER}
        aria-label="Mashpi Farms estate"
      >
        <source src={HERO_VIDEO_SRC} type="video/mp4" />
      </video>
    </div>
  );
}