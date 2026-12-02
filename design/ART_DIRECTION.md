# WALK — Art Direction & Style Bible

**Visual Theme:** *Daylight Sidewalk*  
**Tagline:** *"Four bars of changes. Walk a bass line through them."*  
**Platform:** Mobile-first web daily (`390×844` primary, `360×640` compact, desktop centered)  
**Target Stack:** Framework-agnostic HTML/CSS/SVG HUD + Canvas 2D VFX overlay (zero build dependencies in design layer)

---

## 1. Visual Metaphor & World Concept

WALK is **"the floor everyone stands on"**: an upright bass player's streetwise view of harmony in crisp afternoon light.

- **Poured Concrete Chrome (`#D8D5CD` / `#E6E3DC` / `#F4F2EC`):** Cool-warm city sidewalk slabs and expansion joints frame the outer interface. Deliberately distinct from the Hub's yellow parchment (`#F6E9C9`), STEPWISE's drafting paper (`#EFECE3`), REHARM's midnight (`#16181D`), MEND's dark oscilloscope bench, and CHORD TRENCH's abyssal navy (`#03070C`).
- **Recessed Asphalt Roll Slab (`#21201E`):** Set down inside a rosewood curb border (`inset 0 3px 10px rgba(0,0,0,0.58)`), the 16-beat piano roll reads like fresh sidewalk chalk drawn across dark street asphalt — giving outdoor-ready contrast for every pitch row, note capsule, and interval number.
- **Satin Rosewood Hardware (`#7A352C` / `#52241E`):** Echoing an upright bass fingerboard and bridge, rosewood frames the piano keybed, marks barlines (`#A8574B`), and anchors engraved fixed **pins**.
- **Street-Paint Magenta (`#E01B6D` / `#FF4D97`, ink `#B51256`):** One unmistakable pedestrian-signal accent. `#E01B6D` (`4.62:1` with `#FFFFFF`) powers primary `WALK IT` CTAs and solved Beat-4 chips; `#FF4D97` illuminates the continuous walk stroke and active cursor on `#21201E` asphalt; `--walk-magenta-ink` (`#B51256`, `>5.4:1`) handles small magenta links and pills on concrete/cards for WCAG AA compliance.

---

## 2. Texture & Depth Language

1. **Concrete Aggregate (`public/assets/textures/concrete-grain.svg`):** Subtle `120×120` seamless speckle at low opacity on the outer chrome so the concrete feels poured and tactile rather than flat SaaS grey.
2. **Asphalt Well (`public/assets/textures/asphalt-slab.svg`):** Fine warm-charcoal grain inside the recessed playfield so chalk notes (`#FAF8F4`) appear hand-rubbed onto mineral texture.
3. **Rosewood Keybed (`public/assets/textures/rosewood-grain.svg`):** Subtle horizontal woodgrain lines behind the tactile piano keys.
4. **Texture Restraint & Hairline Hardware:** Aggregate and woodgrain SVGs stay whisper-subtle (`0.04–0.14` opacity) so concrete reads like smooth architectural stone and asphalt reads velvety rather than speckled. Cards use `1px solid rgba(29,27,26,0.11)` hairline dividers and soft elevation (`--walk-shadow-card`), matching sibling Reharm Daily games.
5. **Reharm Lab Chip & Two-Column Desktop Studio (`≥ 960px`):** The post-solve **Learn Move** card wears the authentic Reharm Lab parchment & ink-blue pill (`#FBF3DF` fill, `#1E2A78` border/ink, `#A52213` red-pen CTA) per `ReharmLab-Dailys/design/bridge-spec.md §3`. On desktop (`1280×800`), the layout expands into a `1120px` two-column studio (Left Instrument Column + `320px` Right Inspector Rail) with zero page scroll.

---

## 3. Colour Psychology & State Language (Shape + Word Mandatory)

