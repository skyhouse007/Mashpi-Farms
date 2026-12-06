export function nightsBetween(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const ms = end - start;
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

export function datesOverlap(aStart, aEnd, bStart, bEnd) {
  const a0 = new Date(aStart);
  const a1 = new Date(aEnd);
  const b0 = new Date(bStart);
  const b1 = new Date(bEnd);
  a0.setHours(0, 0, 0, 0);
  a1.setHours(0, 0, 0, 0);
  b0.setHours(0, 0, 0, 0);
  b1.setHours(0, 0, 0, 0);
  return a0 < b1 && b0 < a1;
}

export function generateConfirmationCode() {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MF-${part()}${part()}`;
}