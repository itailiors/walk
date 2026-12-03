// PNG share card: personalises design's og-share-card.svg (stamp text + bar squares) and rasterises it.
// buildCardSvg is pure (tested); cardPng needs a browser (canvas).

import type { Tier } from './logic';

export interface CardInfo {
  tier: Tier;
  weekdayShort: string;
  moveName: string;
  takesUsed: number;
  hintsUsed: number;
  /** Per-bar clean flags of the final take (4 bars). */
  lastTake: boolean[];
  highContrast: boolean;
}

const ORD = ['', '1st', '2nd', '3rd'];
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function cardHeadline(tier: Tier): string {
  if (tier === 'pure') return '★ Pure walk';
  if (tier === 'first') return '✓ 1st take';
  if (tier === 'walked-off') return '✗ Walked off';
  return '↻ Solved';
}

export function cardDetail(info: Pick<CardInfo, 'tier' | 'takesUsed' | 'hintsUsed'>): string {
  if (info.tier === 'walked-off') return `${info.takesUsed} takes`;
  const take = `${ORD[info.takesUsed] ?? `${info.takesUsed}th`} take`;
  return `${take} · ${info.hintsUsed} ${info.hintsUsed === 1 ? 'hint' : 'hints'}`;
}

const STAMP = '★ Pure walk · Fri · Tritone sub';
const DETAIL = '1st take · 0 hints';
const SQUARES = /(?:<rect x="(?:24|56|88|120)" y="62" width="26" height="26" rx="5" fill="#1B8A4B"\/>\s*){4}/;

export function buildCardSvg(template: string, info: CardInfo): string {
  const pass = info.highContrast ? '#2F6FDB' : '#1B8A4B';
  const fail = info.highContrast ? '#E8820C' : '#C0392B';
  const squares =
    info.lastTake
      .slice(0, 4)
      .map((ok, i) => `<rect x="${24 + i * 32}" y="62" width="26" height="26" rx="5" fill="${ok ? pass : fail}"/>`)
      .join('\n      ') + '\n      ';
  let svg = template;
  if (!svg.includes(STAMP) || !svg.includes(DETAIL) || !SQUARES.test(svg)) return template;
  svg = svg.replace(STAMP, esc(`${cardHeadline(info.tier)} · ${info.weekdayShort} · ${info.moveName}`));
  svg = svg.replace(DETAIL, esc(cardDetail(info)));
  svg = svg.replace(SQUARES, squares);
  return svg;
}

/** Rasterise the SVG text to a 1200x630 PNG blob. */
export function svgToPng(svg: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        return reject(new Error('no canvas'));
      }
      ctx.drawImage(img, 0, 0, 1200, 630);
      URL.revokeObjectURL(url);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('svg load failed'));
    };
    img.src = url;
  });
}

export async function cardPng(templateUrl: string, info: CardInfo): Promise<Blob> {
  const res = await fetch(templateUrl);
  if (!res.ok) throw new Error('template fetch failed');
  return svgToPng(buildCardSvg(await res.text(), info));
}
