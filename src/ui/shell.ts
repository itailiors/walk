// Static DOM shell: the markup from design/preview.html (minus the design-lab controls). Dynamic
// parts (chords, tags, roll, keys, rail and panel text) are filled by game.ts. Buttons shared by the
// desktop rail and the mobile dock/panels use [data-action] so one handler drives both.
import { ASSETS } from './vfx';

/** Reharm Daily hub: every bridge link goes back to today's sheet. */
export const HUB_URL = 'https://itailiors.github.io/reharm-daily/';

const icon = (id: string, size: number): string =>
  `<svg width="${size}" height="${size}" aria-hidden="true"><use href="${ASSETS}/svg/icons.svg#icon-${id}"></use></svg>`;

const takesBox = (): string => `
  <div class="walk-takes-box">
    <div class="walk-takes-pips" aria-label="Takes remaining">
      <span class="walk-pip" data-pip-state="intact"></span><span class="walk-pip" data-pip-state="intact"></span><span class="walk-pip" data-pip-state="intact"></span>
    </div>
    <span class="walk-takes-caption" data-takes-caption>3 takes</span>
  </div>`;

const abGroup = (): string => `
  <div class="walk-ab-group" role="tablist" aria-label="Compare line">
    <button type="button" role="tab" aria-selected="true" class="walk-ab-btn is-selected" data-ab-btn="yours">Your last take</button>
    <button type="button" role="tab" aria-selected="false" class="walk-ab-btn" data-ab-btn="right">The right walk</button>
  </div>`;

const stamp = (): string => `<span class="walk-stamp-pill" data-stamp-pill data-tier="solved">✓ SOLVED</span>`;

const labCard = (sub: string): string => `
  <a class="walk-lab-card" data-lab-card href="#" target="_blank" rel="noopener" hidden>
    <div class="walk-lab-left">
      <span class="walk-lab-badge">RL</span>
      <div><div class="walk-lab-title" data-lab-title></div><div class="walk-lab-sub">${sub}</div></div>
    </div>
    <span class="walk-lab-cta">Open Lab ↗</span>
  </a>`;

const countdown = (extra = ''): string => `
  <div class="walk-countdown-row${extra}">
    <span class="walk-countdown-lbl">Next walk in</span>
    <span class="walk-countdown-val" data-countdown>00:00:00</span>
  </div>`;

const nextCard = (extra = ''): string => `
  <a class="daily-next-card${extra}" href="${HUB_URL}">
    <div>
      <div class="daily-next-eyebrow">Up next on today's sheet</div>
      <div class="daily-next-title">Reharm Daily</div>
      <div class="daily-next-meta">Back to today's sheet</div>
    </div>
    <span class="daily-next-cta">Play Next →</span>
  </a>`;

const btn = (cls: string, action: string, ico: string, label: string, extra = ''): string =>
  `<button type="button" class="${cls}${extra}" data-action="${action}">${icon(ico, 14)}<span>${label}</span></button>`;

