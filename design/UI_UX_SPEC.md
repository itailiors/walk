# WALK — UI/UX Architecture & Screen Specification

## 1. Viewport Targets & Vertical Pixel Budgets

### A. Primary Phone (`390×844` — Zero Vertical Scroll During Play)
Everything fits inside `844px` with generous touch ergonomics (`keys ≥ 44px`, `WALK IT` CTA `46px`):

| Region | Height | Notes |
| :--- | :--- | :--- |
| Top Safe Area (`env(safe-area-inset-top)`) | `6px` | Concrete chrome bleed |
| **Bridge Strip (`#walk-bridge`)** | **`38px`** | `← Reharm Daily` (left) · `Daily sheet` / `WALK done` pill (right) |
| **Game Header (`#walk-header`)** | `44px` | `WALK` SVG wordmark + `#4 · Fri · Tritone sub` · `?` Help · Mute |
| **Chord Row (`#walk-chord-row`)** | `30px` | 34px axis spacer (clean/empty!) + 4 equal bar columns (`Cmaj7 \| A7 \| Dm7 \| D♭7`) + right-aligned implied-chord chips when solved |
| **Barline Tag Lane (`#walk-tag-lane`)** | **`24px`** | Dedicated non-overlapping lane between chords and roll; `↘ SUB` / `↗ LEAD` badges straddle barlines |
| **Recessed Asphalt Roll (`#walk-roll-wrap`)** | **`flex: 1` (~478px)** | 16 pitch rows (`D♭3`–`B♭1`, ~`28px` each) + `22px` beat footer (`1 2 3 4` × 4) |
| **Mini Beat Toolbar (`#walk-toolbar`)** | `32px` | `BAR 3 · BEAT 2 · Dm7` + `◀` `▶` step + `▶ Bar` + `Clear` |
| **Rosewood Keyboard Deck (`#walk-keyboard`)** | **`112px`** | 9 white keys (`100px` tall) + 7 black keys (`58px` tall) — all **≥ 44px** |
| **Bottom Action Dock (`#walk-dock`)** | `64px` | 3 Takes pips + Hint (`💡 3`, `44px`) + **`WALK IT`** CTA (`46px`) |
| Bottom Safe Area (`env(safe-area-inset-bottom)`) | `6px` | Concrete chrome bleed |

### B. Compact Phone (`360×640` — Zero Vertical Scroll)
Compact media rule (`max-height: 680px` / `max-width: 374px`) tightens chrome while keeping every touch target `≥ 44px`:
- Bridge `38px` · Header `40px` · Chord Row `28px` · Tag Lane `22px` · Roll `flex: 1` (~`342px`, `20px` per pitch row + `20px` footer) · Toolbar `28px` · Keyboard `78px` (white keys `68px`, black keys **`45px` ≥ 44px**) · Dock `54px` (buttons `44px`). Total = `640px`.

### C. Desktop Studio (`≥ 960px`, primary target `1280×800` — Zero Vertical Scroll)
- Centered `1120px` two-column DAW-like concrete studio (`height: min(760px, calc(100dvh - 32px))`), matching STEPWISE/REHARM/MEND polish:
  - **Left Instrument Column (`minmax(0, 1fr)`, ~750px):**
    - Airy Chord Row (`36px`) + Dedicated Barline Tag Lane (`23px`)
    - Wide Recessed Asphalt Roll (`flex: 1`, ~410px tall, generous beat columns)
    - Full Rosewood Keyboard Strip (`112px` tall) with subtle QWERTY keycaps (`Z–.` / `A–;`). Remains visible & auditionable even on `solved` / `done`.
  - **Right Studio Inspector Rail (`320px` fixed):**
    - **During Play:** Selected Beat Card (`Bar X · Beat Y`, chord tones, rule cue, `◀`/`▶`/`Hear bar`/`Clear`), Takes & Action Card (`3 takes` pips, `Hint`, inline hint callout, full-width `WALK IT` CTA), and Assists & Clues Card (`Dots`, `High-contrast`, 4-item legend).
    - **During Outcome / Done:** Editorial Result Card (inline slim SVG stamp, reharm summary or A/B toggle + broken rule chips, `Hear it again` / `Hear A/B` + `Share`), authentic **Reharm Lab parchment card** (`#FBF3DF`, `#1E2A78` ink, `#A52213` `Open Lab ↗`), midnight countdown, and authentic **`Up next on today's sheet`** card.

```
+-------------------------------------------------------------------------+
| ← Reharm Daily                                     2/5 today ● ● ○ ○ ○  | (38px)
| WALK  [#4 · Fri · Tritone sub]        ←/→ Beat · ↑/↓ Pitch  [?]  [🔇]   | (46px)
+---------------------------------------------------+---------------------+
|      Cmaj7      A7        Dm7        D♭7          | SELECTED BEAT       |
|              [✓↘SUB]                              | Bar 3 · Beat 2 [Dm7]|
| +-----------------------------------------------+ | D · F · A · C       |
| | D♭3 |                                         | | [◀][▶][▶Hear][Clear]|
| | ... |      (wide recessed asphalt roll)       | +---------------------+
| |  C2 |                                         | | ●●● 3 takes  [💡 3] |
| +-----------------------------------------------+ | [  WALK IT   10/16 ]|
| +-----------------------------------------------+ +---------------------+
| | [B♭1][B1][C2●] ... rosewood keybed ... [C3][D♭]| | Dots: ON · HC: OFF  |
+---------------------------------------------------+---------------------+
```

