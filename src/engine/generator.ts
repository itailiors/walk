// Deterministic daily puzzle: date key → seeded template, window, musical target line, then a
// greedy clue set (pins + SUB/LEAD tags) that makes the target the only legal loop and solvable
// without guessing. See docs/SPEC.md §4 "Generator and validator".
import { addDays, dayIndex, puzzleNumberFor, weekdayOf, WEEKDAY_SHORT } from './date';
import { hashString, makeRng, type Rng } from './rng';
import {
  allSingletons,
  arcConsistency,
  barOf,
  beatOf,
  buildDomains,
  CELLS,
  countSolutions,
  domainSize,
  enumerateSolutions,
  tagMap,
  type Model,
  type Pin,
  type Tag,
  type Window,
} from './solver';
import { BASS_KEYS, degreeRoot, makeChord, mod12, type Chord, type Key } from './theory';
import { moveForTemplate, WEEKDAY_PLANS, type LabMove, type Template, type WeekdayPlan } from './templates';

/** Bump when generation changes; published dates are pinned by golden tests. */
export const GEN_VERSION = 1;
const MAX_TRIES = 200;

/** Clue-count band per weekday (pins + tags), Sunday first. */
export const CLUE_BANDS: readonly (readonly [number, number])[] = [
  [3, 9], // Sun
  [6, 12], // Mon (all 4 tags + extra pins)
  [3, 9], // Tue
  [3, 9], // Wed
  [2, 8], // Thu
  [2, 8], // Fri
  [2, 7], // Sat
];

export interface Puzzle {
  genVersion: number;
  dateKey: string;
  puzzleNo: number;
  weekday: number;
  weekdayShort: string;
  moveName: string;
  labMove: LabMove | null;
  key: Key;
  template: Template;
  chords: Chord[];
  window: Window;
  pins: Pin[];
  tags: Tag[];
  solution: number[];
  featuredBar: number;
  tries: number;
  fallback: boolean;
}

export function modelOf(p: Pick<Puzzle, 'chords' | 'window' | 'pins' | 'tags'>): Model {
  return { chords: p.chords, window: p.window, pins: p.pins, tags: p.tags };
}

/** Key for a day: never the same as yesterday's (step of 3 or 4 through the 7 bass keys). */
export function keyIndexFor(dateKey: string): number {
  const d = dayIndex(dateKey);
  return (((d * 3 + Math.floor(d / 7)) % 7) + 7) % 7;
}

function musicality(line: number[], chords: Chord[]): number {
  let turns = 0;
  let rootOnBeat3 = 0;
  let leaps5 = 0;
  let guide = 0;
  for (let cell = 0; cell < CELLS; cell++) {
    const a = line[(cell + CELLS - 1) % CELLS];
    const b = line[cell];
    const c = line[(cell + 1) % CELLS];
    if (Math.sign(b - a) !== Math.sign(c - b)) turns++;
    if (Math.abs(c - b) === 5) leaps5++;
    const chord = chords[barOf(cell)];
    if (beatOf(cell) === 2 && mod12(b) === chord.rootPc) rootOnBeat3++;
  }
  for (let bar = 0; bar < 4; bar++) {
    const chord = chords[bar];
    const guideTones = [chord.tones[1], chord.tones[3]];
    if ([line[bar * 4 + 1], line[bar * 4 + 2]].some((m) => guideTones.includes(mod12(m)))) guide++;
  }
  const range = Math.max(...line) - Math.min(...line);
  return range * 0.4 + guide - rootOnBeat3 * 2 - Math.abs(turns - 6) * 0.5 - leaps5 * 0.3;
}

/**
 * Approaches whose side is forced by distance: with beat 3 and the next downbeat fixed, only one
 * of the two half-step neighbours is inside the window and within a 4th of beat 3.
 */
function forcedApproaches(line: number[], window: Window): number {
  let forced = 0;
  for (let bar = 0; bar < 4; bar++) {
    const before = line[bar * 4 + 2];
    const target = line[((bar + 1) % 4) * 4];
    const ok = [target + 1, target - 1].filter((m) => {
      const d = Math.abs(m - before);
      return m >= window.lo && m <= window.hi && d >= 1 && d <= 5;
    });
    if (ok.length === 1) forced++;
  }
  return forced;
}

function approachDir(line: number[], bar: number): Tag['dir'] {
  return line[bar * 4 + 3] > line[((bar + 1) % 4) * 4] ? 'sub' : 'lead';
}

interface ClueState {
  pins: Pin[];
  tags: Tag[];
}

