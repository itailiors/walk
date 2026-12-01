// Static DOM shell: the markup from design/preview.html (minus the design-lab controls). Dynamic
// parts (chords, tags, roll, keys, panel text) are filled by game.ts.
import { ASSETS } from './vfx';

const icon = (id: string, size: number): string =>
  `<svg width="${size}" height="${size}" aria-hidden="true"><use href="${ASSETS}/svg/icons.svg#icon-${id}"></use></svg>`;

export function shellHtml(): string {
  return `
<div id="walk-app" class="walk-shell" data-screen="play" data-modal="none" data-take="1" data-takes-left="3"
  data-tier="none" data-ab="yours" data-muted="false" data-dots="on" data-contrast="normal" data-reduced-motion="false">
  <div class="walk-safe-top"></div>

  <nav id="walk-bridge" class="walk-bridge" aria-label="Reharm Daily navigation">
    <a id="walk-bridge-back" class="walk-bridge-back" href="#daily-hub">${icon('back', 14)}<span>Reharm Daily</span></a>
    <span id="walk-bridge-status" class="walk-bridge-pill">Daily sheet</span>
  </nav>

  <header id="walk-header" class="walk-header">
    <div class="walk-header-brand">
      <img class="walk-wordmark-img" src="${ASSETS}/svg/logo-wordmark.svg" alt="WALK" />
      <span id="walk-puzzle-meta" class="walk-puzzle-meta"></span>
    </div>
    <div class="walk-header-actions">
      <button type="button" id="btn-help" class="walk-icon-btn" aria-label="How to play">${icon('help', 16)}</button>
      <button type="button" id="btn-mute" class="walk-icon-btn" aria-label="Toggle mute">
        <svg width="16" height="16"><use id="mute-icon-use" href="${ASSETS}/svg/icons.svg#icon-sound-on"></use></svg>
      </button>
    </div>
  </header>

  <div id="walk-chord-row" class="walk-chord-row" aria-label="Chord progression"></div>
  <div id="walk-tag-lane" class="walk-tag-lane" aria-label="Approach tags"></div>

  <section id="walk-roll-wrap" class="walk-roll-wrap" aria-label="16-beat walking bass piano roll">
    <div class="walk-roll-plot">
      <div id="walk-roll-grid" class="walk-roll-grid"></div>
      <svg id="walk-roll-svg" class="walk-roll-svg" viewBox="0 0 1600 1600" preserveAspectRatio="none" aria-hidden="true"></svg>
      <div id="walk-roll-notes" class="walk-roll-notes"></div>
      <canvas id="walk-vfx-canvas" class="walk-vfx-canvas"></canvas>
      <svg id="walk-playhead" class="walk-playhead-foot" viewBox="0 0 24 24" aria-hidden="true">
        <use id="playhead-foot-use" href="${ASSETS}/svg/tags.svg#footprint-l"></use>
      </svg>
    </div>
    <div id="walk-roll-footer" class="walk-roll-footer" aria-hidden="true"></div>
  </section>

  <div id="walk-toolbar" class="walk-toolbar">
    <span id="walk-cursor-label" class="walk-cursor-label"></span>
    <div class="walk-toolbar-btns">
      <button type="button" id="btn-prev-beat" class="walk-mini-btn" aria-label="Previous beat">${icon('prev', 11)}</button>
      <button type="button" id="btn-next-beat" class="walk-mini-btn" aria-label="Next beat">${icon('next', 11)}</button>
      <button type="button" id="btn-hear-bar" class="walk-mini-btn">${icon('play-bar', 10)}<span>Play</span></button>
      <button type="button" id="btn-clear-beat" class="walk-mini-btn">${icon('clear', 11)}<span>Clear</span></button>
    </div>
  </div>

  <section id="walk-keyboard" class="walk-keyboard" aria-label="Bass keyboard"></section>

  <footer id="walk-dock" class="walk-dock">
    <div class="walk-takes-box">
      <div id="walk-takes-meter" class="walk-takes-pips" aria-label="Takes remaining">
        <span class="walk-pip" data-pip-state="intact"></span>
        <span class="walk-pip" data-pip-state="intact"></span>
        <span class="walk-pip" data-pip-state="intact"></span>
      </div>
      <span id="walk-takes-caption" class="walk-takes-caption">3 takes</span>
    </div>
    <button type="button" id="btn-hint" class="walk-hint-btn" aria-label="Reveal next step hint">
      ${icon('hint', 15)}<span id="hint-count">3</span>
    </button>
    <button type="button" id="btn-walk-it" class="walk-cta-btn">
      <span>WALK IT</span><span id="walk-cta-count" class="walk-cta-count">0/16</span>
    </button>
  </footer>

  <section id="walk-result-panel" class="walk-panel" aria-label="Solved summary">
    <div class="walk-panel-top">
      <svg id="walk-result-stamp" class="walk-stamp-svg" viewBox="0 0 180 48"><use id="result-stamp-use" href="${ASSETS}/svg/stamps.svg#stamp-solved"></use></svg>
      <span id="result-meta" class="walk-panel-meta"></span>
    </div>
    <p id="result-reveal" class="walk-panel-sub" style="margin:0;"></p>
    <div class="walk-panel-actions">
      <button type="button" id="btn-hear-again" class="walk-btn-secondary">${icon('replay', 14)}<span>Hear it again</span></button>
      <button type="button" id="btn-open-share" class="walk-btn-primary">${icon('share', 14)}<span>Share</span></button>
    </div>
    <a id="link-learn-move" class="walk-btn-learn" href="#" target="_blank" rel="noopener"><span></span>${icon('external', 12)}</a>
  </section>

  <section id="walk-walkedoff-panel" class="walk-panel" aria-label="Walked off comparison">
    <div class="walk-panel-top">
      <svg class="walk-stamp-svg" viewBox="0 0 180 48"><use href="${ASSETS}/svg/stamps.svg#stamp-walked-off"></use></svg>
      <span class="walk-panel-meta" style="color: var(--walk-fail-ink);">3/3 takes used</span>
    </div>
    <div class="walk-ab-group" role="tablist" aria-label="Compare line">
      <button type="button" id="btn-ab-yours" class="walk-ab-btn is-selected">Your last take</button>
      <button type="button" id="btn-ab-right" class="walk-ab-btn">The right walk</button>
    </div>
    <div id="walk-broken-summary" class="walk-broken-summary"></div>
    <div class="walk-panel-actions">
      <button type="button" id="btn-hear-ab" class="walk-btn-secondary">${icon('replay', 14)}<span>Hear it</span></button>
      <button type="button" id="btn-walkedoff-share" class="walk-btn-primary">${icon('share', 14)}<span>Share</span></button>
    </div>
  </section>

  <section id="walk-done-panel" class="walk-panel" aria-label="Completed daily summary">
    <div class="walk-panel-top">
      <svg class="walk-stamp-svg" viewBox="0 0 180 48"><use id="done-stamp-use" href="${ASSETS}/svg/stamps.svg#stamp-solved"></use></svg>
      <span id="done-meta" class="walk-panel-meta"></span>
    </div>
    <div class="walk-panel-actions">
      <button type="button" id="btn-done-hear" class="walk-btn-secondary">${icon('replay', 14)}<span>Hear it again</span></button>
      <button type="button" id="btn-done-share" class="walk-btn-primary">${icon('share', 14)}<span>Share</span></button>
    </div>
    <a id="link-done-learn" class="walk-btn-learn" href="#" target="_blank" rel="noopener"><span></span>${icon('external', 12)}</a>
    <div class="walk-done-meta-row">
      <div class="walk-countdown-box">
        <span class="walk-countdown-lbl">Next walk in</span>
        <span id="walk-countdown" class="walk-countdown-val">00:00:00</span>
      </div>
      <a id="walk-up-next" class="walk-upnext-card" href="#daily-sheet">
        <div>
          <div class="walk-upnext-kicker">Up next on today's sheet</div>
          <div class="walk-upnext-title">Back to Reharm Daily →</div>
        </div>
      </a>
    </div>
  </section>

  <div class="walk-safe-bottom"></div>

  <div id="walk-toast" class="walk-toast" role="status" aria-live="polite"></div>

  <div id="walk-tutorial-overlay" class="walk-modal-backdrop" role="dialog" aria-modal="true" aria-label="Quick tutorial">
    <div class="walk-modal-card">
      <div class="walk-modal-head">
        <h2 class="walk-modal-title">Quick Walk (15s)</h2>
        <button type="button" id="btn-skip-tut" class="walk-mini-btn">Skip ×</button>
      </div>
      <p id="tut-prompt" style="margin:0; font-size:12.5px; line-height:1.4; color:var(--walk-ink-muted);"></p>
      <div class="walk-tut-roll">
        <div style="display:flex; justify-content:space-between; align-items:center; font-family:var(--walk-font-chord); font-weight:700; font-size:14px;">
          <span>Cmaj7</span>
          <span style="font-size:10px; padding:2px 6px; border-radius:5px; background:var(--walk-concrete-card); color:var(--walk-ink); border:1.5px solid var(--walk-magenta);">↘ SUB into Dm7</span>
        </div>
        <div id="tut-slots" class="walk-tut-beats">
          <div class="walk-tut-slot is-target">C2?</div><div class="walk-tut-slot">2</div><div class="walk-tut-slot">3</div><div class="walk-tut-slot">4</div>
        </div>
      </div>
      <div class="walk-tut-keys">
        <button type="button" class="walk-tut-key is-suggested" data-tut-note="C2"><span>●</span><span>C2</span></button>
        <button type="button" class="walk-tut-key" data-tut-note="E2"><span>●</span><span>E2</span></button>
        <button type="button" class="walk-tut-key" data-tut-note="G2"><span>●</span><span>G2</span></button>
        <button type="button" class="walk-tut-key" data-tut-note="E♭2"><span></span><span>E<span class="walk-acc">♭</span>2</span></button>
      </div>
    </div>
  </div>

  <div id="walk-modal-share" class="walk-modal-backdrop" role="dialog" aria-modal="true" aria-label="Share result">
    <div class="walk-modal-card">
      <div class="walk-modal-head">
        <h2 class="walk-modal-title">Share Result</h2>
        <button type="button" class="walk-icon-btn" data-close-modal aria-label="Close">${icon('close', 15)}</button>
      </div>
      <pre id="walk-share-text" class="walk-share-pre"></pre>
      <button type="button" id="btn-copy-share" class="walk-btn-primary">${icon('share', 14)}<span>Copy share card</span></button>
    </div>
  </div>

  <div id="walk-modal-help" class="walk-modal-backdrop" role="dialog" aria-modal="true" aria-label="How to play WALK">
    <div class="walk-modal-card">
      <div class="walk-modal-head">
        <h2 class="walk-modal-title">How to Play WALK</h2>
        <button type="button" class="walk-icon-btn" data-close-modal aria-label="Close">${icon('close', 15)}</button>
      </div>
      <div style="font-size:12px; line-height:1.45; color:var(--walk-ink-muted); display:flex; flex-direction:column; gap:6px;">
        <div><strong style="color:var(--walk-ink);">The classic recipe (4 bars · 16 beats):</strong></div>
        <div>1. <strong>Beat 1:</strong> Play the chord's root.</div>
        <div>2. <strong>Beats 2–3:</strong> Play chord tones (1-3-5-7).</div>
        <div>3. <strong>Beat 4:</strong> Step a half step into the next bar's root (Bar 4 loops into Bar 1). <strong>↘ SUB</strong> steps from above; <strong>↗ LEAD</strong> from below.</div>
        <div>4. <strong>Steps:</strong> Every move is 1–5 semitones (no repeats, nothing wider than a 4th).</div>
        <div>5. <strong>Window:</strong> Every note stays inside today's lit pitch window on the roll (<span id="help-window"></span>).</div>
        <div style="padding-top:4px; border-top:1px solid var(--walk-concrete-curb);">
          <strong>◆ Rosewood Pins</strong> are fixed. <strong>● Chalk Notes</strong> are yours. You get <strong>3 takes</strong>.
        </div>
      </div>
      <div class="walk-setting-row"><span>Chord-tone dots (turn off for ★ Pure)</span><button type="button" id="modal-toggle-dots" class="walk-mini-btn">ON</button></div>
      <div class="walk-setting-row"><span>High-contrast colours (<span aria-hidden="true">🟦/🟧</span>)</span><button type="button" id="modal-toggle-contrast" class="walk-mini-btn">OFF</button></div>
      <div class="walk-setting-row"><span>Reduced motion</span><button type="button" id="modal-toggle-reduced" class="walk-mini-btn">OFF</button></div>
      <div style="font-size:11px; color:var(--walk-ink-muted); text-align:center;">Fully playable muted. No sound on iOS? Check your silent switch.</div>
    </div>
  </div>
</div>`;
}
