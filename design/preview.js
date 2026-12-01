/* ============================================================================
   WALK — Visual Prototype & VFX Animation Sandbox (Zero Real Game Logic)
   Uses Friday worked example mock data: Cmaj7 | A7 | Dm7 | Db7 (Bb1-Db3)
   ============================================================================ */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Mock Puzzle Data (Friday #4 · Cmaj7 | A7 | Dm7 | D♭7)
  // --------------------------------------------------------------------------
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

  // Chord tones per bar inside Bb1-Db3 for visual dot preview
  const CHORD_TONE_SETS = [
    new Set(['C2', 'E2', 'G2', 'B1', 'B2', 'C3']),         // Bar 1: Cmaj7
    new Set(['A2', 'D♭2', 'D♭3', 'E2', 'G2']),             // Bar 2: A7 (C# spelled Db in window)
    new Set(['D2', 'F2', 'A2', 'C2', 'C3']),               // Bar 3: Dm7
    new Set(['D♭2', 'D♭3', 'F2', 'A♭2', 'B1', 'B2']),      // Bar 4: Db7
  ];

  const WHITE_KEYS = [
    { label: 'B1',  midi: 35, isC: false },
    { label: 'C2',  midi: 36, isC: true  },
    { label: 'D2',  midi: 38, isC: false },
    { label: 'E2',  midi: 40, isC: false },
    { label: 'F2',  midi: 41, isC: false },
    { label: 'G2',  midi: 43, isC: false },
    { label: 'A2',  midi: 45, isC: false },
    { label: 'B2',  midi: 47, isC: false },
    { label: 'C3',  midi: 48, isC: true  },
  ];

  const BLACK_KEYS = [
    { label: 'B♭1', midi: 34, posPct: 0      },
    { label: 'D♭2', midi: 37, posPct: 22.222 },
    { label: 'E♭2', midi: 39, posPct: 33.333 },
    { label: 'F♯2', midi: 42, posPct: 55.556 },
    { label: 'A♭2', midi: 44, posPct: 66.667 },
    { label: 'B♭2', midi: 46, posPct: 77.778 },
    { label: 'D♭3', midi: 49, posPct: 100    },
  ];

  // Mock snapshots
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

  // Mock failed "Your last take" for Walked Off A/B comparison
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
    { beat: 11, row: 6,  name: 'G2',  state: 'broken', flag: '✗ NOT APPROACH', flagPos: 'below' },
    { beat: 12, row: 0,  name: 'D♭3', state: 'player' },
    { beat: 13, row: 7,  name: 'F♯2', state: 'broken', flag: '✗ LEAP 7 st', flagPos: 'above-right' },
    { beat: 14, row: 8,  name: 'F2',  state: 'pinned' },
    { beat: 15, row: 12, name: 'D♭2', state: 'player' },
  ];

  // --------------------------------------------------------------------------
  // 2. HTML Accidental Wrapper Helper (True ♭ and ♯ everywhere)
  // --------------------------------------------------------------------------
  function formatAcc(text) {
    return String(text).replace(/([♭♯])/g, '<span class="walk-acc">$1</span>');
  }

  function stripOctave(noteLabel) {
    return noteLabel.replace(/[0-9]/g, '');
  }

  // --------------------------------------------------------------------------
  // 3. Isolated Canvas & SVG VFX Engine (Liftable to src/vfx/WalkVFXEngine.ts)
  // --------------------------------------------------------------------------
  class WalkVFXEngine {
    constructor(shell, canvas, svgEl, playheadEl, rollWrap) {
      this.shell = shell;
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.svgEl = svgEl;
      this.playheadEl = playheadEl;
      this.rollWrap = rollWrap;
      this.particles = [];
      this.rafId = null;
      this.walkTimer = null;
      this.resize();
      window.addEventListener('resize', () => this.resize());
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
      const plotW = Math.max(1, (this.width || 340) - 34);
      const plotH = Math.max(1, this.height || 400);
      return {
        x: 34 + ((beat + 0.5) / 16) * plotW,
        y: ((row + 0.5) / 16) * plotH,
      };
    }

    spawnParticles(x, y, color, count) {
      if (this.isReducedMotion()) return;
      this.resize();
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 0.8 + Math.random() * 2.2;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          r: 1.5 + Math.random() * 2.2,
          life: 1,
          color,
        });
      }
      this.startLoop();
    }

    startLoop() {
      if (this.rafId) return;
      const tick = () => {
        this.ctx.clearRect(0, 0, this.width || 400, this.height || 500);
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

    pulseNotePlacement(beat, row, color = '#FAF8F4') {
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

      const step = () => {
        if (beat >= 16) {
          this.stopWalk();
          if (onDone) onDone();
          return;
        }
        const plotW = Math.max(1, (this.width || 340) - 34);
        const leftPx = 34 + ((beat + 0.5) / 16) * plotW;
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
    }

    leanApproach() {
      const targets = [
        { beat: 3, dir: 'sub' },
        { beat: 7, dir: 'sub' },
        { beat: 11, dir: 'lead' },
        { beat: 15, dir: 'sub' },
      ];
      targets.forEach(({ beat, dir }) => {
        const chip = document.querySelector(`.walk-note[data-beat="${beat}"]`);
        if (!chip) return;
        const cls = dir === 'sub' ? 'is-leaning-sub' : 'is-leaning-lead';
        chip.classList.add(cls);
        setTimeout(() => chip.classList.remove(cls), 520);
      });
    }

    tickTag(barline = 1) {
      const tag = document.querySelector(`.walk-bar-tag[data-barline="${barline}"]`);
      if (!tag) return;
      tag.dataset.tagState = 'satisfied';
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
      const stamp = document.getElementById('walk-result-stamp');
      if (!stamp || this.isReducedMotion()) return;
      stamp.classList.remove('is-popping');
      void stamp.offsetWidth;
      stamp.classList.add('is-popping');
    }
  }

  // --------------------------------------------------------------------------
  // 4. Visual Prototype State & DOM Rendering
  // --------------------------------------------------------------------------
  const app = document.getElementById('walk-app');
  const gridEl = document.getElementById('walk-roll-grid');
  const svgEl = document.getElementById('walk-roll-svg');
  const notesEl = document.getElementById('walk-roll-notes');
  const footerEl = document.getElementById('walk-roll-footer');
  const kbEl = document.getElementById('walk-keyboard');
  const toastEl = document.getElementById('walk-toast');

  const state = {
    screen: 'play',
    viewport: '390x844',
    selectedBeat: 9, // Bar 3 Beat 2
    takesLeft: 3,
    hintsLeft: 3,
    tierIdx: 0,
    tiers: ['pure', 'first', 'solved'],
    abMode: 'yours',
    midplayNotes: MIDPLAY_LINE.map((n) => (n ? { ...n } : null)),
    tutStep: 0,
  };

  const vfx = new WalkVFXEngine(
    app,
    document.getElementById('walk-vfx-canvas'),
    svgEl,
    document.getElementById('walk-playhead'),
    document.getElementById('walk-roll-wrap')
  );

  let toastTimer = null;
  function showToast(htmlMsg) {
    toastEl.innerHTML = htmlMsg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
  }

  function activeNotesForScreen() {
    if (state.screen === 'solved' || state.screen === 'done') return SOLVED_LINE;
    if (state.screen === 'walked-off') {
      return state.abMode === 'right' ? SOLVED_LINE : WALKED_OFF_YOURS;
    }
    return state.midplayNotes;
  }

  function renderGrid() {
    const notes = activeNotesForScreen();
    const isInteractive = state.screen === 'play' || state.screen === 'tutorial';
    let html = '';

    for (let r = 0; r < PITCHES.length; r++) {
      const p = PITCHES[r];
      const rowCls = p.isC ? 'is-c' : p.natural ? 'is-natural' : '';
      html += `<div class="walk-pitch-label ${rowCls}">${formatAcc(p.label)}</div>`;

      for (let b = 0; b < 16; b++) {
        const barStart = b > 0 && b % 4 === 0 ? 'is-bar-start' : '';
        const selectedCol = isInteractive && b === state.selectedBeat ? 'is-selected-col' : '';
        const showCursor = isInteractive && b === state.selectedBeat && r === 8 && !notes[b];
        html += `<div class="walk-roll-cell ${rowCls} ${barStart} ${selectedCol}" data-beat="${b}" data-row="${r}">`;
        if (showCursor) html += `<div class="walk-cursor-frame">?</div>`;
        html += `</div>`;
      }
    }
    gridEl.innerHTML = html;

    let footerHtml = `<div style="text-align:center; opacity:0.65;">♩</div>`;
    for (let b = 0; b < 16; b++) {
      const beatNum = (b % 4) + 1;
      const activeCls = isInteractive && b === state.selectedBeat ? 'is-active' : '';
      footerHtml += `<div class="walk-beat-num ${activeCls}" data-beat="${b}">${beatNum}</div>`;
    }
    footerEl.innerHTML = footerHtml;
  }

  function renderNotesAndPaths() {
    const notes = activeNotesForScreen();
    const cx = (b) => b * 100 + 50;
    const cy = (r) => r * 100 + 50;
    const isSolvedLine =
      state.screen === 'solved' ||
      state.screen === 'done' ||
      (state.screen === 'walked-off' && state.abMode === 'right');

    // Build connected segments for chalk or solved stroke + neutral intervals
    let svgHtml = '';
    const filled = notes.filter(Boolean);

    if (isSolvedLine) {
      const pts = SOLVED_LINE.map((n) => `${cx(n.beat)},${cy(n.row)}`).join(' ');
      svgHtml += `<polyline class="walk-solve-path" points="${pts}"/>`;
      svgHtml += `<line x1="${cx(15)}" y1="${cy(12)}" x2="1600" y2="${cy(12.5)}" stroke="#FF4D97" stroke-width="8" stroke-dasharray="22 16"/>`;
      svgHtml += `<line x1="0" y1="${cy(12.5)}" x2="${cx(0)}" y2="${cy(13)}" stroke="#FF4D97" stroke-width="8" stroke-dasharray="22 16"/>`;
    } else {
      // Connect adjacent consecutive filled beats
      for (let b = 0; b < 15; b++) {
        const a = notes[b];
        const next = notes[b + 1];
        if (a && next) {
          const brokenSeg = next.state === 'broken' || a.state === 'broken';
          svgHtml += `<line x1="${cx(a.beat)}" y1="${cy(a.row)}" x2="${cx(next.beat)}" y2="${cy(next.row)}" stroke="${brokenSeg ? '#FF5C6C' : '#FAF8F4'}" stroke-opacity="0.72" stroke-width="9" stroke-linecap="round"/>`;
        }
      }
    }

    // Neutral interval badges between consecutive filled beats
    for (let b = 0; b < 15; b++) {
      const a = notes[b];
      const next = notes[b + 1];
      if (!a || !next) continue;
      const semitones = Math.abs(PITCHES[a.row].midi - PITCHES[next.row].midi);
      const mx = (cx(a.beat) + cx(next.beat)) / 2;
      const my = (cy(a.row) + cy(next.row)) / 2;
      const isBroken = semitones === 0 || semitones > 5;
      const showBroken = state.screen === 'walked-off' && state.abMode === 'yours' && isBroken;
      svgHtml += `
        <g transform="translate(${mx}, ${my})">
          <rect x="-32" y="-32" width="64" height="64" rx="16" fill="${showBroken ? '#C82333' : '#2C2A27'}" stroke="${showBroken ? '#FFFFFF' : '#6A6258'}" stroke-width="5"/>
          <text x="0" y="16" text-anchor="middle" fill="#FAF8F4" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="42">${semitones}</text>
        </g>
      `;
    }
    svgEl.innerHTML = svgHtml;

    // Render note chips
    notesEl.innerHTML = filled
      .map((n) => {
        const leftPct = ((n.beat + 0.5) / 16) * 100;
        const topPct = ((n.row + 0.5) / 16) * 100;
        const display = n.state === 'pinned' ? `◆` : formatAcc(stripOctave(n.name));
        const flagCls = n.flagPos === 'below' ? 'is-below' : n.flagPos === 'above-right' ? 'is-above-right' : '';
        const flagHtml = n.flag
          ? `<div class="walk-rule-flag ${flagCls}" style="left:${leftPct}%; top:${topPct}%;">${n.flag}</div>`
          : '';
        return `
          ${flagHtml}
          <div class="walk-note" data-beat="${n.beat}" data-row="${n.row}" data-state="${n.state}" style="left:${leftPct}%; top:${topPct}%;">
            ${display}
          </div>
        `;
      })
      .join('');
  }

  function renderKeyboard() {
    const activeBar = Math.floor(state.selectedBeat / 4);
    const chordSet = CHORD_TONE_SETS[activeBar] || CHORD_TONE_SETS[0];

    const whites = WHITE_KEYS.map((k) => {
      const isTone = chordSet.has(k.label);
      return `
        <button type="button" class="walk-key ${k.isC ? 'is-c' : ''}" data-key-type="white" data-midi="${k.midi}" data-note="${k.label}" data-chord-tone="${isTone}" data-key-state="idle">
          <span class="walk-key-dot" aria-hidden="true"></span>
          <span class="walk-key-label">${formatAcc(k.label)}</span>
        </button>
      `;
    }).join('');

    const blacks = BLACK_KEYS.map((k) => {
      const isTone = chordSet.has(k.label);
      return `
        <button type="button" class="walk-key" data-key-type="black" data-midi="${k.midi}" data-note="${k.label}" data-chord-tone="${isTone}" data-key-state="idle" style="left: calc(${k.posPct}% - 11px);">
          <span class="walk-key-dot" aria-hidden="true"></span>
          <span class="walk-key-label">${formatAcc(stripOctave(k.label))}</span>
        </button>
      `;
    }).join('');

    kbEl.innerHTML = `<div class="walk-kb-track">${whites}${blacks}</div>`;
  }

  function updateHeaderAndToolbar() {
    const activeBar = Math.floor(state.selectedBeat / 4);
    const beatInBar = (state.selectedBeat % 4) + 1;
    const cursorLabel = document.getElementById('walk-cursor-label');
    cursorLabel.innerHTML = `BAR ${activeBar + 1} · BEAT ${beatInBar} · ${formatAcc(CHORDS[activeBar])}`;

    document.querySelectorAll('.walk-chord-col').forEach((col) => {
      const isAct = (state.screen === 'play' || state.screen === 'tutorial') && Number(col.dataset.bar) === activeBar;
      col.classList.toggle('is-active', isAct);
    });

    const filledCount = state.midplayNotes.filter(Boolean).length;
    document.getElementById('walk-cta-count').textContent = `${filledCount}/16`;

    const bridgeStatus = document.getElementById('walk-bridge-status');
    bridgeStatus.textContent =
      state.screen === 'solved' || state.screen === 'walked-off' || state.screen === 'done'
        ? 'WALK done'
        : 'Daily sheet';

    // Takes meter
    app.dataset.takesLeft = String(state.takesLeft);
    document.getElementById('walk-takes-caption').textContent = `${state.takesLeft} ${state.takesLeft === 1 ? 'take' : 'takes'}`;
    document.querySelectorAll('.walk-pip').forEach((pip, idx) => {
      pip.dataset.pipState = idx < state.takesLeft ? 'intact' : 'used';
    });

    // Share card preview text
    updateShareText();
  }

  function updateShareText() {
    const hc = app.dataset.contrast === 'high';
    const passSq = hc ? '🟦' : '🟩';
    const failSq = hc ? '🟧' : '🟥';
    const tierMap = {
      pure: '★ Pure walk · 1st take',
      first: '✓ 1st take',
      solved: '↻ 2nd take · 💡1',
      'walked-off': '✗ Walked off',
    };
    const isFailed = state.screen === 'walked-off';
    const headline = isFailed ? tierMap['walked-off'] : tierMap[state.tiers[state.tierIdx]];
    const rows = isFailed
      ? `Take 1 ${passSq}${failSq}${passSq}${passSq}\nTake 2 ${passSq}${passSq}${failSq}${passSq}\nTake 3 ${passSq}${passSq}${failSq}${failSq}`
      : `Take 1 ${passSq}${passSq}${passSq}${passSq}`;

    document.getElementById('walk-share-text').textContent =
      `👣 WALK #4 · Fri · Tritone sub\n${rows}\n${headline}\nhttps://itailiors.github.io/walk/`;
  }

  function syncAll() {
    app.dataset.screen = state.screen;
    app.dataset.viewport = state.viewport;
    app.dataset.ab = state.abMode;

    document.querySelectorAll('[data-screen-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.screenBtn === state.screen);
    });
    document.querySelectorAll('[data-viewport-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.viewportBtn === state.viewport);
    });

    document.getElementById('btn-ab-yours').classList.toggle('is-selected', state.abMode === 'yours');
    document.getElementById('btn-ab-right').classList.toggle('is-selected', state.abMode === 'right');

    // Update Bar 1->2 tag state visually per screen
    const barTag = document.querySelector('.walk-bar-tag[data-barline="1"]');
    if (barTag) {
      barTag.dataset.tagState =
        state.screen === 'walked-off' && state.abMode === 'yours' ? 'satisfied' : 'satisfied';
    }

    renderGrid();
    renderNotesAndPaths();
    renderKeyboard();
    updateHeaderAndToolbar();
  }

  // --------------------------------------------------------------------------
  // 5. Interactive Handlers (Mock Prototype Interactions + VFX Bar)
  // --------------------------------------------------------------------------
  // Click any roll cell to select beat (and optionally place note in play mode)
  gridEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.walk-roll-cell');
    if (!cell || state.screen !== 'play') return;
    const beat = Number(cell.dataset.beat);
    const row = Number(cell.dataset.row);
    state.selectedBeat = beat;
    const existing = state.midplayNotes[beat];
    if (!existing || existing.state !== 'pinned') {
      const pitch = PITCHES[row];
      state.midplayNotes[beat] = { beat, row, name: pitch.label, state: 'player' };
      syncAll();
      vfx.pulseNotePlacement(beat, row, '#FAF8F4');
    } else {
      syncAll();
    }
  });

  // Tap piano key to preview placement on selected beat
  kbEl.addEventListener('pointerdown', (e) => {
    const key = e.target.closest('.walk-key');
    if (!key) return;
    key.dataset.keyState = 'pressed';
    setTimeout(() => {
      if (key.dataset.keyState === 'pressed') key.dataset.keyState = 'idle';
    }, 160);

    if (state.screen !== 'play') return;
    const note = key.dataset.note;
    const row = PITCHES.findIndex((p) => p.label === note);
    if (row === -1) return;
    const existing = state.midplayNotes[state.selectedBeat];
    if (existing && existing.state === 'pinned') {
      showToast('Rosewood pins are fixed clues.');
      return;
    }
    state.midplayNotes[state.selectedBeat] = {
      beat: state.selectedBeat,
      row,
      name: note,
      state: 'player',
    };
    const placedBeat = state.selectedBeat;
    // Auto-advance cursor to next editable beat for tactile flow
    state.selectedBeat = (state.selectedBeat + 1) % 16;
    syncAll();
    vfx.pulseNotePlacement(placedBeat, row, '#FAF8F4');
  });

  // Mini toolbar buttons
  document.getElementById('btn-prev-beat').addEventListener('click', () => {
    state.selectedBeat = (state.selectedBeat + 15) % 16;
    syncAll();
  });
  document.getElementById('btn-next-beat').addEventListener('click', () => {
    state.selectedBeat = (state.selectedBeat + 1) % 16;
    syncAll();
  });
  document.getElementById('btn-clear-beat').addEventListener('click', () => {
    const existing = state.midplayNotes[state.selectedBeat];
    if (existing && existing.state !== 'pinned') {
      state.midplayNotes[state.selectedBeat] = null;
      syncAll();
    }
  });
  document.getElementById('btn-hear-bar').addEventListener('click', () => {
    vfx.walkPlayhead(144, (beat) => {
      document.querySelectorAll('.walk-roll-cell.is-playhead-col').forEach((c) => c.classList.remove('is-playhead-col'));
      document.querySelectorAll(`.walk-roll-cell[data-beat="${beat}"]`).forEach((c) => c.classList.add('is-playhead-col'));
    });
  });

  // Modals & header actions
  document.getElementById('btn-help').addEventListener('click', () => {
    app.dataset.modal = 'help';
  });
  document.getElementById('btn-mute').addEventListener('click', () => {
    const muted = app.dataset.muted === 'true';
    app.dataset.muted = String(!muted);
    document.getElementById('mute-icon-use').setAttribute(
      'href',
      `../public/assets/svg/icons.svg#${muted ? 'icon-sound-on' : 'icon-sound-off'}`
    );
  });
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.dataset.modal = 'none';
    });
  });
  document.getElementById('btn-open-share').addEventListener('click', () => {
    updateShareText();
    app.dataset.modal = 'share';
  });
  document.getElementById('btn-walkedoff-share').addEventListener('click', () => {
    updateShareText();
    app.dataset.modal = 'share';
  });
  document.getElementById('btn-done-share').addEventListener('click', () => {
    updateShareText();
    app.dataset.modal = 'share';
  });
  document.getElementById('btn-copy-share').addEventListener('click', () => {
    const text = document.getElementById('walk-share-text').textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast('Share card copied to clipboard.');
  });

  // Walked-off A/B toggle
  document.getElementById('btn-ab-yours').addEventListener('click', () => {
    state.abMode = 'yours';
    syncAll();
  });
  document.getElementById('btn-ab-right').addEventListener('click', () => {
    state.abMode = 'right';
    syncAll();
    vfx.animateSolveStroke();
  });

  // First-run ghost tutorial lightweight interactive steps
  const TUT_STEPS = [
    { target: 'C2', text: '<strong>Step 1/4 — Beat 1 = root:</strong> Tap <strong>C2</strong> to plant the Cmaj7 root.' },
    { target: 'E2', text: '<strong>Step 2/4 — Beat 2 = chord tone:</strong> Tap <strong>E2</strong> (the 3rd of Cmaj7).' },
    { target: 'G2', text: '<strong>Step 3/4 — Beat 3 = chord tone:</strong> Tap <strong>G2</strong> (the 5th of Cmaj7).' },
    { target: 'E♭2', text: '<strong>Step 4/4 — Beat 4 approach:</strong> ↘ SUB steps down into Dm7. Tap <strong>E<span class="walk-acc">♭</span>2</strong>.' },
  ];
  function updateTutorialStep() {
    const step = TUT_STEPS[Math.min(state.tutStep, 3)];
    document.getElementById('tut-prompt').innerHTML = step.text;
    const filled = ['C2', 'E2', 'G2', 'E♭2'];
    const slots = document.querySelectorAll('#tut-slots .walk-tut-slot');
    slots.forEach((slot, idx) => {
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
  }
  document.querySelectorAll('.walk-tut-key').forEach((k) => {
    k.addEventListener('click', () => {
      const expected = TUT_STEPS[state.tutStep];
      if (!expected) return;
      if (k.dataset.tutNote === expected.target) {
        state.tutStep++;
        if (state.tutStep >= 4) {
          updateTutorialStep();
          showToast('Walk complete! Starting today’s puzzle…');
          setTimeout(() => {
            state.tutStep = 0;
            state.screen = 'play';
            updateTutorialStep();
            syncAll();
          }, 700);
        } else {
          updateTutorialStep();
        }
      }
    });
  });
  document.getElementById('btn-skip-tut').addEventListener('click', () => {
    state.screen = 'play';
    syncAll();
  });

  // Lab Panel Screen & Viewport Switchers
  document.querySelectorAll('[data-screen-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      vfx.stopWalk();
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

  // Assist & Preference Toggles
  function toggleDots() {
    const next = app.dataset.dots === 'on' ? 'off' : 'on';
    app.dataset.dots = next;
    document.getElementById('toggle-dots').textContent = `Dots: ${next.toUpperCase()}`;
    document.getElementById('modal-toggle-dots').textContent = next.toUpperCase();
  }
  function toggleContrast() {
    const next = app.dataset.contrast === 'high' ? 'normal' : 'high';
    app.dataset.contrast = next;
    document.getElementById('toggle-contrast').textContent = `Contrast: ${next === 'high' ? 'High' : 'Normal'}`;
    document.getElementById('modal-toggle-contrast').textContent = next === 'high' ? 'ON' : 'OFF';
    updateShareText();
  }
  function toggleReducedMotion() {
    const next = app.dataset.reducedMotion === 'true' ? 'false' : 'true';
    app.dataset.reducedMotion = next;
    document.getElementById('toggle-reduced').textContent = `Reduced Motion: ${next === 'true' ? 'ON' : 'OFF'}`;
  }
  document.getElementById('toggle-dots').addEventListener('click', toggleDots);
  document.getElementById('modal-toggle-dots').addEventListener('click', toggleDots);
  document.getElementById('toggle-contrast').addEventListener('click', toggleContrast);
  document.getElementById('modal-toggle-contrast').addEventListener('click', toggleContrast);
  document.getElementById('toggle-reduced').addEventListener('click', toggleReducedMotion);

  // Juice & VFX Trigger Bar Actions
  document.querySelectorAll('[data-vfx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.vfx;
      app.dataset.modal = 'none';

      if (action === 'place-note') {
        state.screen = 'play';
        state.midplayNotes[9] = { beat: 9, row: 8, name: 'F2', state: 'player' };
        state.selectedBeat = 10;
        syncAll();
        vfx.pulseNotePlacement(9, 8, '#FAF8F4');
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
        vfx.tickTag(1);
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
        state.screen = 'play';
        state.midplayNotes[9] = { beat: 9, row: 8, name: 'F2', state: 'hint' };
        state.hintsLeft = Math.max(0, state.hintsLeft - 1);
        document.getElementById('hint-count').textContent = String(state.hintsLeft);
        syncAll();
        vfx.pulseNotePlacement(9, 8, '#FFC53D');
        showToast('💡 F2: only Dm7 chord tone within 5 st of D2 and A2.');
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
        if (state.screen !== 'solved' && state.screen !== 'done') {
          state.screen = 'solved';
        }
        state.tierIdx = (state.tierIdx + 1) % state.tiers.length;
        const stampId = `stamp-${state.tiers[state.tierIdx]}`;
        document.getElementById('result-stamp-use').setAttribute('href', `../public/assets/svg/stamps.svg#${stampId}`);
        document.getElementById('done-stamp-use').setAttribute('href', `../public/assets/svg/stamps.svg#${stampId}`);
        syncAll();
        vfx.popStamp();
      } else if (action === 'open-share') {
        updateShareText();
        app.dataset.modal = 'share';
      } else if (action === 'open-help') {
        app.dataset.modal = 'help';
      }
    });
  });

  // Live local-midnight countdown preview on Done screen
  function tickCountdown() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((midnight - now) / 1000));
    const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const ss = String(diff % 60).padStart(2, '0');
    const el = document.getElementById('walk-countdown');
    if (el) el.textContent = `${hh}:${mm}:${ss}`;
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  // URL query parameter hooks for instant verification (?clean=1&screen=solved&viewport=390x844)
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
