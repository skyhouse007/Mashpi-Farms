import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Marker, useMap } from 'react-leaflet';
import { createFarmLeafletIcon } from './MapFarmMarker';
import L from 'leaflet';
import type { HoverSpotId, NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { FARM_COORDS, mapMarkerPositions } from '../data/nearbyVisitPlaces';
import 'leaflet/dist/leaflet.css';

function FitMarkers({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length < 1) return;
    const bounds = L.latLngBounds(positions.map(([lat, lng]) => [lat, lng]));
    map.fitBounds(bounds.pad(0.1));
  }, [map, positions]);
  return null;
}

export type RegionMapProps = {
  places: NearbyVisitPlace[];
  hoveredId: HoverSpotId | null;
  onHover: (id: HoverSpotId) => void;
  onHoverEnd: () => void;
};

export function RegionLeafletMap({ places, hoveredId, onHover, onHoverEnd }: RegionMapProps) {
  const positions = useMemo(() => mapMarkerPositions(places), [places]);
  const center: [number, number] = [FARM_COORDS.lat, FARM_COORDS.lng];
  const farmActive = hoveredId === 'mashpi';

  return (
    <div className="absolute inset-0 z-0">
    <MapContainer center={center} zoom={10} className="h-full w-full" scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitMarkers positions={positions} />
      <Marker
        position={[FARM_COORDS.lat, FARM_COORDS.lng]}
        icon={createFarmLeafletIcon(farmActive)}
        eventHandlers={{
          mouseover: () => onHover('mashpi'),
          mouseout: () => onHoverEnd(),
        }}
      />
      {places.map((place) => {
        const active = hoveredId === place.id;
        return (
          <CircleMarker
            key={place.id}
            center={[place.lat, place.lng]}
            radius={active ? 12 : 9}
            pathOptions={{
              color: active ? '#1d3629' : '#1d4ed8',
              weight: active ? 3 : 2,
              fillColor: active ? '#c9a962' : '#2563eb',
              fillOpacity: 0.95,
            }}
            eventHandlers={{
              mouseover: () => onHover(place.id),
              mouseout: () => onHoverEnd(),
            }}
          />
        );
      })}
    </MapContainer>
    </div>
  );
}