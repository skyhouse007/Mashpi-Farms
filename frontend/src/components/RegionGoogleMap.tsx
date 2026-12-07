import { useEffect } from 'react';
import { APIProvider, AdvancedMarker, Map, useMap } from '@vis.gl/react-google-maps';
import type { HoverSpotId, NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { FARM_COORDS } from '../data/nearbyVisitPlaces';
import type { RegionMapProps } from './RegionLeafletMap';
import { MapFarmMarker } from './MapFarmMarker';

const PADDING = { top: 56, right: 56, bottom: 56, left: 56 };

function FitBounds({ places }: { places: NearbyVisitPlace[] }) {
  const map = useMap();
  useEffect(() => {
    if (!map || typeof google === 'undefined') return;
    const bounds = new google.maps.LatLngBounds();
    bounds.extend({ lat: FARM_COORDS.lat, lng: FARM_COORDS.lng });
    for (const p of places) {
      bounds.extend({ lat: p.lat, lng: p.lng });
    }
    map.fitBounds(bounds, PADDING);
  }, [map, places]);
  return null;
}

function MarkerDot({ active, variant }: { active: boolean; variant: 'farm' | 'place' }) {
  const farm = variant === 'farm';
  const size = farm ? 26 : active ? 22 : 18;
  return (
    <div
      className={`rounded-full border-2 shadow-md transition-transform duration-150 ${active ? 'scale-110' : ''}`}
      style={{
        width: size,
        height: size,
        backgroundColor: farm ? '#1d3629' : active ? '#c9a962' : '#2563eb',
        borderColor: farm ? '#c9a962' : active ? '#1d3629' : '#1d4ed8',
      }}
    />
  );
}

function RegionGoogleMapInner({ places, hoveredId, onHover, onHoverEnd, mapId }: RegionMapProps & { mapId: string }) {
  return (
    <div className="absolute inset-0 z-0">
    <Map
      mapId={mapId}
      style={{ width: '100%', height: '100%' }}
      className="h-full w-full"
      defaultCenter={{ lat: FARM_COORDS.lat, lng: FARM_COORDS.lng }}
      defaultZoom={10}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      clickableIcons={false}
      fullscreenControl
      zoomControl
      streetViewControl={false}
      mapTypeControl={false}
    >
      <FitBounds places={places} />
      <AdvancedMarker
        position={{ lat: FARM_COORDS.lat, lng: FARM_COORDS.lng }}
        zIndex={hoveredId === 'mashpi' ? 1000 : 10}
      >
        <div
          onMouseEnter={() => onHover('mashpi')}
          onMouseLeave={() => onHoverEnd()}
          onFocus={() => onHover('mashpi')}
          onBlur={() => onHoverEnd()}
          role="button"
          tabIndex={0}
        >
          <MapFarmMarker active={hoveredId === 'mashpi'} />
        </div>
      </AdvancedMarker>
      {places.map((place) => {
        const active = hoveredId === place.id;
        return (
          <AdvancedMarker
            key={place.id}
            position={{ lat: place.lat, lng: place.lng }}
            zIndex={active ? 900 : 1}
          >
            <div
              className="cursor-pointer"
              onMouseEnter={() => onHover(place.id as HoverSpotId)}
              onMouseLeave={() => onHoverEnd()}
              onFocus={() => onHover(place.id as HoverSpotId)}
              onBlur={() => onHoverEnd()}
              role="button"
              tabIndex={0}
            >
              <MarkerDot active={active} variant="place" />
            </div>
          </AdvancedMarker>
        );
      })}
    </Map>
    </div>
  );
}

export function RegionGoogleMap(props: RegionMapProps & { apiKey: string; mapId: string }) {
  const { apiKey, mapId, ...rest } = props;
  return (
    <APIProvider apiKey={apiKey}>
      <RegionGoogleMapInner mapId={mapId} {...rest} />
    </APIProvider>
  );
}