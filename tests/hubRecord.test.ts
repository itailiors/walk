import { describe, expect, it } from 'vitest';
import { buildHubRecord, shouldReplace, streakOf, type DayView } from '../src/ui/hubRecord';

const NOW = new Date(2026, 11, 8, 12, 0, 0); // Tue 2026-12-08 local
const move = { slug: 'tritone-sub', label: 'Tritone Sub' };
const day = (over: Partial<DayView> = {}): DayView => ({
  dateKey: '2026-12-08',
  puzzleNo: 5,
  labMove: move,
  status: 'play',
  tier: null,
  takesUsed: 0,
  hintsUsed: 0,
  filled: 4,
  pinned: 4,
  ...over,
});
const fin = (dateKey: string, solved = true, takesUsed = 1) => ({ dateKey, solved, takesUsed });

describe('streakOf', () => {
  it('counts consecutive finished days ending today', () => {
    expect(streakOf([fin('2026-12-08'), fin('2026-12-07'), fin('2026-12-06'), fin('2026-12-04')], '2026-12-08')).toBe(3);
  });
  it('stays alive on yesterday, breaks after a gap', () => {
    expect(streakOf([fin('2026-12-07')], '2026-12-08')).toBe(1);
    expect(streakOf([fin('2026-12-06')], '2026-12-08')).toBe(0);
  });
});

describe('buildHubRecord', () => {
  it('solved first take: headline first, score = takes, lab move set', () => {
    const r = buildHubRecord(day({ status: 'solved', tier: 'pure', takesUsed: 1, filled: 16 }), [fin('2026-12-08')], NOW);
    expect(r).toMatchObject({
      gameId: 'walk',
      status: 'done',
      score: 1,
      scoreLabel: '1st take · 0 hints',
      tierIcon: '★',
      shareText: '👣 WALK: 1st take · 0 hints ★',
      streak: 1,
      bestScore: 1,
      labMove: move,
    });
    expect(r.scoreLabel.split(' · ')[0]).toBe('1st take');
    expect(JSON.stringify(r).length).toBeLessThan(2048);
  });
  it('walked off is done with a null score', () => {
    const r = buildHubRecord(day({ status: 'walked-off', tier: 'walked-off', takesUsed: 3, filled: 16 }), [fin('2026-12-08', false, 3)], NOW);
    expect(r).toMatchObject({ status: 'done', score: null, scoreLabel: 'Walked off · 3 takes', tierIcon: '✗', shareText: '👣 WALK: ✗ walked off' });
    expect(r.bestScore).toBeNull();
  });
  it('untouched day is new; progress is in_progress without a lab move', () => {
    expect(buildHubRecord(day(), [], NOW).status).toBe('new');
    const r = buildHubRecord(day({ filled: 9 }), [], NOW);
    expect(r).toMatchObject({ status: 'in_progress', scoreLabel: '9/16 beats', progressLabel: '9/16 beats', labMove: null });
  });
});

describe('shouldReplace', () => {
  const done = buildHubRecord(day({ status: 'solved', tier: 'first', takesUsed: 1, filled: 16 }), [], NOW);
  const progress = buildHubRecord(day({ filled: 9 }), [], NOW);
  it('a finished day never regresses', () => {
    expect(shouldReplace(done, progress)).toBe(false);
    expect(shouldReplace(done, buildHubRecord(day(), [], NOW))).toBe(false);
  });
  it('done always replaces; new replaces nothing from another day', () => {
    expect(shouldReplace(progress, done)).toBe(true);
    expect(shouldReplace({ ...done, dateKey: '2026-12-07' }, buildHubRecord(day(), [], NOW))).toBe(false);
    expect(shouldReplace(null, progress)).toBe(true);
  });
});
