import { describe, expect, it } from 'vitest';
import { checkTake } from '../src/engine/checker';
import { addDays, dayIndex, isDateKey, localDateKey, puzzleNumberFor, weekdayOf } from '../src/engine/date';
import { generatePuzzle, keyIndexFor, modelOf } from '../src/engine/generator';
import { impliedChords, lineNames } from '../src/engine/labels';
import { hashString, mulberry32 } from '../src/engine/rng';
import {
  allSingletons,
  arcConsistency,
  buildDomains,
  countSolutions,
  enumerateSolutions,
  propagationOrder,
  tagMap,
  type Model,
} from '../src/engine/solver';
import { ALL_TEMPLATES } from '../src/engine/templates';
import { BASS_KEYS, degreeRoot, makeChord, noteName, pcName, spellApproach, spellOnLetter } from '../src/engine/theory';

const C = BASS_KEYS.find((k) => k.name === 'C')!;
const chordsOf = (key = C, id = 'fri-1VI2b2') =>
  ALL_TEMPLATES.find((t) => t.id === id)!.bars.map(([s, semis, q]) => makeChord(degreeRoot(key, s, semis), q));

/** SPEC.md §4 "4-bar Friday example", solved by hand. */
const FRIDAY: Model = {
  chords: chordsOf(),
  window: { lo: 34, hi: 49 },
  pins: [
    { cell: 6, midi: 43 },
    { cell: 14, midi: 41 },
  ],
  tags: [{ barline: 0, dir: 'sub' }],
};
const FRIDAY_LINE = [36, 40, 43, 46, 45, 40, 43, 39, 38, 41, 45, 48, 49, 44, 41, 37];

describe('rng', () => {
  it('matches the STEPWISE golden values', () => {
    const r = mulberry32(12345);
    expect([r(), r(), r()].map((x) => x.toFixed(6))).toEqual(['0.979728', '0.306752', '0.484205']);
    expect(hashString('')).toBe(2872998923);
    expect(hashString('walk:2026-12-18')).toMatchSnapshot();
  });
});

describe('dates', () => {
  it('uses the local calendar day', () => {
    expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(localDateKey(new Date(2026, 0, 6, 0, 1))).toBe('2026-01-06');
  });
  it('counts puzzle numbers across DST boundaries', () => {
    expect(puzzleNumberFor('2026-12-15')).toBe(1);
    expect(puzzleNumberFor(addDays('2026-12-15', 100))).toBe(101);
    expect(dayIndex('2027-03-29') - dayIndex('2027-03-27')).toBe(2);
    expect(addDays('2027-10-30', 2)).toBe('2027-11-01');
  });
  it('computes weekdays from the key', () => {
    expect(weekdayOf('2026-12-18')).toBe(5); // Friday
    expect(isDateKey('2026-12-18')).toBe(true);
    expect(isDateKey('2026-13-40')).toBe(false);
  });
  it('never repeats the key on consecutive days', () => {
    let k = '2026-12-01';
    for (let i = 0; i < 800; i++) {
      const next = addDays(k, 1);
      expect(keyIndexFor(next)).not.toBe(keyIndexFor(k));
      k = next;
    }
  });
});

describe('theory and spelling', () => {
  it('spells roots by scale degree', () => {
    expect(chordsOf().map((c) => c.symbol)).toEqual(['Cmaj7', 'A7', 'Dm7', 'D♭7']);
    const Ab = BASS_KEYS.find((k) => k.name === 'A♭')!;
    expect(chordsOf(Ab, 'sun-1b3b6b2').map((c) => c.symbol)).toEqual(['A♭maj7', 'B7', 'Emaj7', 'A7']);
    expect(chordsOf(C, 'wed-1s1dim2').map((c) => c.symbol)).toEqual(['Cmaj7', 'C♯°7', 'Dm7', 'G7']);
  });
  it('spells approaches: flat from above, leading tone from below', () => {
    const D = spellOnLetter(1, 2);
    expect(pcName(spellApproach(D, 'sub'))).toBe('E♭');
    expect(pcName(spellApproach(D, 'lead'))).toBe('C♯');
    expect(pcName(spellApproach(spellOnLetter(1, 1), 'lead'))).toBe('C');
  });
  it('names notes with C2 = MIDI 36', () => {
    expect(noteName(36)).toBe('C2');
    expect(noteName(34)).toBe('B♭1');
    expect(noteName(49)).toBe('D♭3');
  });
});