function evaluate(chords: Chord[], window: Window, clues: ClueState): { count: number; ac: number; solved: boolean } {
  const model: Model = { chords, window, pins: clues.pins, tags: clues.tags };
  const tm = tagMap(clues.tags);
  const domains = buildDomains(model);
  const ac = arcConsistency(domains, tm);
  const count = countSolutions(domains, tm);
  return { count, ac: domainSize(ac), solved: count === 1 && allSingletons(ac) };
}

type Clue = { kind: 'pin'; pin: Pin } | { kind: 'tag'; tag: Tag };

const withClue = (s: ClueState, c: Clue): ClueState =>
  c.kind === 'pin' ? { pins: [...s.pins, c.pin], tags: s.tags } : { pins: s.pins, tags: [...s.tags, c.tag] };

/** Greedy: add the clue that cuts the solution count (then the AC domain) most, until solved. */
function greedyClues(
  chords: Chord[],
  window: Window,
  target: number[],
  start: ClueState,
  rng: Rng,
  maxTags = 4,
): ClueState | null {
  let state = start;
  let cur = evaluate(chords, window, state);
  while (!cur.solved) {
    const candidates: Clue[] = [];
    for (let cell = 0; cell < CELLS; cell++) {
      if (beatOf(cell) === 3 || state.pins.some((p) => p.cell === cell)) continue;
      candidates.push({ kind: 'pin', pin: { cell, midi: target[cell] } });
    }
    for (let bar = 0; bar < 4 && state.tags.length < maxTags; bar++) {
      if (state.tags.some((t) => t.barline === bar)) continue;
      candidates.push({ kind: 'tag', tag: { barline: bar, dir: approachDir(target, bar) } });
    }
    if (candidates.length === 0) return null;
    let best: { clue: Clue; ev: ReturnType<typeof evaluate> } | null = null;
    for (const clue of rng.shuffle(candidates)) {
      const ev = evaluate(chords, window, withClue(state, clue));
      if (!best || ev.count < best.ev.count || (ev.count === best.ev.count && ev.ac < best.ev.ac)) best = { clue, ev };
    }
    state = withClue(state, best!.clue);
    cur = best!.ev;
  }
  return state;
}

/** Drop clues that are no longer needed (fixed clues in `keep` stay). */
function pruneClues(chords: Chord[], window: Window, state: ClueState, rng: Rng, keepTags: boolean): ClueState {
  let s = state;
  const removable: Clue[] = [
    ...s.pins.map((pin): Clue => ({ kind: 'pin', pin })),
    ...(keepTags ? [] : s.tags.map((tag): Clue => ({ kind: 'tag', tag }))),
  ];
  for (const clue of rng.shuffle(removable)) {
    const next: ClueState =
      clue.kind === 'pin'
        ? { pins: s.pins.filter((p) => p !== clue.pin), tags: s.tags }
        : { pins: s.pins, tags: s.tags.filter((t) => t !== clue.tag) };
    if (evaluate(chords, window, next).solved) s = next;
  }
  return s;
}

function addExtraPins(state: ClueState, target: number[], featuredBar: number, n: number, rng: Rng): ClueState {
  const free = rng.shuffle(
    Array.from({ length: CELLS }, (_, c) => c).filter(
      (c) => beatOf(c) !== 3 && barOf(c) !== featuredBar && !state.pins.some((p) => p.cell === c),
    ),
  );
  return { pins: [...state.pins, ...free.slice(0, n).map((cell) => ({ cell, midi: target[cell] }))], tags: state.tags };
}

export interface GateResult {
  ok: boolean;
  failed: string[];
}

/** The validator gates (a)–(e); (f) no-repeat holds by construction (keyIndexFor). */
export function checkGates(p: Puzzle, plan: WeekdayPlan): GateResult {
  const failed: string[] = [];
  const model = modelOf(p);
  const tm = tagMap(p.tags);
  const domains = buildDomains(model);
  if (countSolutions(domains, tm) !== 1) failed.push('a:unique');
  if (!allSingletons(arcConsistency(domains, tm))) failed.push('b:no-guessing');
  if (!plan.allTags && p.tags.length >= 4) failed.push('c:lesson-guard');
  const featuredPins = p.pins.filter((pin) => barOf(pin.cell) === p.featuredBar).length;
  if (4 - featuredPins < 2) failed.push('d:featured-bar');
  const clues = p.pins.length + p.tags.length;
  const [lo, hi] = CLUE_BANDS[p.weekday];
  if (clues < lo || clues > hi) failed.push('e:clue-band');
  if (p.tags.length > plan.maxTags) failed.push('sat:max-tags');
  if (p.pins.some((pin) => beatOf(pin.cell) === 3)) failed.push('pin-on-approach');
  return { ok: failed.length === 0, failed };
}

