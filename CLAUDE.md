# Thirds to triads

A bass-practice web page: guided lessons that build one chord type in one key, from tones and
semitones up to every inversion, on a 5-string bass (B E A D G). Everything is in `index.html`:
markup, CSS and one script, no build step.

The page is also published as a Claude artifact, slug `d04f96f9-705c-4d54-8449-a226a9ba0326`
(owner-only). After each pushed change, republish it from `index.html` with the artifact
publish-from-files tool, passing the live version as base_version. Plan: publish on Filippo's
website later.

## What the lessons are for

Musical freedom across the neck: the chord's tones, their intervals and the shapes that reach
them, from wherever the hand is. Not gig preparation. So:

- Mix shapes in many ways. Rare shapes widen exploration; common ones bind interval to shape.
- Recall first, then reveal. Recall steps are short (one click step); play steps are long.
- Out-of-time steps run three times the click step. Out of time is where a shape settles.
- Cover everything. Long lessons are fine; the student skips, pauses and resumes.
- Step text says only what the fretboard picture cannot: interval names, rules ("a tone up
  on the next string is three frets back"), what to play and say, moves between notes.
  Never "start on C at the 3rd fret of the A string".
- Notes are named sharps going up and flats going down in the tones lesson; everywhere else
  they are spelled properly for the key (D♯ major has F𝄪).
- Lesson buttons never move between steps (side column on desktop, bottom bar on phone).

## Course structure

Key picker (18 roots with key signatures) and chord-type picker (Major, Minor, Dim, Aug,
Dom 7, m7, Maj 7, m(Maj7), m7♭5). `buildPath(ct)` makes the page list: tones, the chord's
third, its fifth, 1-3-5, each seventh (interval, then chord), then inversions, then Climb,
Voice leading (major only), Dealer. Pages are keyed by id (`tone`, `iv-P5`, `tri-m-0`,
`sev-d7-2`); ids are also the URL hash. Saved state is `localStorage['bass-thirds-v1']`,
version 3, with migrations from v1 and v2.

Lesson builders in the script:
- `toneSteps(r)`: five rounds, one string, across strings, octaves, chains, building the thirds.
- `gSteps0` (interval pages): round 1 above the root, round 2 below it (root still, interval
  moves), below-root pairs, mixed pairs, all around one root, then `posSteps`.
- `chordSteps`: rising shapes, rising pairs, falling shapes, falling pairs, then shapes around one
  root mixing two rising and two falling, then `posSteps`.
- `posSteps(r,degs)`: zones 0-5, 5-10, 10-13, 13-17, 17-21. Blank recall step, then lowest to
  highest and highest to lowest.
- `strSteps(r,degs)`: string drills, after `posSteps` in chord and interval lessons. Each string
  alone across the neck (0-21), lowest to highest and back; each adjacent pair across the neck,
  fret by fret (lower string first at the same fret) and back; then boxes of two adjacent strings
  by the first three frets of each zone, zone by zone, highest tone down and back up, skipped
  under two tones. Each drill is a recall step on a blank neck, then out of time, then the click.
  Idea from Yolanda Charles: restricted by string and position, you must know the chord's notes.
  `draw()` takes `hl:{s:[strings],f:[lo,hi]}` to mark the drill's strings and frets, and shrinks
  the board for the whole neck (names drop out of the dots on a phone; the caption lists them).
- Recall first: `findIt(ph,t,x,f,extra)` makes a find-it step (one click step) from the answer's
  figure, on the same board, showing only where each shape starts; its text gives the moves with
  the string each lands on (`movesS`). One comes before every shape (once, not per direction),
  pair and combination. In the tones lesson every move has an ask step, unless the read step just
  before shows it. Play steps that continue a shape (its other direction, a zone's second route)
  carry `cont:1`; `tools/check.js` checks that every other play step follows a recall or read step.
- Bass-clef staff under the fretboard on every step that shows notes, except recall steps:
  `staffNotes(f)` reads the figure's groups in playing order (the first half of there-and-back)
  and writes each spelled name an octave above its sounding pitch (`written`), and `drawStaff`
  draws it by hand as SVG: heads coloured as on the neck, an accidental on every note, no key
  signature, bar lines between shapes, rows that wrap, and an 8va over notes more than three
  ledger lines above the staff. Each row is as tall as its notes need.
- `gSteps(id,r,seed)` wraps `gSteps0`, triples out-of-time durations and, given a seed, shuffles
  the later rounds (`mixBlocks`). A block runs from one ask, read, warm-up or last step to the
  next. Blocks whose phase starts Pairs, Around one root, Positions, Strings or Boxes are shuffled
  together after the single shapes, which keep their order; the last step stays last. The seed is
  the local date, key and page id (`seedFor`), stored in `st.gs[id]` when a lesson starts, kept on
  Resume and dropped when it ends. The tones lesson has no such blocks and is never shuffled.

Known limit: root-position and 1st-inversion sevenths cannot mix falling shapes around one root.
Their falling shapes need the root on a string no rising shape can use. This is geometry.

## Next

A separate keys app (Filippo's MPK Mini, 25 keys, mostly one hand) with the same lesson
concept and shared music code: spelling, chord types, lesson order. Hand shapes come from the
keys, not the fretboard. Web MIDI could check what he plays, but likely only off the artifact
sandbox (on his website). KEYS.md is the handover for starting it: what carries over from
`index.html` and the decisions to take with Filippo first.

Open note: the interval lessons' round 2 now pairs below-root shapes; keep checking that every
group of shapes is also paired and mixed when adding rounds.

## Working practice

- Ask Filippo before committing to a plan; he answers questions quickly.
- Commit in small, single-purpose commits. Author: `Filippo Negroni
  <35743361+fenegroni@users.noreply.github.com>`. Message: imperative subject, then why the
  change was needed, then what it does; full sentences.
- Check before committing:
  - `tools/harness.sh index.html tools/check.js` runs the lesson builders in Node for every
    chord type and key (must print `issues 0`);
  - `node --check` on the extracted script;
  - a headless browser pass (Playwright) clicking through pages and steps, watching for page
    errors, and confirming Skip stays in one screen spot.
