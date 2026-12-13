import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STAMP_MAX_WIDTH, buildCardSvg, cardDetail, cardHeadline, estimateWidth, fitStamp } from '../src/ui/shareCard';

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
  it('keeps a short stamp at full size', () => {
    expect(fitStamp('✓ 1st take · Mon · Backdoor')).toEqual({ text: '✓ 1st take · Mon · Backdoor', px: 22 });
  });
  it('shrinks a long stamp so it fits its box', () => {
    const svg = buildCardSvg(template, { ...base, tier: 'walked-off', weekdayShort: 'Sun', moveName: 'Chromatic median' });
    const m = svg.match(/font-size="(\d+)">(✗ Walked off[^<]*)</);
    expect(m).not.toBeNull();
    const px = Number(m![1]);
    expect(px).toBeLessThan(22);
    expect(m![2]).toBe('✗ Walked off · Sun · Chromatic median');
    expect(estimateWidth(m![2], px)).toBeLessThanOrEqual(STAMP_MAX_WIDTH);
  });
  it('cuts a stamp too long for the smallest size with an ellipsis', () => {
    const fit = fitStamp(`✗ Walked off · Wed · ${'Very long move name '.repeat(4)}`);
    expect(fit.px).toBe(16);
    expect(fit.text.endsWith('…')).toBe(true);
    expect(estimateWidth(fit.text, fit.px)).toBeLessThanOrEqual(STAMP_MAX_WIDTH);
    // A real (canvas) measurer is honoured too.
    expect(fitStamp('abc', (t, px) => t.length * px * 10).px).toBe(16);
  });
  it('returns the template untouched if it changed shape', () => {
    expect(buildCardSvg('<svg/>', base)).toBe('<svg/>');
  });
});
