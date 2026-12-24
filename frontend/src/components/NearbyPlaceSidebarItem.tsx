import type { NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { mediaUrl } from '../lib/mediaUrl';
import { formatOpeningStatus } from '../utils/openingHours';

const MASHPI_LOGO_SRC = mediaUrl('/mashpi-logo.png?v=3');

type Props = {
  place: NearbyVisitPlace;
  eyebrow: string;
  active?: boolean;
  /** Dark plum sidebar (region explore) */
  panelTone?: 'default' | 'plum' | 'cottage';
  imageMode?: 'photo' | 'mashpi-logo';
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  mapsHref?: string;
};

function metaLine(place: NearbyVisitPlace, hideCategory = false) {
  const parts: string[] = [];
  if (place.rating != null) {
    parts.push(`${place.rating.toFixed(1)} ★`);
    if (place.userRatingCount != null) {
      parts.push(`(${place.userRatingCount.toLocaleString()})`);
    }
  }
  if (place.category && !hideCategory && place.category !== 'You are here') {
    parts.push(place.category);
  }
  return parts.join(' · ');
}

export function NearbyPlaceSidebarItem({
  place,
  eyebrow,
  active = false,
  panelTone = 'default',
  imageMode = 'photo',
  onMouseEnter,
  onMouseLeave,
  mapsHref,
}: Props) {
  const onPlum = panelTone === 'plum';
  const onCottage = panelTone === 'cottage';
  const hoursLine = formatOpeningStatus(place.openNow, place.openingHours);
  const meta = metaLine(place, onCottage && place.id === 'mashpi');

  const titleClass = onCottage
    ? 'text-base font-semibold leading-snug text-black'
    : active
      ? 'font-display text-lg leading-snug !text-[var(--header-book-fg)]'
      : onPlum
        ? 'font-display text-lg leading-snug !text-[var(--story-section-text)]'
        : 'font-display text-lg text-forest-900 leading-snug';
  const titleLinkClass = onCottage ? titleClass : `${titleClass} hover:opacity-90`;
  const eyebrowClass = onCottage
    ? 'text-xs font-normal leading-none mb-1 text-black'
    : active
      ? 'text-xs font-normal leading-none mb-1 !text-[color:color-mix(in_srgb,var(--header-book-fg)_68%,transparent)]'
      : onPlum
        ? 'text-xs font-normal leading-none mb-1 !text-[color:color-mix(in_srgb,var(--story-section-text)_65%,transparent)]'
        : 'text-xs text-forest-500 font-normal leading-none mb-1';
  const metaClass = onCottage
    ? 'text-sm mt-1 truncate text-black'
    : active
      ? 'text-sm mt-1 truncate !text-[color:color-mix(in_srgb,var(--header-book-fg)_72%,transparent)]'
      : onPlum
        ? 'text-sm mt-1 truncate !text-[color:color-mix(in_srgb,var(--story-section-text)_68%,transparent)]'
        : 'text-sm text-forest-600 mt-1 truncate';
  const descriptionClass = onCottage
    ? 'text-sm mt-1 line-clamp-2 leading-snug text-black'
    : active
      ? 'text-sm mt-1 line-clamp-2 leading-snug !text-[color:color-mix(in_srgb,var(--header-book-fg)_72%,transparent)]'
      : onPlum
        ? 'text-sm mt-1 line-clamp-2 leading-snug !text-[color:color-mix(in_srgb,var(--story-section-text)_68%,transparent)]'
        : 'text-sm text-forest-600 mt-1 line-clamp-2 leading-snug';
  const hoursClass = onCottage
    ? 'text-xs mt-1.5 leading-snug text-black'
    : active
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
      className={`flex gap-4 py-4 border-t border-sand-200 first:border-t-0 cursor-default font-sans text-base ${
        onCottage ? 'font-normal' : 'font-light'
      } ${
        active && panelTone !== 'cottage' ? 'nearby-place-sidebar-item--active -mx-1 px-1 rounded-lg transition-colors' : ''
      }${onCottage ? ' nearby-place-sidebar-item--cottage' : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {imageMode === 'mashpi-logo' ? (
        <div className="nearby-place-sidebar-item__logo-wrap" aria-hidden>
          <img src={MASHPI_LOGO_SRC} alt="" className="nearby-place-sidebar-item__logo" decoding="async" />
        </div>
      ) : (
        <img
          src={place.imageUrl}
          alt=""
          className="w-[60px] h-[60px] object-cover rounded-lg shrink-0 bg-sand-100"
          loading="lazy"
        />
      )}
      <div className="min-w-0 flex-1 pt-0.5">
        {eyebrow ? <p className={eyebrowClass}>{eyebrow}</p> : null}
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