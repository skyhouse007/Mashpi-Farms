import type { NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { formatOpeningStatus } from '../utils/openingHours';
import { googleMapsPlaceUrl } from '../data/nearbyVisitPlaces';

type Props = {
  place: Pick<
    NearbyVisitPlace,
    'openingHours' | 'openNow' | 'websiteUri' | 'phone' | 'review' | 'googleMapsUri' | 'mapsQuery' | 'rating' | 'userRatingCount'
  >;
  showReview?: boolean;
  compact?: boolean;
};

export function PlaceDetailsExtras({ place, showReview = true, compact = false }: Props) {
  const hoursLine = formatOpeningStatus(place.openNow, place.openingHours);
  const mapsHref = place.googleMapsUri || googleMapsPlaceUrl(place as NearbyVisitPlace);

  return (
  <div className={compact ? 'space-y-1.5 mt-2' : 'space-y-2 mt-2'}>
      {place.rating != null && (
        <p className="text-xs text-forest-600">
          ★ {place.rating.toFixed(1)}
          {place.userRatingCount != null ? ` (${place.userRatingCount.toLocaleString()} on Google)` : ''}
        </p>
      )}
      {hoursLine && (
        <p className={`text-forest-600 ${compact ? 'text-xs' : 'text-sm'}`}>{hoursLine}</p>
      )}
      {(place.phone || place.websiteUri) && (
        <p className={`flex flex-wrap gap-x-3 gap-y-1 ${compact ? 'text-xs' : 'text-sm'}`}>
          {place.phone && (
            <a href={`tel:${place.phone.replace(/\s/g, '')}`} className="text-forest-700 hover:text-forest-900">
              {place.phone}
            </a>
          )}
          {place.websiteUri && (
            <a
              href={place.websiteUri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-forest-700 hover:text-forest-900 border-b border-sand-300"
            >
              Website
            </a>
          )}
        </p>
      )}
      {showReview && place.review?.text && (
        <blockquote className="text-xs text-forest-600 border-l-2 border-gold-400/60 pl-3 italic line-clamp-3">
          “{place.review.text}”
          <footer className="not-italic text-forest-500 mt-1">
            — {place.review.authorName}
            {place.review.rating != null ? ` · ${place.review.rating}★` : ''}
          </footer>
        </blockquote>
      )}
      {showReview && place.review?.text && (
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] uppercase tracking-widest text-forest-500 hover:text-forest-800"
        >
          More reviews on Google →
        </a>
      )}
    </div>
  );
}