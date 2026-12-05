# Handoff: WALK

## Goal
Ship WALK, the 5th Reharm Daily game: a daily walking-bass logic puzzle (4 bars, 16 beats, pins + SUB/LEAD tags, 3 takes) whose beat-4 approaches reveal implied tritone subs / °7s. Spec: docs/SPEC.md §4.

## Done
- c220b57 agy visual layer + engine spike (module map in CLAUDE.md).
- a3f6d91 playable UI: roll, keyboard, takes, hints, Walk it, solved / walked-off A/B / done, tutorial, modals, prefs.
- 123ecdb audio (Reharm Rhodes samples, bass, pulse).
- d0c59f4 UI on the redesigned design package (synced from main's uncommitted design/ + public/assets/): two-column studio ≥960px with inspector rail, stacked ≤959px, HTML stamp pills, pins show ◆+letter, HTML interval pills, smart rule flags, gap-accurate black keys, QWERTY/arrow/Enter/Space/Delete/Escape, colour-block share preview, bridge "N/5 today". Reviewed (/code-review medium, 5 fixes). 35 tests. Checked 1280x800, 820x800, 390x844, 360x640.
- GitHub repo itailiors/walk created (public); main and claude/next-steps-f78628 pushed (see git log).
- 9c18136 LAUNCH_EPOCH = 2026-12-04, regenerated golden snapshot.
- PR #1 merged claude/next-steps-f78628 into main (main's golden snapshot kept); GitHub Pages enabled, live at https://itailiors.github.io/walk/.

- 42b08d4 `daily:v1:walk` hub record + streak. 623d816 bridge links point at the live hub (#3).
- Reharm Daily hub entry live (repo itailiors/reharm-daily, commit 0c0c02d: games.ts entry, cover, `walk:` storage listener).
- LAUNCHED. Itai skipped the paper test on 2026-12-05 (planned date 2026-12-04 had passed); docs/PAPER_DAYS.md has no go/no-go and none is needed.

## In progress
- Nothing open for launch.

## Next 3 steps
1. PNG share card from og-share-card.svg.
2. Open every Reharm Lab `?move=<slug>&from=walk` link by hand (tritone-sub, diminished-pivot, backdoor-dominant, secondary-ii-v); the Lab's handling is unverified.
3. Phone check of audio and share on a real device; watch early plays for boredom (SPEC week-3 test).

## Decisions and why
- Day key never repeats yesterday's: keyIndexFor steps 3–4 through the 7 bass keys.
- Saturday (≤ 1 tag) only samples target lines with ≥ 3 distance-forced approaches.
- Greedy clue search caps tags at 3 (all 4 on Monday); prune pass removes redundant clues.
- Approach note that is a tone of the current chord is spelled as that tone; otherwise SUB = flat, LEAD = leading tone.
- Pure tier = solved on take 1, no hints, chord-tone dots off. Reloading a finished day shows the Done panel.
- QWERTY uses KeyboardEvent.code (physical keys): whites Z…/, blacks on the home row by white-key boundary (A = left edge). 18-row windows have 11 white keys; the 11th gets no shortcut.
- Black keys are placed in CSS (`--kb-f`, `data-edge`, `--kb-gap/--kb-half` per breakpoint in game.css), so resizes need no re-render.
- On phones, checked SUB/LEAD tags drop their arrow (word stays) so the bar-3 tag clears the right-aligned loop tag. Design deviation; revisit if agy objects.
- Space during the solve playback is ignored: stopping it would skip onDone and leave the game stuck.
- LAUNCH_EPOCH in src/engine/date.ts is 2026-12-04 (Fri, launch day); the golden snapshot starts there too. TAVDLE stays in the backlog.
- Paper days are written by a vitest file (scripts/*.paper.ts via vitest.paper.config.ts) because Node can't run the extensionless TS imports directly.
- GitHub Pages builds from main via .github/workflows/pages.yml (source: GitHub Actions, enabled 2026-12-02).

## Gotchas
- Golden snapshot: running vitest rewrites its line endings; `git checkout tests/__snapshots__` before committing.
- Pitch windows span 12–18 rows (the design docs say 12–17).
- The bundler moves tokens.css's Google Fonts @import below other rules, where browsers ignore it; index.html loads the fonts with a <link> instead.
- The design's button classes set display, beating the UA [hidden] rule; game.css forces `[hidden]{display:none!important}`.
- Engine `cellName` throws on illegal notes; the UI wraps it in `nameOf` (game.ts). Keep the wrapper.
- `?date=YYYY-MM-DD` previews any day; each date keeps its own localStorage state.
- Vite HMR can leave two game instances mounted after editing game.ts; reload before testing. Browser console keeps errors from earlier loads.
- Auto mode blocked `gh repo create` + `git push` for a new remote; Itai ran them by hand.
- agy's og-share-card is SVG only; export a PNG before launch.
