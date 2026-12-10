export const MASHPI_OPEN_QUERY_EVENT = 'mashpi:open-query';

export function openMashpiQueryPanel() {
  window.dispatchEvent(new Event(MASHPI_OPEN_QUERY_EVENT));
}