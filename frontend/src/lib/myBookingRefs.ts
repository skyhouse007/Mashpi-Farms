const KEY = 'mashpi_booking_refs';

export function addMyBookingRef(confirmationCode: string | undefined | null) {
  if (!confirmationCode?.trim()) return;
  const code = confirmationCode.trim();
  const list = getMyBookingRefs().filter((c) => c !== code);
  list.unshift(code);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
}

export function getMyBookingRefs(): string[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((c): c is string => typeof c === 'string' && c.length > 0);
  } catch {
    return [];
  }
}