Colour is **never** the sole carrier of meaning. Every gameplay state pairs colour with a distinct **shape**, **glyph**, and/or **word**:

| State | Primary Token(s) | Required Shape + Word / Visual Treatment |
| :--- | :--- | :--- |
| **Idle** | `--walk-asphalt-well`, `--walk-chalk-muted` | Quiet asphalt grid; natural rows lightly tinted; `C` octave rows edged with rosewood tint. |
| **Editing / Selected Beat** | `--walk-magenta-glow` (`#FF4D97`), `--walk-magenta-well` | Highlighted beat column, `2px` glowing magenta cell cursor frame, active beat number bolded in footer, mini toolbar reads `BAR X · BEAT Y · CHORD`. |
| **Pinned Note** | `--walk-rosewood` (`#7A352C`), `--walk-rosewood-bevel` (`#E5B4A8`) | **Square inlaid badge** (`border-radius: 4px`) with bevel border and **diamond/gem glyph (`◆`)** + note pitch. Visually immovable. |
| **Player Note** | `--walk-chalk` (`#FAF8F4`), `--walk-ink` (`#1D1B1A`) | **Rounded chalk pill** (`border-radius: 999px`) displaying crisp tabular note name (`E2`, `B♭2`) without octave clutter inside the chip (`E`, `B♭`). |
| **Tag Pending** | `--walk-concrete-card`, `--walk-magenta` | Dedicated barline badge sitting in its own lane above the roll: **`↘ SUB`** or **`↗ LEAD`** (arrow + word). |
| **Tag Satisfied** | `--walk-pass` (`#1B8A4B`), `--walk-pass-surface` | Crisp checkmark prefix + arrow + word: **`✓ ↘ SUB`** or **`✓ ↗ LEAD`**. (High-contrast mode shifts to cobalt `#1D6FE2` + `✓`). |
| **Rule Broken** | `--walk-fail` (`#C82333`), `--walk-fail-surface` | Broken cell receives `2px` fail outline + shake/stumble once, paired with a floating or panel **shape + rule pill**: e.g. **`✗ LEAP 7 st`**, **`✗ NOT AN APPROACH`**, **`✗ NOT A CHORD TONE`**. |
| **Hint Reveal** | `--walk-hint` (`#D48806`), `--walk-hint-surface` | Amber-gold diamond/bulb pill **`💡 E♭2`** placed on the roll + 1-line propagation reason banner above the dock. |
| **Solved** | `--walk-magenta-glow` (`#FF4D97`), `--walk-magenta` (`#E01B6D`) | Continuous magenta stroke connects all 16 beats (plus dashed loop vector from beat 16 → beat 1); beat-by-beat footprints step across the roll; **implied-chord chips** (`B♭7`, `E♭7`, `C°7`, `(D♭)`) light up right-aligned above beat 4s; bespoke SVG result stamp (`★ PURE WALK` / `✓ FIRST TAKE` / `↻ WALKED IN`). |
| **Walked Off (Failed)** | `--walk-fail` (`#C82333`), `--walk-ink` | **`✗ WALKED OFF`** dashed stamp; A/B toggle comparing **`Your last take`** (broken cells labelled with `✗ RULE`) vs **`The right walk`** (clean magenta solution). |
| **Done / Locked** | `--walk-concrete-surface`, `--walk-ink-muted` | Bridge strip shows `WALK done`; read-only solved board; action area holds `Hear it again`, `Share`, `Learn move ↗`, local-midnight countdown, and `Up next on today's sheet`. |

---

## 4. Typography Hierarchy & Musical Accidental Rules

All fonts are imported in `design/tokens.css`:

1. **Display & Title — `Syne` (700, 800)**  
   Wide, architectural display geometry echoing sidewalk brass plaques and Blue Note poster headings. Used for screen titles, stamp text, and modal headings.
