# Keys app: handover

This note starts a new session on the keys app. It records what the bass page already settled
and what is still open. Read CLAUDE.md first: the lesson principles in "What the lessons are
for" apply to the keys app unchanged, except where they name the fretboard or the strings.

## What the app is

A practice page for Filippo's AKAI MPK Mini, which has 25 keys and which he plays mostly with
one hand. It follows the same lesson concept as the bass page. Each course builds one chord
type in one key, from tones and semitones up to every inversion. Recall comes first, then the
reveal. Out-of-time steps run three times the click step. The later rounds are shuffled, and a
staff sits under the picture. Hand shapes come from the keys, not from the fretboard.

## What carries over from index.html

These parts of the script know nothing about the bass (line numbers as of commit 317e368):

- Spelling, lines 195-208: `LET`, `PC`, `parse`, `pcOf`, `nm`, `up`, `DEG`, `SEM`, `sp`, `lab`,
  `Lb`, `tri`, `mi`, `rev`, `rot`. `up(note, letterSteps, semitones)` spells by letter steps,
  which is what gives F𝄪 in D♯ major.
- Keys and chord types: `ROOTS` and `ROOTSET` (the 18 roots), `Q` (intervals and chords as degree
  lists), `SEV`, `INV`, `CTS`, `CTSET`, `TRI_OF`, `SEVS_OF`, `IVQ`, `COMP`, `INVN`, `IVN`, `ivn`,
  and `COL` (one colour per degree).
- Lesson order: `buildPath(ct)` with `ivPage` and `chordPage`. The order carries over (tones, the
  third, the fifth, the triad, each seventh as interval then chord, then the inversions). The
  goal texts, Climb, Voice leading and Dealer are written for the bass.
- Staff: `written()` and `drawStaff()`. The bass is written an octave above sounding; keys are
  written at pitch. `drawStaff` draws only a bass clef, and two hands need a grand staff.
- Shuffle and resume: `rng`, `mixBlocks`, `seedFor`, and the guided-lesson runtime (`gGo`,
  `gTick`, `gStart`, `gEnd`, `renderGuide`, the metronome and `chime`). The runtime itself is
  general, but `renderGuide`'s lesson summaries describe the bass rounds.
- Checks: `tools/harness.sh` runs the script up to the line `let G=null` in Node with DOM stubs.
  `tools/check.js` checks the bass lessons and is the model for a keys check.

These parts are bass only: `OFF`, `OPEN`, `OPENM`, `SN`, `shapes()` and everything that seats
shapes on strings, `draw()` (the fretboard), the tones lesson's `walk()`, the position zones in
`posSteps`, `strSteps`, and `findIt`'s board and `movesS` text.

## Decisions to take with Filippo before building

1. **Where the code lives and how the music code is shared.** CLAUDE.md asks for shared music
   code, so that a fix to spelling or chord types reaches both apps. Each app, though, is one
   `index.html` with no build step, published as a Claude artifact. The options:
   - One repo, with the music code moved into a `music.js` that both pages load. An artifact
     can hold several files (the publish-from-files tool takes a list), so each artifact would
     carry `music.js` beside its page. This needs `tools/harness.sh` changed, because it
     extracts the script from `index.html`, and the bass artifact republished with two files.
   - One repo, with a copy of the music code in `keys/index.html` and a check that the copies
     match.
   - A new repo with its own copy. This is the simplest start, but the copies will drift.
2. **What a shape is on keys.** On the bass, a shape is a fret pattern reached from a root. On
   keys, a hand shape is a fingering plus the pattern of white and black keys under it. Settle
   which voicings come first (close-position triads and their inversions within one hand?),
   whether fingerings are shown, and when the second hand comes in.
3. **The picture.** A 25-key keyboard drawn by hand as SVG, with keys coloured by degree as on
   the neck. Settle whether the staff is treble only or a grand staff.
4. **What "from anywhere" means on 25 keys.** On the bass, position zones and string drills stop
   the student from finding the root and applying a shape. Find the keys equivalent: perhaps
   fixed five-finger positions across the two octaves, or using the octave buttons. Check the
   controller's range and octave buttons with Filippo.
5. **Web MIDI.** It could check what Filippo plays. CLAUDE.md says it likely works only outside
   the artifact sandbox, on his website. Nobody has tested whether an artifact page may call
   `navigator.requestMIDIAccess`. Test that early, because it decides whether checking belongs
   in the first version.

## Working practice

As in CLAUDE.md: ask Filippo before committing to a plan, make small single-purpose commits with
his author line, run the checks before each commit, and ask before every push (his
git-commit-discipline skill).