export function shellHtml(): string {
  return `
<div id="walk-app" class="walk-shell" data-screen="play" data-modal="none" data-take="1" data-takes-left="3"
  data-tier="none" data-ab="yours" data-muted="false" data-dots="on" data-contrast="normal" data-reduced-motion="false">
  <div class="walk-safe-top"></div>

  <nav id="walk-bridge" class="daily-bridge-bar" aria-label="Reharm Daily navigation">
    <a id="walk-bridge-back" class="daily-back-link" href="${HUB_URL}"><span aria-hidden="true">←</span><span>Reharm Daily</span></a>
    <a class="daily-ritual-mini" href="${HUB_URL}" aria-label="Open today's Reharm Daily sheet">
      <span id="walk-bridge-status">0/5 today</span>
      <span id="walk-bridge-dots" class="daily-mini-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    </a>
  </nav>

  <header id="walk-header" class="walk-header">
    <div class="walk-header-brand">
      <img class="walk-wordmark-img" src="${ASSETS}/svg/logo-wordmark.svg" alt="WALK" />
      <span id="walk-puzzle-meta" class="walk-puzzle-pill"></span>
      <span class="walk-done-lock-pill">Locked for today</span>
    </div>
    <div class="walk-header-actions">
      <button type="button" id="btn-help" class="walk-icon-btn" aria-label="How to play">${icon('help', 18)}</button>
      <button type="button" id="btn-mute" class="walk-icon-btn" data-muted-active="false" aria-label="Sound on">
        <svg width="18" height="18" aria-hidden="true"><use id="mute-icon-use" href="${ASSETS}/svg/icons.svg#icon-sound-on"></use></svg>
      </button>
    </div>
  </header>

  <div class="walk-workspace">
    <div class="walk-instrument-col">
      <div id="walk-chord-row" class="walk-chord-row" aria-label="Chord progression"></div>
      <div id="walk-tag-lane" class="walk-tag-lane" aria-label="Approach tags"></div>

      <section id="walk-roll-wrap" class="walk-roll-wrap" aria-label="16-beat walking bass piano roll">
        <div class="walk-roll-plot">
          <div id="walk-roll-grid" class="walk-roll-grid" role="grid" aria-label="Walking bass grid"></div>
          <svg id="walk-roll-svg" class="walk-roll-svg" viewBox="0 0 1600 1600" preserveAspectRatio="none" aria-hidden="true"></svg>
          <div id="walk-roll-notes" class="walk-roll-notes"></div>
          <canvas id="walk-vfx-canvas" class="walk-vfx-canvas"></canvas>
        </div>
        <div id="walk-roll-footer" class="walk-roll-footer">
          <div class="walk-footer-corner" aria-hidden="true">♩</div>
          <svg id="walk-playhead" class="walk-playhead-foot" viewBox="0 0 24 24" aria-hidden="true">
            <use id="playhead-foot-use" href="${ASSETS}/svg/tags.svg#footprint-l"></use>
          </svg>
        </div>
      </section>

      <div class="walk-mobile-hint-wrap"><div id="mobile-hint-callout" class="walk-hint-callout" data-hint-callout hidden></div></div>

      <div id="walk-toolbar" class="walk-mobile-toolbar">
        <span id="walk-cursor-label" class="rail-tones-val walk-cursor-label"></span>
        <div class="walk-toolbar-btns">
          <button type="button" class="walk-mini-btn" data-action="prev-beat" aria-label="Previous beat">${icon('prev', 11)}</button>
          <button type="button" class="walk-mini-btn" data-action="next-beat" aria-label="Next beat">${icon('next', 11)}</button>
          <button type="button" class="walk-mini-btn" data-action="hear-bar">${icon('play-bar', 10)}<span>Play</span></button>
          <button type="button" class="walk-mini-btn" data-action="clear-beat">${icon('clear', 11)}<span>Clear</span></button>
        </div>
      </div>

      <section id="walk-keyboard" class="walk-keyboard" aria-label="Bass keyboard"></section>

      <div id="walk-kb-legend" class="walk-desktop-kbd-bar" aria-hidden="true">
        <span><kbd>←</kbd><kbd>→</kbd> Beat</span>
        <span><kbd>↑</kbd><kbd>↓</kbd> Pitch</span>
        <span><kbd>Enter</kbd> Place</span>
        <span id="walk-kb-legend-keys"></span>
        <span><kbd>Space</kbd> Play</span>
      </div>

      <footer id="walk-dock" class="walk-mobile-dock">
        ${takesBox()}
        <button type="button" class="walk-hint-btn" data-action="hint" aria-label="Reveal next step hint">${icon('hint', 15)}<span data-hint-count>3</span></button>
        <button type="button" id="btn-walk-it" class="walk-cta-btn" data-action="walk-it" data-ready="false">
          <span>WALK IT</span><span class="walk-cta-count" data-cta-count>0/16</span>
        </button>
      </footer>

      <section id="walk-mobile-solved" class="walk-mobile-panel" aria-label="Solved summary">
        <div class="walk-outcome-head">${stamp()}<span class="walk-outcome-meta" data-score-summary></span></div>
        <p class="walk-outcome-copy" data-reveal-copy></p>
        <div class="walk-panel-actions">
          ${btn('walk-btn-secondary', 'hear-again', 'replay', 'Hear it again')}
          ${btn('walk-btn-primary', 'open-share', 'share', 'Share')}
        </div>
        ${labCard('Drill it across 12 keys')}
      </section>

      <section id="walk-mobile-walkedoff" class="walk-mobile-panel" aria-label="Walked off comparison">
        <div class="walk-outcome-head">
          <span class="walk-stamp-pill" data-tier="walked-off">✗ WALKED OFF</span>
          <span class="walk-outcome-meta is-fail">3/3 takes used</span>
        </div>
        ${abGroup()}
        <div class="walk-broken-summary" data-broken-summary></div>
        <div class="walk-panel-actions">
          ${btn('walk-btn-secondary', 'hear-ab', 'replay', 'Hear A/B')}
          ${btn('walk-btn-primary', 'open-share', 'share', 'Share')}
        </div>
      </section>

      <section id="walk-mobile-done" class="walk-mobile-panel" aria-label="Completed daily summary">
        <div class="walk-outcome-head">${stamp()}<span class="walk-outcome-meta" data-done-meta></span></div>
        <div class="walk-panel-actions">
          ${btn('walk-btn-secondary', 'hear-again', 'replay', 'Hear it again')}
          ${btn('walk-btn-primary', 'open-share', 'share', 'Share')}
        </div>
        ${countdown()}
        ${nextCard()}
      </section>
    </div>

    <aside class="walk-inspector-rail" aria-label="Studio inspector">
      <div class="rail-play-group">
        <section class="rail-card">
          <div class="rail-eyebrow">Selected Beat</div>
          <div class="rail-beat-head">
            <h2 id="rail-beat-title" class="rail-beat-title"></h2>
            <span id="rail-chord-pill" class="rail-chord-pill"></span>
          </div>
          <div class="rail-tones-line"><span>Chord tones</span><strong id="rail-chord-tones" class="rail-tones-val"></strong></div>
          <div id="rail-beat-rule" class="rail-rule-copy"></div>
          <div class="rail-transport-row">
            <button type="button" class="walk-rail-btn" data-action="prev-beat" aria-label="Previous beat">${icon('prev', 12)}</button>
            <button type="button" class="walk-rail-btn" data-action="next-beat" aria-label="Next beat">${icon('next', 12)}</button>
            <button type="button" class="walk-rail-btn" data-action="hear-bar">${icon('play-bar', 11)}<span>Play line</span></button>
            <button type="button" class="walk-rail-btn" data-action="clear-beat">Clear</button>
          </div>
        </section>

        <section class="rail-card">
          <div class="rail-takes-row">
            <div id="walk-takes-meter">${takesBox()}</div>
            <button type="button" class="walk-hint-btn" data-action="hint">${icon('hint', 15)}<span>Hint</span><span data-hint-count>3</span></button>
          </div>
          <div id="rail-hint-callout" class="walk-hint-callout" data-hint-callout hidden></div>
          <button type="button" class="walk-cta-btn" data-action="walk-it" data-ready="false">
            <span>WALK IT</span><span class="walk-cta-count" data-cta-count>0/16</span>
          </button>
        </section>

        <section class="rail-card">
          <div class="rail-eyebrow">Assists &amp; Clues</div>
          <div class="rail-toggle-row">
            <span>Chord-tone dots <span class="rail-toggle-sub">(off = ★)</span></span>
            <button type="button" role="switch" aria-checked="true" class="walk-mini-btn" data-pref="dots">ON</button>
          </div>
          <div class="rail-toggle-row">
            <span>High-contrast <span class="walk-hc-swatches" aria-hidden="true"><i class="is-blue"></i><i class="is-orange"></i></span></span>
            <button type="button" role="switch" aria-checked="false" class="walk-mini-btn" data-pref="contrast">OFF</button>
          </div>
          <div class="rail-legend-grid">
            <div><strong>◆ Pin</strong> · Fixed clue</div>
            <div><strong>1–5 st</strong> · Step limit</div>
            <div><strong class="tag-arrow">↘</strong> <strong>SUB</strong> · Half step ↓</div>
            <div><strong class="tag-arrow">↗</strong> <strong>LEAD</strong> · Half step ↑</div>
          </div>
        </section>
      </div>

      <div class="rail-outcome-group">
        <section class="rail-card">
          <div class="walk-outcome-head">
            <span id="walk-result-stamp" class="walk-stamp-pill" data-stamp-pill data-tier="solved">✓ SOLVED</span>
            <span class="walk-outcome-meta rail-solved-only" data-score-summary></span>
            <span class="walk-outcome-meta is-fail rail-walkedoff-only">3/3 takes used</span>
          </div>
          <p class="walk-outcome-copy rail-solved-only" data-reveal-copy></p>
          <div class="rail-walkedoff-only rail-walkedoff-stack">
            ${abGroup()}
            <div class="walk-broken-summary" data-broken-summary></div>
          </div>
          <div class="walk-panel-actions">
            ${btn('walk-btn-secondary', 'hear-again', 'replay', 'Hear it again', ' rail-solved-only')}
            ${btn('walk-btn-secondary', 'hear-ab', 'replay', 'Hear A/B', ' rail-walkedoff-only')}
            ${btn('walk-btn-primary', 'open-share', 'share', 'Share')}
          </div>
        </section>
        ${labCard('Drill it across 12 keys')}
        ${countdown(' rail-done-only')}
        ${nextCard(' rail-done-only')}
      </div>
    </aside>
  </div>

  <div class="walk-safe-bottom"></div>

  <div id="walk-toast" class="walk-toast" role="status" aria-live="polite"></div>

  <div id="walk-tutorial-overlay" class="walk-modal-backdrop" role="dialog" aria-modal="true" aria-label="Quick tutorial">
    <div class="walk-modal-card">
      <div class="walk-modal-head">
        <h2 class="walk-modal-title">Quick Walk (15s)</h2>
        <button type="button" id="btn-skip-tut" class="walk-mini-btn">Skip ×</button>
      </div>
      <p id="tut-prompt" class="walk-tut-prompt"></p>
      <div class="walk-tut-roll">
        <div class="walk-tut-head"><span>Cmaj7</span><span class="walk-tut-sub-pill"><span class="tag-arrow">↘</span> SUB into Dm7</span></div>
        <div id="tut-slots" class="walk-tut-beats">
          <div class="walk-tut-slot is-target" data-tut-slot="0">C2?</div>
          <div class="walk-tut-slot" data-tut-slot="1">2</div>
          <div class="walk-tut-slot" data-tut-slot="2">3</div>
          <div class="walk-tut-slot" data-tut-slot="3">4</div>
          <div class="walk-tut-slot is-next-target">D2</div>
        </div>
      </div>
      <div class="walk-tut-keys">
        <button type="button" class="walk-tut-key is-suggested" data-tut-note="C2"><span class="walk-tut-key-dot">●</span><span>C2</span></button>
        <button type="button" class="walk-tut-key" data-tut-note="E2"><span class="walk-tut-key-dot">●</span><span>E2</span></button>
        <button type="button" class="walk-tut-key" data-tut-note="G2"><span class="walk-tut-key-dot">●</span><span>G2</span></button>
        <button type="button" class="walk-tut-key" data-tut-note="E♭2"><span class="walk-tut-key-dot" aria-hidden="true"></span><span>E<span class="walk-acc">♭</span>2</span></button>
      </div>
      <button type="button" id="btn-start-walk" class="walk-btn-primary" hidden><span>Start today's walk →</span></button>
    </div>
  </div>

  <div id="walk-modal-share" class="walk-modal-backdrop" role="dialog" aria-modal="true" aria-label="Share result">
    <div class="walk-modal-card">
      <div class="walk-modal-head">
        <h2 class="walk-modal-title">Share Result</h2>
        <button type="button" class="walk-icon-btn" data-close-modal aria-label="Close">${icon('close', 16)}</button>
      </div>
      <div id="walk-share-visual" class="walk-share-visual"></div>
      <pre id="walk-share-text" aria-hidden="true" hidden></pre>
      <button type="button" id="btn-copy-share" class="walk-btn-primary">${icon('share', 14)}<span id="copy-share-label">Copy share card</span></button>
      <button type="button" id="btn-share-png" class="walk-btn-primary">${icon('share', 14)}<span id="share-png-label">Share image (PNG)</span></button>
    </div>
  </div>

  <div id="walk-modal-help" class="walk-modal-backdrop" role="dialog" aria-modal="true" aria-label="How to play WALK">
    <div class="walk-modal-card">
      <div class="walk-modal-head">
        <h2 class="walk-modal-title">How to Play WALK</h2>
        <button type="button" class="walk-icon-btn" data-close-modal aria-label="Close">${icon('close', 16)}</button>
      </div>
      <div class="walk-help-body">
        <div><strong style="color:var(--walk-ink);">The classic recipe (4 bars · 16 beats):</strong></div>
        <div>1. <strong>Beat 1:</strong> Play the chord's root.</div>
        <div>2. <strong>Beats 2–3:</strong> Play chord tones (1-3-5-7).</div>
        <div>3. <strong>Beat 4:</strong> Step a half step into the next bar's root (Bar 4 loops into Bar 1). <strong><span class="tag-arrow">↘</span> SUB</strong> steps from above; <strong><span class="tag-arrow">↗</span> LEAD</strong> from below.</div>
        <div>4. <strong>Steps:</strong> Every move is 1–5 semitones (no repeats, nothing wider than a 4th).</div>
        <div>5. <strong>Window:</strong> Every note stays inside today's lit pitch window on the roll (<span id="help-window"></span>).</div>
        <div class="walk-help-divider"><strong>◆ Rosewood Pins</strong> are fixed. <strong>● Chalk Notes</strong> are yours. You get <strong>3 takes</strong>.</div>
        <div class="walk-help-divider"><strong>Keyboard:</strong> ←/→ Beat · ↑/↓ Pitch · Enter Place · Del Clear · Space Play · <span id="help-qwerty"></span> Keys.</div>
      </div>
      <div class="walk-setting-row"><span>Chord-tone dots (turn off for ★ Pure)</span><button type="button" role="switch" aria-checked="true" class="walk-mini-btn" data-pref="dots">ON</button></div>
      <div class="walk-setting-row"><span>High-contrast colours <span class="walk-hc-swatches" aria-hidden="true"><i class="is-blue"></i><i class="is-orange"></i></span></span><button type="button" role="switch" aria-checked="false" class="walk-mini-btn" data-pref="contrast">OFF</button></div>
      <div class="walk-setting-row"><span>Reduced motion (stepped playhead)</span><button type="button" role="switch" aria-checked="false" class="walk-mini-btn" data-pref="reduced">OFF</button></div>
      <div class="walk-help-note">Fully playable muted. No sound on iOS? Check your silent switch.</div>
    </div>
  </div>
</div>`;
}
