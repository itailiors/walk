// Game controller: mounts the design shell, drives it from the engine (HANDOFF_FOR_LOGIC.md hooks).
import { checkTake, type RuleBreak } from '../engine/checker';
import { isDateKey, localDateKey } from '../engine/date';
import { GEN_VERSION, generatePuzzle, modelOf } from '../engine/generator';
import { cellName, impliedChords, windowLabel } from '../engine/labels';
import { barOf, beatOf, CELLS, propagationOrder } from '../engine/solver';
import { pcName, QUALITY_SUFFIX } from '../engine/theory';
import {
  countdownText,
  formatAcc,
  isNatural,
  keyLabel,
  keyLayout,
  pitchLabel,
  puzzleLabel,
  shareText,
  stripOctave,
  tierLine,
  tierOf,
  type Tier,
} from './logic';
import { walkAudio } from '../audio/engine';
import { shellHtml } from './shell';
import { loadDay, loadPrefs, saveDay, savePrefs, type DayState } from './storage';
import { ASSETS, WalkVFX } from './vfx';

const MAX_TAKES = 3;
const MAX_HINTS = 3;
const MAX_FLAGS = 3;
const SITE_URL = 'https://itailiors.github.io/walk/';
const LAB_URL = 'https://itailiors.github.io/reharm-lab/';
const WALK_BPM = 144;
const TUT_MIDI: Record<string, number> = { C2: 36, E2: 40, G2: 43, 'E♭2': 39 };

type Screen = 'tutorial' | 'play' | 'solved' | 'walked-off' | 'done';

