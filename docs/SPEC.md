# WALK: a bass line that reharms itself

Tags: **[V]** verified in a cited URL or repo file (as captured in the research notes; "search summary" = the page itself was not read) · **[H]** checked by hand in this report · **[M]** measured with a throwaway simulation (Node 24, desktop PC, 2026-12-01) · **[I]** inference or design judgment.

## 1. Executive summary

**Pick: WALK.** Four bars of chord changes; the player writes a walking bass line, one note per beat (16 cells), using the classic recipe: root on 1, chord tones on 2–3, a half-step approach into the next bar's root on 4.
**Why:** no live or planned game teaches bass-line construction. MEND's bass lane only accepts the root [V]. WALK also adds a new interaction (a piano-roll logic grid), is fully playable muted, and its generator is cheap and provable (< 1 ms/day measured [M]).
**Reharm tie (the reason it belongs on this hub):** every beat-4 approach is a reharm in miniature. A half step *above* the target is the root of its tritone sub; a half step *below* is the root of its leading-tone °7, which is a rootless V7♭9 [V: OMT2, chordistry]. Each day features one named move (VI7, passing °7, backdoor, ♭II7, chromatic mediant). The solved screen replays your line with the implied subs comped in.
**Correction to the notes:** their WALK design (pitch clues only, approach cells never clued, unique answer) does not generalize. In 94–100% of simulated days the line only becomes unique once a beat-4 pitch is pinned, which gives the lesson away [M]. The fix is a new clue type, the **SUB / LEAD approach tag**. It gives 100% unique, guess-free days with a median of 7 clues [M].
**Main risk:** solving feels like semitone arithmetic rather than music. Mitigations: pins chosen for musical lines, audio previews on every tap, the reharm reveal, and a paper playtest before any UI work.
**Verdict:** WALK beats "more modes for an existing game", but narrowly. That holds only if TAVDLE does not become a line-deduction game. One extension is not optional either way: **REHARM's 33-melody bank starts repeating on about 2026-12-28** [I from V]. Grow that bank first (about 1 day), then build WALK (about 2 weeks).

## 2. Ranked candidates

Fun/novelty and build cost are [I]: S ≈ 1 week, M ≈ 2 weeks, L ≈ 3+ weeks on the existing stack. State-space and runtime figures come from the notes [H], except WALK's, which are [M].

| # | Name | Skill | Interaction | Failure mode | Generator / validator | Scoring | Mute path | Fun / novelty | Build | Overlap: live | Overlap: planned |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **WALK** | Walking bass that outlines changes; approach notes as implied subs | 16-beat piano roll plus keyboard strip; pins and SUB/LEAD tags as clues | Approach that doesn't land a half step into the next root; leap > 4th; wrong octave traps you | Template + key + window → sample a musical target → greedy clues (pins on beats 1–3, tags on barlines) until the cyclic DP count is 1; arc-consistency check that no guessing is needed. Median 7 clues, 0.5–0.9 ms/day [M] | Takes used (1–3) + hints; fail after 3 takes | Full: roll, chord-tone dots, tags; audio is the payoff | 8 / 9 | M | Low: STEPWISE (both cap step size, but WALK has no par); MEND bass = root only | **Medium: TAVDLE** ("melody deduction", rules unknown); BARLINE low |
| 2 | FITS | Melody note vs chord: chord tone / tension / avoid note | Assign 5–6 chord tiles under melody notes, one tile locked | Avoid-note crunch (F over Cmaj7, C over G7) | Enumerate 5!–6! permutations; lock tiles until unique; diversity filter; skip contested pairs (13 on ii-7) | Lives or "max colour" par | Full: keyboard strip shows the half-step clash | 7 / 8 | S–M | **Medium: REHARM** (chords under a melody) | Low |
| 3 | SLASH | Inversions make the bass walk by step | Tap a chord tile to rotate its inversion until the bass matches today's contour | Bass note not in chord; contour break | 3⁸–4¹⁰ brute force or a 160-transition DP; lock a tile or score fewest inversions | Taps vs par | Full | 6 / 7 | S | **Medium: STEPWISE** (step limits, par) | None |
| 4 | DOORS | Dominant families into a tonic (V7, subV7, ♭VII7, vii°7) | Place door tiles between tonic stations to meet a bass constraint | Resolving a sub the wrong way | 4⁶ = 4,096 combos, filter for exactly one | Binary + lives | Full | 6 / 6 | M | **High: REHARM** (its Lab moves) | None |
| 5 | GUIDE | 3rd/7th guide-tone line | Draw one line through 3rds/7ths, moves ≤ 2 st | Landing on root or 5th; leap | DP over 8 × 4 cells, unique minimum | Semitones vs par | Full | 6 / 5 | S | **High: STEPWISE** (smoothest path, golf) | Low: TAVDLE |
| 6 | STACKS | Upper-structure triads over dominants | Match 5 triads to 5 shells with requested tensions | Triad adds 11 or ♮9 where ♭9 was asked | 5! = 120, lock until unique | Binary + lives | Full | 5 / 7 | S | Low (niche, hard for non-musicians) | Low: QUARTET |
| 7 | PASSING | Passing °7 (only 3 dim7 sets exist) | Fill whole-step bass gaps with one of 3 °7 tiles | °7 without the target's leading tone | ≤ 3⁶ = 729 | Binary | Full | 5 / 6 | S | Medium: STEPWISE links Diminished Pivot | None |
| 8 | AXIS | Major-third cycles, tritone axis | Spin a 12-key dial, hop by dominants | Picking the tritone-off dominant | BFS over 12 keys | Hops vs par | Full | 5 / 6 | M | Medium: REHARM chromatic mediant | None |
| 9 | SCALES | Chord-scale choice | Pick a mode per chord | Wrong mode on a borrowed chord | Small, but the right answer is contested | Binary | Full | 3 / 4 | S | Low (quiz) | None |
| 10 | BORROW | Spot modal interchange | Tag borrowed chords | Missing ♭VI/♭VII/iv | Trivial | Binary | Full | 3 / 3 | S | High: REHARM | Medium: QUARTET |
| 11 | ROMAN EAR | Functional ear (numerals by ear) | Hear a loop, label it | vi vs IV | Easy | Binary | **None** | 4 / 3 | S | High: MEND cadence lane | **High: QUARTET** |