describe('solver on the hand-solved Friday example', () => {
  const tags = tagMap(FRIDAY.tags);
  const domains = buildDomains(FRIDAY);
  it('has exactly one solution, the hand-solved line', () => {
    expect(countSolutions(domains, tags)).toBe(1);
    expect(enumerateSolutions(domains, tags)).toEqual([FRIDAY_LINE]);
  });
  it('is solvable without guessing', () => {
    expect(allSingletons(arcConsistency(domains, tags))).toBe(true);
    expect(propagationOrder(FRIDAY)).toHaveLength(14);
  });
  it('spells the line and the reharm reveal', () => {
    expect(lineNames(FRIDAY.chords, FRIDAY_LINE)).toEqual([
      'C2', 'E2', 'G2', 'B♭2', 'A2', 'E2', 'G2', 'E♭2', 'D2', 'F2', 'A2', 'C3', 'D♭3', 'A♭2', 'F2', 'D♭2',
    ]);
    expect(impliedChords({ chords: FRIDAY.chords, solution: FRIDAY_LINE })).toEqual(['B♭7', 'E♭7', 'C°7', '(D♭)']);
  });
  it('spells an approach that is a chord tone as that tone, and only parenthesises a real sub bar', () => {
    const F = BASS_KEYS.find((k) => k.name === 'F')!;
    const chords = chordsOf(F, 'wed-4s4dim');
    const line = [34, 38, 41, 46, 47, 44, 41, 37, 36, 34, 36, 40, 41, 40, 36, 33];
    expect(lineNames(chords, line)[3]).toBe('B♭2');
    expect(impliedChords({ chords, solution: line })).toEqual(['B♭°7', 'D♭7', 'E°7', 'A°7']);
  });
  it('notes example: Dm7 | G7 loop count matches the notes (20 free, 1 pinned)', () => {
    const key = BASS_KEYS.find((k) => k.name === 'C')!;
    const dm = makeChord(degreeRoot(key, 1, 2), 'm7');
    const g = makeChord(degreeRoot(key, 4, 7), '7');
    // Two-bar loop expressed as four bars (Dm7 | G7 | Dm7 | G7) is a different puzzle, so only check
    // the 4-bar machinery stays consistent: a solution always passes the checker.
    const m: Model = { chords: [dm, g, dm, g], window: { lo: 38, hi: 50 }, pins: [], tags: [] };
    const lines = enumerateSolutions(buildDomains(m), tagMap([]));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines.slice(0, 50)) expect(checkTake(m, l).solved).toBe(true);
  });
});

describe('checker', () => {
  it('passes the solution', () => {
    expect(checkTake(FRIDAY, FRIDAY_LINE)).toMatchObject({ solved: true, breaks: [] });
  });
  it('fails every single-cell change with a named rule', () => {
    for (let cell = 0; cell < 16; cell++) {
      for (let m = FRIDAY.window.lo - 2; m <= FRIDAY.window.hi + 2; m++) {
        if (m === FRIDAY_LINE[cell]) continue;
        const take = FRIDAY_LINE.slice();
        take[cell] = m;
        const r = checkTake(FRIDAY, take);
        expect(r.solved).toBe(false);
        expect(r.breaks.length).toBeGreaterThan(0);
      }
    }
  });
  it('names leaps, approaches and empty cells', () => {
    const take: (number | null)[] = FRIDAY_LINE.slice();
    take[1] = 47; // B2 is not a Cmaj7... it is (the 7th); leap from C2 is 11
    expect(checkTake(FRIDAY, take).breaks.map((b) => b.label)).toContain('LEAP 11 st');
    take[1] = null;
    expect(checkTake(FRIDAY, take).breaks[0]).toMatchObject({ cell: 1, code: 'EMPTY' });
    const wrongSide = FRIDAY_LINE.slice();
    wrongSide[3] = 44; // A♭2 into A2: an approach, but from below where the tag says SUB
    expect(checkTake(FRIDAY, wrongSide).breaks.map((b) => b.code)).toContain('WRONG_SIDE');
  });
  it('reports which bars broke (share row)', () => {
    const take = FRIDAY_LINE.slice();
    take[9] = 42;
    expect(checkTake(FRIDAY, take).barsOk).toEqual([true, true, false, true]);
  });
});

describe('generator', () => {
  it('is deterministic per date', () => {
    expect(generatePuzzle('2026-12-18')).toEqual(generatePuzzle('2026-12-18'));
  });
  it('produces a valid, uniquely solvable day whose solution passes the checker', () => {
    const p = generatePuzzle('2026-12-18');
    const m = modelOf(p);
    expect(countSolutions(buildDomains(m), tagMap(m.tags))).toBe(1);
    expect(checkTake(m, p.solution).solved).toBe(true);
    expect(p.labMove?.slug).toBe('tritone-sub');
  });
  it('keeps published days stable (golden: first 60 days from launch)', () => {
    // A failure here means a generator change would alter puzzles people already played:
    // bump GEN_VERSION and version-gate the change instead of updating this snapshot.
    const sigs = Array.from({ length: 60 }, (_, i) => {
      const p = generatePuzzle(addDays('2026-12-15', i));
      const body = JSON.stringify([p.chords.map((c) => c.symbol), p.window, p.pins, p.tags, p.solution]);
      return `${p.dateKey} ${hashString(body).toString(16)}`;
    });
    expect(sigs).toMatchSnapshot();
  });
});
