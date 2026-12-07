import type { NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { googleMapsDirectionsFromFarm, googleMapsPlaceUrl } from '../data/nearbyVisitPlaces';
import { FARM_LOCATION } from '../data/farmLocation';
import { PlaceDetailsExtras } from './PlaceDetailsExtras';

export type MapSpot =
  | ({ kind: 'mashpi' } & NearbyVisitPlace)
  | ({ kind: 'place' } & NearbyVisitPlace);

type Props = {
  spot: MapSpot;
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

export function PlacePreviewCard({ spot, className = '', onMouseEnter, onMouseLeave }: Props) {
  const isMashpi = spot.kind === 'mashpi';
  const mapsHref = isMashpi
    ? spot.googleMapsUri || FARM_LOCATION.mapsUrl
    : googleMapsPlaceUrl(spot);
  const directionsHref = isMashpi ? mapsHref : googleMapsDirectionsFromFarm(spot);
  const showGoogleBadge = spot.imageSource === 'google';

  return (
    <div
      className={`bg-white rounded-xl border border-sand-200 shadow-xl overflow-hidden ${className}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="relative">
        <img src={spot.imageUrl} alt="" className="w-full h-36 object-cover" loading="lazy" />
        {showGoogleBadge && (
          <span className="absolute bottom-1 right-1 text-[9px] px-1.5 py-0.5 bg-black/55 text-white rounded">
            Google
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
          <h4 className="font-display text-lg text-forest-950 leading-tight">{spot.name}</h4>
          {!isMashpi && (
            <span className="text-[10px] uppercase tracking-wide text-gold-600">{spot.distance}</span>
          )}
        </div>
        <p className="text-[10px] uppercase tracking-widest text-forest-500 mb-2">
          {isMashpi ? spot.category || 'You are here' : spot.category}
        </p>
        <p className="text-sm text-forest-600 leading-snug line-clamp-3">{spot.description}</p>
        <PlaceDetailsExtras place={spot} compact showReview={!isMashpi} />
        <div className="flex flex-wrap gap-4 mt-3">
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs uppercase tracking-widest text-forest-800 border-b border-gold-400 pb-0.5"
          >
            {isMashpi ? 'Open in Maps' : 'View place'}
          </a>
          {!isMashpi && (
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs uppercase tracking-widest text-forest-700 hover:text-forest-900"
            >
              From Mashpi →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function mashpiToMapSpot(mashpi: NearbyVisitPlace): Extract<MapSpot, { kind: 'mashpi' }> {
  return { kind: 'mashpi', ...mashpi };
}