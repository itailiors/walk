import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildCardSvg, cardDetail, cardHeadline } from '../src/ui/shareCard';

const template = readFileSync('public/assets/svg/og-share-card.svg', 'utf8');
const base = { tier: 'solved' as const, weekdayShort: 'Tue', moveName: 'Tritone <sub>', takesUsed: 2, hintsUsed: 1, lastTake: [true, false, true, true], highContrast: false };

describe('share card', () => {
  it('headline and detail', () => {
    expect(cardHeadline('pure')).toBe('★ Pure walk');
    expect(cardDetail({ tier: 'solved', takesUsed: 2, hintsUsed: 1 })).toBe('2nd take · 1 hint');
    expect(cardDetail({ tier: 'walked-off', takesUsed: 3, hintsUsed: 0 })).toBe('3 takes');
  });
  it('personalises the template and escapes text', () => {
    const svg = buildCardSvg(template, base);
    expect(svg).toContain('↻ Solved · Tue · Tritone &lt;sub&gt;');
    expect(svg).toContain('2nd take · 1 hint');
    expect(svg).toContain('x="56" y="62" width="26" height="26" rx="5" fill="#C0392B"');
    expect(svg).not.toContain('Pure walk · Fri');
  });
  it('returns the template untouched if it changed shape', () => {
    expect(buildCardSvg('<svg/>', base)).toBe('<svg/>');
  });
});
