import { useEffect, useRef, useState } from 'react';
import { FARM_LOCATION } from '../data/farmLocation';
import { googleMapsPlaceUrl, type HoverSpotId } from '../data/nearbyVisitPlaces';
import { useNearbyPlaces } from '../hooks/useNearbyPlaces';
import { NearbyPlaceSidebarItem } from './NearbyPlaceSidebarItem';
import { mashpiToMapSpot, PlacePreviewCard } from './PlacePreviewCard';
import { RegionNearbyMap } from './RegionNearbyMap';
import { NearbyVisitMapLegendDot } from './RegionMapLegend';

export function CottageLocationMap() {
  const { places, mashpi } = useNearbyPlaces();
  const [mapReady, setMapReady] = useState(false);
  const [hoveredId, setHoveredId] = useState<HoverSpotId | null>(null);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setMapReady(true);
    return () => clearTimeout(hoverTimeout.current);
  }, []);

  function setHover(id: HoverSpotId) {
    clearTimeout(hoverTimeout.current);
    setHoveredId(id);
  }

  function clearHover() {
    clearTimeout(hoverTimeout.current);
    hoverTimeout.current = setTimeout(() => setHoveredId(null), 180);
  }

  function keepHover() {
    clearTimeout(hoverTimeout.current);
  }

  const hoverSpot =
    hoveredId === 'mashpi'
      ? mashpiToMapSpot(mashpi)
      : hoveredId
        ? (() => {
            const p = places.find((x) => x.id === hoveredId);
            return p ? { kind: 'place' as const, ...p } : null;
          })()
        : null;

  return (
    <div className="cottage-location__map-panel">
      <div className="cottage-location__map-stage">
        {mapReady ? (
          <RegionNearbyMap
            places={places}
            hoveredId={hoveredId}
            onHover={setHover}
            onHoverEnd={clearHover}
          />
        ) : (
          <div className="cottage-location__map-loading">Loading map…</div>
        )}
        {hoverSpot ? (
          <div className="cottage-location__map-preview pointer-events-none absolute inset-0 z-[400] flex items-end justify-start p-4">
            <PlacePreviewCard
              spot={hoverSpot}
              className="pointer-events-auto w-full max-w-[18rem] sm:max-w-xs"
              onMouseEnter={keepHover}
              onMouseLeave={clearHover}
            />
          </div>
        ) : null}
      </div>

      <aside
        className="region-explore-sidebar cottage-location__nearby-sidebar border-t lg:border-l lg:border-t-0 border-sand-200 px-4 py-3 sm:px-5 font-sans antialiased"
        aria-label="Nearby places"
      >
        <div className="region-explore-sidebar__heading flex items-center gap-2.5 border-b pb-1 pt-2">
          <span>Your stay</span>
        </div>
        <ul>
          <NearbyPlaceSidebarItem
            place={mashpi}
            eyebrow=""
            panelTone="cottage"
            imageMode="mashpi-logo"
            active={hoveredId === 'mashpi'}
            onMouseEnter={() => setHover('mashpi')}
            onMouseLeave={clearHover}
            mapsHref={mashpi.googleMapsUri || FARM_LOCATION.mapsUrl}
          />
        </ul>
        <div className="region-explore-sidebar__heading mt-2 flex items-center gap-2.5 border-t pt-6 pb-1">
          <NearbyVisitMapLegendDot />
          <span>Nearby</span>
        </div>
        <ul>
          {places.map((place) => (
            <NearbyPlaceSidebarItem
              key={place.id}
              place={place}
              eyebrow={`${place.distance} from Mashpi`}
              panelTone="cottage"
              active={hoveredId === place.id}
              onMouseEnter={() => setHover(place.id)}
              onMouseLeave={clearHover}
              mapsHref={googleMapsPlaceUrl(place)}
            />
          ))}
        </ul>
        <a
          href={FARM_LOCATION.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="region-explore-sidebar__maps-link mt-6 block border-t pt-4 text-xs"
        >
          Open Mashpi on Google Maps →
        </a>
      </aside>
    </div>
  );
}