---

## 2. Screen & Overlay Specifications

### Screen 1 — First-Run Ghost Tutorial (`data-screen="tutorial"`)
Opens automatically on first visit (`walk:v1:meta.seenHowTo = false`) and can be skipped anytime. Runs in under 20 seconds on a 1-bar ghost walk (`Cmaj7 → Dm7`):
```
+---------------------------------------+
| ← Reharm Daily          [Daily sheet] | (38px)
| WALK · Quick Tutorial       [Skip ×]  |
+---------------------------------------+
|   Cmaj7                ->   Dm7       |
|                     [↘ SUB]           |
|  +---------------------------------+  |
|  | D2 |   |   |   |   | [D2 target]|  |
|  | C2 | ● | E | G |E♭ |            |  |
|  +---------------------------------+  |
|  Step 1/3: "Beat 1 = root"            |
|  Tap C2 on the keyboard below.        |
|  [ C2 ● ] [ D2 ] [ E2 ● ] ...         |
+---------------------------------------+
```
- **4 guided taps**:
  1. `"Beat 1 = root"` → ghost highlights `C2` (`●` pulsing target).
  2. `"Beats 2–3 = chord tones"` → dots highlight `E2` and `G2`.
  3. `"Beat 4 steps a half step into Dm7"` → `↘ SUB` points down above barline → tap `E♭2`.
  4. Bar plays back silently/audibly with footprint sweep → `"Start today's walk →"` CTA.

---

### Screen 2 — Mid-Play (`data-screen="play"`)
Used for all active takes (`data-take="1|2|3"`):
```
+---------------------------------------+
| ← Reharm Daily          [Daily sheet] | (38px)
| WALK  #4 · Fri · Tritone sub   [?] [🔇]|
+---------------------------------------+
|      Cmaj7    A7      Dm7     D♭7     | <- Chord Row (30px, never overlapped)
|            [✓↘SUB]                    | <- Dedicated Tag Lane (24px)
+---------------------------------------+
| D♭3| . . . . | . . . . | . . . . | . .|
| ...|         |   [◆G]  |         |    |
|  D2|         |     (E♭)| (D) [?] |    | <- Selected beat 2 of Bar 3
|  C2|(C)      |         |         |    |
| B♭1|_________|_________|_________|____|
|  ♩ | 1 2 3 4 | 1 2 3 4 | 1 2 3 4 |1234|
+---------------------------------------+
| BAR 3 · BEAT 2 · Dm7  [◀][▶][▶Bar][⌫]|
+---------------------------------------+
| [B♭1][B1][C2●][D♭2][D2●]...[C3●][D♭3] | <- Rosewood keybed (keys >= 44px)
+---------------------------------------+
| [■][■][■] 3 TAKES  [💡3]  [ WALK IT ] |
+---------------------------------------+
```
- **No `B♭1–D♭3` corner badge** on the play screen (pitch axis already lists every row; window rules live in Help).
- **Neutral Intervals:** Consecutive placed notes connect via subtle chalk lines with neutral pill badges (`4`, `3`, `3`, `1`…) — no live red flags before pressing `WALK IT`.
- **Keyboard Strip (`B♭1–D♭3`):** 9 white keys + 7 black keys (`B♭1` tucked cleanly in left keybed margin, `D♭3` in right margin). Chord-tone assists are filled dots (`●`) inside key faces.

---

### Screen 3 — Solved Reveal (`data-screen="solved"`)
Replaces the keyboard deck & action dock with the **Solved Payoff Panel** (keeping the roll + chords + tags fully visible above):
- **Chord Row + Implied Chords:** `Cmaj7` (`B♭7`), `A7` (`E♭7`), `Dm7` (`C°7`), `D♭7` (`(D♭)`) appear right-aligned over Beat 4 in crisp street-magenta chips (`#E01B6D`).
- **Roll Payoff:** Continuous luminous magenta stroke (`#FF4D97`) draws from Beat 1 → Beat 16 plus dashed loop vector from Beat 16 (`D♭2`) back into Beat 1 (`C2`). Footprints step across beat columns as the line plays.
- **Payoff Panel:**
  - SVG Stamp (`#stamp-pure` ★ PURE WALK, `#stamp-first` ✓ FIRST TAKE, or `#stamp-solved` ↻ WALKED IN)
  - 1-line lesson summary: *"Beat-4 approach notes imply **B♭7 → E♭7 → C°7**, a tritone-sub chain into **C**."*
  - Row of 3 actions (`≥ 44px` tall): **`▶ Hear it again`**, **`Share`**, **`Learn move: Tritone Sub ↗`**.

---

