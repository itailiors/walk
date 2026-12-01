# WALK — visual brief for the design agent (direction only: no CSS, no final art)

**The game:** WALK is a free, one-puzzle-a-day web game for phones. You get four bars of jazz chord changes and write a walking bass line, one note per beat: 16 cells on a small piano roll, entered with a keyboard strip. Some notes are given as pins; little SUB (↘, from above) and LEAD (↗, from below) tags mark how the line steps into the next bar. You get 3 "takes". When solved, the line plays with ride cymbal and piano, and the "hidden" substitute chords your notes imply light up above each barline.
**Where it lives:** WALK is one of five games on "Reharm Daily", a parchment-and-ink-blue hub ("The Daily Sheet").

**Mood words:** steady, warm, forward-walking, streetwise, hand-drawn, quietly cool, "the floor everyone stands on".

**References (for feel only, do not copy):**
1. Reid Miles' Blue Note record sleeves: huge type, hard crops, flat colour blocks.
2. Saul Bass's cut-paper title sequences (e.g. Anatomy of a Murder, 1959): jagged hand-cut shapes, motion as graphic.
3. Chalk on a city sidewalk: hopscotch grids, footprints, crosswalk stripes.

**Identity:** WALK gets its own design/tokens.css, as the hub and every game do; nothing is shared except the bridge skin. Siblings to stay clear of: hub parchment #F6E9C9 / ink blue #1E2A78 / red pen #A52213; REHARM midnight #16181D + amber #E8A849; STEPWISE drafting paper #EFECE3 + teal #0F5E57; MEND dark oscilloscope bench; CHORD TRENCH deep-sea navy #03070c + brass.
Suggested direction: warm asphalt charcoal, chalk white, a rosewood secondary (upright bass), and ONE pedestrian-signal accent (hot magenta or signal lime: your call). No amber, teal, navy or red-pen red as the main accent.

**Constraints:**
- Never rely on red/green alone. Every state needs a shape plus a word (✓/✗, ↘ SUB, ↗ LEAD, "LEAP 7"). Chord-tone hints are filled dots, not just colour.
- Note names need a clear mono/tabular face; flats (♭) must render well.
- Supply values for the 8 bridge variables (bg, surface, elevated, border, text, muted, accent, accent-ink) plus a UI font and a mono font.

**Key screens (390×844 first):**
1. **First-run:** a 15-second ghost tutorial on one bar: tap root → two chord tones → the half-step approach (a SUB arrow points the way).
2. **Mid-play:** roll of 16 beat columns × 12–17 pitch rows, bar chord symbols on top. Pins look engraved/fixed, player notes look chalked. SUB/LEAD tags sit on barlines, with neutral interval numbers between neighbours. Below: keyboard strip with chord-tone dots, takes meter (3 pips), Hint (💡) and a big "Walk it" button.
3. **Solved:** the line draws as one continuous stroke; footprints light beat by beat; implied chords (e.g. "E♭7") float above beat 4s; stamp ★ Pure walk / ✓ First take / ↻.
4. **Failed ("Walked off"):** your take vs the right walk, A/B toggle; broken cells labelled with their rule.
5. **Share card:** "👣 WALK #N · Fri · Tritone sub", one row of 4 squares per take (no notes shown), score line, URL.
6. **Locked for today (done):** read-only board, Hear it again, Share, a Learn move link, a countdown to local midnight, and an "Up next on today's sheet" card.

**Motion ideas:** the playhead *walks*, each note landing with a small footstep press; an approach note leans or slides into the next downbeat; a wrong take stumbles once at the broken barline; the solved stroke is drawn in chalk and tags tick when satisfied. **Reduced motion:** stepped highlight instead of walking, cross-fades only, no shake, no slide.

**At 390×844, reserve space for, top to bottom:**
- Safe-area inset, then a 38 px bridge strip: "← Reharm Daily" plus "Daily sheet" while playing, "WALK done" when finished.
- Header: WALK #N · weekday move, ? help, mute toggle.
- Chord row and roll; keyboard strip with keys ≥ 44 px tall; takes/hint row and the Walk it button.
- On done, the same area holds countdown, share, Learn move and the Up-next card. Then the bottom safe-area inset.

Everything must fit without scrolling during play, and the game must be fully playable muted.
**Also deliver:** a 16:9 cover SVG for the hub, an OG image and a favicon.
