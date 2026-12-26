import { useDiscoverPlaces } from '../hooks/useDiscoverPlaces';

function formatTypes(types?: string[]) {
  if (!types?.length) return 'Nearby';
  const label = types.find((t) => !t.includes('point_of_interest') && t !== 'establishment');
  return label?.replace(/_/g, ' ') || 'Attraction';
}

export function DiscoverNearbySection() {
  const { items, loading } = useDiscoverPlaces();

  if (loading) {
    return (
      <section className="mt-16 border-t border-sand-200 pt-12">
        <h2 className="font-display text-2xl text-forest-950 mb-4">More within ~40 km</h2>
        <p className="text-sm text-forest-500">Loading Google suggestions…</p>
      </section>
    );
  }

  if (items.length === 0) return null;

  return (
    <section className="mt-16 border-t border-sand-200 pt-12" aria-labelledby="discover-nearby-heading">
      <h2 id="discover-nearby-heading" className="font-display text-2xl sm:text-3xl text-forest-950 mb-3">
        More within ~40 km
      </h2>
      <p className="text-forest-600 mb-8 max-w-2xl leading-relaxed">
        Additional temples, parks, and attractions around Mashpi—suggested by Google, not on our curated day-trip list.
      </p>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {items.map((place) => (
          <li
            key={place.id}
            className="rounded-xl border border-sand-200 bg-sand-50/80 overflow-hidden shadow-sm flex flex-col"
          >
            {place.imageUrl ? (
              <div className="relative h-36">
                <img src={place.imageUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
                <span className="absolute bottom-1 right-1 text-[9px] px-1.5 py-0.5 bg-black/55 text-white rounded">
                  Google
                </span>
              </div>
            ) : (
              <div className="h-20 bg-sand-200" />
            )}
            <div className="p-4 flex-1 flex flex-col">
              <p className="text-[10px] uppercase tracking-widest text-forest-500">{formatTypes(place.types)}</p>
              <h3 className="font-display text-lg text-forest-950 mt-1">{place.name}</h3>
              {place.rating != null && (
                <p className="text-xs text-forest-600 mt-1">
                  ★ {place.rating.toFixed(1)}
                  {place.userRatingCount != null
                    ? ` (${place.userRatingCount.toLocaleString()})`
                    : ''}
                </p>
              )}
              {place.googleMapsUri && (
                <a
                  href={place.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto pt-4 text-xs uppercase tracking-widest text-forest-800 border-b border-gold-400 pb-0.5 self-start"
                >
                  View on Google Maps
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}