### Screen 4 — Walked Off / Failed (`data-screen="walked-off"`)
After 3 failed takes, the bottom panel switches to **Walked Off Comparison**:
- **Stamp:** `✗ WALKED OFF` (`#stamp-walked-off`).
- **A/B Segmented Toggle:** `[ Your last take ]` vs `[ The right walk ]`.
  - On **`Your last take`**: broken cells display shape + rule label badges directly beside/over the broken beat (e.g., `✗ LEAP 7 st`, `✗ NOT AN APPROACH`), and broken barlines mark `✗ ↘ SUB`.
  - On **`The right walk`**: displays the true magenta solution + implied chords so the player sees *and hears* the fix.
- **Actions:** `▶ Hear A/B` · `Share result` · `Learn move ↗`.

---

### Screen 5 — Share Card Modal (`data-modal="share"`)
Centered Concrete Card overlay:
- Header: `Share Result` + Close (`×`).
- Card Preview Box (copyable text faithfully formatted):
  ```
  👣 WALK #4 · Fri · Tritone sub
  Take 1 🟩🟥🟩🟩
  Take 2 🟩🟩🟩🟩
  2nd take · 💡1
  https://itailiors.github.io/walk/
  ```
  - High-Contrast mode toggle visibly swaps `🟩`/`🟥` → `🟦`/`🟧`.
  - Never includes pitch names or note octaves.
- Primary CTA: **`Copy share card`** (triggers `#walk-toast`: `"Copied to clipboard"`).

---

### Screen 6 — Locked for Today / Done (`data-screen="done"`)
Shown when revisiting WALK after finishing today's puzzle:
- **Bridge Strip:** Right pill updates to **`WALK done`**.
- **Read-Only Solved Board:** Full 4-bar solved roll + implied chords + stamp badge (`★ PURE WALK` / `✓ FIRST TAKE` / `↻ WALKED IN` / `✗ WALKED OFF`).
- **Done Panel:**
  - Compact action row: **`▶ Hear it again`** · **`Share`** · **`Learn move: Tritone Sub ↗`**
  - **Next Walk Countdown Card:** `NEXT WALK IN` + tabular `04:18:52` (local midnight).
  - **Up Next on Today's Sheet Card:** Links back to the Reharm Daily hub / next unplayed sibling game (`Up next on today's sheet →`).

---

### Screen 7 — Help Sheet (`data-modal="help"`) & Mute Toggle
- **Mute Toggle (`#btn-mute`):** Always visible in header (`🔊` / `🔇`), persisted in `walk:v1:settings`. Includes subtle `"No sound? Check your device silent switch"` caption inside Help.
- **Help Sheet Contents:**
  1. **The Classic Recipe** (5 concise visual bullets: Root on 1, Chord tones on 2–3, Half-step approach on 4, Steps 1–5 st, Stay in the lit pitch window).
  2. **Pins & Approach Tags Legend:** `◆` Rosewood Pin (fixed), `●` Chalk Note (yours), `↘ SUB` (step down a half step from above), `↗ LEAD` (step up a half step from below).
  3. **Assists & Settings Toggles:**
     - **Chord-tone dots (`●`):** On by default (turn off before finishing Take 1 for `★ Pure walk`).
     - **High-contrast colours (`🟦/🟧`):** Swaps pass/fail hues and share emoji.
     - **Reduced motion:** Forces stepped playhead & zero shake.
  4. **Keyboard Shortcuts (Desktop):** `←/→` beat, `↑/↓` pitch, `Enter` place, `Backspace` clear, `Space` play bar.

---

## 3. Interactive State Matrix & Reduced-Motion Fallbacks

| Element | Default | Hover / Focus | Active / Pressed | Disabled | Reduced Motion (`prefers-reduced-motion`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Piano Key** | Raised `3px` lip | Subtle surface lift + `2px` magenta focus ring | `translateY(2px)`, flat lip, key-flash | Dimmed `0.45` (when outside window) | Instant background swap; no `translateY` bounce |
| **Roll Cell** | Asphalt cell | Subtle chalk hover outline | Magenta `2px` cursor frame + column tint | Pin cells non-editable (`cursor: default`) | Instant cursor move; no pulse ring |
| **Note Chip** | Chalk pill / Pin square | Focus ring on keyboard nav | Pop scale `1.08 → 1` on placement | Read-only in Solved / Done | Immediate opacity `1`; no scale bounce |
| **Barline Tag** | Concrete badge + arrow | Tooltip / aria-label | Green/Cobalt `✓` tick pop when satisfied | — | Instant colour + `✓` swap; no pop |
| **Playhead** | Hidden | — | Sweeping footprint column + beat highlight | — | Stepped highlight snapping beat-to-beat |
| **Rule Break** | — | — | `320ms` single horizontal stumble + `✗ RULE` pill | — | Instant `✗ RULE` border + badge; zero shake |
| **WALK IT CTA** | Magenta `3px` lip (`10/16`) | `#F0287B` lift | `translateY(2px)`, depressed lip | Muted concrete (`opacity: 0.5`) until `16/16` (or previewable in lab) | Instant colour shift; no scale press |
