# WALK

Daily walking-bass logic puzzle (Reharm Daily family). Vite + vanilla TypeScript, no runtime deps.
Spec: `docs/SPEC.md` §4. Paper playtest: `npm run paper` writes `docs/PAPER_DAYS.md` (gitignored: it holds answers, never commit it).

## Layout
- `design/` + `public/assets/`: finished visual layer by agy (Direction C, Daylight Sidewalk). Don't restyle.
  `design/HANDOFF_FOR_LOGIC.md` lists every DOM/data-* hook the logic drives. `vite.config.ts` rewrites
  `../public/assets/` → `/assets/` in design CSS. `design/preview.html` stays a standalone reference.
- `src/engine/`: pure, deterministic engine (no DOM).
  - `rng.ts` (hashString + mulberry32, copied from STEPWISE), `date.ts` (local date key, puzzle number, `LAUNCH_EPOCH`)
  - `theory.ts` spelling + chords (MIDI 36 = C2), `templates.ts` weekday progressions and moves
  - `solver.ts` constraint model, cyclic DP count, enumeration, arc consistency, propagation order (hints)
  - `generator.ts` date → puzzle (target line + greedy clues + gates), `checker.ts` rule breaks per cell,
    `labels.ts` note names and the reharm reveal
- `src/ui/`: game controller on the design shell. `game.ts` (state, render, actions), `logic.ts` (pure: keys, tiers,
  share text; tested), `vfx.ts` (WalkVFXEngine port), `shell.ts` (markup), `storage.ts` (`walk:v1:*`), `game.css`
  (layout glue only: page framing, black-key `--kb-*` positions; the design CSS owns the ≥960px two-column studio
  and the ≤959px stacked layout). `?date=YYYY-MM-DD` previews any day.
- `src/audio/engine.ts`: Web Audio, no deps. Reharm sound: sampled Rhodes comp (public/assets/samples, CC BY, see CREDITS.md), triangle bass, kick/rim/hat.
- Golden snapshot pins the first 60 days. If a generator change breaks it, bump `GEN_VERSION` and
  version-gate the change; never just update the snapshot after launch.

## Definition of done
`npm run check` (typecheck + vitest + vite build) must pass. UI changes: look at 390x844.
