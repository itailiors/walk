import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../src/engine/generator';
import { countdownText, dailyDone, flagPlacements, flagText, keyLayout, qwertyMap, shareText, tierOf } from '../src/ui/logic';

describe('keyLayout', () => {
  it('matches the design for B♭1–D♭3', () => {
    const { whites, blacks } = keyLayout(34, 49);
    expect(whites.map((k) => k.midi)).toEqual([35, 36, 38, 40, 41, 43, 45, 47, 48]);
    expect(blacks.map((k) => [k.midi, Math.round(k.posPct * 1000) / 1000])).toEqual([
      [34, 0],
      [37, 22.222],
      [39, 33.333],
      [42, 55.556],
      [44, 66.667],
      [46, 77.778],
      [49, 100],
    ]);
  });
  it('covers every window of the next 60 days', () => {
    for (let d = 0; d < 60; d++) {
      const p = generatePuzzle(`2026-12-${String(15 + (d % 16)).padStart(2, '0')}`);
      const { whites, blacks } = keyLayout(p.window.lo, p.window.hi);
      expect(whites.length + blacks.length).toBe(p.window.hi - p.window.lo + 1);
    }
  });
});

describe('tiers and share text', () => {
  it('ranks pure > first > solved > walked-off', () => {
    const base = { solved: true, takesUsed: 1, hintsUsed: 0, dotsOn: false };
    expect(tierOf(base)).toBe('pure');
    expect(tierOf({ ...base, dotsOn: true })).toBe('first');
    expect(tierOf({ ...base, hintsUsed: 1 })).toBe('solved');
    expect(tierOf({ ...base, takesUsed: 2 })).toBe('solved');
    expect(tierOf({ ...base, solved: false })).toBe('walked-off');
  });
  it('builds the share card with high-contrast squares', () => {
    const args = {
      puzzleNo: 4,
      weekdayShort: 'Fri',
      moveName: 'Tritone sub',
      takes: [[true, false, true, true], [true, true, true, true]],
      tier: 'solved' as const,
      takesUsed: 2,
      hintsUsed: 1,
      highContrast: false,
      url: 'https://x/',
    };
    expect(shareText(args)).toBe(
      '👣 WALK #4 · Fri · Tritone sub\nTake 1 🟩🟥🟩🟩\nTake 2 🟩🟩🟩🟩\n↻ 2nd take · 💡1\nhttps://x/',
    );
    expect(shareText({ ...args, highContrast: true })).toContain('🟦🟧🟦🟦');
    expect(shareText({ ...args, puzzleNo: -3 })).toContain('WALK Preview');
  });
  it('formats the countdown to local midnight', () => {
    expect(countdownText(new Date(2026, 11, 1, 23, 59, 58))).toBe('00:00:02');
  });
});

describe('desktop controls and roll flags', () => {
  it('maps QWERTY keys like the design legend (Z–. whites, A–; blacks)', () => {
    const map = qwertyMap(34, 49);
    expect(map.get('KeyZ')).toBe(35);
    expect(map.get('Period')).toBe(48);
    expect(map.get('KeyA')).toBe(34);
    expect(map.get('KeyD')).toBe(37);
    expect(map.get('KeyF')).toBe(39);
    expect(map.get('KeyH')).toBe(42);
    expect(map.get('Semicolon')).toBe(49);
  });
  it('places flags inside the roll and off each other', () => {
    const rows = 16;
    expect(flagPlacements([{ beat: 11, row: 6 }, { beat: 12, row: 0 }, { beat: 13, row: 7 }], rows)).toEqual([
      '',
      'is-below',
      'is-clamp-right',
    ]);
    expect(flagPlacements([{ beat: 0, row: 5 }], rows)).toEqual(['is-clamp-left']);
    expect(flagPlacements([{ beat: 15, row: 4 }], rows)).toEqual(['is-above-right']);
    expect(flagPlacements([{ beat: 5, row: 3 }, { beat: 6, row: 4 }], rows)).toEqual(['', 'is-below']);
  });
  it('shortens rule labels for the roll', () => {
    expect(flagText('LEAP', 'LEAP 7 st')).toBe('✗ 7 st');
    expect(flagText('NOT_AN_APPROACH', 'NOT AN APPROACH')).toBe('✗ APPROACH');
  });
  it('counts only today’s finished Reharm Daily records', () => {
    const done = dailyDone(
      [
        { gameId: 'stepwise', dateKey: '2026-12-18', status: 'done' },
        { gameId: 'mend', dateKey: '2026-12-17', status: 'done' },
        { gameId: 'reharm', dateKey: '2026-12-18', status: 'playing' },
        null,
      ],
      '2026-12-18',
    );
    expect([...done]).toEqual(['stepwise']);
  });
});
