import { RegionGoogleMap } from './RegionGoogleMap';
import { RegionLeafletMap, type RegionMapProps } from './RegionLeafletMap';

export function RegionNearbyMap(props: RegionMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  const mapId = import.meta.env.VITE_GOOGLE_MAP_ID?.trim();

  if (apiKey && mapId) {
    return <RegionGoogleMap apiKey={apiKey} mapId={mapId} {...props} />;
  }

  return <RegionLeafletMap {...props} />;
}

export function regionMapUsesGoogle() {
  return Boolean(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() && import.meta.env.VITE_GOOGLE_MAP_ID?.trim()
  );
}