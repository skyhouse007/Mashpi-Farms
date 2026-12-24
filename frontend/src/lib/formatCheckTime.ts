/** 24h "HH:mm" → "2:00 PM" for guest-facing copy. */
export function formatCheckTime12h(time: string | undefined): string {
  if (!time?.trim()) return '';
  const [hRaw, mRaw] = time.trim().split(':');
  const h = Number(hRaw);
  const m = mRaw !== undefined ? Number(mRaw) : 0;
  if (!Number.isFinite(h)) return time;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  const minutes = Number.isFinite(m) ? `:${String(m).padStart(2, '0')}` : ':00';
  return `${hour12}${minutes} ${period}`;
}

/** Guest-facing times like Airbnb listing copy (lowercase am/pm). */
export function formatCheckTimeAirbnb(time: string | undefined): string {
  const formatted = formatCheckTime12h(time);
  if (!formatted) return '';
  return formatted.replace(/ AM$/, ' am').replace(/ PM$/, ' pm');
}