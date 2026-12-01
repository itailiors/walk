// Engine spike: no UI yet. Shows today's puzzle as text so the build has an entry point.
import { localDateKey } from './engine/date';
import { generatePuzzle } from './engine/generator';
import { windowLabel } from './engine/labels';

const p = generatePuzzle(localDateKey());
const app = document.getElementById('app');
if (app) {
  app.textContent = `WALK #${p.puzzleNo} · ${p.weekdayShort} · ${p.moveName} — ${p.chords
    .map((c) => c.symbol)
    .join(' | ')} — ${windowLabel(p)}`;
}
