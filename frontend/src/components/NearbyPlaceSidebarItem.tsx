import type { NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { formatOpeningStatus } from '../utils/openingHours';

type Props = {
  place: NearbyVisitPlace;
  eyebrow: string;
  active?: boolean;
  /** Dark plum sidebar (region explore) */
  panelTone?: 'default' | 'plum';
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
  panelTone = 'default',
  onMouseEnter,
  onMouseLeave,
  mapsHref,
}: Props) {
  const hoursLine = formatOpeningStatus(place.openNow, place.openingHours);
  const meta = metaLine(place);
  const onPlum = panelTone === 'plum';

  const titleClass = active
    ? 'font-display text-lg leading-snug !text-[var(--header-book-fg)]'
    : onPlum
      ? 'font-display text-lg leading-snug !text-[var(--story-section-text)]'
      : 'font-display text-lg text-forest-900 leading-snug';
  const titleLinkClass = `${titleClass} hover:opacity-90`;
  const eyebrowClass = active
    ? 'text-xs font-normal leading-none mb-1 !text-[color:color-mix(in_srgb,var(--header-book-fg)_68%,transparent)]'
    : onPlum
      ? 'text-xs font-normal leading-none mb-1 !text-[color:color-mix(in_srgb,var(--story-section-text)_65%,transparent)]'
      : 'text-xs text-forest-500 font-normal leading-none mb-1';
  const metaClass = active
    ? 'text-sm mt-1 truncate !text-[color:color-mix(in_srgb,var(--header-book-fg)_72%,transparent)]'
    : onPlum
      ? 'text-sm mt-1 truncate !text-[color:color-mix(in_srgb,var(--story-section-text)_68%,transparent)]'
      : 'text-sm text-forest-600 mt-1 truncate';
  const descriptionClass = active
    ? 'text-sm mt-1 line-clamp-2 leading-snug !text-[color:color-mix(in_srgb,var(--header-book-fg)_72%,transparent)]'
    : onPlum
      ? 'text-sm mt-1 line-clamp-2 leading-snug !text-[color:color-mix(in_srgb,var(--story-section-text)_68%,transparent)]'
      : 'text-sm text-forest-600 mt-1 line-clamp-2 leading-snug';
  const hoursClass = active
    ? 'text-xs mt-1.5 leading-snug !text-[color:color-mix(in_srgb,var(--header-book-fg)_65%,transparent)]'
    : onPlum
      ? 'text-xs mt-1.5 leading-snug !text-[color:color-mix(in_srgb,var(--story-section-text)_62%,transparent)]'
      : 'text-xs text-forest-500 mt-1.5 leading-snug';

  const title = mapsHref ? (
    <a
      href={mapsHref}
      target="_blank"
      rel="noopener noreferrer"
      className={titleLinkClass}
    >
      {place.name}
    </a>
  ) : (
    <p className={titleClass}>{place.name}</p>
  );

  return (
    <li
      className={`flex gap-4 py-4 border-t border-sand-200 first:border-t-0 transition-colors cursor-default font-sans text-base font-light ${
        active ? 'nearby-place-sidebar-item--active -mx-1 px-1 rounded-lg' : ''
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
        <p className={eyebrowClass}>{eyebrow}</p>
        {title}
        {meta && (
          <p className={metaClass} title={meta}>
            {meta}
          </p>
        )}
        <p className={descriptionClass}>{place.description}</p>
        {hoursLine && <p className={hoursClass}>{hoursLine}</p>}
      </div>
    </li>
  );
}