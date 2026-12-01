/* ============================================================================
   WALK — Visual Prototype & VFX Animation Sandbox (Zero Real Game Logic)
   Supports Desktop Studio (two-column) + Mobile (390x844 / 360x640)
   ============================================================================ */

(function () {
  'use strict';

  const PITCHES = [
    { label: 'D♭3', midi: 49, natural: false, isC: false },
    { label: 'C3',  midi: 48, natural: true,  isC: true  },
    { label: 'B2',  midi: 47, natural: true,  isC: false },
    { label: 'B♭2', midi: 46, natural: false, isC: false },
    { label: 'A2',  midi: 45, natural: true,  isC: false },
    { label: 'A♭2', midi: 44, natural: false, isC: false },
    { label: 'G2',  midi: 43, natural: true,  isC: false },
    { label: 'F♯2', midi: 42, natural: false, isC: false },
    { label: 'F2',  midi: 41, natural: true,  isC: false },
    { label: 'E2',  midi: 40, natural: true,  isC: false },
    { label: 'E♭2', midi: 39, natural: false, isC: false },
    { label: 'D2',  midi: 38, natural: true,  isC: false },
    { label: 'D♭2', midi: 37, natural: false, isC: false },
    { label: 'C2',  midi: 36, natural: true,  isC: true  },
    { label: 'B1',  midi: 35, natural: true,  isC: false },
    { label: 'B♭1', midi: 34, natural: false, isC: false },
  ];

  const CHORDS = ['Cmaj7', 'A7', 'Dm7', 'D♭7'];
  const CHORD_TONE_LABELS = ['C · E · G · B', 'A · C♯ · E · G', 'D · F · A · C', 'D♭ · F · A♭ · C♭'];
  const BEAT_RULES = [
    'Beat 1: plant the bar root.',
    'Beats 2–3: chord tone, 1–5 st from neighbors.',
    'Beats 2–3: chord tone, 1–5 st from neighbors.',
    'Beat 4: half step into next root (↘ SUB / ↗ LEAD).',
  ];

  const CHORD_TONE_SETS = [
    new Set(['C2', 'E2', 'G2', 'B1', 'B2', 'C3']),
    new Set(['A2', 'D♭2', 'D♭3', 'E2', 'G2']),
    new Set(['D2', 'F2', 'A2', 'C2', 'C3']),
    new Set(['D♭2', 'D♭3', 'F2', 'A♭2', 'B1', 'B2']),
  ];

  const WHITE_KEYS = [
    { label: 'B1',  midi: 35, isC: false, kbd: 'Z' },
    { label: 'C2',  midi: 36, isC: true,  kbd: 'X' },
    { label: 'D2',  midi: 38, isC: false, kbd: 'C' },
    { label: 'E2',  midi: 40, isC: false, kbd: 'V' },
    { label: 'F2',  midi: 41, isC: false, kbd: 'B' },
    { label: 'G2',  midi: 43, isC: false, kbd: 'N' },
    { label: 'A2',  midi: 45, isC: false, kbd: 'M' },
    { label: 'B2',  midi: 47, isC: false, kbd: ',' },
    { label: 'C3',  midi: 48, isC: true,  kbd: '.' },
  ];

  // boundaryIdx: 0 = left edge of B1, 2 = C2|D2 seam, 3 = D2|E2, 5 = F2|G2, 6 = G2|A2, 7 = A2|B2, 9 = right edge of C3
  const BLACK_KEYS = [
    { label: 'B♭1', midi: 34, boundaryIdx: 0, kbd: 'A' },
    { label: 'D♭2', midi: 37, boundaryIdx: 2, kbd: 'D' },
    { label: 'E♭2', midi: 39, boundaryIdx: 3, kbd: 'F' },
    { label: 'F♯2', midi: 42, boundaryIdx: 5, kbd: 'H' },
    { label: 'A♭2', midi: 44, boundaryIdx: 6, kbd: 'J' },
    { label: 'B♭2', midi: 46, boundaryIdx: 7, kbd: 'K' },
    { label: 'D♭3', midi: 49, boundaryIdx: 9, kbd: ';' },
  ];

  const QWERTY_MAP = {};
  [...WHITE_KEYS, ...BLACK_KEYS].forEach((k) => {
    QWERTY_MAP[k.kbd.toLowerCase()] = k.label;
  });

  const SOLVED_LINE = [
    { beat: 0,  row: 13, name: 'C2',  state: 'player' },
    { beat: 1,  row: 9,  name: 'E2',  state: 'player' },
    { beat: 2,  row: 6,  name: 'G2',  state: 'player' },
    { beat: 3,  row: 3,  name: 'B♭2', state: 'approach-solved' },
    { beat: 4,  row: 4,  name: 'A2',  state: 'player' },
    { beat: 5,  row: 9,  name: 'E2',  state: 'player' },
    { beat: 6,  row: 6,  name: 'G2',  state: 'pinned' },
    { beat: 7,  row: 10, name: 'E♭2', state: 'approach-solved' },
    { beat: 8,  row: 11, name: 'D2',  state: 'player' },
    { beat: 9,  row: 8,  name: 'F2',  state: 'player' },
    { beat: 10, row: 4,  name: 'A2',  state: 'player' },
    { beat: 11, row: 1,  name: 'C3',  state: 'approach-solved' },
    { beat: 12, row: 0,  name: 'D♭3', state: 'player' },
    { beat: 13, row: 5,  name: 'A♭2', state: 'player' },
    { beat: 14, row: 8,  name: 'F2',  state: 'pinned' },
    { beat: 15, row: 12, name: 'D♭2', state: 'approach-solved' },
  ];

  const MIDPLAY_LINE = [
    { beat: 0,  row: 13, name: 'C2',  state: 'player' },
    { beat: 1,  row: 9,  name: 'E2',  state: 'player' },
    { beat: 2,  row: 6,  name: 'G2',  state: 'player' },
    { beat: 3,  row: 3,  name: 'B♭2', state: 'player' },
    { beat: 4,  row: 4,  name: 'A2',  state: 'player' },
    { beat: 5,  row: 9,  name: 'E2',  state: 'player' },
    { beat: 6,  row: 6,  name: 'G2',  state: 'pinned' },
    { beat: 7,  row: 10, name: 'E♭2', state: 'player' },
    { beat: 8,  row: 11, name: 'D2',  state: 'player' },
    null, null, null, null, null,
    { beat: 14, row: 8,  name: 'F2',  state: 'pinned' },
    null,
  ];

  const WALKED_OFF_YOURS = [
    { beat: 0,  row: 13, name: 'C2',  state: 'player' },
    { beat: 1,  row: 9,  name: 'E2',  state: 'player' },
    { beat: 2,  row: 6,  name: 'G2',  state: 'player' },
    { beat: 3,  row: 3,  name: 'B♭2', state: 'player' },
    { beat: 4,  row: 4,  name: 'A2',  state: 'player' },
    { beat: 5,  row: 9,  name: 'E2',  state: 'player' },
    { beat: 6,  row: 6,  name: 'G2',  state: 'pinned' },
    { beat: 7,  row: 10, name: 'E♭2', state: 'player' },
    { beat: 8,  row: 11, name: 'D2',  state: 'player' },
    { beat: 9,  row: 8,  name: 'F2',  state: 'player' },
    { beat: 10, row: 4,  name: 'A2',  state: 'player' },
    { beat: 11, row: 6,  name: 'G2',  state: 'broken', flag: '✗ APPROACH', flagPos: 'below' },
    { beat: 12, row: 0,  name: 'D♭3', state: 'broken', flag: '✗ 6 st', flagPos: 'clamp-left' },
    { beat: 13, row: 7,  name: 'F♯2', state: 'broken', flag: '✗ 7 st', flagPos: 'clamp-right' },
    { beat: 14, row: 8,  name: 'F2',  state: 'pinned' },
    { beat: 15, row: 12, name: 'D♭2', state: 'player' },
  ];

  function formatAcc(text) {
    return String(text).replace(/([♭♯])/g, '<span class="walk-acc">$1</span>');
  }

  function stripOctave(noteLabel) {
    return noteLabel.replace(/[0-9]/g, '');
  }

  // --------------------------------------------------------------------------
  // Isolated Canvas & SVG VFX Engine (Synced to HANDOFF_FOR_LOGIC.md §4E)
  // --------------------------------------------------------------------------
  class WalkVFXEngine {
    constructor(shell, canvas, svgEl, playheadEl, rollWrap, footerEl) {
      this.shell = shell;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.svgEl = svgEl;
      this.playheadEl = playheadEl;
      this.rollWrap = rollWrap;
      this.footerEl = footerEl;
      this.particles = [];
      this.rafId = null;
      this.walkTimer = null;
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    axisWidth() {
      const mobileLayout =
        this.shell.dataset.viewport === '390x844' ||
        this.shell.dataset.viewport === '360x640' ||
        window.innerWidth < 960;
      return mobileLayout ? 34 : 38;
    }

    isReducedMotion() {
      return (
        this.shell.dataset.reducedMotion === 'true' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = rect.width;
      this.height = rect.height;
    }

    cellCenter(beat, row) {
      const axis = this.axisWidth();
      const plotW = Math.max(1, (this.width || 340) - axis);
      const plotH = Math.max(1, this.height || 400);
      return {
        x: axis + ((beat + 0.5) / 16) * plotW,
        y: ((row + 0.5) / PITCHES.length) * plotH,
      };
    }

    spawnParticles(x, y, color, count) {
      if (this.isReducedMotion()) return;
      this.resize();
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 0.8 + Math.random() * 2.2;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          r: 1.5 + Math.random() * 2.1,
          life: 1,
          color,
        });
      }
      this.startLoop();
    }

    startLoop() {
      if (this.rafId) return;
      const tick = () => {
        this.ctx.clearRect(0, 0, this.width || 800, this.height || 600);
        this.particles = this.particles.filter((p) => p.life > 0.04);
        for (const p of this.particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.06;
          p.life *= 0.9;
          this.ctx.globalAlpha = p.life;
          this.ctx.fillStyle = p.color;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
        if (this.particles.length > 0) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
        }
      };
      this.rafId = requestAnimationFrame(tick);
    }

    pulseNotePlacement(beat, row, isPinOrColor = false) {
      const color = typeof isPinOrColor === 'string' ? isPinOrColor : isPinOrColor ? '#E5B4A8' : '#FAF8F4';
      const { x, y } = this.cellCenter(beat, row);
      this.spawnParticles(x, y, color, 10);
      const chip = document.querySelector(`.walk-note[data-beat="${beat}"]`);
      if (chip && !this.isReducedMotion()) {
        chip.classList.remove('is-popping');
        void chip.offsetWidth;
        chip.classList.add('is-popping');
      }
    }

    walkPlayhead(bpm, onBeatStep, onDone) {
      this.stopWalk();
      this.resize();
      const stepMs = Math.round(60000 / bpm);
      let beat = 0;
      const footUse = document.getElementById('playhead-foot-use');
      const footerRect = this.footerEl.getBoundingClientRect();
      const footerW = footerRect.width || this.width || 340;
      const axis = this.axisWidth();
      const plotW = Math.max(1, footerW - axis);

      const step = () => {
        if (beat >= 16) {
          this.stopWalk();
          if (onDone) onDone();
          return;
        }
        const leftPx = axis + ((beat + 0.5) / 16) * plotW;
        this.playheadEl.style.left = `${leftPx}px`;
        this.playheadEl.classList.add('is-visible');
        if (footUse) {
          footUse.setAttribute(
            'href',
            `../public/assets/svg/tags.svg#${beat % 2 === 0 ? 'footprint-l' : 'footprint-r'}`
          );
        }
        if (!this.isReducedMotion()) {
          this.playheadEl.classList.remove('is-stepping');
          void this.playheadEl.offsetWidth;
          this.playheadEl.classList.add('is-stepping');
        }
        // Highlight implied chord chip when playhead lands on beat 4
        document.querySelectorAll('.walk-implied-chip.is-reharm-pulse').forEach((c) => {
          c.classList.remove('is-reharm-pulse');
        });
        if (beat % 4 === 3) {
          const chip = document.querySelector(`.walk-implied-chip[data-implied-bar="${Math.floor(beat / 4)}"]`);
          if (chip) chip.classList.add('is-reharm-pulse');
        }
        if (onBeatStep) onBeatStep(beat);
        beat++;
        this.walkTimer = setTimeout(step, stepMs);
      };
      step();
    }

    stopWalk() {
      if (this.walkTimer) {
        clearTimeout(this.walkTimer);
        this.walkTimer = null;
      }
      this.playheadEl.classList.remove('is-visible', 'is-stepping');
      document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => {
        c.classList.remove('is-playhead-col');
      });
      document.querySelectorAll('.walk-implied-chip.is-reharm-pulse').forEach((c) => {
        c.classList.remove('is-reharm-pulse');
      });
    }

    leanApproach(beat, direction) {
      if (this.isReducedMotion()) return;
      const list =
        typeof beat === 'number'
          ? [{ beat, dir: direction || 'sub' }]
          : [
              { beat: 3, dir: 'sub' },
              { beat: 7, dir: 'sub' },
              { beat: 11, dir: 'lead' },
              { beat: 15, dir: 'sub' },
            ];
      list.forEach(({ beat: b, dir }) => {
        const chip = document.querySelector(`.walk-note[data-beat="${b}"]`);
        if (!chip) return;
        const cls = dir === 'sub' ? 'is-leaning-sub' : 'is-leaning-lead';
        chip.classList.add(cls);
        setTimeout(() => chip.classList.remove(cls), 520);
      });
    }

    tickTag(barline = 1, tagState = 'satisfied') {
      const tag = document.querySelector(`.walk-bar-tag[data-barline="${barline}"]`);
      if (!tag) return;
      tag.dataset.tagState = tagState;
      const glyph = tag.querySelector('.tag-status-glyph');
      if (glyph) glyph.textContent = tagState === 'broken' ? '✗' : '✓';
      if (!this.isReducedMotion()) {
        tag.classList.remove('is-ticking');
        void tag.offsetWidth;
        tag.classList.add('is-ticking');
      }
    }

    stumbleRuleBreak(beat = 11, row = 6) {
      if (!this.isReducedMotion()) {
        this.rollWrap.classList.remove('is-stumbling');
        void this.rollWrap.offsetWidth;
        this.rollWrap.classList.add('is-stumbling');
      }
      const { x, y } = this.cellCenter(beat, row);
      const isHC = this.shell.dataset.contrast === 'high';
      this.spawnParticles(x, y, isHC ? '#FF8C2B' : '#FF5C6C', 14);
    }

    animateSolveStroke() {
      const path = this.svgEl.querySelector('.walk-solve-path');
      if (!path) return;
      const len = path.getTotalLength ? path.getTotalLength() : 2400;
      if (this.isReducedMotion()) {
        path.style.strokeDasharray = 'none';
        path.style.strokeDashoffset = '0';
        return;
      }
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
      path.classList.remove('is-drawing');
      void path.offsetWidth;
      path.classList.add('is-drawing');
    }

    popStamp() {
      if (this.isReducedMotion()) return;
      document.querySelectorAll('.walk-stamp-pill').forEach((s) => {
        s.classList.remove('is-popping');
        void s.offsetWidth;
        s.classList.add('is-popping');
      });
    }
  }

  // --------------------------------------------------------------------------
  // State & DOM Sync
  // --------------------------------------------------------------------------
  const app = document.getElementById('walk-app');
  const gridEl = document.getElementById('walk-roll-grid');
  const svgEl = document.getElementById('walk-roll-svg');
  const notesEl = document.getElementById('walk-roll-notes');
  const footerEl = document.getElementById('walk-roll-footer');
  const playheadEl = document.getElementById('walk-playhead');
  const kbEl = document.getElementById('walk-keyboard');
  const toastEl = document.getElementById('walk-toast');
  const railHintCallout = document.getElementById('rail-hint-callout');
  const mobileHintCallout = document.getElementById('mobile-hint-callout');

  const TIER_LABELS = {
    pure: '★ PURE WALK',
    first: '✓ FIRST TAKE',
    solved: '↻ WALKED IN',
  };

  const state = {
    screen: 'play',
    viewport: window.innerWidth < 960 ? '390x844' : 'desktop',
    selectedBeat: 9,
    previewRow: 8,
    takesLeft: 3,
    hintsLeft: 3,
    tierIdx: 0,
    tiers: ['pure', 'first', 'solved'],
    abMode: 'yours',
    midplayNotes: MIDPLAY_LINE.map((n) => (n ? { ...n } : null)),
    tutStep: 0,
    lastFocusedEl: null,
  };

  const vfx = new WalkVFXEngine(
    app,
    document.getElementById('walk-vfx-canvas'),
    svgEl,
    playheadEl,
    document.getElementById('walk-roll-wrap'),
    footerEl
  );

  let toastTimer = null;
  function showToast(htmlMsg) {
    toastEl.innerHTML = htmlMsg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  function clearEphemeralHints() {
    clearTimeout(toastTimer);
    toastEl.classList.remove('is-visible');
    if (railHintCallout) railHintCallout.hidden = true;
    if (mobileHintCallout) mobileHintCallout.hidden = true;
  }

  function activeNotesForScreen() {
    if (state.screen === 'solved' || state.screen === 'done') return SOLVED_LINE;
    if (state.screen === 'walked-off') {
      return state.abMode === 'right' ? SOLVED_LINE : WALKED_OFF_YOURS;
    }
    return state.midplayNotes;
  }

  function nextEditableBeat(fromBeat) {
    const notes = state.midplayNotes;
    for (let offset = 1; offset <= 16; offset++) {
      const idx = (fromBeat + offset) % 16;
      if (!notes[idx] || notes[idx].state !== 'pinned') return idx;
    }
    return fromBeat;
  }

  function renderGrid() {
    const notes = activeNotesForScreen();
    const isInteractive = state.screen === 'play' || state.screen === 'tutorial';
    gridEl.style.setProperty('--walk-pitch-rows', String(PITCHES.length));
    let html = '';

    for (let r = 0; r < PITCHES.length; r++) {
      const p = PITCHES[r];
      const rowCls = p.isC ? 'is-c' : p.natural ? 'is-natural' : '';
      const previewRowCls = isInteractive && r === state.previewRow ? 'is-preview-row' : '';
      html += `<div class="walk-pitch-label ${rowCls} ${previewRowCls}">${formatAcc(p.label)}</div>`;

      for (let b = 0; b < 16; b++) {
        const barStart = b > 0 && b % 4 === 0 ? 'is-bar-start' : '';
        const selectedCol = isInteractive && b === state.selectedBeat ? 'is-selected-col' : '';
        const note = notes[b];
        const barNum = Math.floor(b / 4) + 1;
        const beatNum = (b % 4) + 1;
        const cellState = note
          ? `${note.name}, ${note.state === 'pinned' ? 'pinned' : note.state}`
          : 'empty';
        const showCursor = isInteractive && b === state.selectedBeat && r === state.previewRow && !note;

        html += `<div class="walk-roll-cell ${rowCls} ${previewRowCls} ${barStart} ${selectedCol}" role="gridcell" aria-label="Bar ${barNum} beat ${beatNum}, ${p.label}, ${cellState}" data-beat="${b}" data-row="${r}">`;
        if (showCursor) html += `<div class="walk-cursor-frame">?</div>`;
        html += `</div>`;
      }
    }
    gridEl.innerHTML = html;

    // Interactive footer beat buttons (keeping docked #walk-playhead preserved)
    footerEl.querySelectorAll('.walk-footer-corner, .walk-beat-num').forEach((el) => el.remove());
    const corner = document.createElement('div');
    corner.className = 'walk-footer-corner';
    corner.style.textAlign = 'center';
    corner.style.opacity = '0.65';
    corner.textContent = '♩';
    footerEl.appendChild(corner);

    for (let b = 0; b < 16; b++) {
      const beatInBar = (b % 4) + 1;
      const barNum = Math.floor(b / 4) + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `walk-beat-num ${isInteractive && b === state.selectedBeat ? 'is-active' : ''}`;
      btn.dataset.beat = String(b);
      btn.setAttribute('aria-label', `Select Bar ${barNum} beat ${beatInBar}`);
      btn.textContent = String(beatInBar);
      footerEl.appendChild(btn);
    }
  }

  function renderNotesAndPaths() {
    const notes = activeNotesForScreen();
    const rowCount = PITCHES.length;
    svgEl.setAttribute('viewBox', `0 0 1600 ${rowCount * 100}`);

    const cx = (b) => b * 100 + 50;
    const cy = (r) => r * 100 + 50;
    const isSolvedLine =
      state.screen === 'solved' ||
      state.screen === 'done' ||
      (state.screen === 'walked-off' && state.abMode === 'right');

    let svgHtml = '';
    const filled = notes.filter(Boolean);

    if (isSolvedLine) {
      const pts = SOLVED_LINE.map((n) => `${cx(n.beat)},${cy(n.row)}`).join(' ');
      svgHtml += `<polyline class="walk-solve-path" points="${pts}"/>`;
      const lastRow = SOLVED_LINE[15].row;
      const firstRow = SOLVED_LINE[0].row;
      const midWrapY = cy((lastRow + firstRow) / 2);
      svgHtml += `<line class="walk-solve-path is-loop" x1="${cx(15)}" y1="${cy(lastRow)}" x2="1600" y2="${midWrapY}"/>`;
      svgHtml += `<line class="walk-solve-path is-loop" x1="0" y1="${midWrapY}" x2="${cx(0)}" y2="${cy(firstRow)}"/>`;
    } else {
      for (let b = 0; b < 15; b++) {
        const a = notes[b];
        const next = notes[b + 1];
        if (a && next) {
          const semitones = Math.abs(PITCHES[a.row].midi - PITCHES[next.row].midi);
          const brokenSeg =
            next.state === 'broken' ||
            a.state === 'broken' ||
            (state.screen === 'walked-off' && state.abMode === 'yours' && (semitones === 0 || semitones > 5));
          svgHtml += `<line class="walk-seg-line ${brokenSeg ? 'is-broken' : ''}" x1="${cx(a.beat)}" y1="${cy(a.row)}" x2="${cx(next.beat)}" y2="${cy(next.row)}"/>`;
        }
      }
    }
    svgEl.innerHTML = svgHtml;

    // Unstretched HTML Note Chips, Pins (◆ + Pitch), and Circular Interval Pills
    let notesHtml = '';

    for (let b = 0; b < 15; b++) {
      const a = notes[b];
      const next = notes[b + 1];
      if (!a || !next) continue;
      const semitones = Math.abs(PITCHES[a.row].midi - PITCHES[next.row].midi);
      let leftPct = (((a.beat + next.beat + 1) / 2) / 16) * 100;
      let topPct = (((a.row + next.row + 1) / 2) / rowCount) * 100;
      // Nudge 1-st half-step badges slightly vertical so adjacent pills don't cover them
      if (Math.abs(a.row - next.row) <= 1) {
        topPct += a.row < next.row ? -3.2 : 3.2;
      }
      const isBroken = semitones === 0 || semitones > 5;
      const showBroken = state.screen === 'walked-off' && state.abMode === 'yours' && isBroken;
      notesHtml += `<div class="walk-interval-pill ${showBroken ? 'is-broken' : ''}" style="left:${leftPct}%; top:${topPct}%;">${semitones}</div>`;
    }

    notesHtml += filled
      .map((n) => {
        const leftPct = ((n.beat + 0.5) / 16) * 100;
        const topPct = ((n.row + 0.5) / rowCount) * 100;
        const isSel = (state.screen === 'play' || state.screen === 'tutorial') && n.beat === state.selectedBeat;
        const pitchLetter = formatAcc(stripOctave(n.name));
        const display =
          n.state === 'pinned'
            ? `<span class="pin-diamond" aria-hidden="true">◆</span><span>${pitchLetter}</span>`
            : pitchLetter;

        let flagCls = '';
        if (n.flagPos === 'below') flagCls = 'is-below';
        else if (n.flagPos === 'clamp-left') flagCls = 'is-clamp-left';
        else if (n.flagPos === 'clamp-right') flagCls = 'is-clamp-right';
        else if (n.flagPos === 'above-right') flagCls = 'is-above-right';

        const flagHtml = n.flag
          ? `<div class="walk-rule-flag ${flagCls}" style="left:${leftPct}%; top:${topPct}%;">${n.flag}</div>`
          : '';

        return `
          ${flagHtml}
          <div class="walk-note ${isSel ? 'is-selected-beat' : ''}" data-beat="${n.beat}" data-row="${n.row}" data-state="${n.state}" style="left:${leftPct}%; top:${topPct}%;">
            ${display}
          </div>
        `;
      })
      .join('');

    notesEl.innerHTML = notesHtml;
  }

  function renderKeyboard() {
    const activeBar = Math.floor(state.selectedBeat / 4);
    const chordSet = CHORD_TONE_SETS[activeBar] || CHORD_TONE_SETS[0];
    const isDesktop = state.viewport === 'desktop' && window.innerWidth >= 960;
    const isCompact = state.viewport === '360x640' || window.innerWidth <= 374;
    const halfW = isDesktop ? 15 : isCompact ? 10.5 : 11;
    const gapPx = isDesktop ? 3 : 2;
    const windowMinMidi = PITCHES[PITCHES.length - 1].midi;
    const windowMaxMidi = PITCHES[0].midi;

    const whites = WHITE_KEYS.map((k) => {
      const isTone = chordSet.has(k.label);
      const out = k.midi < windowMinMidi || k.midi > windowMaxMidi;
      return `
        <button type="button" class="walk-key ${k.isC ? 'is-c' : ''}" data-key-type="white" data-midi="${k.midi}" data-note="${k.label}" data-chord-tone="${isTone}" data-key-state="idle" ${out ? 'disabled data-out-of-window="true"' : ''}>
          <span class="walk-key-dot" aria-hidden="true"></span>
          <span class="walk-key-label">${formatAcc(k.label)}</span>
          <span class="walk-key-qwerty" aria-hidden="true">${k.kbd}</span>
        </button>
      `;
    }).join('');

    const blacks = BLACK_KEYS.map((k) => {
      const isTone = chordSet.has(k.label);
      const out = k.midi < windowMinMidi || k.midi > windowMaxMidi;
      const leftExpr =
        k.boundaryIdx === 0
          ? `-${halfW}px`
          : k.boundaryIdx === 9
          ? `calc(100% - ${halfW}px)`
          : `calc((100% + ${gapPx}px) * ${k.boundaryIdx / 9} - ${gapPx / 2}px - ${halfW}px)`;
      return `
        <button type="button" class="walk-key" data-key-type="black" data-midi="${k.midi}" data-note="${k.label}" data-chord-tone="${isTone}" data-key-state="idle" style="left: ${leftExpr};" ${out ? 'disabled data-out-of-window="true"' : ''}>
          <span class="walk-key-dot" aria-hidden="true"></span>
          <span class="walk-key-label">${formatAcc(stripOctave(k.label))}</span>
          <span class="walk-key-qwerty" aria-hidden="true">${k.kbd}</span>
        </button>
      `;
    }).join('');

    kbEl.innerHTML = `<div class="walk-kb-track">${whites}${blacks}</div>`;
  }

  function updateMetadataAndRails() {
    const activeBar = Math.floor(state.selectedBeat / 4);
    const beatInBar = (state.selectedBeat % 4) + 1;
    const activeNote = state.midplayNotes[state.selectedBeat];
    const isFinished = state.screen === 'solved' || state.screen === 'walked-off' || state.screen === 'done';

    const noteSuffix = activeNote
      ? activeNote.state === 'pinned'
        ? ` · Pinned ${activeNote.name}`
        : ` · ${activeNote.name}`
      : '';

    document.getElementById('walk-cursor-label').innerHTML =
      `BAR ${activeBar + 1} · BEAT ${beatInBar} · ${formatAcc(CHORDS[activeBar])}${formatAcc(noteSuffix)}`;
    document.getElementById('rail-beat-title').innerHTML =
      `Bar ${activeBar + 1} · Beat ${beatInBar}${formatAcc(noteSuffix)}`;
    document.getElementById('rail-chord-pill').innerHTML = formatAcc(CHORDS[activeBar]);
    document.getElementById('rail-chord-tones').innerHTML = formatAcc(CHORD_TONE_LABELS[activeBar]);
    document.getElementById('rail-beat-rule').textContent = BEAT_RULES[beatInBar - 1];

    document.querySelectorAll('.walk-chord-col').forEach((col) => {
      const isAct = (state.screen === 'play' || state.screen === 'tutorial') && Number(col.dataset.bar) === activeBar;
      col.classList.toggle('is-active', isAct);
    });

    const filledCount = state.midplayNotes.filter(Boolean).length;
    const isReady = filledCount === 16;
    document.querySelectorAll('[data-cta-count]').forEach((el) => {
      el.textContent = `${filledCount}/16`;
    });
    document.querySelectorAll('.walk-cta-btn').forEach((btn) => {
      btn.dataset.ready = String(isReady);
    });

    document.querySelectorAll('[data-hint-count]').forEach((el) => {
      el.textContent = String(state.hintsLeft);
    });

    // Score / hints readout reflects real mock state
    const hintsUsed = 3 - state.hintsLeft;
    const takeNum = Math.min(3, Math.max(1, 4 - state.takesLeft));
    const takeWord = takeNum === 1 ? '1st take' : takeNum === 2 ? '2nd take' : '3rd take';
    document.querySelectorAll('[data-score-summary]').forEach((el) => {
      el.textContent = `${takeWord} · ${hintsUsed} ${hintsUsed === 1 ? 'hint' : 'hints'}`;
    });

    // Bridge status
    document.getElementById('walk-bridge-status').textContent = isFinished ? 'WALK done · 3/5' : '2/5 today';
    const thirdDot = document.querySelector('.daily-mini-dots i:nth-child(3)');
    if (thirdDot) thirdDot.classList.toggle('is-done', isFinished);

    // Takes meter across mobile + desktop
    app.dataset.takesLeft = String(state.takesLeft);
    document.querySelectorAll('[data-takes-caption]').forEach((el) => {
      el.textContent = `${state.takesLeft} ${state.takesLeft === 1 ? 'take' : 'takes'}`;
    });
    document.querySelectorAll('.walk-takes-pips').forEach((group) => {
      group.querySelectorAll('.walk-pip').forEach((pip, idx) => {
        pip.dataset.pipState = idx < state.takesLeft ? 'intact' : 'used';
      });
    });

    updateShareText();
  }

  function updateShareText() {
    const hc = app.dataset.contrast === 'high';
    const passSq = hc ? '🟦' : '🟩';
    const failSq = hc ? '🟧' : '🟥';
    const hintsUsed = 3 - state.hintsLeft;
    const tierMap = {
      pure: `★ Pure walk · 1st take`,
      first: `✓ 1st take${hintsUsed ? ` · 💡${hintsUsed}` : ''}`,
      solved: `↻ 2nd take${hintsUsed ? ` · 💡${hintsUsed}` : ''}`,
      'walked-off': '✗ Walked off',
    };
    const isFailed = state.screen === 'walked-off';
    const headline = isFailed ? tierMap['walked-off'] : tierMap[state.tiers[state.tierIdx]];
    const rowsPlain = isFailed
      ? `Take 1 ${passSq}${failSq}${passSq}${passSq}\nTake 2 ${passSq}${passSq}${failSq}${passSq}\nTake 3 ${passSq}${passSq}${failSq}${failSq}`
      : `Take 1 ${passSq}${passSq}${passSq}${passSq}`;

    document.getElementById('walk-share-text').textContent =
      `👣 WALK #4 · Fri · Tritone sub\n${rowsPlain}\n${headline}\nhttps://itailiors.github.io/walk/`;

    const renderSquares = (pattern) =>
      pattern
        .map((ok) => `<span class="walk-share-sq ${ok ? 'is-pass' : 'is-fail'}"></span>`)
        .join('');

    const visualRows = isFailed
      ? `<div class="walk-share-row"><span>Take 1</span><span class="walk-share-squares">${renderSquares([1, 0, 1, 1])}</span></div>
         <div class="walk-share-row"><span>Take 2</span><span class="walk-share-squares">${renderSquares([1, 1, 0, 1])}</span></div>
         <div class="walk-share-row"><span>Take 3</span><span class="walk-share-squares">${renderSquares([1, 1, 0, 0])}</span></div>`
      : `<div class="walk-share-row"><span>Take 1</span><span class="walk-share-squares">${renderSquares([1, 1, 1, 1])}</span></div>`;

    document.getElementById('walk-share-visual').innerHTML = `
      <div><strong>WALK #4 · Fri · Tritone sub</strong></div>
      ${visualRows}
      <div>${headline}</div>
      <div style="color:var(--walk-magenta-glow);">https://itailiors.github.io/walk/</div>
    `;
  }

  function syncAll() {
    app.dataset.screen = state.screen;
    app.dataset.viewport = state.viewport;
    app.dataset.ab = state.abMode;
    const effectiveTier =
      state.screen === 'walked-off' ? 'walked-off' : state.tiers[state.tierIdx];
    app.dataset.tier = effectiveTier;
    document.documentElement.dataset.viewMode = state.viewport === 'desktop' ? 'desktop' : 'phone';

    document.querySelectorAll('[data-screen-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.screenBtn === state.screen);
    });
    document.querySelectorAll('[data-viewport-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.viewportBtn === state.viewport);
    });
    document.querySelectorAll('[data-ab-btn]').forEach((b) => {
      const sel = b.dataset.abBtn === state.abMode;
      b.classList.toggle('is-selected', sel);
      b.setAttribute('aria-selected', String(sel));
    });

    document.querySelectorAll('[data-stamp-pill]').forEach((pill) => {
      pill.dataset.tier = state.tiers[state.tierIdx];
      pill.textContent = TIER_LABELS[state.tiers[state.tierIdx]];
    });

    renderGrid();
    renderNotesAndPaths();
    renderKeyboard();
    updateMetadataAndRails();
  }

  // --------------------------------------------------------------------------
  // Interactive Actions (Roll, Keyboard, Desktop Shortcuts, Modals, VFX Bar)
  // --------------------------------------------------------------------------
  function placeNoteAtBeat(beat, row, noteName) {
    const existing = state.midplayNotes[beat];
    if (existing && existing.state === 'pinned') {
      showToast('Rosewood pins are fixed clues.');
      return false;
    }
    state.midplayNotes[beat] = { beat, row, name: noteName, state: 'player' };
    return true;
  }

  gridEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.walk-roll-cell');
    if (!cell || state.screen !== 'play') return;
    const beat = Number(cell.dataset.beat);
    const row = Number(cell.dataset.row);
    state.selectedBeat = beat;
    state.previewRow = row;
    const existing = state.midplayNotes[beat];
    if (!existing || existing.state !== 'pinned') {
      if (placeNoteAtBeat(beat, row, PITCHES[row].label)) {
        syncAll();
        vfx.pulseNotePlacement(beat, row, false);
      }
    } else {
      syncAll();
    }
  });

  // Interactive clickable beat footer
  footerEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.walk-beat-num');
    if (!btn || (state.screen !== 'play' && state.screen !== 'tutorial')) return;
    state.selectedBeat = Number(btn.dataset.beat);
    syncAll();
  });

  function triggerKeyEntry(noteLabel) {
    const key = [...kbEl.querySelectorAll('.walk-key')].find((k) => k.dataset.note === noteLabel);
    if (key) {
      key.dataset.keyState = 'pressed';
      setTimeout(() => {
        if (key.dataset.keyState === 'pressed') key.dataset.keyState = 'idle';
      }, 150);
    }
    if (state.screen !== 'play') return;
    const row = PITCHES.findIndex((p) => p.label === noteLabel);
    if (row === -1) return;
    const placedBeat = state.selectedBeat;
    if (!placeNoteAtBeat(placedBeat, row, noteLabel)) return;
    state.previewRow = row;
    state.selectedBeat = nextEditableBeat(placedBeat);
    syncAll();
    vfx.pulseNotePlacement(placedBeat, row, false);
  }

  kbEl.addEventListener('pointerdown', (e) => {
    const key = e.target.closest('.walk-key');
    if (!key || key.disabled) return;
    triggerKeyEntry(key.dataset.note);
  });

  function openModal(modalName) {
    state.lastFocusedEl = document.activeElement;
    app.dataset.modal = modalName;
    const target = document.querySelector(`#walk-modal-${modalName} button`);
    if (target) target.focus();
  }

  function closeModal() {
    if (app.dataset.modal !== 'none') {
      app.dataset.modal = 'none';
      if (state.lastFocusedEl && state.lastFocusedEl.focus) {
        state.lastFocusedEl.focus();
      }
    } else if (state.screen === 'tutorial') {
      state.screen = 'play';
      syncAll();
    }
  }

  // Click backdrop to close modals
  document.querySelectorAll('.walk-modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
  });

  // Shared action & broken-chip dispatcher
  document.addEventListener('click', (e) => {
    const brokenChip = e.target.closest('[data-focus-beat]');
    if (brokenChip) {
      const b = Number(brokenChip.dataset.focusBeat);
      const note = WALKED_OFF_YOURS[b];
      if (note) vfx.stumbleRuleBreak(b, note.row);
      return;
    }

    const closeHintBtn = e.target.closest('[data-dismiss-hint]');
    if (closeHintBtn) {
      if (railHintCallout) railHintCallout.hidden = true;
      if (mobileHintCallout) mobileHintCallout.hidden = true;
      return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const act = actionBtn.dataset.action;
      if (act === 'prev-beat') {
        state.selectedBeat = (state.selectedBeat + 15) % 16;
        syncAll();
      } else if (act === 'next-beat') {
        state.selectedBeat = (state.selectedBeat + 1) % 16;
        syncAll();
      } else if (act === 'clear-beat') {
        const existing = state.midplayNotes[state.selectedBeat];
        if (existing && existing.state !== 'pinned') {
          state.midplayNotes[state.selectedBeat] = null;
          syncAll();
        }
      } else if (act === 'hear-bar' || act === 'hear-again') {
        vfx.walkPlayhead(144, (beat) => {
          document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
          document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
        });
      } else if (act === 'hear-ab') {
        state.abMode = 'yours';
        syncAll();
        vfx.walkPlayhead(
          156,
          (beat) => {
            document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
            document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
          },
          () => {
            state.abMode = 'right';
            syncAll();
            vfx.animateSolveStroke();
            vfx.walkPlayhead(156, (beat) => {
              document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
              document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
            });
          }
        );
      } else if (act === 'hint') {
        triggerHintReveal();
      } else if (act === 'walk-it') {
        clearEphemeralHints();
        state.screen = 'solved';
        syncAll();
        vfx.animateSolveStroke();
        vfx.popStamp();
      } else if (act === 'open-share') {
        updateShareText();
        openModal('share');
      }
      return;
    }

    const abBtn = e.target.closest('[data-ab-btn]');
    if (abBtn) {
      state.abMode = abBtn.dataset.abBtn;
      syncAll();
      if (state.abMode === 'right') vfx.animateSolveStroke();
    }
  });

  function triggerHintReveal() {
    state.screen = 'play';
    state.midplayNotes[9] = { beat: 9, row: 8, name: 'F2', state: 'hint' };
    state.hintsLeft = Math.max(0, state.hintsLeft - 1);
    syncAll();
    vfx.pulseNotePlacement(9, 8, '#FFC53D');
    const html = `<span>💡 <strong>F2:</strong> only Dm7 tone within 5 st of D2 &amp; A2.</span><button type="button" class="walk-mini-btn" data-dismiss-hint aria-label="Dismiss hint">×</button>`;
    if (railHintCallout) {
      railHintCallout.innerHTML = html;
      railHintCallout.hidden = false;
    }
    if (mobileHintCallout) {
      mobileHintCallout.innerHTML = html;
      mobileHintCallout.hidden = false;
    }
  }

  // Full Desktop Keyboard Navigation + QWERTY Note Entry + Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (app.dataset.modal !== 'none' || state.screen !== 'play') return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      state.selectedBeat = (state.selectedBeat + 15) % 16;
      syncAll();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      state.selectedBeat = (state.selectedBeat + 1) % 16;
      syncAll();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.previewRow = Math.max(0, state.previewRow - 1);
      syncAll();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.previewRow = Math.min(PITCHES.length - 1, state.previewRow + 1);
      syncAll();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      triggerKeyEntry(PITCHES[state.previewRow].label);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      const existing = state.midplayNotes[state.selectedBeat];
      if (existing && existing.state !== 'pinned') {
        state.midplayNotes[state.selectedBeat] = null;
        syncAll();
      }
    } else if (e.key === ' ') {
      e.preventDefault();
      if (vfx.walkTimer) {
        vfx.stopWalk();
      } else {
        vfx.walkPlayhead(144, (beat) => {
          document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
          document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
        });
      }
    } else {
      const mapped = QWERTY_MAP[e.key.toLowerCase()];
      if (mapped) {
        e.preventDefault();
        triggerKeyEntry(mapped);
      }
    }
  });

  // Modals & Header Actions
  document.getElementById('btn-help').addEventListener('click', () => openModal('help'));
  document.getElementById('btn-mute').addEventListener('click', (e) => {
    const muted = app.dataset.muted === 'true';
    const nextMuted = !muted;
    app.dataset.muted = String(nextMuted);
    e.currentTarget.dataset.mutedActive = String(nextMuted);
    e.currentTarget.setAttribute('aria-label', nextMuted ? 'Sound muted' : 'Sound on');
    document.getElementById('mute-icon-use').setAttribute(
      'href',
      `../public/assets/svg/icons.svg#${nextMuted ? 'icon-sound-off' : 'icon-sound-on'}`
    );
  });
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });
  document.getElementById('btn-copy-share').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const lbl = document.getElementById('copy-share-label');
    const text = document.getElementById('walk-share-text').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    btn.classList.add('is-copied');
    lbl.textContent = '✓ Copied';
    showToast('Share card copied to clipboard.');
    setTimeout(() => {
      btn.classList.remove('is-copied');
      lbl.textContent = 'Copy share card';
    }, 1800);
  });

  // Tutorial (With contour preview, wrong-tap feedback & explicit Start CTA)
  const TUT_STEPS = [
    { target: 'C2', text: '<strong>Step 1/4 — Beat 1 = root:</strong> Tap <strong>C2</strong> to plant the Cmaj7 root.' },
    { target: 'E2', text: '<strong>Step 2/4 — Beat 2 = chord tone:</strong> Tap <strong>E2</strong> (the 3rd of Cmaj7).' },
    { target: 'G2', text: '<strong>Step 3/4 — Beat 3 = chord tone:</strong> Tap <strong>G2</strong> (the 5th of Cmaj7).' },
    { target: 'E♭2', text: '<strong>Step 4/4 — Beat 4 approach:</strong> ↘ SUB steps down into Dm7. Tap <strong>E<span class="walk-acc">♭</span>2</strong>.' },
    { target: null, text: '<strong>Nice walk!</strong> C → E → G → E<span class="walk-acc">♭</span> steps cleanly down a half step into D2.' },
  ];
  function updateTutorialStep() {
    const step = TUT_STEPS[Math.min(state.tutStep, 4)];
    document.getElementById('tut-prompt').innerHTML = step.text;
    const filled = ['C2', 'E2', 'G2', 'E♭2'];
    document.querySelectorAll('#tut-slots .walk-tut-slot[data-tut-slot]').forEach((slot) => {
      const idx = Number(slot.dataset.tutSlot);
      slot.classList.remove('is-filled', 'is-target');
      if (idx < state.tutStep) {
        slot.classList.add('is-filled');
        slot.innerHTML = formatAcc(filled[idx]);
      } else if (idx === state.tutStep) {
        slot.classList.add('is-target');
        slot.innerHTML = `${formatAcc(filled[idx])}?`;
      } else {
        slot.textContent = String(idx + 1);
      }
    });
    document.querySelectorAll('.walk-tut-key').forEach((k) => {
      k.classList.toggle('is-suggested', k.dataset.tutNote === step.target && state.tutStep < 4);
    });
    document.getElementById('btn-start-walk').hidden = state.tutStep < 4;
  }
  document.querySelectorAll('.walk-tut-key').forEach((k) => {
    k.addEventListener('click', () => {
      const expected = TUT_STEPS[state.tutStep];
      if (!expected || !expected.target) return;
      if (k.dataset.tutNote === expected.target) {
        state.tutStep++;
        updateTutorialStep();
      } else {
        showToast(`Try ${formatAcc(expected.target)} for this step.`);
      }
    });
  });
  document.getElementById('btn-start-walk').addEventListener('click', () => {
    state.tutStep = 0;
    state.screen = 'play';
    updateTutorialStep();
    syncAll();
  });
  document.getElementById('btn-skip-tut').addEventListener('click', () => {
    state.screen = 'play';
    syncAll();
  });

  // Lab Panel Controls
  document.querySelectorAll('[data-screen-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vfx.stopWalk();
      clearEphemeralHints();
      app.dataset.modal = 'none';
      state.screen = btn.dataset.screenBtn;
      syncAll();
      if (state.screen === 'solved') {
        vfx.animateSolveStroke();
        vfx.popStamp();
      }
    });
  });
  document.querySelectorAll('[data-viewport-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.viewport = btn.dataset.viewportBtn;
      syncAll();
      vfx.resize();
    });
  });
  document.getElementById('toggle-lab-vfx').addEventListener('click', (e) => {
    const panel = document.getElementById('lab-panel');
    const collapsed = panel.classList.toggle('is-collapsed');
    e.currentTarget.textContent = collapsed ? 'VFX Bar ▸' : 'VFX Bar ▾';
  });

  function toggleDots() {
    const next = app.dataset.dots === 'on' ? 'off' : 'on';
    const isOn = next === 'on';
    app.dataset.dots = next;
    document.getElementById('toggle-dots').textContent = `Dots: ${next.toUpperCase()}`;
    ['modal-toggle-dots', 'rail-toggle-dots'].forEach((id) => {
      const el = document.getElementById(id);
      el.textContent = next.toUpperCase();
      el.setAttribute('aria-checked', String(isOn));
    });
  }
  function toggleContrast() {
    const next = app.dataset.contrast === 'high' ? 'normal' : 'high';
    const isHC = next === 'high';
    app.dataset.contrast = next;
    document.getElementById('toggle-contrast').textContent = `Contrast: ${isHC ? 'High' : 'Normal'}`;
    ['modal-toggle-contrast', 'rail-toggle-contrast'].forEach((id) => {
      const el = document.getElementById(id);
      el.textContent = isHC ? 'ON' : 'OFF';
      el.setAttribute('aria-checked', String(isHC));
    });
    updateShareText();
  }
  function toggleReducedMotion() {
    const next = app.dataset.reducedMotion === 'true' ? 'false' : 'true';
    const isRM = next === 'true';
    app.dataset.reducedMotion = next;
    document.getElementById('toggle-reduced').textContent = `Reduced Motion: ${isRM ? 'ON' : 'OFF'}`;
    const modalBtn = document.getElementById('modal-toggle-reduced');
    modalBtn.textContent = isRM ? 'ON' : 'OFF';
    modalBtn.setAttribute('aria-checked', String(isRM));
  }
  document.getElementById('toggle-dots').addEventListener('click', toggleDots);
  document.getElementById('modal-toggle-dots').addEventListener('click', toggleDots);
  document.getElementById('rail-toggle-dots').addEventListener('click', toggleDots);
  document.getElementById('toggle-contrast').addEventListener('click', toggleContrast);
  document.getElementById('modal-toggle-contrast').addEventListener('click', toggleContrast);
  document.getElementById('rail-toggle-contrast').addEventListener('click', toggleContrast);
  document.getElementById('toggle-reduced').addEventListener('click', toggleReducedMotion);
  document.getElementById('modal-toggle-reduced').addEventListener('click', toggleReducedMotion);

  // Juice & VFX Bar Triggers
  document.querySelectorAll('[data-vfx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.vfx;
      clearEphemeralHints();
      app.dataset.modal = 'none';

      if (action === 'place-note') {
        state.screen = 'play';
        state.midplayNotes[9] = { beat: 9, row: 8, name: 'F2', state: 'player' };
        state.selectedBeat = nextEditableBeat(9);
        syncAll();
        vfx.pulseNotePlacement(9, 8, false);
      } else if (action === 'walk-playhead') {
        vfx.walkPlayhead(156, (beat) => {
          document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
          document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
        });
      } else if (action === 'approach-lean') {
        if (state.screen !== 'solved') {
          state.screen = 'solved';
          syncAll();
        }
        vfx.leanApproach();
      } else if (action === 'tag-tick') {
        vfx.tickTag(1, 'satisfied');
      } else if (action === 'rule-stumble') {
        state.screen = 'walked-off';
        state.abMode = 'yours';
        syncAll();
        vfx.stumbleRuleBreak(11, 6);
      } else if (action === 'take-lost') {
        state.screen = 'play';
        state.takesLeft = state.takesLeft > 0 ? state.takesLeft - 1 : 3;
        syncAll();
      } else if (action === 'hint-reveal') {
        triggerHintReveal();
      } else if (action === 'solve-reveal') {
        state.screen = 'solved';
        syncAll();
        vfx.animateSolveStroke();
        vfx.popStamp();
      } else if (action === 'walked-off') {
        state.screen = 'walked-off';
        state.abMode = 'yours';
        syncAll();
        vfx.stumbleRuleBreak(13, 7);
      } else if (action === 'cycle-stamp') {
        if (state.screen !== 'solved' && state.screen !== 'done') state.screen = 'solved';
        state.tierIdx = (state.tierIdx + 1) % state.tiers.length;
        syncAll();
        vfx.popStamp();
      } else if (action === 'open-share') {
        updateShareText();
        openModal('share');
      } else if (action === 'open-help') {
        openModal('help');
      }
    });
  });

  function tickCountdown() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((midnight - now) / 1000));
    const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const ss = String(diff % 60).padStart(2, '0');
    document.querySelectorAll('[data-countdown]').forEach((el) => {
      el.textContent = `${hh}:${mm}:${ss}`;
    });
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  const params = new URLSearchParams(window.location.search);
  if (params.get('clean') === '1') {
    document.documentElement.dataset.studioClean = 'true';
  }
  if (params.get('screen')) {
    state.screen = params.get('screen');
  }
  if (params.get('viewport')) {
    state.viewport = params.get('viewport');
  }

  syncAll();
  updateTutorialStep();
  if (state.screen === 'solved') {
    vfx.animateSolveStroke();
  }
})();
