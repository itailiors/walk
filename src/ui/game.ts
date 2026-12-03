// Game controller: mounts the design shell, drives it from the engine (HANDOFF_FOR_LOGIC.md hooks).
import { checkTake, type RuleBreak } from '../engine/checker';
import { isDateKey, localDateKey } from '../engine/date';
import { GEN_VERSION, generatePuzzle, modelOf } from '../engine/generator';
import { cellName, impliedChords, windowLabel } from '../engine/labels';
import { barOf, beatOf, CELLS, propagationOrder } from '../engine/solver';
import { pcName, QUALITY_SUFFIX } from '../engine/theory';
import {
  codeCap,
  countdownText,
  dailyDone,
  flagPlacements,
  flagText,
  formatAcc,
  HOME_CODES,
  isNatural,
  keyLabel,
  keyLayout,
  pitchLabel,
  puzzleLabel,
  qwertyMap,
  shareText,
  stripOctave,
  tierLine,
  tierOf,
  WHITE_CODES,
  type Tier,
} from './logic';
import { walkAudio } from '../audio/engine';
import { shellHtml } from './shell';
import { writeHubRecord } from './hubRecord';
import { cardPng } from './shareCard';
import { loadDay, loadPrefs, saveDay, savePrefs, type DayState } from './storage';
import { ASSETS, WalkVFX } from './vfx';

const MAX_TAKES = 3;
const MAX_HINTS = 3;
const MAX_FLAGS = 3;
const DAILY_GAMES = 5;
const SITE_URL = 'https://itailiors.github.io/walk/';
const LAB_URL = 'https://itailiors.github.io/reharm-lab/';
const WALK_BPM = 144;
const TUT_MIDI: Record<string, number> = { C2: 36, E2: 40, G2: 43, 'E♭2': 39 };
const EDGE_CODES = new Set(['LEAP', 'REPEAT', 'NOT_AN_APPROACH', 'WRONG_SIDE']);
const STAMP_TEXT: Record<Tier, string> = {
  pure: '★ PURE WALK',
  first: '✓ FIRST TAKE',
  solved: '✓ SOLVED',
  'walked-off': '✗ WALKED OFF',
};
const ORD = ['', '1st', '2nd', '3rd'];

type Screen = 'tutorial' | 'play' | 'solved' | 'walked-off' | 'done';

const TUT_STEPS: { target: string | null; text: string }[] = [
  { target: 'C2', text: '<strong>Step 1/4 — Beat 1 = root:</strong> Tap <strong>C2</strong> to plant the Cmaj7 root.' },
  { target: 'E2', text: '<strong>Step 2/4 — Beat 2 = chord tone:</strong> Tap <strong>E2</strong> (the 3rd of Cmaj7).' },
  { target: 'G2', text: '<strong>Step 3/4 — Beat 3 = chord tone:</strong> Tap <strong>G2</strong> (the 5th of Cmaj7).' },
  {
    target: 'E♭2',
    text: '<strong>Step 4/4 — Beat 4 approach:</strong> <span class="tag-arrow">↘</span> SUB steps down into Dm7. Tap <strong>E<span class="walk-acc">♭</span>2</strong>.',
  },
  { target: null, text: '<strong>Nice walk!</strong> C → E → G → E<span class="walk-acc">♭</span> steps cleanly down a half step into D2.' },
];
const TUT_NOTES = ['C2', 'E2', 'G2', 'E♭2'];

