// Checks a filled take against the rules. Because every puzzle has exactly one legal loop, a take
// that breaks no rule IS the answer; a wrong take always names at least one broken rule on a cell.
import { barOf, beatOf, CELLS, MAX_MOVE, nextCell, tagMap, type Model } from './solver';
import { mod12 } from './theory';

export type RuleCode =
  | 'EMPTY'
  | 'OUT_OF_RANGE'
  | 'NOT_ROOT'
  | 'NOT_CHORD_TONE'
  | 'NOT_AN_APPROACH'
  | 'WRONG_SIDE'
  | 'REPEAT'
  | 'LEAP'
  | 'PIN_MOVED';

export interface RuleBreak {
  cell: number;
  code: RuleCode;
  /** Short flag text, e.g. "LEAP 7 st". */
  label: string;
}

export interface CheckResult {
  solved: boolean;
  breaks: RuleBreak[];
  /** Per bar: true when no break sits in that bar (share-card row). */
  barsOk: [boolean, boolean, boolean, boolean];
}

export function checkTake(model: Model, take: readonly (number | null)[]): CheckResult {
  const breaks: RuleBreak[] = [];
  const add = (cell: number, code: RuleCode, label: string) => breaks.push({ cell, code, label });
  const tags = tagMap(model.tags);

  for (let cell = 0; cell < CELLS; cell++) {
    const m = take[cell];
    if (m === null || m === undefined) {
      add(cell, 'EMPTY', 'EMPTY');
      continue;
    }
    const pin = model.pins.find((p) => p.cell === cell);
    if (pin && pin.midi !== m) add(cell, 'PIN_MOVED', 'PINNED NOTE');
    if (m < model.window.lo || m > model.window.hi) add(cell, 'OUT_OF_RANGE', 'OUT OF RANGE');
    const chord = model.chords[barOf(cell)];
    const beat = beatOf(cell);
    if (beat === 0 && mod12(m) !== chord.rootPc) add(cell, 'NOT_ROOT', 'NOT THE ROOT');
    if ((beat === 1 || beat === 2) && !chord.tones.includes(mod12(m))) add(cell, 'NOT_CHORD_TONE', 'NOT A CHORD TONE');

    const n = take[nextCell(cell)];
    if (n === null || n === undefined) continue;
    const d = n - m;
    if (beat === 3) {
      if (Math.abs(d) !== 1) add(cell, 'NOT_AN_APPROACH', 'NOT AN APPROACH');
      else {
        const dir = tags[barOf(cell)];
        if (dir === 'sub' && d !== -1) add(cell, 'WRONG_SIDE', 'NOT FROM ABOVE');
        if (dir === 'lead' && d !== 1) add(cell, 'WRONG_SIDE', 'NOT FROM BELOW');
      }
    } else if (d === 0) add(cell, 'REPEAT', 'REPEATED NOTE');
    else if (Math.abs(d) > MAX_MOVE) add(cell, 'LEAP', `LEAP ${Math.abs(d)} st`);
  }

  const barsOk = [0, 1, 2, 3].map((bar) => !breaks.some((b) => barOf(b.cell) === bar)) as CheckResult['barsOk'];
  return { solved: breaks.length === 0, breaks, barsOk };
}
