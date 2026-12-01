# WALK — Handoff Contract for Logic Engine (Claude Code)

This document defines the exact boundary between the **visual/UI layer** (`design/` + `public/assets/`) and the **game, theory, audio, and persistence engine** that Claude Code will implement.

---

## 1. Strict Separation Architecture

- **Visual Layer (`design/` + `public/assets/`)**: Owns all CSS tokens, layout rules, responsive `390×844` / `360×640` / desktop framing, bespoke SVG sprites/textures, and the `WalkVFXEngine` canvas/SVG animation layer.
- **Logic Engine (`src/`, owned by Claude Code)**: Owns daily puzzle seeding (`walk:<dateKey>`), cyclic DP generator/validator, note spelling, rule checking, Web Audio bass/EP/ride synthesis, `walk:v1:*` & `daily:v1:walk` storage, and share-text clipboard logic.
- **Pointer-Events Rule**: `#walk-vfx-canvas` (`z-index: 40`), `#walk-roll-svg` (`z-index: 20`), and `#walk-playhead` (`z-index: 40`) MUST keep `pointer-events: none` so roll cells and keyboard keys never lose touch/click responsiveness.

---

## 2. Asset Manifest (`public/assets/`)

| Asset Path | Format | Role & Mount Point |
| :--- | :--- | :--- |
| `/assets/textures/concrete-grain.svg` | SVG tile | Repeating background pattern on `.walk-shell` outer chrome |
| `/assets/textures/asphalt-slab.svg` | SVG tile | Repeating background pattern on `#walk-roll-wrap` recessed playfield |
| `/assets/textures/rosewood-grain.svg` | SVG tile | Repeating background pattern on `#walk-keyboard` keybed |
| `/assets/svg/logo-wordmark.svg` | SVG | Header brand mark (`#walk-header`) |
| `/assets/svg/favicon.svg` | SVG | Browser tab icon (`<link rel="icon" type="image/svg+xml">`) |
| `/assets/svg/cover.svg` | SVG (16:9) | Hub catalog card cover (`assets/covers/walk.svg` in HUB) |
| `/assets/svg/og-share-card.svg` | SVG (1200×630) | OpenGraph social preview card (or export PNG from it for `<meta property="og:image">`) |
| `/assets/svg/stamps.svg` | SVG Sprite | `<use href="/assets/svg/stamps.svg#stamp-pure \| #stamp-first \| #stamp-solved \| #stamp-walked-off">` |
| `/assets/svg/tags.svg` | SVG Sprite | `<use href="/assets/svg/tags.svg#tag-sub \| #tag-lead \| #pin-gem \| #footprint-l \| #footprint-r">` |
| `/assets/svg/icons.svg` | SVG Sprite | `<use href="/assets/svg/icons.svg#icon-help \| #icon-sound-on \| #icon-sound-off \| #icon-hint \| #icon-share \| #icon-replay \| #icon-back \| #icon-play-bar \| #icon-clear \| #icon-prev \| #icon-next \| #icon-check \| #icon-close \| #icon-contrast \| #icon-dots \| #icon-external \| #icon-footprints">` |

---

## 3. Root `data-*` State Hooks (`#walk-app.walk-shell`)

Toggle these attributes on the top-level `#walk-app` container:

| Attribute | Allowed Values | Visual Effect |
| :--- | :--- | :--- |
| `data-screen` | `"tutorial"` \| `"play"` \| `"solved"` \| `"walked-off"` \| `"done"` | Switches visible bottom panel (keyboard/dock vs solved payoff vs walked-off A/B vs locked-done), bridge pill text, and tutorial overlay. |
| `data-modal` | `"none"` \| `"help"` \| `"share"` | Opens/closes Help Sheet or Share Card modal cleanly over any screen. |
| `data-take` | `"1"` \| `"2"` \| `"3"` | Current take index. |
| `data-takes-left` | `"3"` \| `"2"` \| `"1"` \| `"0"` | Updates Takes meter pips (`#walk-takes-meter`). |
| `data-tier` | `"pure"` \| `"first"` \| `"solved"` \| `"walked-off"` \| `"none"` | Selects which SVG stamp (`#stamp-*`) displays in Solved / Walked Off / Done panels. |
| `data-ab` | `"yours"` \| `"right"` | Used on `data-screen="walked-off"` to highlight active A/B toggle button and swap displayed roll notes. |
| `data-muted` | `"true"` \| `"false"` | Swaps `#btn-mute` icon between `#icon-sound-off` and `#icon-sound-on`. |
| `data-dots` | `"on"` \| `"off"` | Shows/hides filled chord-tone dots (`.walk-key-dot`) across `#walk-keyboard`. |
| `data-contrast` | `"normal"` \| `"high"` | Swaps pass/fail palette to high-contrast cobalt/orange (`🟦`/`🟧`). |
| `data-reduced-motion` | `"true"` \| `"false"` | Forces stepped playhead and disables shakes/slides/draw animations (mirrors `@media (prefers-reduced-motion: reduce)`). |

---

## 4. Component-Level Selectors & Attributes

### A. Bridge Strip (`#walk-bridge.daily-bridge-bar`)
- `#walk-bridge-back.daily-back-link`: Anchor back to Reharm Daily hub (`← Reharm Daily` in `--bridge-accent`).
- `#walk-bridge-status`: Tabular count `"2/5 today"` while playing, `"WALK done · 3/5"` when finished, paired with `.daily-mini-dots`.

