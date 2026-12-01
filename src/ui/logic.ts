// Pure UI logic (no DOM): keyboard layout, labels, tiers and the share text. Unit-tested.
import type { Chord } from '../engine/theory';
import { mod12, pcName, spellChordTone, spellPc, noteName } from '../engine/theory';

export type Tier = 'pure' | 'first' | 'solved' | 'walked-off';

export interface KeySpec {
  midi: number;
  black: boolean;
  /** Black keys: left offset as a percentage of the white-key track. */
  posPct: number;
}

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);
export const isBlack = (midi: number): boolean => BLACK_PCS.has(mod12(midi));
export const isNatural = (midi: number): boolean => !isBlack(midi);

/** White keys in order, then black keys positioned on the boundary above the white key below. */
export function keyLayout(lo: number, hi: number): { whites: KeySpec[]; blacks: KeySpec[] } {
  const whiteMidis: number[] = [];
  const blackMidis: number[] = [];
  for (let m = lo; m <= hi; m++) (isBlack(m) ? blackMidis : whiteMidis).push(m);
  const n = whiteMidis.length;
  const whites: KeySpec[] = whiteMidis.map((midi) => ({ midi, black: false, posPct: 0 }));
  const blacks: KeySpec[] = blackMidis.map((m) => {
    const below = whiteMidis.filter((w) => w < m).length; // white keys under this black key
    return { midi: m, black: true, posPct: (below / n) * 100 };
  });
  return { whites, blacks };
}

/** Default pitch label for the roll axis and idle keys (F♯ rather than G♭, like the design). */
export function pitchLabel(midi: number): string {
  const pc = mod12(midi);
  const name = pc === 6 ? 'F♯' : pcName(spellPc(pc));
  return name + (Math.floor(midi / 12) - 1);
}

/** Key label in the context of a bar: chord tones keep their chord spelling (C♯ in A7). */
export function keyLabel(midi: number, chord: Chord): string {
  if (chord.tones.includes(mod12(midi))) return noteName(midi, spellChordTone(chord, midi));
  return pitchLabel(midi);
}

export const stripOctave = (label: string): string => label.replace(/[0-9]/g, '');

/** Wraps true ♭/♯ in a span the design styles. */
export const formatAcc = (text: string): string => text.replace(/([♭♯])/g, '<span class="walk-acc">$1</span>');

export function tierOf(args: { solved: boolean; takesUsed: number; hintsUsed: number; dotsOn: boolean }): Tier {
  if (!args.solved) return 'walked-off';
  if (args.takesUsed === 1 && args.hintsUsed === 0 && !args.dotsOn) return 'pure';
  if (args.takesUsed === 1 && args.hintsUsed === 0) return 'first';
  return 'solved';
}

/** "#4", or "Preview" for dates before launch (puzzle numbers below 1). */
export const puzzleLabel = (n: number): string => (n >= 1 ? `#${n}` : 'Preview');

const ORD =['', '1st', '2nd', '3rd'];

export function tierLine(tier: Tier, takesUsed: number, hintsUsed: number): string {
  if (tier === 'pure') return '★ Pure walk · 1st take';
  if (tier === 'first') return '✓ 1st take';
  if (tier === 'walked-off') return '✗ Walked off';
  return `↻ ${ORD[takesUsed] ?? `${takesUsed}th`} take${hintsUsed ? ` · 💡${hintsUsed}` : ''}`;
}

export function shareText(args: {
  puzzleNo: number;
  weekdayShort: string;
  moveName: string;
  takes: boolean[][];
  tier: Tier;
  takesUsed: number;
  hintsUsed: number;
  highContrast: boolean;
  url: string;
}): string {
  const pass = args.highContrast ? '🟦' : '🟩';
  const fail = args.highContrast ? '🟧' : '🟥';
  const rows = args.takes.map((bars, i) => `Take ${i + 1} ${bars.map((ok) => (ok ? pass : fail)).join('')}`);
  return [
    `👣 WALK ${puzzleLabel(args.puzzleNo)} · ${args.weekdayShort} · ${args.moveName}`,
    ...rows,
    tierLine(args.tier, args.takesUsed, args.hintsUsed),
    args.url,
  ].join('\n');
}

export function countdownText(now: Date): string {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${p(Math.floor(diff / 3600))}:${p(Math.floor((diff % 3600) / 60))}:${p(diff % 60)}`;
}