2. **Chord Symbols — `Space Grotesk` (600, 700)**  
   High-legibility geometric sans with open apertures so `Cmaj7`, `A7`, `Dm7`, and `D♭7` never crowd at `390px` or `360px`.
   - **Chord Anatomy Markup**:
     - Root letter (`C`, `A`, `D`): `1em`, `font-weight: 700`
     - Accidental (`♭`, `♯`): `.walk-acc` span (`0.78em`, lifted `0.14em`)
     - Quality (`maj7`, `7`, `m7`): `0.68em`, `font-weight: 600`, `opacity: 0.78`
3. **Notes, Intervals & Countdown — `IBM Plex Mono` (500, 600, 700)**  
   Always paired with `font-variant-numeric: tabular-nums;` for pitch labels (`D♭3` → `B♭1`), interval badges (`1`–`5`), beat numbers, key labels, and the midnight countdown (`04:18:52`).
4. **Body & Controls — `Plus Jakarta Sans` (400, 500, 600, 700)**  
   Clean UI copy, tutorial prompts, help sheet rules, and bridge strip labels.
5. **True `♭` (U+266D) and `♯` (U+266F) Glyph Guarantee**:  
   Standard monospace/display faces (including `IBM Plex Mono`, `Space Grotesk`, and Windows `Consolas`) often lack `U+266D`/`U+266F`, causing fallback to a Cyrillic `"ь"`-like glyph. Therefore:
   - `tokens.css` imports **`Noto Sans Symbols 2`** + **`Noto Music`** AND defines a `unicode-range: U+266D-266F` `@font-face` (`WalkAccidental`).
   - Every `♭` and `♯` across the chord row, pitch axis, piano keys, note chips, hints, and share modal is wrapped in `<span class="walk-acc">` (`font-family: var(--walk-font-music); font-weight: 400;`), guaranteeing true musical accidentals everywhere.

---

## 5. Spacing Grid, Elevation & Iconography

- **Spacing Grid:** `4px` micro-unit (`--walk-sp-1`) and `8px` layout rhythm (`--walk-sp-2` through `--walk-sp-8`).
- **Z-Index Stack:**
  - `1` (`--walk-z-base`): Concrete chrome & recessed asphalt well
  - `10` (`--walk-z-grid`): Pitch row bands, beat dashed columns, rosewood barlines
  - `20` (`--walk-z-svg`): Connecting path polyline, solved magenta stroke, neutral interval pills
  - `30` (`--walk-z-notes`): Chalk player notes, rosewood pin markers, broken/hint badges
  - `40` (`--walk-z-vfx`): Canvas 2D VFX overlay (`pointer-events: none`) & footprint playhead
  - `50` (`--walk-z-tags`): Dedicated barline tag lane (`↘ SUB` / `↗ LEAD`) & chord row chips
  - `60` (`--walk-z-hud`): Header, mini toolbar, rosewood keyboard, bottom dock
  - `80` (`--walk-z-modal`): First-run tutorial, Share card modal, Help modal
  - `100` (`--walk-z-toast`): Clipboard / hint status toast
- **Iconography Rules:** All HUD icons live in `public/assets/svg/icons.svg` on a `24×24` grid with `stroke-width: 2.1`, `stroke-linecap: round`, `stroke-linejoin: round`, inheriting `currentColor`. Result stamps (`stamps.svg`) and barline/pin artwork (`tags.svg`) share the exact concrete/rosewood/magenta palette.
- **High-Contrast Mode (`[data-contrast="high"]`):** Swaps pass green (`#1B8A4B`) → cobalt blue (`#1D6FE2`) and fail red (`#C82333`) → safety orange (`#D95f02`), matching the `🟦`/`🟧` share-grid squares.
- **Reduced Motion (`prefers-reduced-motion: reduce` / `[data-reduced-motion="true"]`):** Playhead becomes a crisp stepped column highlight (no slide), notes appear cleanly without chalk bounce, solved line renders immediately without stroke-draw animation, and rule-broken stumbles use a static red/orange frame without horizontal shake.
