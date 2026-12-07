import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { FARM_LOCATION } from '../data/farmLocation';

type Suggestion = { placeId: string; label: string };

export function DirectionsFromInput() {
  const [input, setInput] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [directionsUrl, setDirectionsUrl] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    clearTimeout(debounce.current);
    const q = input.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      setHint(null);
      return;
    }
    debounce.current = setTimeout(() => {
      setLoading(true);
      setHint(null);
      api
        .placesAutocomplete(q)
        .then(({ suggestions: next, configured }) => {
          setSuggestions(next);
          setOpen(next.length > 0);
          if (configured === false) {
            setHint('Place search needs Google Places on the server. You can still open Mashpi in Maps below.');
          } else if (next.length === 0) {
            setHint('No matches—try a city name or “Kempegowda airport”.');
          }
        })
        .catch((err: Error) => {
          setSuggestions([]);
          setOpen(false);
          setHint(err.message || 'Could not search places. Check that the backend is running.');
        })
        .finally(() => setLoading(false));
    }, 280);
    return () => clearTimeout(debounce.current);
  }, [input]);

  async function pick(s: Suggestion) {
    setInput(s.label);
    setOpen(false);
    setHint(null);
    try {
      const { url } = await api.directionsToFarmUrl(s.placeId);
      setDirectionsUrl(url);
    } catch {
      setDirectionsUrl(null);
      setHint('Could not build directions link. Try opening Mashpi in Google Maps instead.');
    }
  }

  const mapsDestinationUrl = FARM_LOCATION.mapsUrl;

  return (
    <div className="mt-6 text-left">
      <label htmlFor="directions-from" className="text-xs sm:text-sm uppercase tracking-widest text-gold-400 block mb-2">
        Where are you coming from?
      </label>
      <input
        id="directions-from"
        type="text"
        autoComplete="off"
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setDirectionsUrl(null);
        }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        placeholder="City, airport, or address"
        className="w-full px-3 py-2.5 text-sm md:text-base bg-forest-950/70 border border-white/30 text-white placeholder:text-white/50 rounded-md focus:outline-none focus:ring-2 focus:ring-gold-400/80"
      />
      {loading && <p className="text-sm text-white/80 mt-2">Searching…</p>}
      {hint && !loading && <p className="text-sm text-gold-300/90 mt-2">{hint}</p>}
      {open && suggestions.length > 0 && (
        <ul
          className="mt-1 max-h-48 overflow-y-auto rounded-md border border-white/25 bg-forest-950/95 shadow-lg z-20 relative"
          role="listbox"
        >
          {suggestions.map((s) => (
            <li key={s.placeId}>
              <button
                type="button"
                role="option"
                className="w-full text-left px-3 py-2.5 text-sm md:text-base text-white hover:bg-forest-800/80"
                onClick={() => pick(s)}
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {directionsUrl && (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-4 text-xs sm:text-sm uppercase tracking-widest text-white border-b border-gold-400 pb-0.5 hover:text-gold-300"
        >
          Open driving directions to Mashpi →
        </a>
      )}
      <a
        href={mapsDestinationUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block mt-4 text-xs sm:text-sm text-white/80 hover:text-gold-300 underline-offset-2 hover:underline"
      >
        Open Mashpi Farms in Google Maps
      </a>
      <p className="text-xs text-white/60 mt-3">Places powered by Google</p>
    </div>
  );
}