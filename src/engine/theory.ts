// Pitch spelling, chord qualities and note names. MIDI 36 = C2 (MIDI 60 = C4).

export type Quality = 'maj7' | '7' | 'm7' | 'm7b5' | 'dim7';

/** A spelled pitch class: letter 0..6 = C..B, acc in semitones (-2..2). */
export interface Spelled {
  letter: number;
  acc: number;
}

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11] as const;

const FLAT_NAMES: Spelled[] = [
  [0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0],
].map(([letter, acc]) => ({ letter, acc }));
const SHARP_NAMES: Spelled[] = [
  [0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0],
].map(([letter, acc]) => ({ letter, acc }));

export const mod12 = (n: number): number => ((n % 12) + 12) % 12;

export const pcOf = (s: Spelled): number => mod12(NATURAL_PC[s.letter] + s.acc);

/** Default spelling for a pitch class. */
export function spellPc(pc: number, prefer: 'flat' | 'sharp' = 'flat'): Spelled {
  return (prefer === 'flat' ? FLAT_NAMES : SHARP_NAMES)[mod12(pc)];
}

/** Spell `pc` on a given letter; falls back to a plain spelling for double accidentals and C♭/F♭/E♯/B♯. */
export function spellOnLetter(letter: number, pc: number): Spelled {
  const l = ((letter % 7) + 7) % 7;
  let acc = mod12(pc - NATURAL_PC[l]);
  if (acc > 6) acc -= 12;
  const awkward =
    Math.abs(acc) > 1 || (acc === 1 && (l === 2 || l === 6)) || (acc === -1 && (l === 0 || l === 3));
  if (awkward) return spellPc(pc, acc > 0 ? 'sharp' : 'flat');
  return { letter: l, acc };
}

export function accidental(acc: number): string {
  return acc === -1 ? '♭' : acc === 1 ? '♯' : acc === -2 ? '𝄫' : acc === 2 ? '𝄪' : '';
}

export const pcName = (s: Spelled): string => LETTERS[s.letter] + accidental(s.acc);

/** "B♭2" for a MIDI note spelled as `s` (spellings never cross an octave boundary; see spellOnLetter). */
export function noteName(midi: number, s: Spelled = spellPc(mod12(midi))): string {
  if (pcOf(s) !== mod12(midi)) throw new Error(`spelling ${pcName(s)} does not match MIDI ${midi}`);
  return pcName(s) + (Math.floor(midi / 12) - 1);
}

/** Intervals and the letter steps used to spell each chord tone. */
export const QUALITY_TONES: Record<Quality, readonly (readonly [semis: number, steps: number])[]> = {
  maj7: [[0, 0], [4, 2], [7, 4], [11, 6]],
  '7': [[0, 0], [4, 2], [7, 4], [10, 6]],
  m7: [[0, 0], [3, 2], [7, 4], [10, 6]],
  m7b5: [[0, 0], [3, 2], [6, 4], [10, 6]],
  dim7: [[0, 0], [3, 2], [6, 4], [9, 6]],
};

export const QUALITY_SUFFIX: Record<Quality, string> = {
  maj7: 'maj7',
  '7': '7',
  m7: 'm7',
  m7b5: 'm7♭5',
  dim7: '°7',
};

export interface Chord {
  root: Spelled;
  rootPc: number;
  quality: Quality;
  symbol: string;
  /** Pitch classes of 1-3-5-7. */
  tones: number[];
}

export function makeChord(root: Spelled, quality: Quality): Chord {
  const rootPc = pcOf(root);
  return {
    root,
    rootPc,
    quality,
    symbol: pcName(root) + QUALITY_SUFFIX[quality],
    tones: QUALITY_TONES[quality].map(([semis]) => mod12(rootPc + semis)),
  };
}

/** Spelling of a chord tone (by pitch class) within its chord, e.g. the 3rd of A7 is C♯. */
export function spellChordTone(chord: Chord, pc: number): Spelled {
  const tone = QUALITY_TONES[chord.quality].find(([semis]) => mod12(chord.rootPc + semis) === mod12(pc));
  if (!tone) throw new Error(`${pc} is not a tone of ${chord.symbol}`);
  return spellOnLetter(chord.root.letter + tone[1], pc);
}

export type ApproachDir = 'sub' | 'lead';

/**
 * Approach note spelling into a target root: SUB (from above) is spelled on the next letter up
 * (E♭ into D), LEAD (from below) as a leading tone on the letter below (C♯ into D).
 */
export function spellApproach(target: Spelled, dir: ApproachDir): Spelled {
  const pc = pcOf(target) + (dir === 'sub' ? 1 : -1);
  return spellOnLetter(target.letter + (dir === 'sub' ? 1 : -1), pc);
}

/** Key letter + accidental. */
export interface Key {
  name: string;
  tonic: Spelled;
}

export const BASS_KEYS: readonly Key[] = (
  [
    ['F', 3, 0],
    ['B♭', 6, -1],
    ['E♭', 2, -1],
    ['C', 0, 0],
    ['G', 4, 0],
    ['A♭', 5, -1],
    ['D', 1, 0],
  ] as const
).map(([name, letter, acc]) => ({ name, tonic: { letter, acc } }));

/** Root of a scale degree in a key: `steps` letters up and `semis` semitones above the tonic. */
export function degreeRoot(key: Key, steps: number, semis: number): Spelled {
  return spellOnLetter(key.tonic.letter + steps, pcOf(key.tonic) + semis);
}
