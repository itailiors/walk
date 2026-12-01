// Human-facing spelling of a puzzle: note names per cell and the reharm reveal on each beat 4.
import type { Puzzle } from './generator';
import { barOf, beatOf, CELLS, nextCell } from './solver';
import { mod12, noteName, pcName, spellApproach, spellChordTone, spellPc, type Chord, type Spelled } from './theory';

/** Spelling of `midi` at `cell`, given the note that follows it (for beat-4 approaches). */
export function spellCell(chords: readonly Chord[], cell: number, midi: number, nextMidi: number | null): Spelled {
  const chord = chords[barOf(cell)];
  const beat = beatOf(cell);
  if (beat === 0 && mod12(midi) === chord.rootPc) return chord.root;
  // A note that belongs to the bar's chord reads as that chord tone, approach or not (B♭ under B♭maj7).
  if (beat > 0 && chord.tones.includes(mod12(midi))) return spellChordTone(chord, midi);
  if (beat === 3 && nextMidi !== null && Math.abs(nextMidi - midi) === 1) {
    const target = chords[(barOf(cell) + 1) % 4].root;
    return spellApproach(target, midi > nextMidi ? 'sub' : 'lead');
  }
  return spellPc(mod12(midi));
}

export function cellName(chords: readonly Chord[], line: readonly (number | null)[], cell: number): string {
  const m = line[cell];
  if (m === null || m === undefined) return '';
  return noteName(m, spellCell(chords, cell, m, line[nextCell(cell)] ?? null));
}

export const lineNames = (chords: readonly Chord[], line: readonly number[]): string[] =>
  Array.from({ length: CELLS }, (_, cell) => cellName(chords, line, cell));

/**
 * The chord each beat-4 approach implies. From above: the tritone sub (a dominant on the approach
 * note, e.g. B♭7 into A). From below: the leading-tone °7 (a rootless V7♭9, e.g. C°7 into D♭).
 * When the approach note is the bar's own root (D♭ under D♭7 into C), the bar already IS that
 * chord (a dominant from above, a °7 from below), shown in parentheses.
 */
export function impliedChords(p: { chords: readonly Chord[]; solution: readonly number[] }): string[] {
  return [0, 1, 2, 3].map((bar) => {
    const cell = bar * 4 + 3;
    const m = p.solution[cell];
    const next = p.solution[nextCell(cell)];
    const dir = m > next ? 'sub' : 'lead';
    const name = pcName(spellCell(p.chords, cell, m, next));
    const chord = p.chords[bar];
    const barIsIt = mod12(m) === chord.rootPc && chord.quality === (dir === 'sub' ? '7' : 'dim7');
    if (barIsIt) return `(${name})`;
    return dir === 'sub' ? `${name}7` : `${name}°7`;
  });
}

export function windowLabel(p: Pick<Puzzle, 'window'>): string {
  return `${noteName(p.window.lo, spellPc(mod12(p.window.lo)))}–${noteName(p.window.hi, spellPc(mod12(p.window.hi)))}`;
}
