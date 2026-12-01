// Date keys are the player's LOCAL calendar day (YYYY-MM-DD), like the hub and the other games.
// Everything after that is pure calendar math on the key (parsed as UTC), so DST never skews it.

/** Puzzle #1. Placeholder until launch day is decided. */
export const LAUNCH_EPOCH = '2026-12-15';
const DAY_MS = 86_400_000;

export function localDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const parseKey = (key: string): number => Date.parse(`${key}T00:00:00Z`);

export function isDateKey(key: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(key) && !Number.isNaN(parseKey(key));
}

/** Days since 1970-01-01 for a date key. */
export const dayIndex = (key: string): number => Math.round(parseKey(key) / DAY_MS);

export function addDays(key: string, days: number): string {
  return new Date(parseKey(key) + days * DAY_MS).toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday. */
export const weekdayOf = (key: string): number => new Date(parseKey(key)).getUTCDay();

export function puzzleNumberFor(key: string): number {
  return dayIndex(key) - dayIndex(LAUNCH_EPOCH) + 1;
}

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