function buildChords(key: Key, template: Template): Chord[] {
  return template.bars.map(([steps, semis, quality]) => makeChord(degreeRoot(key, steps, semis), quality));
}

export function generatePuzzle(dateKey: string): Puzzle {
  const rng = makeRng(hashString(`walk:${dateKey}`));
  const weekday = weekdayOf(dateKey);
  const plan = WEEKDAY_PLANS[weekday];
  const key = BASS_KEYS[keyIndexFor(dateKey)];
  const base = {
    genVersion: GEN_VERSION,
    dateKey,
    puzzleNo: puzzleNumberFor(dateKey),
    weekday,
    weekdayShort: WEEKDAY_SHORT[weekday],
    key,
  };

  for (let tries = 1; tries <= MAX_TRIES; tries++) {
    const template = rng.pick(plan.templates);
    const chords = buildChords(key, template);
    const width = plan.width[0] + rng.int(plan.width[1] - plan.width[0] + 1);
    const lo = 33 + rng.int(8);
    const window: Window = { lo, hi: lo + width };

    const free: Model = { chords, window, pins: [], tags: [] };
    const lines = enumerateSolutions(buildDomains(free), tagMap([]));
    // Days that allow few tags need targets whose approaches are mostly forced by distance alone.
    const minForced = plan.allTags ? 0 : 4 - plan.maxTags;
    const usable = minForced > 0 ? lines.filter((l) => forcedApproaches(l, window) >= minForced) : lines;
    if (usable.length === 0) continue;
    const scored = usable.map((line) => ({ line, s: musicality(line, chords) })).sort((a, b) => b.s - a.s);
    const target = rng.pick(scored.slice(0, Math.max(1, Math.ceil(scored.length * 0.2)))).line;

    const start: ClueState = plan.allTags
      ? { pins: [], tags: [0, 1, 2, 3].map((bar) => ({ barline: bar, dir: approachDir(target, bar) })) }
      : { pins: [], tags: [] };
    const greedy = greedyClues(chords, window, target, start, rng, plan.allTags ? 4 : Math.min(plan.maxTags, 3));
    if (!greedy) continue;
    const minimal = pruneClues(chords, window, greedy, rng, plan.allTags);
    const clues = addExtraPins(minimal, target, template.featuredBar, plan.extraPins, rng);

    const move = weekday === 6 ? moveForTemplate(template) : { moveName: plan.moveName, labMove: plan.labMove };
    const puzzle: Puzzle = {
      ...base,
      ...move,
      template,
      chords,
      window,
      pins: clues.pins.slice().sort((a, b) => a.cell - b.cell),
      tags: clues.tags.slice().sort((a, b) => a.barline - b.barline),
      solution: target,
      featuredBar: template.featuredBar,
      tries,
      fallback: false,
    };
    if (checkGates(puzzle, plan).ok) return puzzle;
  }
  return fallbackPuzzle(base, rng);
}

type PuzzleBase = Pick<Puzzle, 'genVersion' | 'dateKey' | 'puzzleNo' | 'weekday' | 'weekdayShort' | 'key'>;

/** Always-valid Monday-style day: all tags, then pins until forced. Only used if every try fails. */
function fallbackPuzzle(base: PuzzleBase, rng: Rng): Puzzle {
  const plan = WEEKDAY_PLANS[1];
  const template = plan.templates[0];
  const chords = buildChords(base.key, template);
  const window: Window = { lo: 36, hi: 52 };
  const lines = enumerateSolutions(buildDomains({ chords, window, pins: [], tags: [] }), tagMap([]));
  const target = lines[0];
  const tags = [0, 1, 2, 3].map((bar) => ({ barline: bar, dir: approachDir(target, bar) }));
  const clues = greedyClues(chords, window, target, { pins: [], tags }, rng) ?? {
    pins: Array.from({ length: CELLS }, (_, cell) => cell).filter((c) => beatOf(c) !== 3).map((cell) => ({ cell, midi: target[cell] })),
    tags,
  };
  return {
    ...base,
    moveName: plan.moveName,
    labMove: null,
    template,
    chords,
    window,
    pins: clues.pins.slice().sort((a, b) => a.cell - b.cell),
    tags: clues.tags.slice().sort((a, b) => a.barline - b.barline),
    solution: target,
    featuredBar: template.featuredBar,
    tries: MAX_TRIES,
    fallback: true,
  };
}

export const yesterdayOf = (dateKey: string): string => addDays(dateKey, -1);
