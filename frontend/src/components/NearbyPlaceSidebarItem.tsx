import type { NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { formatOpeningStatus } from '../utils/openingHours';

type Props = {
  place: NearbyVisitPlace;
  eyebrow: string;
  active?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  mapsHref?: string;
};

function metaLine(place: NearbyVisitPlace) {
  const parts: string[] = [];
  if (place.rating != null) {
    parts.push(`${place.rating.toFixed(1)} ★`);
    if (place.userRatingCount != null) {
      parts.push(`(${place.userRatingCount.toLocaleString()})`);
    }
  }
  if (place.category) {
    parts.push(place.category);
  }
  return parts.join(' · ');
}

export function NearbyPlaceSidebarItem({
  place,
  eyebrow,
  active = false,
  onMouseEnter,
  onMouseLeave,
  mapsHref,
}: Props) {
  const hoursLine = formatOpeningStatus(place.openNow, place.openingHours);
  const meta = metaLine(place);

  const title = mapsHref ? (
    <a
      href={mapsHref}
      target="_blank"
      rel="noopener noreferrer"
      className="font-display text-lg text-forest-900 hover:text-forest-700 leading-snug"
    >
      {place.name}
    </a>
  ) : (
    <p className="font-display text-lg text-forest-900 leading-snug">{place.name}</p>
  );

  return (
    <li
      className={`flex gap-4 py-4 border-t border-sand-200 first:border-t-0 transition-colors cursor-default font-sans text-base font-light ${
        active ? 'bg-sand-100 -mx-1 px-1 rounded-lg' : ''
      }`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <img
        src={place.imageUrl}
        alt=""
        className="w-[60px] h-[60px] object-cover rounded-lg shrink-0 bg-sand-100"
        loading="lazy"
      />
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-xs text-forest-500 font-normal leading-none mb-1">{eyebrow}</p>
        {title}
        {meta && (
          <p className="text-sm text-forest-600 mt-1 truncate" title={meta}>
            {meta}
          </p>
        )}
        <p className="text-sm text-forest-600 mt-1 line-clamp-2 leading-snug">{place.description}</p>
        {hoursLine && <p className="text-xs text-forest-500 mt-1.5 leading-snug">{hoursLine}</p>}
      </div>
    </li>
  );
}