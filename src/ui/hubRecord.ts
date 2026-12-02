// Reharm Daily hub record (`daily:v1:walk`). Pure builders + a guarded writer. Spec §4 "Data".
import { addDays, localDateKey } from '../engine/date';
import type { LabMove } from '../engine/templates';
import { type Tier, tierLine } from './logic';

export const HUB_KEY = 'daily:v1:walk';

export interface HubRecord {
  v: 1;
  gameId: 'walk';
  dateKey: string;
  puzzleNo: number;
  status: 'new' | 'in_progress' | 'done';
  score: number | null;
  scoreLabel: string;
  tierIcon?: string;
  streak: number;
  bestScore?: number | null;
  playedCount?: number;
  progressLabel?: string;
  shareText?: string;
  labMove?: LabMove | null;
  updatedAt: number;
}

export interface FinishedDay {
  dateKey: string;
  solved: boolean;
  takesUsed: number;
}

export interface DayView {
  dateKey: string;
  puzzleNo: number;
  labMove: LabMove | null;
  status: 'play' | 'solved' | 'walked-off';
  tier: Tier | null;
  takesUsed: number;
  hintsUsed: number;
  /** Cells holding a note (pins and hints included). */
  filled: number;
  /** Cells fixed by the puzzle itself. */
  pinned: number;
}

const ICON: Record<Tier, string> = { pure: '★', first: '✓', solved: '↻', 'walked-off': '✗' };
const ORD = ['', '1st', '2nd', '3rd'];

/** Streak (any finished day counts, as STEPWISE does) alive if today or yesterday is finished. */
export function streakOf(days: readonly FinishedDay[], todayKey: string): number {
  const keys = new Set(days.map((d) => d.dateKey));
  let cursor = keys.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let n = 0;
  while (keys.has(cursor)) {
    n++;
    cursor = addDays(cursor, -1);
  }
  return n;
}

export function buildHubRecord(day: DayView, finished: readonly FinishedDay[], now: Date = new Date()): HubRecord {
  const base = {
    v: 1 as const,
    gameId: 'walk' as const,
    dateKey: day.dateKey,
    puzzleNo: day.puzzleNo,
    streak: streakOf(finished, localDateKey(now)),
    bestScore: finished.filter((d) => d.solved).reduce<number | null>((b, d) => (b === null || d.takesUsed < b ? d.takesUsed : b), null),
    playedCount: finished.length,
    updatedAt: now.getTime(),
  };
  if (day.status !== 'play') {
    const tier: Tier = day.tier ?? (day.status === 'solved' ? 'solved' : 'walked-off');
    if (tier === 'walked-off') {
      return {
        ...base,
        status: 'done',
        score: null,
        scoreLabel: `Walked off · ${day.takesUsed} takes`,
        tierIcon: ICON[tier],
        progressLabel: '16/16 beats',
        shareText: '👣 WALK: ✗ walked off',
        labMove: day.labMove,
      };
    }
    const label = `${ORD[day.takesUsed] ?? `${day.takesUsed}th`} take · ${day.hintsUsed} ${day.hintsUsed === 1 ? 'hint' : 'hints'}`;
    return {
      ...base,
      status: 'done',
      score: day.takesUsed,
      scoreLabel: label,
      tierIcon: ICON[tier],
      progressLabel: '16/16 beats',
      shareText: `👣 WALK: ${label} ${ICON[tier]}`,
      labMove: day.labMove,
    };
  }
  const started = day.takesUsed > 0 || day.hintsUsed > 0 || day.filled > day.pinned;
  if (!started) return { ...base, status: 'new', score: null, scoreLabel: '' };
  const label = `${day.filled}/16 beats${day.takesUsed ? ` · take ${day.takesUsed + 1}` : ''}`;
  return { ...base, status: 'in_progress', score: null, scoreLabel: label, progressLabel: `${day.filled}/16 beats`, labMove: null };
}

/** A finished day never regresses, and a different day only gets replaced by real progress. */
export function shouldReplace(prev: Partial<HubRecord> | null, next: HubRecord): boolean {
  if (next.status === 'done') return true;
  if (!prev || prev.dateKey !== next.dateKey) return next.status === 'in_progress';
  if (prev.status === 'done') return false;
  if (next.status === 'new') return prev.puzzleNo === next.puzzleNo;
  return true;
}

function finishedDays(): FinishedDay[] {
  const out: FinishedDay[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    const m = k?.match(/^walk:v1:day:(\d{4}-\d{2}-\d{2})$/);
    if (!k || !m) continue;
    try {
      const d = JSON.parse(localStorage.getItem(k) ?? 'null') as { status?: string; takesUsed?: number } | null;
      if (d && (d.status === 'solved' || d.status === 'walked-off')) {
        out.push({ dateKey: m[1], solved: d.status === 'solved', takesUsed: d.takesUsed ?? 3 });
      }
    } catch {
      /* skip a corrupt day */
    }
  }
  return out;
}

/** Writes the hub record. Previews (before launch, or a future ?date=) never touch it. */
export function writeHubRecord(day: DayView, now: Date = new Date()): void {
  if (day.puzzleNo < 1 || day.dateKey > localDateKey(now)) return;
  try {
    const next = buildHubRecord(day, finishedDays(), now);
    const prevRaw = localStorage.getItem(HUB_KEY);
    const prev = prevRaw ? (JSON.parse(prevRaw) as Partial<HubRecord> | null) : null;
    if (shouldReplace(prev, next)) localStorage.setItem(HUB_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the game works without the hub record */
  }
}

export { tierLine };
