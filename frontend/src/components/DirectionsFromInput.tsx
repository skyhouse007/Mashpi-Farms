import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import { FARM_LOCATION } from '../data/farmLocation';

type Suggestion = { placeId: string; label: string };

type Props = {
  tone?: 'dark' | 'plum';
};

export function DirectionsFromInput({ tone = 'dark' }: Props) {
  const onPlum = tone === 'plum';
  const mutedText = onPlum
    ? 'text-[color:color-mix(in_srgb,var(--story-section-text)_80%,transparent)]'
    : 'text-sm text-white/80';
  const labelClass = onPlum
    ? 'text-xs sm:text-sm uppercase tracking-widest text-[var(--story-section-text)] block mb-2'
    : 'text-xs sm:text-sm uppercase tracking-widest text-white block mb-2';
  const hintText = onPlum ? 'text-sm text-gold-400/90' : 'text-sm text-white/75';
  const linkClass = onPlum
    ? 'inline-block mt-4 text-xs sm:text-sm uppercase tracking-widest text-[var(--story-section-text)] border-b border-gold-400 pb-0.5 hover:text-gold-400'
    : 'inline-block mt-4 text-xs sm:text-sm uppercase tracking-widest text-white border-b border-white/60 pb-0.5 hover:text-white/85';
  const subtleLink = onPlum
    ? 'inline-block mt-4 text-xs sm:text-sm text-[color:color-mix(in_srgb,var(--story-section-text)_78%,transparent)] hover:text-gold-400 underline-offset-2 hover:underline'
    : 'inline-block mt-4 text-xs sm:text-sm text-white/85 hover:text-white underline-offset-2 hover:underline';
  const legal = onPlum
    ? 'text-xs text-[color:color-mix(in_srgb,var(--story-section-text)_55%,transparent)] mt-3'
    : 'text-xs text-white/60 mt-3';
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
      <label htmlFor="directions-from" className={labelClass}>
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
        className={`w-full px-3 py-2.5 text-sm md:text-base border rounded-md focus:outline-none focus:ring-2 ${
          onPlum
            ? 'bg-forest-950/40 border-white/25 text-[var(--story-section-text)] placeholder:text-[color:color-mix(in_srgb,var(--story-section-text)_45%,transparent)] focus:ring-gold-400/80'
            : 'bg-white/10 border-white/30 text-white placeholder:text-white/50 focus:ring-white/50'
        }`}
      />
      {loading && <p className={`${mutedText} mt-2`}>Searching…</p>}
      {hint && !loading && <p className={`${hintText} mt-2`}>{hint}</p>}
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
          className={linkClass}
        >
          Open driving directions to Mashpi →
        </a>
      )}
      <a
        href={mapsDestinationUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={subtleLink}
      >
        Open Mashpi Farms in Google Maps
      </a>
      <p className={legal}>Places powered by Google</p>
    </div>
  );
}