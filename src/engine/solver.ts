// Constraint model for a 16-beat looping walk, plus counting, enumeration and arc consistency.
//
// Cells 0..15; bar = cell >> 2, beat = cell & 3. Rules (the "classic recipe"):
//   beat 1 (index 0)  = the bar's root
//   beats 2–3         = chord tones (1-3-5-7)
//   beat 4            = a half step from the NEXT note (the next bar's root); bar 4 loops to bar 1
//   every move        = 1–5 semitones; all notes inside the window
// Clues: pins fix a cell (beats 1–3 only); a tag on barline k fixes beat 4 of bar k as SUB (from
// above) or LEAD (from below).
import { mod12, type ApproachDir, type Chord } from './theory';

export const CELLS = 16;
export const MAX_MOVE = 5;

export interface Window {
  lo: number;
  hi: number;
}

export interface Pin {
  cell: number;
  midi: number;
}

export interface Tag {
  barline: number;
  dir: ApproachDir;
}

export interface Model {
  chords: readonly Chord[];
  window: Window;
  pins: readonly Pin[];
  tags: readonly Tag[];
}

export type Domains = number[][];

export const barOf = (cell: number): number => cell >> 2;
export const beatOf = (cell: number): number => cell & 3;
export const nextCell = (cell: number): number => (cell + 1) % CELLS;
export const prevCell = (cell: number): number => (cell + CELLS - 1) % CELLS;

/** Pitch classes allowed by the beat rule alone (ignoring neighbours). */
export function allowedPcs(chords: readonly Chord[], cell: number): number[] {
  const bar = barOf(cell);
  const beat = beatOf(cell);
  if (beat === 0) return [chords[bar].rootPc];
  if (beat < 3) return chords[bar].tones;
  const target = chords[(bar + 1) % 4].rootPc;
  return [mod12(target + 1), mod12(target - 1)];
}

export function buildDomains(model: Model): Domains {
  const pinned = new Map(model.pins.map((p) => [p.cell, p.midi]));
  const domains: Domains = [];
  for (let cell = 0; cell < CELLS; cell++) {
    const pcs = allowedPcs(model.chords, cell);
    const values: number[] = [];
    for (let m = model.window.lo; m <= model.window.hi; m++) if (pcs.includes(mod12(m))) values.push(m);
    const pin = pinned.get(cell);
    domains.push(pin === undefined ? values : values.filter((v) => v === pin));
  }
  return domains;
}

export function tagMap(tags: readonly Tag[]): (ApproachDir | undefined)[] {
  const out: (ApproachDir | undefined)[] = [undefined, undefined, undefined, undefined];
  for (const t of tags) out[t.barline] = t.dir;
  return out;
}

/** May `a` at `cell` be followed by `b` at the next cell? */
export function edgeOk(cell: number, a: number, b: number, tags: readonly (ApproachDir | undefined)[]): boolean {
  const d = b - a;
  if (beatOf(cell) === 3) {
    const dir = tags[barOf(cell)];
    if (dir === 'sub') return d === -1;
    if (dir === 'lead') return d === 1;
    return d === 1 || d === -1;
  }
  return d !== 0 && Math.abs(d) <= MAX_MOVE;
}

/** Number of legal 16-note loops (cyclic transfer-matrix DP). */
export function countSolutions(domains: Domains, tags: readonly (ApproachDir | undefined)[]): number {
  let total = 0;
  for (const start of domains[0]) {
    let ways = new Map<number, number>([[start, 1]]);
    for (let cell = 1; cell < CELLS; cell++) {
      const next = new Map<number, number>();
      for (const b of domains[cell]) {
        let sum = 0;
        for (const [a, w] of ways) if (edgeOk(cell - 1, a, b, tags)) sum += w;
        if (sum > 0) next.set(b, sum);
      }
      ways = next;
      if (ways.size === 0) break;
    }
    for (const [a, w] of ways) if (edgeOk(CELLS - 1, a, start, tags)) total += w;
  }
  return total;
}

/** Every legal loop (the clue-free space is a few thousand lines at most). */
export function enumerateSolutions(
  domains: Domains,
  tags: readonly (ApproachDir | undefined)[],
  limit = 20_000,
): number[][] {
  const out: number[][] = [];
  const line: number[] = new Array(CELLS);
  const walk = (cell: number): void => {
    if (out.length >= limit) return;
    if (cell === CELLS) {
      if (edgeOk(CELLS - 1, line[CELLS - 1], line[0], tags)) out.push(line.slice());
      return;
    }
    for (const v of domains[cell]) {
      if (cell > 0 && !edgeOk(cell - 1, line[cell - 1], v, tags)) continue;
      line[cell] = v;
      walk(cell + 1);
    }
  };
  walk(0);
  return out;
}

/** AC-3 on the cycle: drop values without support from both neighbours. */
export function arcConsistency(domains: Domains, tags: readonly (ApproachDir | undefined)[]): Domains {
  const d = domains.map((v) => v.slice());
  let changed = true;
  while (changed) {
    changed = false;
    for (let cell = 0; cell < CELLS; cell++) {
      const prev = prevCell(cell);
      const next = nextCell(cell);
      const kept = d[cell].filter(
        (v) => d[prev].some((a) => edgeOk(prev, a, v, tags)) && d[next].some((b) => edgeOk(cell, v, b, tags)),
      );
      if (kept.length !== d[cell].length) {
        d[cell] = kept;
        changed = true;
      }
    }
  }
  return d;
}

export const domainSize = (d: Domains): number => d.reduce((s, v) => s + v.length, 0);
export const allSingletons = (d: Domains): boolean => d.every((v) => v.length === 1);

/**
 * Order in which a solver can fill the board without guessing: cells become forced one at a time
 * as arc consistency narrows them, starting from the rules and clues alone. Returns every
 * non-pinned cell in the order it became forced (used by hints). Cells that never narrow to one
 * value (only possible on an invalid puzzle) are left out.
 */
export function propagationOrder(model: Model): { cell: number; midi: number }[] {
  const tags = tagMap(model.tags);
  const pinned = new Set(model.pins.map((p) => p.cell));
  const d = buildDomains(model);
  const order: { cell: number; midi: number }[] = [];
  const recorded = new Set<number>(pinned);
  const record = (): void => {
    for (let cell = 0; cell < CELLS; cell++) {
      if (!recorded.has(cell) && d[cell].length === 1) {
        order.push({ cell, midi: d[cell][0] });
        recorded.add(cell);
      }
    }
  };
  record();
  let changed = true;
  while (changed) {
    changed = false;
    for (let cell = 0; cell < CELLS; cell++) {
      const prev = prevCell(cell);
      const next = nextCell(cell);
      const kept = d[cell].filter(
        (v) => d[prev].some((a) => edgeOk(prev, a, v, tags)) && d[next].some((b) => edgeOk(cell, v, b, tags)),
      );
      if (kept.length !== d[cell].length) {
        d[cell] = kept;
        changed = true;
        if (kept.length === 1 && !recorded.has(cell)) {
          order.push({ cell, midi: kept[0] });
          recorded.add(cell);
        }
      }
    }
  }
  return order;
}
