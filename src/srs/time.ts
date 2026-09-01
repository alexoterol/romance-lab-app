/**
 * Calendar helpers shared by the scheduler, the streak logic and the
 * activity calendar.
 *
 * These are deliberately calendar-aware rather than arithmetic on
 * milliseconds: a day is "the local day", not "86,400,000 ms", so daylight
 * saving transitions don't silently shift a due date or break a streak.
 */

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Start of the local day containing `timestamp`.
 *
 * `dayRolloverMinutes` shifts the boundary for learners who study past
 * midnight — 240 means "the day rolls over at 4am", so a 1am session still
 * counts toward the previous day.
 */
export function startOfStudyDay(timestamp: number, dayRolloverMinutes = 0): number {
  const shifted = new Date(timestamp - dayRolloverMinutes * 60 * 1000);
  const dayStart = new Date(
    shifted.getFullYear(),
    shifted.getMonth(),
    shifted.getDate(),
    0,
    0,
    0,
    0,
  );
  return dayStart.getTime() + dayRolloverMinutes * 60 * 1000;
}

/** Local date key `YYYY-MM-DD` for a timestamp. */
export function dayKey(timestamp: number, dayRolloverMinutes = 0): string {
  const shifted = new Date(timestamp - dayRolloverMinutes * 60 * 1000);
  const year = shifted.getFullYear();
  const month = String(shifted.getMonth() + 1).padStart(2, '0');
  const day = String(shifted.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse a `YYYY-MM-DD` key into a local-midnight timestamp. */
export function dayKeyToTimestamp(key: string): number {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1).getTime();
}

/**
 * Whole days from `fromKey` to `toKey`; negative if `toKey` is earlier.
 * Rounded, so a DST transition (a 23- or 25-hour day) still counts as one day.
 */
export function daysBetween(fromKey: string, toKey: string): number {
  return Math.round((dayKeyToTimestamp(toKey) - dayKeyToTimestamp(fromKey)) / MS_PER_DAY);
}
