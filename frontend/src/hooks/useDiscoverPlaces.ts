import { useEffect, useState } from 'react';
import { api } from '../api';
import type { DiscoverPlace } from '../data/nearbyVisitPlaces';

export function useDiscoverPlaces() {
  const [items, setItems] = useState<DiscoverPlace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .getDiscoverPlaces()
      .then(({ items: next }) => {
        if (!cancelled) setItems(next);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, loading };
}