export function startGame(root: HTMLElement): void {
  const params = new URLSearchParams(location.search);
  const requested = params.get('date');
  const dateKey = requested && isDateKey(requested) ? requested : localDateKey();
  const puzzle = generatePuzzle(dateKey);
  const model = modelOf(puzzle);
  const { chords, window: win } = puzzle;
  const rows = win.hi - win.lo + 1;
  const rowOf = (midi: number): number => win.hi - midi;
  const pins = new Map(puzzle.pins.map((p) => [p.cell, p.midi]));
  const tagAt = new Map(puzzle.tags.map((t) => [t.barline, t.dir]));
  const implied = impliedChords(puzzle);
  const hintOrder = propagationOrder(model);
  const qwerty = qwertyMap(win.lo, win.hi);
  const prefs = loadPrefs();

  root.innerHTML = shellHtml();
  const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
  const $$ = <T extends HTMLElement = HTMLElement>(sel: string): T[] => Array.from(document.querySelectorAll<T>(sel));
  const app = $('walk-app');
  const gridEl = $('walk-roll-grid');
  const svgEl = document.getElementById('walk-roll-svg') as unknown as SVGSVGElement;
  const notesEl = $('walk-roll-notes');
  const footerEl = $('walk-roll-footer');
  const kbEl = $('walk-keyboard');
  const toastEl = $('walk-toast');
  const vfx = new WalkVFX(app, $<HTMLCanvasElement>('walk-vfx-canvas'), svgEl, $('walk-playhead'), $('walk-roll-wrap'), footerEl);
  vfx.rows = rows;
  gridEl.style.setProperty('--walk-pitch-rows', String(rows));
  svgEl.setAttribute('viewBox', `0 0 1600 ${rows * 100}`);

  // ---- state ----
  const fresh = (): DayState => ({
    genVersion: GEN_VERSION,
    take: Array.from({ length: CELLS }, (_, c) => pins.get(c) ?? null),
    hintCells: [],
    takesUsed: 0,
    hintsUsed: 0,
    results: [],
    status: 'play',
    tier: null,
    lastTake: null,
  });
  const day: DayState = loadDay(dateKey, GEN_VERSION) ?? fresh();
  let screen: Screen = day.status === 'play' ? (prefs.tutorialSeen ? 'play' : 'tutorial') : 'done';
  let ab: 'yours' | 'right' = 'yours';
  let selected = Array.from({ length: CELLS }, (_, c) => c).find((c) => day.take[c] === null) ?? 0;
  /** Pitch the ↑/↓ keys point at on the selected beat (the cursor row). */
  let previewMidi = day.take[selected] ?? win.hi - Math.floor(rows / 2);
  let previewMoved = false;
  let liveBreaks: RuleBreak[] | null = null;
  let busy = false;
  let keyBar = -1;
  let tutStep = 0;
  let lastFocus: HTMLElement | null = null;

  const locked = (cell: number): boolean => pins.has(cell) || day.hintCells.includes(cell);
  const filled = (): number => day.take.filter((m) => m !== null).length;
  const syncHub = (): void =>
    writeHubRecord({
      dateKey,
      puzzleNo: puzzle.puzzleNo,
      labMove: puzzle.labMove,
      status: day.status,
      tier: day.tier,
      takesUsed: day.takesUsed,
      hintsUsed: day.hintsUsed,
      filled: filled(),
      pinned: pins.size,
    });
  const persist = (): void => {
    saveDay(dateKey, day);
    syncHub();
  };
  syncHub(); // back-fills the hub record for a day finished before this shipped

  let toastTimer = 0;
  function toast(html: string): void {
    toastEl.innerHTML = html;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  function hideHint(): void {
    $$('[data-hint-callout]').forEach((el) => (el.hidden = true));
  }

  /**
   * Note name for a cell. The engine spells by role (chord tone, approach), which only holds for
   * legal notes; a wrong note the player tried falls back to the plain spelling.
   */
  function nameOf(line: readonly (number | null)[], cell: number): string {
    try {
      return cellName(chords, line, cell);
    } catch {
      const m = line[cell];
      return m === null ? '' : pitchLabel(m);
    }
  }

  const chordHtml = (bar: number): string => formatAcc(chords[bar].symbol);
  const arrow = (dir: 'sub' | 'lead'): string => `<span class="tag-arrow">${dir === 'sub' ? '↘' : '↗'}</span>`;

  // ---- derived view ----
  const solutionScreen = (): boolean => screen === 'solved' || screen === 'done' || (screen === 'walked-off' && ab === 'right');
  function displayLine(): readonly (number | null)[] {
    if (solutionScreen()) return puzzle.solution;
    if (screen === 'walked-off') return day.lastTake ?? day.take;
    return day.take;
  }
  /** Breaks to draw, or null when the take has not been checked yet. */
  function shownBreaks(): RuleBreak[] | null {
    if (solutionScreen()) return [];
    if (screen === 'walked-off') return checkTake(model, displayLine()).breaks;
    return liveBreaks;
  }
  const interactive = (): boolean => screen === 'play' && !busy;

  // ---- renderers ----
  function renderChords(): void {
    $('walk-chord-row').innerHTML =
      '<div class="walk-axis-corner" aria-hidden="true"></div>' +
      chords
        .map((c, bar) => {
          const imp = implied[bar];
          return `<div class="walk-chord-col" data-bar="${bar}">
            <span class="walk-implied-chip${imp.startsWith('(') ? ' is-sub-bar' : ''}" data-implied-bar="${bar}">${formatAcc(imp)}</span>
            <div class="walk-chord-symbol"><span class="walk-chord-root">${formatAcc(pcName(c.root))}</span><span class="walk-chord-qual">${formatAcc(QUALITY_SUFFIX[c.quality])}</span></div>
          </div>`;
        })
        .join('');
  }

  function renderFooter(): void {
    let html = '';
    for (let b = 0; b < CELLS; b++) {
      html += `<button type="button" class="walk-beat-num" data-beat="${b}" aria-label="Select bar ${barOf(b) + 1} beat ${beatOf(b) + 1}">${beatOf(b) + 1}</button>`;
    }
    // Insert after the corner so the docked playhead keeps its node.
    footerEl.querySelector('.walk-footer-corner')!.insertAdjacentHTML('afterend', html);
  }

  function renderTags(): void {
    const br = shownBreaks();
    $('walk-tag-lane').innerHTML = puzzle.tags
      .map((t) => {
        const state = br === null ? 'pending' : br.some((b) => b.cell === t.barline * 4 + 3) ? 'broken' : 'satisfied';
        const glyph = state === 'broken' ? '✗' : '✓';
        return `<div class="walk-bar-tag" data-barline="${t.barline + 1}" data-dir="${t.dir}" data-tag-state="${state}">
          <span class="tag-status-glyph">${glyph}</span>${arrow(t.dir)}<span class="tag-word">${t.dir === 'sub' ? 'SUB' : 'LEAD'}</span></div>`;
      })
      .join('');
  }

  function renderRoll(): void {
    const line = displayLine();
    const live = interactive();
    const solution = solutionScreen();
    const br = (shownBreaks() ?? []).filter((b) => b.code !== 'EMPTY');
    const brokenAt = new Map<number, RuleBreak>();
    for (const b of br) if (!brokenAt.has(b.cell)) brokenAt.set(b.cell, b);
    const sel = selected;
    const previewRow = live ? rowOf(previewMidi) : -1;

    let html = '';
    for (let r = 0; r < rows; r++) {
      const midi = win.hi - r;
      const label = pitchLabel(midi);
      const rowCls = midi % 12 === 0 ? 'is-c' : isNatural(midi) ? 'is-natural' : '';
      const pv = r === previewRow ? ' is-preview-row' : '';
      html += `<div class="walk-pitch-label ${rowCls}${pv}">${formatAcc(label)}</div>`;
      for (let b = 0; b < CELLS; b++) {
        const cls = [rowCls, pv, b > 0 && b % 4 === 0 ? 'is-bar-start' : '', live && b === sel ? 'is-selected-col' : ''].join(' ');
        const m = line[b];
        const st = m === null ? 'empty' : pins.has(b) ? `${nameOf(line, b)}, pinned` : nameOf(line, b);
        const cursor = live && b === sel && r === previewRow && m === null;
        html += `<div class="walk-roll-cell ${cls}" role="gridcell" aria-label="Bar ${barOf(b) + 1} beat ${beatOf(b) + 1}, ${label}, ${st}" data-beat="${b}" data-row="${r}">${cursor ? '<div class="walk-cursor-frame">?</div>' : ''}</div>`;
      }
    }
    gridEl.innerHTML = html;

    $$('.walk-beat-num').forEach((n) => n.classList.toggle('is-active', live && Number(n.dataset.beat) === sel));

    // SVG: connections only (non-scaling strokes). Labels are HTML so they never stretch.
    const cx = (b: number): number => b * 100 + 50;
    const cy = (m: number): number => rowOf(m) * 100 + 50;
    let svg = '';
    if (solution) {
      const sol = puzzle.solution;
      svg += `<polyline class="walk-solve-path" vector-effect="non-scaling-stroke" points="${sol.map((m, b) => `${cx(b)},${cy(m)}`).join(' ')}"/>`;
      const midY = (cy(sol[15]) + cy(sol[0])) / 2;
      svg += `<line class="walk-solve-path is-loop" vector-effect="non-scaling-stroke" x1="${cx(15)}" y1="${cy(sol[15])}" x2="1600" y2="${midY}"/>`;
      svg += `<line class="walk-solve-path is-loop" vector-effect="non-scaling-stroke" x1="0" y1="${midY}" x2="${cx(0)}" y2="${cy(sol[0])}"/>`;
    }
    let chips = '';
    for (let b = 0; b < CELLS - 1; b++) {
      const a = line[b];
      const n = line[b + 1];
      if (a === null || n === null) continue;
      const bad = brokenAt.has(b) && EDGE_CODES.has(brokenAt.get(b)!.code);
      if (!solution) {
        svg += `<line class="walk-seg-line${bad ? ' is-broken' : ''}" vector-effect="non-scaling-stroke" x1="${cx(b)}" y1="${cy(a)}" x2="${cx(b + 1)}" y2="${cy(n)}"/>`;
      }
      const leftPct = ((b + 1) / CELLS) * 100;
      let topPct = ((rowOf(a) + rowOf(n) + 1) / 2 / rows) * 100;
      // Half steps: nudge the pill off the two notes it sits between.
      if (Math.abs(a - n) <= 1) topPct += rowOf(a) < rowOf(n) ? -3.2 : 3.2;
      chips += `<div class="walk-interval-pill${bad ? ' is-broken' : ''}" style="left:${leftPct}%; top:${topPct}%;">${Math.abs(n - a)}</div>`;
    }
    svgEl.innerHTML = svg;

    // Rule flags: the first few breaks, placed so they stay inside the roll and off each other.
    const flagged = [...brokenAt.entries()]
      .filter(([cell]) => line[cell] !== null)
      .sort((x, y) => x[0] - y[0])
      .slice(0, MAX_FLAGS);
    const places = flagPlacements(
      flagged.map(([cell]) => ({ beat: cell, row: rowOf(line[cell]!) })),
      rows,
    );
    flagged.forEach(([cell, b], i) => {
      const left = ((cell + 0.5) / CELLS) * 100;
      const top = ((rowOf(line[cell]!) + 0.5) / rows) * 100;
      chips += `<div class="walk-rule-flag ${places[i]}" style="left:${left}%; top:${top}%;">${flagText(b.code, b.label)}</div>`;
    });

    for (let cell = 0; cell < CELLS; cell++) {
      const m = line[cell];
      if (m === null) continue;
      const pinned = pins.has(cell);
      const bad = brokenAt.get(cell);
      const state = bad
        ? 'broken'
        : pinned
          ? 'pinned'
          : solution && beatOf(cell) === 3
            ? 'approach-solved'
            : day.hintCells.includes(cell) && !solution
              ? 'hint'
              : 'player';
      const name = formatAcc(stripOctave(nameOf(line, cell)));
      const display = state === 'pinned' ? `<span class="pin-diamond" aria-hidden="true">◆</span><span>${name}</span>` : name;
      const selCls = live && cell === sel ? ' is-selected-beat' : '';
      chips += `<div class="walk-note${selCls}" data-beat="${cell}" data-row="${rowOf(m)}" data-state="${state}" style="left:${((cell + 0.5) / CELLS) * 100}%; top:${((rowOf(m) + 0.5) / rows) * 100}%;">${display}</div>`;
    }
    notesEl.innerHTML = chips;
  }

  function renderKeys(force = false): void {
    const bar = barOf(selected);
    if (!force && bar === keyBar) return;
    keyBar = bar;
    const chord = chords[bar];
    const { whites, blacks } = keyLayout(win.lo, win.hi);
    const capOf = new Map([...qwerty.entries()].map(([code, midi]) => [midi, codeCap(code)]));
    const key = (k: { midi: number; posPct: number }, black: boolean): string => {
      const label = keyLabel(k.midi, chord);
      const tone = chord.tones.includes(k.midi % 12);
      const f = k.posPct / 100;
      const edge = !black ? '' : f <= 0 ? ' data-edge="lo"' : f >= 1 ? ' data-edge="hi"' : '';
      const style = black ? ` style="--kb-f: ${f};"` : '';
      const out = k.midi < win.lo || k.midi > win.hi ? ' disabled data-out-of-window="true"' : '';
      const cap = capOf.get(k.midi);
      return `<button type="button" class="walk-key${!black && k.midi % 12 === 0 ? ' is-c' : ''}" data-key-type="${black ? 'black' : 'white'}" data-midi="${k.midi}" data-note="${label}" data-chord-tone="${tone}" data-key-state="idle" aria-label="${label}"${edge}${style}${out}>
        <span class="walk-key-dot" aria-hidden="true"></span><span class="walk-key-label">${formatAcc(black ? stripOctave(label) : label)}</span>${cap ? `<span class="walk-key-qwerty" aria-hidden="true">${cap}</span>` : ''}</button>`;
    };
    kbEl.innerHTML = `<div class="walk-kb-track">${whites.map((k) => key(k, false)).join('')}${blacks.map((k) => key(k, true)).join('')}</div>`;
  }

  function flashKey(midi: number, state: 'pressed' | 'hint' | 'wrong', ms = 160): void {
    const el = kbEl.querySelector<HTMLElement>(`.walk-key[data-midi="${midi}"]`);
    if (!el) return;
    el.dataset.keyState = state;
    window.setTimeout(() => {
      if (el.dataset.keyState === state) el.dataset.keyState = 'idle';
    }, ms);
  }

  function beatRule(cell: number): string {
    const bar = barOf(cell);
    const beat = beatOf(cell);
    if (beat === 0) return `Beat 1: plant the ${chordHtml(bar)} root.`;
    if (beat < 3) return 'Beats 2–3: chord tone, 1–5 st from neighbors.';
    const into = chordHtml((bar + 1) % 4);
    const dir = tagAt.get(bar);
    if (dir === 'sub') return `Beat 4: ${arrow('sub')} SUB, a half step down into ${into}.`;
    if (dir === 'lead') return `Beat 4: ${arrow('lead')} LEAD, a half step up into ${into}.`;
    return `Beat 4: a half step into ${into} (either side).`;
  }

  function readDaily(): Set<string> {
    const records: unknown[] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k?.startsWith('daily:v1:') || k.startsWith('daily:v1:hub')) continue;
        try {
          records.push(JSON.parse(localStorage.getItem(k) ?? 'null'));
        } catch {
          /* not a record */
        }
      }
    } catch {
      /* storage blocked */
    }
    const done = dailyDone(records, dateKey);
    if (day.status !== 'play') done.add('walk');
    return done;
  }

  function renderChrome(): void {
    const bar = barOf(selected);
    const finished = screen === 'solved' || screen === 'walked-off' || screen === 'done';
    app.dataset.screen = screen;
    app.dataset.ab = ab;
    app.dataset.tier = day.tier ?? 'none';
    app.dataset.take = String(Math.min(MAX_TAKES, day.takesUsed + 1));
    const left = Math.max(0, MAX_TAKES - day.takesUsed);
    app.dataset.takesLeft = String(left);
    $$('[data-takes-caption]').forEach((el) => (el.textContent = `${left} ${left === 1 ? 'take' : 'takes'}`));
    $$('.walk-takes-pips').forEach((g) =>
      g.querySelectorAll<HTMLElement>('.walk-pip').forEach((pip, i) => (pip.dataset.pipState = i < left ? 'intact' : 'used')),
    );

    // Bridge: today's Reharm Daily progress.
    const done = Math.min(DAILY_GAMES, readDaily().size);
    $('walk-bridge-status').textContent = finished ? `WALK done · ${done}/${DAILY_GAMES}` : `${done}/${DAILY_GAMES} today`;
    $$('#walk-bridge-dots i').forEach((d, i) => d.classList.toggle('is-done', i < done));

    // Selected beat: mobile toolbar + desktop rail.
    const m = day.take[selected];
    const suffix = m === null ? '' : pins.has(selected) ? ` · ◆ ${nameOf(day.take, selected)}` : ` · ${nameOf(day.take, selected)}`;
    $('walk-cursor-label').innerHTML = `BAR ${bar + 1} · BEAT ${beatOf(selected) + 1} · ${chordHtml(bar)}${formatAcc(suffix)}`;
    $('rail-beat-title').innerHTML = `Bar ${bar + 1} · Beat ${beatOf(selected) + 1}${formatAcc(suffix)}`;
    $('rail-chord-pill').innerHTML = chordHtml(bar);
    $('rail-chord-tones').innerHTML = chords[bar].tones.map((pc) => formatAcc(stripOctave(keyLabel(36 + pc, chords[bar])))).join(' · ');
    $('rail-beat-rule').innerHTML = beatRule(selected);
    $$('.walk-chord-col').forEach((col) => col.classList.toggle('is-active', screen === 'play' && Number(col.dataset.bar) === bar));

    const count = filled();
    $$('[data-cta-count]').forEach((el) => (el.textContent = `${count}/16`));
    $$('.walk-cta-btn').forEach((b) => (b.dataset.ready = String(count === CELLS)));
    const hintsLeft = MAX_HINTS - day.hintsUsed;
    $$('[data-hint-count]').forEach((el) => (el.textContent = String(hintsLeft)));
    $$<HTMLButtonElement>('[data-action="hint"]').forEach((b) => (b.disabled = hintsLeft <= 0));
    $$('[data-ab-btn]').forEach((b) => {
      const on = b.dataset.abBtn === ab;
      b.classList.toggle('is-selected', on);
      b.setAttribute('aria-selected', String(on));
    });

    // Outcome panels (desktop rail + mobile cards).
    const tier = day.tier;
    if (tier) {
      $$('[data-stamp-pill]').forEach((p) => {
        p.dataset.tier = tier;
        p.textContent = STAMP_TEXT[tier];
      });
      const takes = tier === 'walked-off' ? `${MAX_TAKES}/${MAX_TAKES} takes` : `${ORD[day.takesUsed] ?? `${day.takesUsed}th`} take`;
      const hints = `${day.hintsUsed} ${day.hintsUsed === 1 ? 'hint' : 'hints'}`;
      $$('[data-score-summary]').forEach((el) => (el.textContent = `${takes} · ${hints}`));
      $$('[data-done-meta]').forEach((el) => (el.textContent = `${takes} · ${puzzle.weekdayShort} ${puzzleLabel(puzzle.puzzleNo)}`));
    }
    const reveal =
      'Beat-4 approaches imply ' +
      implied.map((imp, i) => `<strong>${formatAcc(imp)}</strong> → ${chordHtml((i + 1) % 4)}`).join(', ') +
      '.';
    $$('[data-reveal-copy]').forEach((el) => (el.innerHTML = reveal));
    const summary = checkTake(model, day.lastTake ?? day.take).breaks.filter((b) => b.code !== 'EMPTY').slice(0, 4);
    const chipsHtml = summary
      .map((b) => `<button type="button" class="walk-broken-chip" data-focus-beat="${b.cell}">✗ ${barOf(b.cell) + 1}.${beatOf(b.cell) + 1}: ${b.label}</button>`)
      .join('');
    $$('[data-broken-summary]').forEach((el) => (el.innerHTML = chipsHtml));
    $$<HTMLAnchorElement>('[data-lab-card]').forEach((a) => {
      a.hidden = !puzzle.labMove;
      if (!puzzle.labMove) return;
      a.href = `${LAB_URL}?move=${puzzle.labMove.slug}&from=walk`;
      a.querySelector('[data-lab-title]')!.textContent = `Learn ${puzzle.labMove.label} in Reharm Lab`;
    });
  }

  function render(): void {
    renderTags();
    renderRoll();
    renderKeys();
    renderChrome();
  }

  // ---- actions ----
  function select(cell: number): void {
    selected = ((cell % CELLS) + CELLS) % CELLS;
    previewMidi = day.take[selected] ?? previewMidi;
    previewMoved = false;
    render();
  }

  /** The next beat after `from` that is not a pin or a hint. */
  function nextEditable(from: number): number {
    for (let i = 1; i <= CELLS; i++) {
      const c = (from + i) % CELLS;
      if (!locked(c)) return c;
    }
    return from;
  }

  function lockedToast(cell: number): void {
    toast(pins.has(cell) ? 'Rosewood pins are fixed clues.' : 'That beat is a hint: it stays.');
  }

  function place(cell: number, midi: number, color = '#FAF8F4'): void {
    if (!interactive()) return;
    if (locked(cell)) return lockedToast(cell);
    hideHint();
    day.take[cell] = midi;
    liveBreaks = null;
    selected = nextEditable(cell);
    previewMidi = day.take[selected] ?? midi;
    previewMoved = false;
    persist();
    render();
    walkAudio.note(midi);
    vfx.pulseNotePlacement(cell, rowOf(midi), color);
  }

  /** A keyboard key (on screen or QWERTY) for the selected beat. */
  function pressKey(midi: number): void {
    if (!interactive()) return;
    if (locked(selected)) {
      flashKey(midi, 'wrong', 320);
      return lockedToast(selected);
    }
    flashKey(midi, 'pressed');
    place(selected, midi);
  }

  function clearSelected(): void {
    if (!interactive() || locked(selected) || day.take[selected] === null) return;
    day.take[selected] = null;
    liveBreaks = null;
    persist();
    render();
  }

  function stepPitch(delta: number): void {
    if (!interactive()) return;
    previewMidi = Math.min(win.hi, Math.max(win.lo, previewMidi + delta));
    previewMoved = true;
    walkAudio.note(previewMidi);
    renderRoll();
  }

  function enter(): void {
    if (!interactive()) return;
    if (!locked(selected) && (previewMoved || day.take[selected] === null)) return place(selected, previewMidi);
    if (filled() === CELLS) return walkIt();
    select(nextEditable(selected));
  }

  function highlightCol(beat: number): void {
    $$('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
    $$(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
  }

  /** Plays the line on screen (bass + Rhodes comp + pulse) while the playhead walks it. */
  function playLine(onDone?: () => void): void {
    walkAudio.playLine({ line: displayLine(), chords, bpm: WALK_BPM });
    vfx.walkPlayhead(WALK_BPM, highlightCol, onDone);
  }

  function stopLine(): void {
    walkAudio.stop();
    vfx.stopWalk();
  }

  function hearAB(): void {
    if (busy) return;
    ab = 'yours';
    render();
    playLine(() => {
      ab = 'right';
      render();
      vfx.animateSolveStroke();
      playLine();
    });
  }

  function hintReason(cell: number): string {
    const bar = barOf(cell);
    const beat = beatOf(cell);
    if (beat === 0) return `the ${chordHtml(bar)} root that fits the walk`;
    if (beat === 3) return `the only half step into ${chordHtml((bar + 1) % 4)} that fits`;
    return `the only ${chordHtml(bar)} tone within 5 st of both neighbors`;
  }

  function useHint(): void {
    if (!interactive()) return;
    if (day.hintsUsed >= MAX_HINTS) return toast('No hints left today.');
    const next = hintOrder.find((h) => day.take[h.cell] !== h.midi);
    if (!next) return toast('Nothing left to hint: your line already matches.');
    day.take[next.cell] = next.midi;
    day.hintCells.push(next.cell);
    day.hintsUsed++;
    liveBreaks = null;
    selected = nextEditable(next.cell);
    previewMidi = day.take[selected] ?? next.midi;
    previewMoved = false;
    persist();
    keyBar = -1;
    render();
    walkAudio.note(next.midi);
    vfx.pulseNotePlacement(next.cell, rowOf(next.midi), '#FFC53D');
    if (barOf(next.cell) === keyBar) flashKey(next.midi, 'hint', 1200);
    const name = formatAcc(nameOf(puzzle.solution, next.cell));
    const html = `<span>💡 <strong>Bar ${barOf(next.cell) + 1}.${beatOf(next.cell) + 1} = ${name}:</strong> ${hintReason(next.cell)}.</span><button type="button" class="walk-mini-btn" data-dismiss-hint aria-label="Dismiss hint">×</button>`;
    $$('[data-hint-callout]').forEach((el) => {
      el.innerHTML = html;
      el.hidden = false;
    });
  }

  function walkIt(): void {
    if (!interactive()) return;
    if (filled() < CELLS) return toast(`Fill all 16 beats first (${filled()}/16).`);
    hideHint();
    const res = checkTake(model, day.take);
    day.takesUsed++;
    day.results.push(res.barsOk);
    liveBreaks = res.breaks;
    if (res.solved) {
      busy = true;
      day.status = 'solved';
      day.tier = tierOf({ solved: true, takesUsed: day.takesUsed, hintsUsed: day.hintsUsed, dotsOn: prefs.dots });
      persist();
      render();
      puzzle.tags.forEach((t) => vfx.tickTag(t.barline + 1));
      playLine(() => {
        busy = false;
        screen = 'solved';
        render();
        vfx.animateSolveStroke();
        vfx.popStamp();
        vfx.leanApproach(
          puzzle.solution
            .map((_, c) => c)
            .filter((c) => beatOf(c) === 3)
            .map((c) => ({
              beat: c,
              dir: puzzle.solution[c] > puzzle.solution[(c + 1) % CELLS] ? ('sub' as const) : ('lead' as const),
            })),
        );
      });
      return;
    }
    day.lastTake = day.take.slice();
    const first = res.breaks[0];
    const firstRow = rowOf(day.take[first.cell] ?? win.lo);
    if (day.takesUsed >= MAX_TAKES) {
      day.status = 'walked-off';
      day.tier = 'walked-off';
      persist();
      render();
      walkAudio.reject();
      vfx.stumbleRuleBreak(first.cell, firstRow);
      busy = true;
      window.setTimeout(() => {
        busy = false;
        ab = 'yours';
        screen = 'walked-off';
        render();
        vfx.popStamp();
      }, 900);
      return;
    }
    persist();
    render();
    walkAudio.reject();
    vfx.stumbleRuleBreak(first.cell, firstRow);
    const left = MAX_TAKES - day.takesUsed;
    toast(`Take lost: ${res.breaks.length} ${res.breaks.length === 1 ? 'rule' : 'rules'} broken. ${left} ${left === 1 ? 'take' : 'takes'} left.`);
  }

  // ---- modals ----
  function openModal(name: 'help' | 'share'): void {
    lastFocus = document.activeElement as HTMLElement | null;
    app.dataset.modal = name;
    document.querySelector<HTMLElement>(`#walk-modal-${name} button`)?.focus();
  }
  function closeModal(): void {
    if (app.dataset.modal === 'none') return;
    app.dataset.modal = 'none';
    lastFocus?.focus?.();
  }

  function openShare(): void {
    const tier: Tier = day.tier ?? 'walked-off';
    const head = `WALK ${puzzleLabel(puzzle.puzzleNo)} · ${puzzle.weekdayShort} · ${puzzle.moveName}`;
    const headline = tierLine(tier, day.takesUsed, day.hintsUsed);
    $('walk-share-text').textContent = shareText({
      puzzleNo: puzzle.puzzleNo,
      weekdayShort: puzzle.weekdayShort,
      moveName: puzzle.moveName,
      takes: day.results,
      tier,
      takesUsed: day.takesUsed,
      hintsUsed: day.hintsUsed,
      highContrast: prefs.highContrast,
      url: SITE_URL,
    });
    // Colour blocks instead of emoji squares (Windows renders those monochrome); same rows.
    const rowsHtml = day.results
      .map(
        (bars, i) =>
          `<div class="walk-share-row"><span>Take ${i + 1}</span><span class="walk-share-squares">${bars
            .map((ok) => `<span class="walk-share-sq ${ok ? 'is-pass' : 'is-fail'}" aria-label="${ok ? 'bar clean' : 'bar broken'}"></span>`)
            .join('')}</span></div>`,
      )
      .join('');
    $('walk-share-visual').innerHTML = `<div><strong>👣 ${formatAcc(head)}</strong></div>${rowsHtml}<div>${formatAcc(headline)}</div><div style="color:var(--walk-magenta-glow);">${SITE_URL}</div>`;
    openModal('share');
  }

  // ---- prefs ----
  function applyPrefs(): void {
    app.dataset.muted = String(prefs.muted);
    app.dataset.dots = prefs.dots ? 'on' : 'off';
    app.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
    app.dataset.reducedMotion = String(prefs.reducedMotion);
    const muteBtn = $('btn-mute');
    muteBtn.dataset.mutedActive = String(prefs.muted);
    muteBtn.setAttribute('aria-label', prefs.muted ? 'Sound muted' : 'Sound on');
    $('mute-icon-use').setAttribute('href', `${ASSETS}/svg/icons.svg#icon-sound-${prefs.muted ? 'off' : 'on'}`);
    const on: Record<string, boolean> = { dots: prefs.dots, contrast: prefs.highContrast, reduced: prefs.reducedMotion };
    $$('[data-pref]').forEach((b) => {
      const v = on[b.dataset.pref ?? ''];
      b.textContent = v ? 'ON' : 'OFF';
      b.setAttribute('aria-checked', String(v));
    });
    walkAudio.setMuted(prefs.muted);
    savePrefs(prefs);
  }

  // ---- tutorial ----
  function renderTutorial(): void {
    const step = TUT_STEPS[Math.min(tutStep, TUT_STEPS.length - 1)];
    $('tut-prompt').innerHTML = step.text;
    $$('#tut-slots .walk-tut-slot[data-tut-slot]').forEach((slot) => {
      const i = Number(slot.dataset.tutSlot);
      slot.classList.remove('is-filled', 'is-target');
      if (i < tutStep) {
        slot.classList.add('is-filled');
        slot.innerHTML = formatAcc(TUT_NOTES[i]);
      } else if (i === tutStep) {
        slot.classList.add('is-target');
        slot.innerHTML = `${formatAcc(TUT_NOTES[i])}?`;
      } else slot.textContent = String(i + 1);
    });
    $$('.walk-tut-key').forEach((k) => k.classList.toggle('is-suggested', k.dataset.tutNote === step.target));
    $('btn-start-walk').hidden = tutStep < TUT_NOTES.length;
  }
  function endTutorial(): void {
    prefs.tutorialSeen = true;
    savePrefs(prefs);
    screen = day.status === 'play' ? 'play' : 'done';
    render();
  }

  // ---- events ----
  // Audio must be unlocked inside a tap (iOS); any press or key does it, and it is idempotent.
  document.addEventListener('pointerdown', () => walkAudio.unlock(), true);
  document.addEventListener('keydown', () => walkAudio.unlock(), true);

  gridEl.addEventListener('click', (e) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>('.walk-roll-cell');
    if (!cell || !interactive()) return;
    const beat = Number(cell.dataset.beat);
    const midi = win.hi - Number(cell.dataset.row);
    selected = beat;
    if (locked(beat)) {
      previewMidi = day.take[beat] ?? previewMidi;
      render();
      return lockedToast(beat);
    }
    place(beat, midi);
  });
  footerEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.walk-beat-num');
    if (b && interactive()) select(Number(b.dataset.beat));
  });
  kbEl.addEventListener('pointerdown', (e) => {
    const key = (e.target as HTMLElement).closest<HTMLButtonElement>('.walk-key');
    if (key && !key.disabled) pressKey(Number(key.dataset.midi));
  });

  // Shared dispatcher: desktop rail and mobile dock/panels carry the same [data-*] hooks.
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const chip = t.closest<HTMLElement>('[data-focus-beat]');
    if (chip) {
      const cell = Number(chip.dataset.focusBeat);
      const line = day.lastTake ?? day.take;
      if (ab !== 'yours') {
        ab = 'yours';
        render();
      }
      vfx.stumbleRuleBreak(cell, rowOf(line[cell] ?? win.lo));
      return;
    }
    if (t.closest('[data-dismiss-hint]')) return hideHint();
    const pref = t.closest<HTMLElement>('[data-pref]');
    if (pref) {
      if (pref.dataset.pref === 'dots') prefs.dots = !prefs.dots;
      else if (pref.dataset.pref === 'contrast') prefs.highContrast = !prefs.highContrast;
      else if (pref.dataset.pref === 'reduced') prefs.reducedMotion = !prefs.reducedMotion;
      applyPrefs();
      return;
    }
    const abBtn = t.closest<HTMLElement>('[data-ab-btn]');
    if (abBtn) {
      ab = abBtn.dataset.abBtn === 'right' ? 'right' : 'yours';
      render();
      if (ab === 'right') vfx.animateSolveStroke();
      return;
    }
    const act = t.closest<HTMLElement>('[data-action]')?.dataset.action;
    if (!act) return;
    if (act === 'prev-beat') interactive() && select(selected - 1);
    else if (act === 'next-beat') interactive() && select(selected + 1);
    else if (act === 'clear-beat') clearSelected();
    else if (act === 'hear-bar' || act === 'hear-again') !busy && playLine();
    else if (act === 'hear-ab') hearAB();
    else if (act === 'hint') useHint();
    else if (act === 'walk-it') walkIt();
    else if (act === 'open-share') openShare();
  });

  $('btn-help').addEventListener('click', () => openModal('help'));
  $('btn-mute').addEventListener('click', () => {
    prefs.muted = !prefs.muted;
    applyPrefs();
  });
  $$('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
  $$('#walk-modal-help, #walk-modal-share').forEach((backdrop) =>
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    }),
  );
  $('btn-copy-share').addEventListener('click', () => {
    const text = $('walk-share-text').textContent ?? '';
    const btnEl = $('btn-copy-share');
    const label = $('copy-share-label');
    if (!navigator.clipboard) return toast('Could not copy: this page has no clipboard access.');
    navigator.clipboard.writeText(text).then(
      () => {
        btnEl.classList.add('is-copied');
        label.textContent = '✓ Copied';
        toast('Share card copied to clipboard.');
        window.setTimeout(() => {
          btnEl.classList.remove('is-copied');
          label.textContent = 'Copy share card';
        }, 1800);
      },
      () => toast('Could not copy: your browser blocked the clipboard.'),
    );
  });

  $('btn-share-png').addEventListener('click', async () => {
    const label = $('share-png-label');
    label.textContent = 'Making image…';
    try {
      const blob = await cardPng(`${ASSETS}/svg/og-share-card.svg`, {
        tier: day.tier ?? 'walked-off',
        weekdayShort: puzzle.weekdayShort,
        moveName: puzzle.moveName,
        takesUsed: day.takesUsed,
        hintsUsed: day.hintsUsed,
        lastTake: day.results[day.results.length - 1] ?? [],
        highContrast: prefs.highContrast,
      });
      const file = new File([blob], `walk-${puzzle.puzzleNo}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: $('walk-share-text').textContent ?? '' });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('Image saved.');
      }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') toast('Could not make the image.');
    } finally {
      label.textContent = 'Share image (PNG)';
    }
  });

  $$('.walk-tut-key').forEach((k) =>
    k.addEventListener('click', () => {
      walkAudio.note(TUT_MIDI[k.dataset.tutNote ?? ''] ?? 36);
      const target = TUT_STEPS[tutStep]?.target;
      if (!target) return;
      if (k.dataset.tutNote !== target) return toast(`Try ${formatAcc(target)} for this step.`);
      tutStep++;
      renderTutorial();
    }),
  );
  $('btn-start-walk').addEventListener('click', endTutorial);
  $('btn-skip-tut').addEventListener('click', endTutorial);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (app.dataset.modal !== 'none') closeModal();
      else if (screen === 'tutorial') endTutorial();
      return;
    }
    if (app.dataset.modal !== 'none' || screen === 'tutorial' || e.ctrlKey || e.metaKey || e.altKey) return;
    // Enter / Space on a focused button keep their native meaning, except piano keys and beat
    // numbers, which act on pointerdown/click and would otherwise swallow the shortcuts.
    const focused = (e.target as HTMLElement).closest?.('button, a');
    const onButton = !!focused && !focused.matches('.walk-key, .walk-beat-num');
    if (e.key === ' ') {
      if (onButton) return;
      e.preventDefault();
      // While a take is being checked (busy) the playback must finish: its onDone moves the game on.
      if (busy) return;
      if (vfx.walking) stopLine();
      else playLine();
      return;
    }
    if (screen !== 'play' || busy) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      select(selected - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      select(selected + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepPitch(e.key === 'ArrowUp' ? 1 : -1);
    } else if (e.key === 'Enter') {
      if (onButton) return;
      e.preventDefault();
      enter();
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      clearSelected();
    } else {
      const midi = qwerty.get(e.code);
      if (midi !== undefined && !e.repeat) {
        e.preventDefault();
        pressKey(midi);
      }
    }
  });

  const tick = (): void => {
    const t = countdownText(new Date());
    $$('[data-countdown]').forEach((el) => (el.textContent = t));
  };
  tick();
  window.setInterval(tick, 1000);

  // ---- boot ----
  $('walk-puzzle-meta').innerHTML = formatAcc(`${puzzleLabel(puzzle.puzzleNo)} · ${puzzle.weekdayShort} · ${puzzle.moveName}`);
  $('help-window').innerHTML = formatAcc(windowLabel(puzzle));
  // Legend shows the mapped span; an 11th white key (18-row windows) has no shortcut.
  const lastOf = (codes: string[]): string => codeCap([...codes].reverse().find((c) => qwerty.has(c)) ?? codes[0]);
  const lastWhite = lastOf(WHITE_CODES);
  const lastHome = lastOf(HOME_CODES);
  $('walk-kb-legend-keys').innerHTML = `<kbd>Z</kbd>–<kbd>${lastWhite}</kbd> / <kbd>A</kbd>–<kbd>${lastHome}</kbd> Keys`;
  $('help-qwerty').textContent = `Z–${lastWhite} / A–${lastHome}`;
  renderChords();
  renderFooter();
  applyPrefs();
  renderTutorial();
  render();
  vfx.resize();
  if (screen === 'done') vfx.animateSolveStroke();
}