### B. Chord Row (`#walk-chord-row`) & Dedicated Tag Lane (`#walk-tag-lane`)
- Keep both rows strictly stacked vertically (never overlap tags onto chord labels!).
- `.walk-chord-col[data-bar="0..3"]`:
  - Add `.is-active` on the bar containing the currently selected beat.
  - `.walk-chord-symbol`: Render accidentals in `<span class="walk-acc">♭</span>` / `<span class="walk-acc">♯</span>`.
  - `.walk-implied-chip`: Hidden during `play`; fades/pops in over Beat 4 during `solved` and `done` (e.g. `B♭7`, `E♭7`, `C°7`, `(D♭)`).
- `.walk-bar-tag[data-barline="1|2|3|4"][data-dir="sub|lead"]`:
  - Set `data-tag-state="pending" | "satisfied" | "broken"` (toggles arrow-only vs `✓ ↘ SUB` vs `✗ ↘ SUB`).

### C. Piano Roll (`#walk-roll-grid`, `#walk-roll-notes`, `#walk-roll-svg`, `#walk-roll-footer`)
- Rows: `12–17` pitch rows top-to-bottom (`#walk-roll-grid` sets `--walk-pitch-rows: <N>`, `#walk-roll-svg` sets `viewBox="0 0 1600 ${N * 100}"` with `vector-effect="non-scaling-stroke"`).
- Beat columns: `16` columns (`beat="0..15"`), each cell tagged `role="gridcell"` with `aria-label="Bar X beat Y, pitch, state"`.
- **Cursor / Selection**:
  - Toggle `.is-selected-col` on the active column's grid cells, `.is-selected-beat` on its `.walk-note`, and `.is-active` on the clickable `.walk-beat-num[data-beat]` button in `#walk-roll-footer` (where `#walk-playhead` docks).
- **Note Chips (`.walk-note[data-beat][data-row]`) & Interval Pills (`.walk-interval-pill`)**:
  - Set `data-state`:
    - `"player"` — Chalk pill (`#FAF8F4`)
    - `"pinned"` — Rosewood square bevel + `◆` + pitch letter (e.g. `◆G`)
    - `"hint"` — Hint reveal badge (amber-gold rim)
    - `"broken"` — Fail ring + attached rule tag (`.walk-rule-flag`, e.g., `"✗ 7 st"`)
    - `"approach-solved"` — AA-compliant magenta pill (`#E01B6D`) with `#FF4D97` halo on Beat 4s when solved
  - Interval numbers render as unstretched circular HTML `.walk-interval-pill` overlays (`z-index: 35`, above notes).
  - **Spelling rule:** Wrap every `♭`/`♯` inside `.walk-note` and pitch-axis labels with `<span class="walk-acc">`.

### D. Keyboard Strip, Action Hooks & Two-Column Desktop Rail
- Keys carry `.walk-key[data-midi][data-note][data-key-type="white|black"]`.
- Set `data-key-state="idle" | "pressed" | "chord-tone" | "hint" | "wrong"` and `disabled` / `data-out-of-window="true"` for out-of-window keys.
- Note: `.walk-key-dot` is automatically visible when `data-dots="on"` and `data-chord-tone="true"` on the key. `.walk-key-qwerty` (`aria-hidden="true"`) shows desktop keycap hints (`Z–.` / `A–;`) and is hidden on mobile (`<= 959px`).
- Minimum height invariant: all keys maintain `≥ 44px` height on `390×844` AND `360×640`.
- Shared buttons use `[data-action]` (`prev-beat`, `next-beat`, `hear-bar`, `clear-beat`, `hint`, `walk-it`, `hear-again`, `hear-ab`, `open-share`) and `[data-ab-btn="yours|right"]` so both the **Desktop Inspector Rail** (`.walk-inspector-rail`) and **Mobile Dock/Panels** (`.walk-mobile-dock`, `.walk-mobile-panel`) stay synchronized automatically.
- Dynamic readouts synced across desktop & mobile: `[data-cta-count]`, `[data-hint-count]`, `[data-takes-caption]`, `[data-stamp-pill]`, `[data-score-summary]`, `[data-countdown]`, `#rail-hint-callout`, `#mobile-hint-callout`, plus `#rail-beat-title`, `#rail-chord-pill`, `#rail-chord-tones`, and `#rail-beat-rule`.

### E. One-Shot VFX Trigger Classes & JS Hooks (`WalkVFXEngine`)
In `design/preview.js`, all Canvas + SVG motion effects are encapsulated inside `WalkVFXEngine` (zero game rules). Claude Code can port `WalkVFXEngine` to `src/vfx/WalkVFXEngine.ts` and call:
- `vfx.pulseNotePlacement(beat, row, isPinOrColor)` — spawns chalk-dust burst on the placed beat cell
- `vfx.walkPlayhead(bpm, onBeatStep, onDone)` — steps footprints along `#walk-roll-footer` across beats `0..15` while pulsing beat-4 `.walk-implied-chip.is-reharm-pulse` (or stepped highlight when reduced motion is active)
- `vfx.leanApproach(beat?, direction?)` — leans beat-4 approach chip slightly toward next downbeat (`sub` = down-right, `lead` = up-right)
- `vfx.tickTag(barlineIdx, tagState)` — pops `✓` or `✗` on `.walk-bar-tag[data-barline]`
- `vfx.stumbleRuleBreak(beat, row)` — triggers single `320ms` horizontal stumble on `#walk-roll-wrap` + red/orange spark burst at `(beat, row)`
- `vfx.animateSolveStroke()` — draws continuous `#FF4D97` polyline across all 16 beats (`stroke-dashoffset` → `0`) and reveals `.walk-implied-chip`
- `vfx.popStamp()` — stamp slam entrance on `.walk-stamp-pill`
