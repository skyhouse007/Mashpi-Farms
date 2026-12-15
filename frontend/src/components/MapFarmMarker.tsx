import L from 'leaflet';
import { mediaUrl } from '../lib/mediaUrl';

export const MASHPI_LOGO_SRC = mediaUrl('/mashpi-logo.png?v=3');

export function createFarmLeafletIcon(active: boolean) {
  const scale = active ? 1.1 : 1;
  const html = `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%) scale(${scale});transform-origin:bottom center;">
    <div style="background:#fff;border:3px solid #c9a962;border-radius:12px;box-shadow:0 4px 14px rgba(0,0,0,.22);padding:4px 6px;display:flex;align-items:center;justify-content:center;">
      <img src="${MASHPI_LOGO_SRC}" alt="" style="height:36px;width:auto;max-width:56px;object-fit:contain;display:block;" />
    </div>
    <span style="margin-top:6px;font:600 10px system-ui,sans-serif;color:#1d3629;background:rgba(255,255,255,.95);padding:2px 8px;border-radius:6px;border:1px solid #e8e0d4;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.1);">Mashpi Farms</span>
  </div>`;
  return L.divIcon({
    className: 'leaflet-farm-marker',
    html,
    iconSize: [1, 1],
    iconAnchor: [0, 0],
  });
}

/** Mashpi Farms map pin — site logo (Google AdvancedMarker + Leaflet). */
export function MapFarmMarker({
  active = false,
  showLabel = true,
}: {
  active?: boolean;
  showLabel?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center cursor-pointer transition-transform duration-150 ${
        active ? 'scale-110' : ''
      }`}
    >
      <div
        className="rounded-xl bg-white border-[3px] border-gold-400 shadow-lg px-1.5 py-1 flex items-center justify-center"
        aria-hidden
      >
        <img
          src={MASHPI_LOGO_SRC}
          alt=""
          className="h-9 sm:h-10 w-auto max-w-[4.5rem] object-contain"
          decoding="async"
        />
      </div>
      {showLabel && (
        <span className="mt-1.5 text-[10px] font-sans font-semibold text-forest-900 bg-white/95 px-2 py-0.5 rounded-md shadow border border-sand-200 whitespace-nowrap">
          Mashpi Farms
        </span>
      )}
    </div>
  );
}