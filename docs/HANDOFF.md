# Handoff: WALK

## Goal
Ship WALK, the 5th Reharm Daily game: a daily walking-bass logic puzzle (4 bars, 16 beats, pins + SUB/LEAD tags, 3 takes) whose beat-4 approaches reveal implied tritone subs / °7s. Spec: docs/SPEC.md §4.

## Done
- c220b57 first commit:
  - agy visual layer (Direction C, Daylight Sidewalk): design/ + public/assets/, contract in design/HANDOFF_FOR_LOGIC.md. Reviewed at 390×844 and 360×640: fits, keys ≥ 45px, tag lane and ♭/♯ fonts fixed.
  - Engine spike in src/engine (see CLAUDE.md for the module map). npm run check: 26 tests pass + build.
  - 365-day stress: every day unique, guess-free, all gates, no fallback; median 3.8 ms, p99 18 ms.
  - docs/PAPER_DAYS.md: 7 generated days (Mon 14–Sun 20 Dec 2026) as blank grids, answers at the bottom.

## In progress
- Go/no-go paper playtest by Itai (PAPER_DAYS.md). Nothing else is half done.

## Next 3 steps
1. Read Itai's paper-test notes; tune templates/clue counts if days feel like arithmetic or too easy (then `npm run paper`).
2. UI (src/ui, src/main.ts) on design/preview.* following HANDOFF_FOR_LOGIC.md: roll, keyboard strip, takes, Walk it, hints (solver.propagationOrder), solved/walked-off/done screens, tutorial. Port WalkVFXEngine from design/preview.js.
3. Audio (Web Audio bass pluck, EP comp from STEPWISE src/audio/synth.ts, ride; iOS audioSession unlock), then the daily:v1:walk record + share card (spec "Data"), then create itailiors/walk, Pages, and the hub entry.

## Decisions and why
- Day key never repeats yesterday's: keyIndexFor steps 3–4 through the 7 bass keys, so gate (f) holds without recomputing yesterday.
- Saturday (≤ 1 tag) only samples target lines with ≥ 3 distance-forced approaches; otherwise it took up to 35 re-rolls.
- Greedy clue search caps tags at 3 (all 4 on Monday) so the lesson guard holds; prune pass then removes redundant clues; extra pins (Mon +2, Tue/Wed/Sun +1) avoid the featured bar.
- An approach note that is a tone of the current bar's chord is spelled as that chord tone (B♭ under B♭maj7); otherwise SUB = flat, LEAD = leading tone. Reveal shows "(X)" only when the bar itself is that dominant/°7.
- LAUNCH_EPOCH in src/engine/date.ts is 2026-12-04 (Fri, launch day, set 2026-12-01); the golden snapshot starts there too. TAVDLE stays in the backlog, not made.
- Paper days are written by a vitest file (scripts/*.paper.ts via vitest.paper.config.ts) because Node can't run the extensionless TS imports directly.

## Gotchas
- Golden snapshot (tests/__snapshots__) pins the first 60 days: after launch, never update it to make a generator change pass; bump GEN_VERSION and version-gate instead.
- Open questions for the paper test: Thu/Fri need as many clues as Wed/Sun (median 7), so the week barely gets harder until Saturday; some Fridays (e.g. 2026-12-18) have only LEAD approaches, so the tritone sub appears only in the changes, not the reveal.
- agy's og-share-card is SVG only; export a PNG before launch (social previews ignore SVG).
- Preview the design with the hub's `walk-design` launch entry (serves this repo root) at /design/preview.html; serving design/ alone 404s the assets.
- Reharm Lab's handling of `?move=<slug>&from=walk` is unverified; open every slug by hand before launch.
