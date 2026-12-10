import { useEffect, useRef, useState } from 'react';
import { googleMapsPlaceUrl, type HoverSpotId } from '../data/nearbyVisitPlaces';
import { FARM_LOCATION } from '../data/farmLocation';
import { useNearbyPlaces } from '../hooks/useNearbyPlaces';
import { RegionWeatherCard } from './RegionWeatherCard';
import { RegionNearbyMap } from './RegionNearbyMap';
import { NearbyPlaceSidebarItem } from './NearbyPlaceSidebarItem';
import { MashpiMapLegendIcon, NearbyVisitMapLegendDot } from './RegionMapLegend';
import { mashpiToMapSpot, PlacePreviewCard } from './PlacePreviewCard';

export function RegionExploreSection() {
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
    <section
      id="region-explore"
      className="section-pad bg-white border-t border-sand-200"
      aria-label="Explore the region"
    >
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        <RegionWeatherCard />

        <div className="rounded-2xl border border-sand-200 bg-sand-50 shadow-sm overflow-hidden">
          <div className="grid lg:grid-cols-[1fr_minmax(300px,400px)] min-h-[420px] lg:min-h-[520px]">
            <div className="relative bg-sand-200 min-h-[300px] h-[min(52vh,520px)] lg:min-h-[520px] lg:h-auto lg:aspect-auto">
              {mapReady ? (
                <RegionNearbyMap
                  places={places}
                  hoveredId={hoveredId}
                  onHover={setHover}
                  onHoverEnd={clearHover}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-forest-500">
                  Loading map…
                </div>
              )}
              {hoverSpot && (
                <div className="absolute inset-0 pointer-events-none z-[400] p-4 flex items-end justify-start">
                  <PlacePreviewCard
                    spot={hoverSpot}
                    className="pointer-events-auto w-full max-w-[18rem] sm:max-w-xs"
                    onMouseEnter={keepHover}
                    onMouseLeave={clearHover}
                  />
                </div>
              )}
            </div>

            <aside className="region-explore-sidebar border-t lg:border-t-0 lg:border-l border-sand-200 px-4 sm:px-5 py-3 overflow-y-auto max-h-[520px] font-sans antialiased">
              <div className="region-explore-sidebar__heading flex items-center gap-2.5 font-display text-xl pt-2 pb-1 border-b">
                <MashpiMapLegendIcon />
                <span>Your stay</span>
              </div>
              <ul>
                <NearbyPlaceSidebarItem
                  place={mashpi}
                  eyebrow="You are here"
                  panelTone="plum"
                  active={hoveredId === 'mashpi'}
                  onMouseEnter={() => setHover('mashpi')}
                  onMouseLeave={clearHover}
                  mapsHref={mashpi.googleMapsUri || FARM_LOCATION.mapsUrl}
                />
              </ul>
              <div className="region-explore-sidebar__heading flex items-center gap-2.5 font-display text-xl pt-6 pb-1 border-t mt-2">
                <NearbyVisitMapLegendDot />
                <span>Nearby</span>
              </div>
              <ul>
                {places.map((place) => (
                  <NearbyPlaceSidebarItem
                    key={place.id}
                    place={place}
                    eyebrow={`${place.distance} from Mashpi`}
                    panelTone="plum"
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
                className="region-explore-sidebar__maps-link block mt-6 pt-4 border-t text-xs"
              >
                Open Mashpi on Google Maps →
              </a>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}