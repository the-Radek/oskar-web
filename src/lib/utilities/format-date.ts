/**
 * Format a date for display, Czech long style (e.g. "13. července 2026").
 *
 * @param date date to format
 * @returns formatted date string
 */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'long' }).format(date);
}

/**
 * Format a calendar date numerically, Czech style (e.g. "13. 7. 2026", or "13. 7." without year).
 * UTC, because ISO date strings ("2026-07-13") parse as UTC midnight.
 *
 * @param date date to format
 * @param withYear include the year
 * @returns formatted date string
 */
export function formatShortDate(date: Date, withYear = true): string {
  return new Intl.DateTimeFormat('cs-CZ', {
    day: 'numeric',
    month: 'numeric',
    ...(withYear && { year: 'numeric' }),
    timeZone: 'UTC',
  }).format(date);
}