const TUT_STEPS = [
  { target: 'C2', text: '<strong>Step 1/4 — Beat 1 = root:</strong> Tap <strong>C2</strong> to plant the Cmaj7 root.' },
  { target: 'E2', text: '<strong>Step 2/4 — Beat 2 = chord tone:</strong> Tap <strong>E2</strong> (the 3rd of Cmaj7).' },
  { target: 'G2', text: '<strong>Step 3/4 — Beat 3 = chord tone:</strong> Tap <strong>G2</strong> (the 5th of Cmaj7).' },
  { target: 'E♭2', text: '<strong>Step 4/4 — Beat 4 approach:</strong> ↘ SUB steps down into Dm7. Tap <strong>E<span class="walk-acc">♭</span>2</strong>.' },
];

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
  const implied = impliedChords(puzzle);
  const hintOrder = propagationOrder(model);
  const prefs = loadPrefs();

  document.documentElement.dataset.studioClean = 'true';
  root.innerHTML = shellHtml();
  const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
  const app = $('walk-app');
  const gridEl = $('walk-roll-grid');
  const svgEl = document.getElementById('walk-roll-svg') as unknown as SVGSVGElement;
  const notesEl = $('walk-roll-notes');
  const footerEl = $('walk-roll-footer');
  const kbEl = $('walk-keyboard');
  const toastEl = $('walk-toast');
  const vfx = new WalkVFX(app, $<HTMLCanvasElement>('walk-vfx-canvas'), svgEl, $('walk-playhead'), $('walk-roll-wrap'));
  vfx.rows = rows;
  gridEl.style.setProperty('--walk-pitch-rows', String(rows));
  gridEl.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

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
  let liveBreaks: RuleBreak[] | null = null;
  let busy = false;
  let keyBar = -1;
  let tutStep = 0;

  const locked = (cell: number): boolean => pins.has(cell) || day.hintCells.includes(cell);
  const filled = (): number => day.take.filter((m) => m !== null).length;
  const persist = (): void => saveDay(dateKey, day);

  let toastTimer = 0;
  function toast(html: string): void {
    toastEl.innerHTML = html;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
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
  const interactive = (): boolean => (screen === 'play' || screen === 'tutorial') && !busy;

  // ---- renderers ----
  function renderChords(): void {
    const row = $('walk-chord-row');
    row.innerHTML =
      '<div class="walk-axis-corner" aria-hidden="true"></div>' +
      chords
        .map((c, bar) => {
          const imp = implied[bar];
          return `<div class="walk-chord-col" data-bar="${bar}">
            <span class="walk-implied-chip${imp.startsWith('(') ? ' is-sub-bar' : ''}">${formatAcc(imp)}</span>
            <div class="walk-chord-symbol"><span class="walk-chord-root">${formatAcc(pcName(c.root))}</span><span class="walk-chord-qual">${formatAcc(QUALITY_SUFFIX[c.quality])}</span></div>
          </div>`;
        })
        .join('');
  }

  function renderTags(): void {
    const br = shownBreaks();
    $('walk-tag-lane').innerHTML = puzzle.tags
      .map((t) => {
        const state = br === null ? 'pending' : br.some((b) => b.cell === t.barline * 4 + 3) ? 'broken' : 'satisfied';
        const glyph = state === 'satisfied' ? '✓' : state === 'broken' ? '✗' : '';
        return `<div class="walk-bar-tag" data-barline="${t.barline + 1}" data-dir="${t.dir}" data-tag-state="${state}">
          <span class="tag-status-glyph">${glyph}</span><span class="tag-arrow">${t.dir === 'sub' ? '↘' : '↗'}</span><span class="tag-word">${t.dir === 'sub' ? 'SUB' : 'LEAD'}</span></div>`;
      })
      .join('');
  }

  function renderRoll(): void {
    const line = displayLine();
    const live = interactive();
    const br = (shownBreaks() ?? []).filter((b) => b.code !== 'EMPTY');
    const brokenAt = new Map<number, RuleBreak>();
    for (const b of br) if (!brokenAt.has(b.cell)) brokenAt.set(b.cell, b);
    const sel = selected;

    let html = '';
    for (let r = 0; r < rows; r++) {
      const midi = win.hi - r;
      const rowCls = midi % 12 === 0 ? 'is-c' : isNatural(midi) ? 'is-natural' : '';
      html += `<div class="walk-pitch-label ${rowCls}">${formatAcc(pitchLabel(midi))}</div>`;
      for (let b = 0; b < CELLS; b++) {
        const cls = [rowCls, b > 0 && b % 4 === 0 ? 'is-bar-start' : '', live && b === sel ? 'is-selected-col' : ''].join(' ');
        const cursor = live && b === sel && r === Math.floor(rows / 2) && line[b] === null;
        html += `<div class="walk-roll-cell ${cls}" data-beat="${b}" data-row="${r}">${cursor ? '<div class="walk-cursor-frame">?</div>' : ''}</div>`;
      }
    }
    gridEl.innerHTML = html;

    let foot = '<div style="text-align:center; opacity:0.65;">♩</div>';
    for (let b = 0; b < CELLS; b++) foot += `<div class="walk-beat-num${live && b === sel ? ' is-active' : ''}" data-beat="${b}">${(b % 4) + 1}</div>`;
    footerEl.innerHTML = foot;

    const unit = 1600 / rows;
    const cx = (b: number): number => b * 100 + 50;
    const cy = (m: number): number => rowOf(m) * unit + unit / 2;
    let svg = '';
    if (solutionScreen()) {
      const sol = puzzle.solution;
      svg += `<polyline class="walk-solve-path" points="${sol.map((m, b) => `${cx(b)},${cy(m)}`).join(' ')}"/>`;
      const lastY = cy(sol[15]);
      const firstY = cy(sol[0]);
      svg += `<line x1="${cx(15)}" y1="${lastY}" x2="1600" y2="${(lastY + firstY) / 2}" stroke="#FF4D97" stroke-width="8" stroke-dasharray="22 16"/>`;
      svg += `<line x1="0" y1="${(lastY + firstY) / 2}" x2="${cx(0)}" y2="${firstY}" stroke="#FF4D97" stroke-width="8" stroke-dasharray="22 16"/>`;
    }
    const edgeCodes = new Set(['LEAP', 'REPEAT', 'NOT_AN_APPROACH', 'WRONG_SIDE']);
    for (let b = 0; b < CELLS - 1; b++) {
      const a = line[b];
      const n = line[b + 1];
      if (a === null || n === null) continue;
      const bad = brokenAt.has(b) && edgeCodes.has(brokenAt.get(b)!.code);
      if (!solutionScreen()) {
        svg += `<line x1="${cx(b)}" y1="${cy(a)}" x2="${cx(b + 1)}" y2="${cy(n)}" stroke="${bad ? '#FF5C6C' : '#FAF8F4'}" stroke-opacity="0.72" stroke-width="9" stroke-linecap="round"/>`;
      }
      const mx = (cx(b) + cx(b + 1)) / 2;
      const my = (cy(a) + cy(n)) / 2;
      svg += `<g transform="translate(${mx}, ${my})"><rect x="-32" y="-32" width="64" height="64" rx="16" fill="${bad ? '#C82333' : '#2C2A27'}" stroke="${bad ? '#FFFFFF' : '#6A6258'}" stroke-width="5"/>
        <text x="0" y="16" text-anchor="middle" fill="#FAF8F4" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="42">${Math.abs(n - a)}</text></g>`;
    }
    svgEl.innerHTML = svg;

    let chips = '';
    let flagged = 0;
    for (let cell = 0; cell < CELLS; cell++) {
      const m = line[cell];
      if (m === null) continue;
      const leftPct = ((cell + 0.5) / CELLS) * 100;
      const topPct = ((rowOf(m) + 0.5) / rows) * 100;
      const pinned = pins.has(cell);
      const bad = brokenAt.get(cell);
      const state = bad
        ? 'broken'
        : pinned
          ? 'pinned'
          : solutionScreen() && beatOf(cell) === 3
            ? 'approach-solved'
            : day.hintCells.includes(cell) && !solutionScreen()
              ? 'hint'
              : 'player';
      const display = pinned && !bad ? '◆' : formatAcc(stripOctave(nameOf(line, cell)));
      // Cap the flags so a very wrong take stays readable; the rest keep their red ring.
      if (bad && flagged++ < MAX_FLAGS) {
        const pos = rowOf(m) < rows / 2 ? 'is-below' : 'is-above-right';
        chips += `<div class="walk-rule-flag ${pos}" style="left:${leftPct}%; top:${topPct}%;">✗ ${bad.label}</div>`;
      }
      chips += `<div class="walk-note" data-beat="${cell}" data-row="${rowOf(m)}" data-state="${state}" style="left:${leftPct}%; top:${topPct}%;">${display}</div>`;
    }
    notesEl.innerHTML = chips;
  }

  function renderKeys(force = false): void {
    const bar = barOf(selected);
    if (!force && bar === keyBar) return;
    keyBar = bar;
    const chord = chords[bar];
    const { whites, blacks } = keyLayout(win.lo, win.hi);
    const key = (k: { midi: number; posPct: number }, black: boolean): string => {
      const label = keyLabel(k.midi, chord);
      const tone = chord.tones.includes(k.midi % 12);
      const style = black ? ` style="left: calc(${k.posPct}% - 11px);"` : '';
      return `<button type="button" class="walk-key${!black && k.midi % 12 === 0 ? ' is-c' : ''}" data-key-type="${black ? 'black' : 'white'}" data-midi="${k.midi}" data-note="${label}" data-chord-tone="${tone}" data-key-state="idle"${style}>
        <span class="walk-key-dot" aria-hidden="true"></span><span class="walk-key-label">${formatAcc(black ? stripOctave(label) : label)}</span></button>`;
    };
    kbEl.innerHTML = `<div class="walk-kb-track">${whites.map((k) => key(k, false)).join('')}${blacks.map((k) => key(k, true)).join('')}</div>`;
  }

  function renderChrome(): void {
    const bar = barOf(selected);
    app.dataset.screen = screen;
    app.dataset.ab = ab;
    app.dataset.tier = day.tier ?? 'none';
    app.dataset.take = String(Math.min(MAX_TAKES, day.takesUsed + 1));
    const left = MAX_TAKES - day.takesUsed;
    app.dataset.takesLeft = String(Math.max(0, left));
    $('walk-takes-caption').textContent = `${Math.max(0, left)} ${left === 1 ? 'take' : 'takes'}`;
    document.querySelectorAll<HTMLElement>('.walk-pip').forEach((pip, i) => {
      pip.dataset.pipState = i < left ? 'intact' : 'used';
    });
    $('walk-bridge-status').textContent = screen === 'play' || screen === 'tutorial' ? 'Daily sheet' : 'WALK done';
    $('walk-cursor-label').innerHTML = `BAR ${bar + 1} · BEAT ${beatOf(selected) + 1} · ${formatAcc(chords[bar].symbol)}`;
    document.querySelectorAll<HTMLElement>('.walk-chord-col').forEach((col) => {
      col.classList.toggle('is-active', (screen === 'play' || screen === 'tutorial') && Number(col.dataset.bar) === bar);
    });
    $('walk-cta-count').textContent = `${filled()}/16`;
    const hintsLeft = MAX_HINTS - day.hintsUsed;
    $('hint-count').textContent = String(hintsLeft);
    $<HTMLButtonElement>('btn-hint').disabled = hintsLeft <= 0;
    $('btn-ab-yours').classList.toggle('is-selected', ab === 'yours');
    $('btn-ab-right').classList.toggle('is-selected', ab === 'right');

    const tier = day.tier;
    const stamp = tier ? `${ASSETS}/svg/stamps.svg#stamp-${tier}` : '';
    if (stamp) {
      $('result-stamp-use').setAttribute('href', stamp);
      $('done-stamp-use').setAttribute('href', stamp);
    }
    if (tier) {
      const line = tierLine(tier, day.takesUsed, day.hintsUsed);
      $('result-meta').textContent = `${day.takesUsed === 1 ? '1st take' : `${day.takesUsed} takes`} · ${day.hintsUsed} ${day.hintsUsed === 1 ? 'hint' : 'hints'}`;
      $('done-meta').textContent = `${line} · ${puzzle.weekdayShort} ${puzzleLabel(puzzle.puzzleNo)}`;
    }
    $('result-reveal').innerHTML =
      '<strong>Beat-4 approaches imply:</strong> ' +
      implied.map((imp, i) => `<strong>${formatAcc(imp)}</strong> into ${formatAcc(chords[(i + 1) % 4].symbol)}`).join(', ') +
      '.';
    const summary = checkTake(model, day.lastTake ?? day.take).breaks.filter((b) => b.code !== 'EMPTY').slice(0, 4);
    $('walk-broken-summary').innerHTML = summary
      .map((b) => `<span class="walk-broken-chip">✗ Bar ${barOf(b.cell) + 1}.${beatOf(b.cell) + 1}: ${b.label}</span>`)
      .join('');
    for (const id of ['link-learn-move', 'link-done-learn']) {
      const a = $<HTMLAnchorElement>(id);
      a.hidden = !puzzle.labMove;
      if (puzzle.labMove) {
        a.href = `${LAB_URL}?move=${puzzle.labMove.slug}&from=walk`;
        a.querySelector('span')!.textContent = `Learn move: ${puzzle.labMove.label}`;
      }
    }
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

  function place(cell: number, midi: number, color = '#FAF8F4'): void {
    if (!interactive() || screen !== 'play') return;
    if (locked(cell)) {
      toast(pins.has(cell) ? 'Rosewood pins are fixed clues.' : 'That beat is a hint: it stays.');
      return;
    }
    day.take[cell] = midi;
    liveBreaks = null;
    selected = nextEditable(cell);
    persist();
    render();
    walkAudio.note(midi);
    vfx.pulseNotePlacement(cell, rowOf(midi), color);
  }

  function clearSelected(): void {
    if (screen !== 'play' || busy || locked(selected) || day.take[selected] === null) return;
    day.take[selected] = null;
    liveBreaks = null;
    persist();
    render();
  }

  function highlightCol(beat: number): void {
    document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
    document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
  }

  /** Plays the line on screen (bass + Rhodes comp + pulse) while the playhead walks it. */
  function playLine(onDone?: () => void): void {
    walkAudio.playLine({ line: displayLine(), chords, bpm: WALK_BPM });
    vfx.walkPlayhead(WALK_BPM, highlightCol, onDone);
  }

  function useHint(): void {
    if (screen !== 'play' || busy) return;
    if (day.hintsUsed >= MAX_HINTS) return toast('No hints left today.');
    const next = hintOrder.find((h) => day.take[h.cell] !== h.midi);
    if (!next) return toast('Nothing left to hint: your line already matches.');
    day.take[next.cell] = next.midi;
    day.hintCells.push(next.cell);
    day.hintsUsed++;
    liveBreaks = null;
    selected = nextEditable(next.cell);
    persist();
    render();
    walkAudio.note(next.midi);
    vfx.pulseNotePlacement(next.cell, rowOf(next.midi), '#FFC53D');
    const name = nameOf(puzzle.solution, next.cell);
    toast(`💡 Bar ${barOf(next.cell) + 1}, beat ${beatOf(next.cell) + 1}: <strong>${formatAcc(name)}</strong>`);
  }

  function walkIt(): void {
    if (screen !== 'play' || busy) return;
    if (filled() < CELLS) return toast(`Fill all 16 beats first (${filled()}/16).`);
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
          puzzle.solution.map((_, c) => c).filter((c) => beatOf(c) === 3).map((c) => ({
            beat: c,
            dir: puzzle.solution[c] > puzzle.solution[(c + 1) % CELLS] ? ('sub' as const) : ('lead' as const),
          })),
        );
      });
      return;
    }
    day.lastTake = day.take.slice();
    const first = res.breaks[0];
    if (day.takesUsed >= MAX_TAKES) {
      day.status = 'walked-off';
      day.tier = 'walked-off';
      persist();
      render();
      walkAudio.reject();
      vfx.stumbleRuleBreak(beatOf(first.cell) + barOf(first.cell) * 4, rowOf(day.take[first.cell] ?? win.lo));
      busy = true;
      window.setTimeout(() => {
        busy = false;
        ab = 'yours';
        screen = 'walked-off';
        render();
      }, 900);
      return;
    }
    persist();
    render();
    walkAudio.reject();
    const m = day.take[first.cell];
    vfx.stumbleRuleBreak(first.cell, m === null ? 0 : rowOf(m));
    const left = MAX_TAKES - day.takesUsed;
    toast(`Take lost: ${res.breaks.length} ${res.breaks.length === 1 ? 'rule' : 'rules'} broken. ${left} ${left === 1 ? 'take' : 'takes'} left.`);
  }

  function openShare(): void {
    const tier: Tier = day.tier ?? 'walked-off';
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
    app.dataset.modal = 'share';
  }

  // ---- prefs ----
  function applyPrefs(): void {
    app.dataset.muted = String(prefs.muted);
    app.dataset.dots = prefs.dots ? 'on' : 'off';
    app.dataset.contrast = prefs.highContrast ? 'high' : 'normal';
    app.dataset.reducedMotion = String(prefs.reducedMotion);
    $('mute-icon-use').setAttribute('href', `${ASSETS}/svg/icons.svg#icon-sound-${prefs.muted ? 'off' : 'on'}`);
    $('modal-toggle-dots').textContent = prefs.dots ? 'ON' : 'OFF';
    $('modal-toggle-contrast').textContent = prefs.highContrast ? 'ON' : 'OFF';
    $('modal-toggle-reduced').textContent = prefs.reducedMotion ? 'ON' : 'OFF';
    walkAudio.setMuted(prefs.muted);
    savePrefs(prefs);
  }

  // ---- tutorial ----
  function renderTutorial(): void {
    const step = TUT_STEPS[Math.min(tutStep, 3)];
    $('tut-prompt').innerHTML = step.text;
    document.querySelectorAll<HTMLElement>('#tut-slots .walk-tut-slot').forEach((slot, i) => {
      slot.classList.remove('is-filled', 'is-target');
      if (i < tutStep) {
        slot.classList.add('is-filled');
        slot.innerHTML = formatAcc(TUT_STEPS[i].target);
      } else if (i === tutStep) {
        slot.classList.add('is-target');
        slot.innerHTML = `${formatAcc(step.target)}?`;
      } else slot.textContent = String(i + 1);
    });
    document.querySelectorAll<HTMLElement>('.walk-tut-key').forEach((k) => {
      k.classList.toggle('is-suggested', k.dataset.tutNote === step.target && tutStep < 4);
    });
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
    if (!cell || screen !== 'play' || busy) return;
    const beat = Number(cell.dataset.beat);
    const midi = win.hi - Number(cell.dataset.row);
    selected = beat;
    if (locked(beat)) {
      render();
      toast(pins.has(beat) ? 'Rosewood pins are fixed clues.' : 'That beat is a hint: it stays.');
      return;
    }
    place(beat, midi);
  });
  kbEl.addEventListener('pointerdown', (e) => {
    const key = (e.target as HTMLElement).closest<HTMLElement>('.walk-key');
    if (!key) return;
    key.dataset.keyState = 'pressed';
    window.setTimeout(() => {
      if (key.dataset.keyState === 'pressed') key.dataset.keyState = 'idle';
    }, 160);
    place(selected, Number(key.dataset.midi));
  });
  $('btn-prev-beat').addEventListener('click', () => interactive() && select(selected - 1));
  $('btn-next-beat').addEventListener('click', () => interactive() && select(selected + 1));
  $('btn-clear-beat').addEventListener('click', clearSelected);
  $('btn-hear-bar').addEventListener('click', () => !busy && playLine());
  $('btn-hint').addEventListener('click', useHint);
  $('btn-walk-it').addEventListener('click', walkIt);
  $('btn-help').addEventListener('click', () => (app.dataset.modal = 'help'));
  $('btn-mute').addEventListener('click', () => {
    prefs.muted = !prefs.muted;
    applyPrefs();
  });
  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => (app.dataset.modal = 'none')));
  for (const id of ['btn-open-share', 'btn-walkedoff-share', 'btn-done-share']) $(id).addEventListener('click', openShare);
  $('btn-copy-share').addEventListener('click', () => {
    const text = $('walk-share-text').textContent ?? '';
    navigator.clipboard?.writeText(text).then(
      () => toast('Share card copied to clipboard.'),
      () => toast('Could not copy: select the text and copy it.'),
    );
  });
  $('btn-ab-yours').addEventListener('click', () => {
    ab = 'yours';
    render();
  });
  $('btn-ab-right').addEventListener('click', () => {
    ab = 'right';
    render();
    vfx.animateSolveStroke();
  });
  for (const id of ['btn-hear-again', 'btn-hear-ab', 'btn-done-hear']) $(id).addEventListener('click', () => playLine());
  $('modal-toggle-dots').addEventListener('click', () => {
    prefs.dots = !prefs.dots;
    applyPrefs();
  });
  $('modal-toggle-contrast').addEventListener('click', () => {
    prefs.highContrast = !prefs.highContrast;
    applyPrefs();
    if (app.dataset.modal === 'share') openShare();
  });
  $('modal-toggle-reduced').addEventListener('click', () => {
    prefs.reducedMotion = !prefs.reducedMotion;
    applyPrefs();
  });
  document.querySelectorAll<HTMLElement>('.walk-tut-key').forEach((k) =>
    k.addEventListener('click', () => {
      walkAudio.note(TUT_MIDI[k.dataset.tutNote ?? ''] ?? 36);
      if (k.dataset.tutNote !== TUT_STEPS[tutStep]?.target) return;
      tutStep++;
      renderTutorial();
      if (tutStep >= TUT_STEPS.length) {
        toast('Walk complete! Starting today’s puzzle…');
        window.setTimeout(endTutorial, 700);
      }
    }),
  );
  $('btn-skip-tut').addEventListener('click', endTutorial);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') app.dataset.modal = 'none';
    if (screen !== 'play' || busy || app.dataset.modal !== 'none') return;
    if (e.key === 'ArrowLeft') select(selected - 1);
    else if (e.key === 'ArrowRight') select(selected + 1);
    else if (e.key === 'Backspace' || e.key === 'Delete') clearSelected();
  });

  const tick = (): void => {
    $('walk-countdown').textContent = countdownText(new Date());
  };
  tick();
  window.setInterval(tick, 1000);

  // ---- boot ----
  $('walk-puzzle-meta').textContent = `${puzzleLabel(puzzle.puzzleNo)} · ${puzzle.weekdayShort} · ${puzzle.moveName}`;
  $('help-window').innerHTML = formatAcc(windowLabel(puzzle));
  renderChords();
  applyPrefs();
  renderTutorial();
  render();
  vfx.resize();
  if (screen === 'done' && day.status === 'solved') vfx.animateSolveStroke();
}
