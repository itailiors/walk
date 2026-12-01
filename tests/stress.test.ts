// 365-day stress test: every generated day must pass every validator gate, fast.
import { describe, expect, it } from 'vitest';
import { checkTake } from '../src/engine/checker';
import { addDays } from '../src/engine/date';
import { checkGates, generatePuzzle, keyIndexFor, modelOf } from '../src/engine/generator';
import { propagationOrder } from '../src/engine/solver';
import { WEEKDAY_PLANS } from '../src/engine/templates';

const START = '2026-12-15';
const DAYS = 365;

describe(`${DAYS} generated days`, () => {
  const days = Array.from({ length: DAYS }, (_, i) => addDays(START, i));
  const times: number[] = [];
  const puzzles = days.map((d) => {
    const t0 = performance.now();
    const p = generatePuzzle(d);
    times.push(performance.now() - t0);
    return p;
  });

  it('all pass the gates, without the fallback', () => {
    const bad = puzzles
      .map((p) => ({ d: p.dateKey, fallback: p.fallback, g: checkGates(p, WEEKDAY_PLANS[p.weekday]) }))
      .filter((x) => x.fallback || !x.g.ok);
    expect(bad).toEqual([]);
  });

  it('every solution passes the checker and is reachable by propagation', () => {
    for (const p of puzzles) {
      const m = modelOf(p);
      expect(checkTake(m, p.solution).solved).toBe(true);
      const order = propagationOrder(m);
      expect(order.length).toBe(16 - p.pins.length);
      for (const step of order) expect(step.midi).toBe(p.solution[step.cell]);
    }
  });

  it('never pins a beat-4 approach, and Saturday shows at most one tag', () => {
    for (const p of puzzles) {
      expect(p.pins.every((pin) => pin.cell % 4 !== 3)).toBe(true);
      if (p.weekday === 6) expect(p.tags.length).toBeLessThanOrEqual(1);
      if (p.weekday === 1) expect(p.tags.length).toBe(4);
      else expect(p.tags.length).toBeLessThan(4);
    }
  });

  it('never repeats template + key on consecutive days', () => {
    for (let i = 1; i < puzzles.length; i++) {
      expect(keyIndexFor(puzzles[i].dateKey)).not.toBe(keyIndexFor(puzzles[i - 1].dateKey));
    }
  });

  it('p99 generation time is under 50 ms', () => {
    const sorted = times.slice().sort((a, b) => a - b);
    expect(sorted[Math.floor(sorted.length * 0.99)]).toBeLessThan(50);
  });

  it('reports stats', () => {
    const byDay = new Map<number, { clues: number[]; tags: number[]; tries: number[] }>();
    for (const p of puzzles) {
      const s = byDay.get(p.weekday) ?? { clues: [], tags: [], tries: [] };
      s.clues.push(p.pins.length + p.tags.length);
      s.tags.push(p.tags.length);
      s.tries.push(p.tries);
      byDay.set(p.weekday, s);
    }
    const med = (a: number[]) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const rows = [...byDay.entries()]
      .sort(([a], [b]) => a - b)
      .map(([d, s]) => `day ${d}: clues med ${med(s.clues)} [${Math.min(...s.clues)}–${Math.max(...s.clues)}], tags med ${med(s.tags)}, tries med ${med(s.tries)} max ${Math.max(...s.tries)}`);
    const sorted = times.slice().sort((a, b) => a - b);
    console.log([...rows, `time median ${sorted[DAYS >> 1].toFixed(1)} ms, p99 ${sorted[Math.floor(DAYS * 0.99)].toFixed(1)} ms`].join('\n'));
    expect(rows.length).toBe(7);
  });
});
