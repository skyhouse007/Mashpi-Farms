import { Link } from 'react-router-dom';
import { RegionExploreSection } from '../components/RegionExploreSection';

export function MapsNearbyPage() {
  return (
    <>
      <div className="section-pad max-w-7xl mx-auto pb-0 sm:pb-2">
        <Link to="/" className="text-forest-600 text-sm hover:text-forest-950 transition">
          ← Home
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-forest-950 mt-4 tracking-wide">
          Maps &amp; nearby
        </h1>
        <p className="text-forest-600 mt-3 max-w-2xl text-lg font-light leading-relaxed">
          Live weather at Mashpi, an interactive regional map, and curated spots for day trips from the farm.
        </p>
      </div>
      <RegionExploreSection />
    </>
  );
}