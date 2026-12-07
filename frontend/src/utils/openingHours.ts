const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatOpeningStatus(
  openNow: boolean | null | undefined,
  weekdayDescriptions?: string[] | null
): string | null {
  const todayName = WEEKDAYS[new Date().getDay()];
  const todayLine = weekdayDescriptions?.find((line) => line.startsWith(`${todayName}:`));
  const todayHours = todayLine?.split(': ').slice(1).join(': ');

  if (openNow === true) {
    return todayHours ? `Open now · ${todayHours}` : 'Open now';
  }
  if (openNow === false) {
    return todayHours ? `Closed now · ${todayHours}` : 'Closed now';
  }
  if (todayLine) return todayLine;
  if (weekdayDescriptions?.[0]) return weekdayDescriptions[0];
  return null;
}