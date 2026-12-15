import { useEffect, useState } from 'react';
import { api } from '../api';
import { FARM_LOCATION } from '../data/farmLocation';
import { NEARBY_VISIT_PLACES, type NearbyVisitPlace } from '../data/nearbyVisitPlaces';
import { mediaUrl } from '../lib/mediaUrl';

function withSiteMedia(place: NearbyVisitPlace): NearbyVisitPlace {
  return { ...place, imageUrl: mediaUrl(place.imageUrl) };
}

const FALLBACK_MASHPI: NearbyVisitPlace = {
  id: 'mashpi',
  name: FARM_LOCATION.name,
  distance: '',
  category: 'You are here',
  description:
    'Your base in Bommasettihalli, Kotaladinne—cottages, farmland, and the green belt north of Bengaluru.',
  imageUrl: mediaUrl('/hero/slide-2.jpg'),
  lat: FARM_LOCATION.coordinates.lat,
  lng: FARM_LOCATION.coordinates.lng,
  mapsQuery: FARM_LOCATION.full,
  googleMapsUri: FARM_LOCATION.mapsUrl,
};

export function useNearbyPlaces() {
  const [places, setPlaces] = useState<NearbyVisitPlace[]>(NEARBY_VISIT_PLACES);
  const [mashpi, setMashpi] = useState<NearbyVisitPlace>(FALLBACK_MASHPI);
  const [loading, setLoading] = useState(true);
  const [fromGoogle, setFromGoogle] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .getNearbyPlaces()
      .then(({ places: next, mashpi: farm, meta }) => {
        if (cancelled) return;
        setPlaces(next.map(withSiteMedia));
        setMashpi(withSiteMedia(farm || FALLBACK_MASHPI));
        setFromGoogle(
          meta.googleConfigured &&
            (next.some((p) => p.dataSource === 'google') || farm?.dataSource === 'google')
        );
      })
      .catch(() => {
        if (!cancelled) {
          setPlaces(NEARBY_VISIT_PLACES.map(withSiteMedia));
          setMashpi(FALLBACK_MASHPI);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { places, mashpi, loading, fromGoogle };
}