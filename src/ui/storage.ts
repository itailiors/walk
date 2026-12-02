// localStorage under walk:v1:*. Every access is wrapped: storage can be blocked or throw.
import type { Tier } from './logic';

export interface Prefs {
  muted: boolean;
  dots: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  tutorialSeen: boolean;
}

export interface DayState {
  genVersion: number;
  take: (number | null)[];
  hintCells: number[];
  takesUsed: number;
  hintsUsed: number;
  /** Per take: whether each bar was clean (share-card rows). */
  results: boolean[][];
  status: 'play' | 'solved' | 'walked-off';
  tier: Tier | null;
  /** Last failed take, for the walked-off A/B (null entries = empty). */
  lastTake: (number | null)[] | null;
}

const PREFS_KEY = 'walk:v1:prefs';
const dayKey = (dateKey: string): string => `walk:v1:day:${dateKey}`;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore: the game works without persistence */
  }
}

export function loadPrefs(): Prefs {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saved = read<Partial<Prefs>>(PREFS_KEY) ?? {};
  return {
    muted: saved.muted ?? false,
    dots: saved.dots ?? true,
    highContrast: saved.highContrast ?? false,
    reducedMotion: saved.reducedMotion ?? reduced,
    tutorialSeen: saved.tutorialSeen ?? false,
  };
}

export const savePrefs = (p: Prefs): void => write(PREFS_KEY, p);

export function loadDay(dateKey: string, genVersion: number): DayState | null {
  const d = read<DayState>(dayKey(dateKey));
  return d && d.genVersion === genVersion && Array.isArray(d.take) && d.take.length === 16 ? d : null;
}

export const saveDay = (dateKey: string, d: DayState): void => write(dayKey(dateKey), d);
