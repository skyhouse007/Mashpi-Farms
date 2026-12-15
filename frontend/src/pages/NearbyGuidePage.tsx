import { Link } from 'react-router-dom';
import { FARM_LOCATION } from '../data/farmLocation';
import { DiscoverNearbySection } from '../components/DiscoverNearbySection';
import { NEARBY_GUIDE_INTRO, NEARBY_PLACES } from '../data/nearbyGuide';
import { mediaUrl } from '../lib/mediaUrl';

export function NearbyGuidePage() {
  return (
    <>
      <section className="relative h-[40vh] min-h-[240px] sm:min-h-[320px]">
        <img
          src={mediaUrl('/hero/slide-1.jpg')}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-forest-950/55" />
        <div className="relative h-full flex flex-col justify-end section-pad max-w-7xl mx-auto">
          <Link to="/" className="text-sand-200/80 text-sm mb-4 hover:text-gold-400">
            ← Home
          </Link>
          <h1 className="heading-display text-sand-50">Nearby things to do</h1>
          <p className="text-sand-100/90 mt-4 max-w-2xl text-lg font-light">
            Day trips from Mashpi Farms — {FARM_LOCATION.line2}
          </p>
        </div>
      </section>

      <section className="section-pad max-w-3xl mx-auto">
        <p className="text-forest-700 text-lg leading-relaxed mb-12">{NEARBY_GUIDE_INTRO}</p>
        <ul className="space-y-10">
          {NEARBY_PLACES.map((place) => (
            <li key={place.name} className="border-b border-sand-200 pb-10 last:border-0">
              <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
                <h2 className="font-display text-2xl sm:text-3xl text-forest-950">{place.name}</h2>
                <span className="text-xs uppercase tracking-widest text-gold-500">{place.distance}</span>
              </div>
              <p className="text-forest-600 leading-relaxed">{place.description}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 p-8 bg-forest-900 text-sand-100">
          <h3 className="font-display text-2xl mb-3">Starting from Mashpi Farms</h3>
          <p className="text-sm text-sand-200/90 leading-relaxed mb-4">
            {FARM_LOCATION.full}
          </p>
          <a
            href={FARM_LOCATION.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs uppercase tracking-widest border-b border-gold-400 pb-1 text-sand-50"
          >
            Get directions
          </a>
        </div>
        <DiscoverNearbySection />

        <Link to="/cottages" className="btn-primary inline-block mt-12">
          Book a cottage
        </Link>
      </section>
    </>
  );
}