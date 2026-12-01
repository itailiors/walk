# Handoff: WALK

## Goal
Ship WALK, the 5th Reharm Daily game: a daily walking-bass logic puzzle (4 bars, 16 beats, pins + SUB/LEAD tags, 3 takes) whose beat-4 approaches reveal implied tritone subs / °7s. Spec: docs/SPEC.md §4.

## Done
- c220b57 agy visual layer (design/, public/assets/) + engine spike (src/engine). Module map in CLAUDE.md.
- a3f6d91 playable UI (src/ui) on the design shell: roll, keyboard, takes, hints, Walk it with rule flags, solved / walked-off A/B / done screens, tutorial, help + share modals, prefs, per-day state `walk:v1:day:<date>`. WalkVFXEngine ported to src/ui/vfx.ts. `npm run check` passes (31 tests). Looked at 390x844 and 360x640.
- docs/PAPER_DAYS.md: 7 generated days as blank grids for the paper playtest.

## In progress
- Go/no-go paper playtest by Itai (PAPER_DAYS.md). Nothing else is half done.

## Next 3 steps
1. Read Itai's paper-test notes; tune templates/clue counts if days feel like arithmetic or too easy (then `npm run paper`).
2. Audio: Web Audio bass pluck, EP comp from STEPWISE src/audio/synth.ts, ride; iOS audioSession unlock. Wire into `playLine`/`walkIt` in src/ui/game.ts (playhead is silent today; mute pref already stored).
3. `daily:v1:walk` record + streak (Done panel shows no streak yet), PNG share card, create itailiors/walk, Pages, hub entry, set LAUNCH_EPOCH.

## Decisions and why
- Day key never repeats yesterday's: keyIndexFor steps 3–4 through the 7 bass keys.
- Saturday (≤ 1 tag) only samples target lines with ≥ 3 distance-forced approaches.
- Greedy clue search caps tags at 3 (all 4 on Monday); prune pass removes redundant clues.
- An approach note that is a tone of the current bar's chord is spelled as that tone; otherwise SUB = flat, LEAD = leading tone.
- LAUNCH_EPOCH (src/engine/date.ts) is a placeholder, 2026-12-15; before it the UI labels the day "Preview".
- Pure tier = solved on take 1, no hints, chord-tone dots off. Reloading a finished day shows the Done panel (also for walked-off).
- design/preview.css is imported as-is; src/ui/game.css only sizes the shell to the screen and slots the bar-4 loop tag.

## Gotchas
- Golden snapshot (tests/__snapshots__) pins the first 60 days: never update it to make a generator change pass; bump GEN_VERSION and version-gate. Running vitest rewrites its line endings; `git checkout` it before committing.
- Engine `cellName`/`spellCell` throws on illegal notes (spelling mismatch); the UI wraps it in `nameOf` (game.ts). Keep that wrapper.
- `?date=YYYY-MM-DD` previews any day; each date keeps its own saved state in localStorage.
- Vite HMR can leave two game instances mounted after editing game.ts; reload before testing.
- Open questions for the paper test: Thu/Fri need as many clues as Wed/Sun (median 7); some Fridays (e.g. 2026-12-18) have only LEAD approaches, so the tritone sub shows only in the changes.
- agy's og-share-card is SVG only; export a PNG before launch.
- Reharm Lab's `?move=<slug>&from=walk` handling is unverified; open every slug by hand.
- Preview the design alone via the hub's `walk-design` entry at /design/preview.html.
