import { MASHPI_LOGO_SRC } from './MapFarmMarker';

export function MashpiMapLegendIcon({ className = '' }: { className?: string }) {
  return (
    <span
      title="Mashpi Farms"
      className={`inline-flex items-center justify-center shrink-0 rounded-lg bg-white border-2 border-gold-400 shadow-sm px-1 py-0.5 ${className}`}
    >
      <img src={MASHPI_LOGO_SRC} alt="" className="h-6 w-auto max-w-[2.75rem] object-contain" decoding="async" />
    </span>
  );
}

export function NearbyVisitMapLegendDot({ className = '' }: { className?: string }) {
  return (
    <span
      title="Nearby visit on map"
      className={`inline-block h-4 w-4 shrink-0 rounded-full border-2 border-[#0c1410] bg-[#171717] shadow-sm ${className}`}
      aria-hidden
    />
  );
}