**Why only rows 1–3 are puzzles [I]:** their constraints interact. In WALK a beat depends on both neighbours, and beat 4 depends on the next bar. In FITS each tile is used once. In SLASH each inversion limits the next bass step. Rows 9–11 have independent per-item answers, which makes them quizzes. Rows 4–8 are better as weekly modes of REHARM or STEPWISE than as new games.

## 3. Research findings

### Daily-game lessons that shape the spec

- **Retention.** Wordle was built as a once-a-day, three-minute habit modelled on NYT's daily games, and the limit created a social scarcity Wardle had not planned ([Game Developer, GDC 2022](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)) [V].
  - NYT reportedly finds that a broken streak does not stop players ([CNN](https://edition.cnn.com/2024/03/14/us/wordle-new-york-times-cec), search summary).
  - Duolingo's retention PM says loss aversion kicks in around day 7, and that two streak freezes beat three ([Lenny's Podcast transcript](https://github.com/ChatPRD/lennys-podcast-transcripts/blob/main/episodes/jackson-shuttleworth/transcript.md)) [V, secondhand percentages excluded].
  - Waffle's most requested feature was moving stats to a new phone ([hey.gg](https://www.hey.gg/blog/wafflegame)) [V]. Interval Game already offers an import/export progress code ([intervalgame.com](https://intervalgame.com/)) [V].
  - So for a localStorage-only hub, WALK's streak should be a bonus rather than the core loop, and an export code is worth adding later [I].
- **Share.** The emoji grid shows the *process* without spoiling the answer and reads as a club signal. Wardle left the URL out on purpose ([Game Developer](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)) [V]. Sharing moved to private group chats ([Slate, Sept 2022](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)) [V]. This hub's blind playtest flagged missing URLs as a defect (HUB docs/playtests/2026-11-27-gemini-blind.md) [V], so WALK's own card ends with the full https URL.
- **Weekly curve.** NYT's crossword runs easiest on Monday to hardest on Saturday; Sunday is bigger but pitched around Wednesday/Thursday difficulty ([Wikipedia](https://en.wikipedia.org/wiki/The_New_York_Times_crossword)) [V]. WALK copies this curve.
- **Fairness.**
  - Wordle's answers were curated to familiar words. Later removals desynced cached copies and broke score comparison ([Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle), [Slate](https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html)) [V]. For a procedural daily this means **a published day must never change**: version the generator and keep a golden test for the first N dates [I].
  - Most successful dailies are generated-then-curated: Waffle runs an algorithm with a human check ([hey.gg](https://www.hey.gg/blog/wafflegame)), and Connections is hand-built ([Slate, 2024](https://slate.com/life/2024/07/connections-nyt-today-wordle-wyna-liu.html)) [V]. WALK gets a CI "next 60 days" review sheet and a date-override table [I].
- **Failure.** Waffle grades by swaps left, and players chase the five-star result ([hey.gg](https://www.hey.gg/blog/wafflegame)) [V]. Opus Magnum shows percentile histograms ([Game Developer](https://www.gamedeveloper.com/business/road-to-the-igf-zachtronics-i-opus-magnum-i-)) [V]. Without a backend, a graded result (takes used) plus a computed par is the closest substitute [I].
- **Why clones died.**
  - Heardle closed in May 2023 under Spotify, and licensing is the commonly cited fragility ([Rolling Stone](https://www.rollingstone.com/music/music-news/spotify-shut-down-wordle-music-game-heardle-1234715302/); licensing claim single-source: [musicianle](https://musicianle.com/heardle)).
  - Engadget called Costcodle "mostly empty calories" ([Engadget](https://www.engadget.com/gaming/best-online-games-puzzles-120059484.html), search summary).
  - NYT enforced its trademark against "-dle" lookalikes ([Wikipedia: Wordle](https://en.wikipedia.org/wiki/Wordle)) [V].
  - Implications: synthesized audio only; a real "aha" rather than a reskin; and **note that the planned name TAVDLE carries the "-dle" suffix** [I].

### Music-learning gaps

- **Crowded:** chord and interval ID by ear; "spell the chord" Chordles (Hooktheory, Nate May, Synthase and others); Roman-numeral progression ID (Chord Crush, Functioneer, Prog Rock, Guess the Chords) ([Hooktheory Chordle](https://www.hooktheory.com/chordle), [Chord Crush](https://www.hooktheory.com/chord-crush), [earonman](https://www.earonman.com/features/functioneer), [musicminigames](https://musicminigames.com/)) [V].
- **Not differentiators:** daily + streak + share is already standard in Interval Game and Music Mini Games [V].
- **Probably open:** walking bass, voice leading and reharm *choice* appear only as ear-ID labels inside paid trainers, never as a daily puzzle. No voice-leading game turned up on itch.io ([Chord Fusion search](https://markwainwright.itch.io/chord-fusion)). This is based on absence in the searches, and **no per-skill search was run for walking-bass apps** [I, gap].
- **Mute-first is the clearest open niche [I].** A logic-first, mute-playable music daily looks uncontested. It also avoids iOS silent-switch and Android latency problems ([nattog.dev](https://nattog.dev/blog/web-audio-ios-unmute), [Chromium issue](https://issues.chromium.org/issues/40103372)) [V].

### Prior art for the top 3

| Concept | What exists | What it does badly | Our angle |
|---|---|---|---|
| WALK | Walking-bass recipe taught as text lessons ([LearnJazzStandards](https://www.learnjazzstandards.com/blog/learning-jazz/bass/write-walking-bass-line/), [FreeJazzLessons](https://www.freejazzlessons.com/walking-bass-line/), [Wheat's BassBook](https://wheatsbassbook.com/chapter_select.php?chapter=016)) [V]. No daily game found (absence only) | Static: no feedback loop, no puzzle, no "why this note" | A checkable daily with a unique answer, an ear payoff, and a reharm reveal that names what each approach note implies |
| FITS | Chord Crush: fill missing chords of real songs by ear; 5 free puzzles a day, $49–79/yr ([Chord Crush](https://www.hooktheory.com/chord-crush)) [V]. Berklee tension rules exist only in books ([Berklee Today](https://college.berklee.edu/berklee-today-55)) [V] | Audio-dependent, paywalled, function-ID rather than melody-to-chord colour | A closed assignment puzzle that is mute-playable and teaches avoid notes |
| SLASH | Hooktheory's progression index lists a "stepwise descending bass" family ([Hooktheory](https://www.hooktheory.com/theorytab/popular-chord-progressions)) [V]. No inversion puzzle found | Reference data, not play | Rotate-a-tile puzzle; best shipped as a STEPWISE twist |

## 4. Spec: WALK

**Pitch:** "Four bars of changes. Walk a bass line through them, one note per beat."

**Daily loop (6 steps)**
1. Read today's changes and the move of the day, e.g. "Fri · Tritone sub".
2. Select a beat on the roll and tap a key; pins and tags are already placed.
3. Optionally preview: each tap plays the note over the bar's chord.
4. Tap **Walk it** to check the rules. You have 3 takes.
5. Solved: hear your walk, then the reharm reveal with the implied subs comped in.
6. Share, open Learn move, or go to the next game on today's sheet.

### Core mechanic and rules

The rules shown to the player are the classic recipe, which sources present as starting heuristics rather than laws [V: LearnJazzStandards, FreeJazzLessons]. In-game copy says "the classic recipe", not "the rule".

1. Beat 1 plays the chord's **root**.
2. Beats 2–3 play **chord tones** (1-3-5-7).
3. Beat 4 plays a **half step from the next bar's root**. Bar 4 leads back into bar 1, because the line loops.
   - A **SUB** tag on a barline means the approach comes from above.
   - A **LEAD** tag means it comes from below.
4. Every move is **1–5 semitones**: no repeated notes, nothing wider than a 4th.
5. Stay inside the lit range (the window).

The clues are **pins** (fixed pitches, only ever on beats 1–3) and **tags**. Beat-4 pitches are never pinned, so the approach lesson always stays with the player.

**Theory behind the tags** [V + H]: for a target root T, the note T+1 is the root of the tritone sub of T's dominant, since (T+7)+6 = T+13 ≡ T+1. A tritone sub resolves down a half step ([OMT2 6.6](https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.06%3A_Substitutions)). The note T−1 is the root of vii°7/T, which is the rootless V7♭9 of T: C♯°7 = A7♭9 without its root = V/ii ([chordistry](https://chordistry.gock.net/learn/diminished-passing-chords)).

**Note spelling:** SUB approaches are spelled flat (E♭ into D); LEAD approaches are spelled as leading tones (C♯ into D). This also fixes the D#/G# spelling complaint from the playtest [V: HUB playtests md].

**Win / lose.** A take is checked only when all 16 cells are filled. Because every day has exactly one legal line (validator below), "passes all rules" and "is the answer" are the same thing. A failed take therefore always flags at least one named rule break on a specific cell, e.g. "LEAP 7 st" or "NOT AN APPROACH". No feedback ever says "doesn't match the answer". After three failed takes the day ends as **Walked off**: the correct line is revealed and played A/B against your last take, and the day is still recorded as done.

**Scoring.** Score = takes used (1–3; lower is better), or null when walked off.

| Tier | Glyph |
|---|---|
| First take, no hints, assists off ("Pure walk") | ★ |
| First take | ✓ |
| Second or third take | ↻ |
| Walked off | ✗ |

Par is implicit: one take with zero hints. WALK deliberately has no semitone golf. The golf objective ties often (the notes' 2-bar example has two different minimal lines at 16 st, re-checked [M]) and would duplicate STEPWISE.

**Hints and assists.**
- **Chord-tone dots** on the keyboard: on by default and free. Turning them off is what earns the Pure stamp, mirroring MEND's Golden Ears [V].
- **Next step:** up to 3 per day. Reveals the next cell in propagation order with a one-line reason, e.g. "E♭2: D♭2 would be a 6-semitone leap from G2". Each hint shows as 💡 in the share; hints never cost a take.
- **No live red flags before Walk it.** Interval numbers between filled neighbours are shown in neutral ink [I; listed in decisions].

**Learn move.** The record's `labMove` is the day's featured move (table below) and links to `https://itailiors.github.io/reharm-lab/?move=<slug>&from=walk`, following the pattern MEND uses (MEND src/game/daily.ts:83-85) [V]. **The Lab's handling of `move` is unverified:** its source was not found locally [V gap]. Open every slug by hand before launch.

### Generator and validator

**Inputs:** `dateKey` (local YYYY-MM-DD).
- `seed = hashString('walk:' + dateKey)` with FNV-1a plus the fmix32 finaliser, copied from STEPWISE src/engine/daily.ts:11-38. Its comment explains that raw FNV gave correlated daily picks [V].
- `rng = mulberry32(seed)`.
- The weekday is computed from the parsed Y/M/D using UTC math, never `new Date(dateKey)` in local time [I].

**Steps:**
1. **Template.** Pick from the weekday pool (table below). Reject if the template and key both match yesterday's puzzle (yesterday is recomputed with the same pure function).
2. **Key.** Weighted toward bass-friendly keys (F, B♭, E♭, C, G, A♭, D).
3. **Window.** Low note A1–E2 (MIDI 33–40), width 12–17 semitones. All roots always fit.
4. **Target line.** Enumerate every legal line (the space was 750–2,640 lines per template with no clues [M]). Score each for musicality: contour turns, range used, no root-repeat on beat 3. Sample from the top band.
5. **Clues.** Greedy: try every unused pin (beats 1–3 of the target) and every tag (the target's approach direction). Keep the clue that cuts the cyclic DP solution count the most. Stop when the count is 1.
6. **Weekday adjustments:** see the curve table.

**Validator gates.** A day must pass every gate, otherwise the generator re-rolls (budget 200 tries, then falls back to a Monday-style day with extra clues, so it always ships a puzzle):

| Gate | Requirement |
|---|---|
| (a) Unique | DP count = 1 |
| (b) No guessing | Arc consistency on the cycle reduces every cell to a single value. Measured 100% [M] |
| (c) Lesson guard | At least 1 approach cell is untagged yet forced (Monday exempt). Measured median: 2 untagged approaches [M] |
| (d) Featured-move bar | Has ≥ 2 player-entered cells, and its incoming approach is player-entered |
| (e) Clue band | Clue count falls within the weekday band |
| (f) No repeat | Template + key differ from yesterday |

**Runtime:** 0.5–0.9 ms per day including full enumeration, over 2,000–3,000 simulated days [M]. Allowing roughly 10× for phones keeps even a full 200-try budget well under 0.5 s [I]. The test suite should assert p99 < 50 ms per day on CI.

**What the simulation found** [M] (3,000 seeded days, 6 templates):
- **Pins only** (the notes' design): 94–100% of days need a pinned beat-4 pitch to become unique, which gives the answer away.
- **Pins + SUB/LEAD tags:** 100% unique; median 5 pins + 2 tags; every unclued cell forced by propagation.
- **Saturday's "≤ 1 tag" condition** holds for 15–47% of random targets, depending on template. Re-rolling the target is cheap.

**Mon→Sun curve** (template pools are examples, and each template must pass the 365-day sim before shipping):

| Day | Featured move · template examples | Clues | Tags | Window | labMove |
|---|---|---|---|---|---|
| Mon | Approach notes · I–vi–ii–V, ii–V–I–vi | minimum + 2 pins | all 4 shown | 16–17 st | null (or tritone-sub; decide) |
| Tue | Secondary dominant · I–VI7–ii–V, iii–VI7–ii–V | minimum + 1 | as needed | 15–17 | secondary-ii-v |
| Wed | Passing °7 · I–♯I°7–ii–V | minimum + 1 | as needed | 14–16 | diminished-pivot |
| Thu | Backdoor · I–iv7–♭VII7–I | minimum | as needed | 13–15 | backdoor-dominant |
| Fri | Tritone sub · I–VI7–ii–♭II7, ii–♭II7–I–I | minimum | as needed | 13–15 | tritone-sub |
| Sat | Hardest knobs on a Thu/Fri template | minimum | ≤ 1 (re-roll target) | 12–14 | that template's move |
| Sun | Chromatic mediant · I–♭III7–♭VImaj7–♭II7 | minimum + 1 | as needed | 14–16 | chromatic-mediant |

Later knobs, not in v1: two chords per bar (root on 1 and 3, approaches on 2 and 4) for "Rhythm changes" Sundays. This variant has **not been simulated** [gap].

### Worked examples (re-checked)

**Notes' 2-bar example, correct as written [H + M].**
- **Puzzle:** Dm7 | G7 | (looping); window D2–D3; pins on bar 1 beat 3 = D2 and bar 2 beat 3 = D2.
- **Solution:** D2 F2 D2 F♯2 | G2 F2 D2 E♭2 |, with intervals 3, 3, 4, 1 | 2, 3, 1, 1.
- **Approaches:** F♯2 leads up a half step into G2. **The last bar's approach, E♭2, leads down a half step into bar 1's D2 downbeat**, closing the loop.
- **Counts:** 20 legal lines without clues; exactly 1 with the two pins.
- **The flaw is in the generalization, not the example.** Both approach directions were forced by distance alone: A♭2 is a tritone (6 st) from D2, and C♯3 is 11 st away. With random targets that is rare (see the sim above).

**4-bar Friday example (generated, then solved by hand) [H + M: unique, count = 1].**
- **Changes:** Cmaj7 | A7 | Dm7 | D♭7 | (looping).
- **Window:** B♭1–D♭3 (MIDI 34–49).
- **Clues** (only 3; a Saturday-hard day): pin bar 2 beat 3 = **G2**; pin bar 4 beat 3 = **F2**; tag **SUB** on the bar 1→2 barline.

Deduction, in order (each step is forced):
1. Bar 2 beat 1 = A2. It is the only A in the window.
2. The SUB tag puts bar 1 beat 4 a half step above A2 → **B♭2**.
3. Bar 2 beat 2 must be an A7 tone within 1–5 st of both A2 and G2, and different from both. **E2** works (5 and 3); D♭3 is 6 from G2. → **E2**.
4. Bar 2 beat 4 approaches D2 (the only D in the window). D♭2 is 6 from G2, so it is **E♭2** (4 from G2, 1 into D2). This approach was forced by a tritone, not by a tag.
5. Bar 4 beat 4 approaches C. From pinned F2: B1 = 6 ✗, B2 = 6 ✗, D♭3 = 8 ✗, **D♭2** = 4 ✓. That forces bar 1 beat 1 = **C2**, since C3 is 11 away from D♭2.
6. Bar 1 beats 2–3 sit between C2 and B♭2. B1 dead-ends, so beat 2 = **E2**. Beat 3 must reach B♭2 within 5 → **G2** (B2 and C3 are too far from E2).
7. Bar 4 beat 1: if D♭2, no D♭7 tone lies within 5 of both D♭2 and F2 (B1 is 6 from F2; A♭2 is 7 from D♭2). So it is **D♭3**. Bar 4 beat 2 = **A♭2**, since B2 is 6 from F2.
8. Bar 3 beat 4 approaches D♭3 → **C3**: a LEAD approach, and D3 is out of the window.
9. Bar 3 beat 3 must be within 5 of C3 → **A2**. Beat 2 must be within 5 of D2 and A2 → **F2**.

| Bar | Chord | Beat 1 | Beat 2 | Beat 3 | Beat 4 | Moves into next note (st) |
|---|---|---|---|---|---|---|
| 1 | Cmaj7 | C2 | E2 | G2 | B♭2 | 4, 3, 3, 1 |
| 2 | A7 | A2 | E2 | G2 | E♭2 | 5, 3, 4, 1 |
| 3 | Dm7 | D2 | F2 | A2 | C3 | 3, 4, 3, 1 |
| 4 | D♭7 | D♭3 | A♭2 | F2 | D♭2 | 5, 3, 4, 1 (D♭2 → C2 closes the loop) |

All 16 notes sit within B♭1–D♭3; the lowest is C2 and the highest D♭3.

**Reharm reveal** (implied chords on each beat 4, all [H]): Cmaj7 · · **B♭7** | A7 · · **E♭7** | Dm7 · · **C°7** | D♭7 · · (D♭) |.
- B♭7 is the sub of E7 (V/vi) going into A7.
- E♭7 is the sub of A7 going into Dm7, so the bar literally tritone-subs itself on beat 4.
- C°7 = rootless A♭7♭9 (V of D♭) going into D♭7.
- The D♭7 bar is the day's own tritone sub, resolving down a half step into C. That is the Friday lesson.

**FITS and SLASH examples (runner-ups) re-checked [H]:** both are correct as given in the notes.
- FITS: the solution with the Fmaj7 lock is unique. Without the lock there are 3 solutions, or 4 if Dm7's contested 13 is accepted. The notes said 3.
- SLASH: unique with chord 1 locked (par = 3 taps); 2 solutions without the lock.

### Audio design

- **Engine:** raw Web Audio with no runtime dependencies, like STEPWISE/TRENCH (REHARM chose vanilla code for bundle size) [V].
- **Voices:**
  - Bass pluck: triangle + saw through a lowpass envelope, with an added 2nd harmonic so phone speakers carry pitches below about 150 Hz [I].
  - Soft FM electric-piano comp: copy STEPWISE src/audio/synth.ts.
  - Synthesized ride: noise burst through a bandpass, swung "spang-a-lang".
- **What plays when:**
  - Tapping a key plays that note over the bar's chord, held quietly, so approach tension and chord-tone rest are heard.
  - "Hear bar" plays one bar with your notes (empty beats rest).
  - "Walk it" plays the whole take at about 132 bpm, then checks it; broken cells flash on their beat.
  - Solved: two loops. The second adds the implied beat-4 chords, highlighted (the reharm reveal).
  - Walked off: your take, then the right walk (A/B).
- **iOS silent switch:** set `navigator.audioSession.type = 'playback'` on iOS 17+. Older versions fall back to a looping silent `<audio>` unlock (STEPWISE synth.ts:7-10; REHARM/MEND makeSilentWavDataUri) [V; [nattog.dev](https://nattog.dev/blog/web-audio-ios-unmute), [bugnet](https://bugnet.io/blog/how-to-fix-ios-web-game-audio-muted-by-the-silent-switch)]. The switch state cannot be read, so show a "No sound? Check the silent switch" link [V].
- **First gesture:** audio starts on the first user gesture ([abratabia](https://abratabia.com/web-game-audio/)) [V].
- **Mute-safe fallback:** every piece of information is visual, and a muted playhead sweeps the roll. The mute toggle is saved in `walk:v1:settings`. No timing input exists, so Android latency is irrelevant (unlike BARLINE) [I].

### Data

- **Own keys:**
  - `walk:v1:state:<dateKey>`: cells, takes, hints, assist flags.
  - `walk:v1:stats`: map of dateKey → result, used for the streak.
  - `walk:v1:settings`: muted, chordDots, highContrast.
  - `walk:v1:meta`: seenHowTo, genVersion.
- **Hub record key:** `daily:v1:walk`. Optionally add `walk:` to the hub storage listener (HUB src/main.ts:522); the `daily:v1:` prefix already triggers a refresh [V].

Done (all contract fields, HUB src/types.ts:45-61) [V]:
```json
{
  "v": 1,
  "gameId": "walk",
  "dateKey": "2026-12-18",
  "puzzleNo": 4,
  "status": "done",
  "score": 1,
  "scoreLabel": "1st take · 0 hints",
  "tierIcon": "★",
  "streak": 4,
  "bestScore": 1,
  "playedCount": 4,
  "progressLabel": "16/16 beats",
  "shareText": "👣 WALK: 1st take · 0 hints ★",
  "labMove": { "slug": "tritone-sub", "label": "Tritone Sub" },
  "updatedAt": 1797624000000
}
```

In progress: `"status": "in_progress"`, `"score": null`, `"scoreLabel": "9/16 beats · take 1"`, `"progressLabel": "9/16 beats"`, `"labMove": null`, no shareText.

Walked off: `"status": "done"`, `"score": null`, `"scoreLabel": "Walked off · 3 takes"`, `"tierIcon": "✗"`, `"shareText": "👣 WALK: ✗ walked off"`.

**Record rules:**
- **Headline first:** the hub's compact share takes the first token before " · " (HUB src/lib/share.ts:28-34) [V], so the headline word comes first.
- **Write policy:** copy `shouldReplace` from MEND/STEPWISE. Done always overwrites, a done day never regresses, zero moves writes 'new'. Wrap every write in try/catch [V].
- **Size:** keep the record under 2 KB [V].
- **Epoch:** puzzleNo uses WALK's own `epoch`, which is the launch date (2026-12-15 above is only an example).

**Own share card** (spoiler-free: shows which bar broke, never which notes):
```
👣 WALK #4 · Fri · Tritone sub
Take 1 🟩🟥🟩🟩
Take 2 🟩🟩🟩🟩
2nd take · 💡1
https://itailiors.github.io/walk/
```

### Tutorial (under 20 s)

A ghost one-bar walk (Cmaj7 → Dm7) opens automatically on first visit (`walk:v1:meta.seenHowTo`) and can be skipped.
1. "Beat 1 = root": tap C.
2. "Beats 2–3 = chord tones": the dots light E and G; tap them.
3. "Beat 4 steps a half step into the next root": the SUB tag points down; tap E♭.

The bar then plays. That is 4 taps in about 15 s [I].

### Accessibility

- **Colour-blind safe:**
  - Every state has a shape and a text label: tags are ↘ SUB and ↗ LEAD; rule breaks name the rule.
  - Chord-tone dots are filled circles, not just a colour.
  - A high-contrast setting swaps the share squares to 🟦/🟧, as Interval Game does ([intervalgame.com](https://intervalgame.com/)) [V].
- **Non-audio path:** the game is complete without sound, so the hub catalog can say "Silent OK".
- **Reduced motion:** respect `prefers-reduced-motion`. The playhead becomes a stepped highlight, with no shake or bounce. Games do not read the hub's prefs today [I from V].
- **Keyboard and screen reader:**
  - Arrow keys pick the beat and the pitch; Enter places the note.
  - Each cell has a label such as "Bar 2 beat 3, G2, pinned".
  - Keyboard-strip keys are at least 44 px tall [I].

### Edge cases

- **Timezone:** local midnight reset, the same as the hub and the four live games [V]. Friends in other zones can be a day apart, an accepted trade-off ([todaysdailies](https://todaysdailies.com/daily-game-reset-times)) [V].
- **Midnight rollover mid-play:** the puzzle is bound to the dateKey captured at load. On focus or visibility change after midnight, show "Today's walk is ready". Finishing the old puzzle writes a record with the *old* dateKey, which the hub back-fills to that day [V: HUB src/lib/streak.ts]. Whether that counts is a decision.
- **Replay after Done:** the board is read-only, with "Hear it again", share and Learn move. Takes cannot be redone, and there is no rescoring.
- **Failed run:** walked off still writes `done` (score null), as STEPWISE does [V]. The game's own streak counts any done day [I; decide].
- **Storage blocked:** use an in-memory fallback, following HUB design/data-contract.md §4 [V].
- **Generator change after launch:** bump `GEN_VERSION`. Golden tests pin the puzzle hashes of the first 60 dates and fail if a published date changes [I, from the Wordle desync lesson].

### Risks and the week-3 boredom test

| Risk | Counter |
|---|---|
| Reads as semitone arithmetic, not music [I] | Pins are chosen from musically scored targets; every tap sounds against the chord; the reharm reveal is the payoff; a paper playtest of 7 days runs before any UI |
| Same loop shapes by week 3 [I] | At least 3 templates per weekday, plus key rotation (no repeat on consecutive days), window and clue variety, Saturday's ≤ 1-tag days, and a Sunday special. The reveal differs daily because each featured move differs |
| Too easy for musicians, too hard for curious non-musicians [I] | Chord-tone dots on by default; the Pure stamp for playing without them; hints give reasons |
| TAVDLE collision [I] | Decide TAVDLE first. Either make it hidden-information (Mastermind-style melody guessing), or let WALK take its slot |
| Clean Sheet bar rises with every live game [V: HUB streak.ts] | Keep WALK at 2–3 min |
| Learn-move links fail silently [V gap] | Manual check of every slug before launch |
| Phone speakers can't voice low bass [I] | Brightened pluck; option to sound an octave up |

### Build plan

**Stack:** repo `IO_GAMES/Walk`, served at `itailiors.github.io/walk/`. Vite 8.3.7, TS 5.9.3, Vitest 5.1.0, vanilla TS with no runtime deps (like TRENCH), `base: './'` [V].

**Copy from siblings:**
- `hashString` + `mulberry32` from STEPWISE src/engine/daily.ts:11-38.
- Daily-record module from MEND src/game/daily.ts or TRENCH src/game/hubRecord.ts.
- Bridge strip and next-card HTML/CSS from MEND (src/ui/app.ts:469-471, src/styles/app.css:1632-1662).
- SITE_URL vite plugin from MEND vite.config.ts.
- `pages.yml` from MEND/TRENCH.

**Ordered steps:**
1. **Engine spike (tests only).** Write theory, generator, validator and checker. Re-create the simulation as a 365-day stress test. Print 7 days as paper grids and paper-playtest them. **Go/no-go here.**
2. **Brief agy** (docs/research/next-game-agy-brief.md). Get back design/tokens.css, preview, cover SVG and OG image, and the 8 `--bridge-*` values.
3. **UI:** roll, keyboard strip, takes, Walk it, verified at 390×844.
4. **Audio:** engine, previews, reveal, iOS unlock.
5. **Records:** daily record, share card, bridge strip, next card, tutorial.
6. **Deploy:** GitHub Pages; `npm run check` must pass.
7. **Hub:**
   - Add the `games.ts` entry: id `walk`, name WALK, shareEmoji 👣, mutedFriendly `yes` / "Silent OK", estMinutes 3, scoreUnit "Takes (1–3) + hints", 3 howToPlay lines (rules 1–2, rule 3 with tags, rules 4–5 + 3 takes), storagePrefix `walk:`, epoch = launch date, labLinks (tritone-sub, diminished-pivot, backdoor-dominant, secondary-ii-v).
   - Add `assets/covers/walk.svg`.
   - Fix the stale "three live games" copy in the hub's HANDOFF/STATUS.
   - Update each game's next card, after checking whether it is hard-coded [V gap].
8. **Playtest:** Gemini blind playtest (muted), then a real-phone audio check.

**Tests:**
- RNG: golden values equal STEPWISE's.
- Dates: local date key; puzzleNo across DST boundaries.
- Theory: chord tones; approach spelling (flat for SUB, sharp for LEAD).
- Generator: deterministic per date; 365 days unique (count = 1); propagation-solvable; gates (c)–(f); clue bands per weekday; Saturday ≤ 1 tag; p99 runtime < 50 ms; golden hashes for the first 60 dates.
- Checker: the solution passes; each single-cell mutation fails with a named rule.
- Fixture: the 4-bar Friday example above yields count 1 and the stated line.
- Scoring: takes and hints map to score, label and tier; walked off → done with null score.
- Record: every contract field is present; size < 2 KB; `shouldReplace` matrix; stale-day handling; streak including failed days.
- Share: no pitch names (a regex for note+octave); ends with an https URL; shareText is a single line.
- Rollover: the puzzle stays bound to the dateKey loaded at start.

### What you must decide

1. **Slot:** a 5th live game alongside TAVDLE, or replace or redefine TAVDLE. Hub copy hard-codes "1–7 games" [V]. Also consider renaming TAVDLE, since it carries the "-dle" suffix.
2. **Name:** WALK, or an alternative. Avoid "BASSLINE", which is too close to BARLINE.
3. **Live feedback:** neutral interval numbers only (recommended), or red flags as you type.
4. **Failed days:** does walked off keep the game's own streak? (Recommended: yes, as STEPWISE does.)
5. **After midnight:** does finishing yesterday's puzzle count for yesterday?
6. **Monday labMove:** null, or tritone-sub.
7. **Practice and archive:** an unscored practice puzzle after Done, and/or an archive.
8. **Bass register:** sound at written pitch, or an octave up on phone speakers.
9. **REHARM's bank:** schedule the growth before about 2026-12-28.
10. **Hub prefs:** should WALK read `daily:v1:hub:prefs.mutedDefault` on first run?

## 5. Runner-ups

**FITS: colour the melody.** FITS is the best second skill. Every melody note over a chord is a chord tone, an available tension, or an avoid note a half step above a chord tone, by the Berklee rule ([Berklee Today](https://college.berklee.edu/berklee-today-55); Berklee book via a [Scribd copy](https://www.scribd.com/document/444266584/Joe-Mulholland-Tom-Hojnacki-The-Berklee-Book-of-Jazz-Harmony-Berklee-Guide-2013-pdf), snippet-level) [V]. The notes' worked example holds up [H]: melody B–G–D–A–E, the rule "all tensions", Fmaj7 locked, giving Fmaj7 | Dm7 | Am7 | Cmaj7 | G7. The contested Dm7/B pair never decides that answer. Because FITS also puts chords under a melody, it sits next to REHARM. Prototype it as a REHARM "Fit day" first, with a fixed hand and no rarity score. Promote it to its own game only if that day plays well. Its tension tables for minor keys and altered dominants still need a print-source check.

**SLASH: bass by inversion.** SLASH is the cheapest option (S) and the most accessible to non-musicians: rotate chord tiles until the bass follows today's contour. Its example checks out [H]: C – G/B – Am – Em/G – F – C/E – F – G, par 3 taps, unique with chord 1 locked, 2 solutions without. Its step-limited bass motion is STEPWISE's core idea applied to one voice, so ship it as a STEPWISE weekday twist ("Bass day") rather than a new game. It also makes a gentle on-ramp to WALK's harder bass thinking.

## 6. Sources

**External (from the research notes):**
- Daily-game landscape:
  - Game Developer, GDC 2022 (Wardle): https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success
  - Slate, Sept 2022: https://slate.com/human-interest/2022/09/wordle-nytimes-game-users-interview.html
  - Slate, Jul 2024 (Connections): https://slate.com/life/2024/07/connections-nyt-today-wordle-wyna-liu.html
  - Wikipedia, Wordle: https://en.wikipedia.org/wiki/Wordle
  - Wikipedia, NYT crossword: https://en.wikipedia.org/wiki/The_New_York_Times_crossword
  - CNN (search summary only): https://edition.cnn.com/2024/03/14/us/wordle-new-york-times-cec
  - Lenny's Podcast transcript: https://github.com/ChatPRD/lennys-podcast-transcripts/blob/main/episodes/jackson-shuttleworth/transcript.md
  - hey.gg (Waffle): https://www.hey.gg/blog/wafflegame
  - Opus Magnum (Game Developer): https://www.gamedeveloper.com/business/road-to-the-igf-zachtronics-i-opus-magnum-i-
  - Rolling Stone (Heardle): https://www.rollingstone.com/music/music-news/spotify-shut-down-wordle-music-game-heardle-1234715302/
  - musicianle (Heardle): https://musicianle.com/heardle
  - Engadget (search summary): https://www.engadget.com/gaming/best-online-games-puzzles-120059484.html
  - todaysdailies (reset times): https://todaysdailies.com/daily-game-reset-times
- Music theory:
  - OMT2 6.6 Substitutions: https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_(Gotham_et_al.)/06%3A_Jazz/6.06%3A_Substitutions
  - Diminished passing chords: https://chordistry.gock.net/learn/diminished-passing-chords
  - Walking bass: https://www.learnjazzstandards.com/blog/learning-jazz/bass/write-walking-bass-line/ ; https://www.freejazzlessons.com/walking-bass-line/ ; https://wheatsbassbook.com/chapter_select.php?chapter=016
  - Berklee tensions: https://college.berklee.edu/berklee-today-55 ; https://www.scribd.com/document/444266584/Joe-Mulholland-Tom-Hojnacki-The-Berklee-Book-of-Jazz-Harmony-Berklee-Guide-2013-pdf
  - Hooktheory progressions: https://www.hooktheory.com/theorytab/popular-chord-progressions
- Music-game prior art:
  - Hooktheory Chordle: https://www.hooktheory.com/chordle
  - Chord Crush: https://www.hooktheory.com/chord-crush
  - Functioneer: https://www.earonman.com/features/functioneer
  - Music Mini Games: https://musicminigames.com/
  - Interval Game: https://intervalgame.com/
  - itch.io (Chord Fusion): https://markwainwright.itch.io/chord-fusion
- Web audio:
  - iOS silent switch: https://nattog.dev/blog/web-audio-ios-unmute ; https://bugnet.io/blog/how-to-fix-ios-web-game-audio-muted-by-the-silent-switch
  - Android latency (Chromium issue): https://issues.chromium.org/issues/40103372
  - Gesture unlock: https://abratabia.com/web-game-audio/

**Repo files** (HUB = this repo; siblings under `IO_GAMES/`):
- HUB:
  - src/types.ts:45-61 (record shape)
  - design/data-contract.md
  - src/data/games.ts (catalog)
  - src/lib/share.ts:28-34
  - src/lib/streak.ts
  - src/lib/records.ts
  - src/main.ts:522
  - design/bridge-spec.md
  - docs/playtests/2026-11-27-gemini-blind.md
- STEPWISE:
  - src/engine/daily.ts:11-38 (hash + PRNG)
  - src/state/daily.ts:87-134
  - src/audio/synth.ts
- MEND:
  - docs/HANDOFF.md (root-only bass lane, validator)
  - src/game/daily.ts:83-85, 125-131
  - src/ui/app.ts:469-471
  - src/styles/app.css:1632-1662
  - vite.config.ts
- REHARM:
  - src/puzzles/index.ts:100-136 (33-melody bank cycle)
  - docs/HANDOFF.md:12
- TRENCH:
  - src/game/hubRecord.ts
  - CLAUDE.md
- Not found: `IO_GAMES/Tavdle` is empty, and `IO_GAMES/music-theory-dle-research.md` has no TAVDLE concept.

**Research notes:** `research_notes/Next Reharm Daily game design/{live_games_and_hub_contract, harmony_candidates_feasibility, daily_game_landscape, music_game_prior_art}.md`.

**Simulations [M]:** these are throwaway and live in the session scratchpad (`walk-check.mjs`, `walk-sim.mjs`, `walk-sim2.mjs`, `walk-sim3.mjs`, `walk-example.mjs`, `walk-golf.mjs`). Build step 1 re-creates them as Vitest tests.
