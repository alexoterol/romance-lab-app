# Romance Lab

A mobile app for learning Spanish, Portuguese, Italian and French **side by side** — every
grammar rule is shown in all four at once, so you learn the pattern and the places it stops
transferring cleanly.

React Native · Expo SDK 57 · TypeScript · expo-router · expo-sqlite. Offline-first: there is no
account, no network call, and no server.

---

## Getting started

```bash
npm install
```

```bash
npx expo start
```

Then press `i` for iOS or `a` for Android. Targets are iOS and Android; web is not configured.

| Command | What it does |
| --- | --- |
| `npm start` | Expo dev server |
| `npm test` | Jest suite (287 tests) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run content:build` | Re-import content from the legacy Dart files (see below) |

---

## How content and progress are separated

This is the central architectural rule: **course content is bundled read-only JSON; user progress
is SQLite. Rows never store content text, only content ids.** Shipping new content therefore never
requires a data migration, and wiping progress never touches content.

```
src/content/course.json   ← the whole course, bundled with the binary
src/db/                   ← everything the learner does
```

### The content model

The course is comparative grammar, not vocabulary lists:

```
Course
└── Unit (14)            "Chapter 3 · Adverbs — formation, position & irregulars"
    └── Lesson (31)      one short sitting, e.g. "Gender"
        └── Topic (36)   one rule: ruleSummary, cefrLevel, watchOut
            └── ExampleSet (72)
                └── GlossedSentence × 4 languages (288 sentences)
                      { text, literalGloss, naturalGloss }
```

Types live in [`src/types/content.ts`](src/types/content.ts). CEFR coverage is A1–B1
(18 A1 topics, 11 A2, 7 B1).

### Editing content

`src/content/course.json` is the source of truth — edit it directly, or generate it from
whatever authoring tool you prefer. The app reads it at startup and indexes it for O(1) lookup
([`src/content/index.ts`](src/content/index.ts)).

The only hard requirements are that **ids stay stable** (progress and review schedules are keyed
to them) and that every example carries all four languages.

> `npm run content:build` transcodes the original Flutter/Dart content files into that JSON. It
> was a one-time import — the Dart sources now live only in git history (commit `2cf11e3`), so
> the script will tell you it has nothing to do unless you restore `lib/content/`.

---

## The exercise engine

Your content contains **no authored exercises, no vocabulary list and no audio**, so all five
exercise types are *generated* from the glossed sentences by
[`src/exercises/generators.ts`](src/exercises/generators.ts):

| Type | Generated as |
| --- | --- |
| Multiple choice | "Which language is this?" and "Which Italian sentence means the same?" |
| Fill in the blank | One word masked, the word-for-word gloss as the clue |
| Matching pairs | The same idea paired across two languages |
| Listening | Sentence spoken via device TTS, pick the meaning |
| Reorder | Word bank reassembled into the sentence |

Generation is **deterministic given a seed**, so re-entering a lesson gives the same exercises;
the seed includes the attempt count, so a *replay* gives a fresh set.

**Sequencing is blocked first, interleaved after.** Interleaving is the famous "desirable
difficulty", but it isn't universally good: Hwang et al. (2025, *Language Learning*) found early
interleaving acted as an *undesirable* difficulty for lower-achieving learners, who first needed
blocked practice to build and automate the underlying knowledge before they could benefit from
discriminating between topics. So a learner's **first pass** through a lesson groups all exercises
for one grammar topic together, and **every pass after that** interleaves. Exercise *kind* still
varies within a block — that varies the task, not the topic.

Adding a sixth type means adding a variant to [`src/types/exercise.ts`](src/types/exercise.ts),
a case in [`ExerciseRenderer.tsx`](src/components/exercises/ExerciseRenderer.tsx), and a card
component. The session screen never learns about it — it only knows `Exercise`.

Correctness lives in [`src/exercises/grade.ts`](src/exercises/grade.ts), never in a component.
Components emit a `Draft`; grading is a pure function of `(exercise, draft)`.

### Notable decisions

- **Accents are forgiven, but flagged.** Typing `esta` for `está` counts as correct with a
  "watch the accent" note, and downgrades the FSRS rating to Hard so the item returns sooner. Mobile keyboards
  make accents genuinely hard and the course is about grammar, not orthography.
- **Distractors never come from the same example set.** Within one set all four languages share
  an English gloss, so a sibling would be a second correct answer.
- **Reorder uses taps, not drag-and-drop** — far more reliable on small screens, and it needs no
  gesture handler.

---

## Progress, review and streaks

- **Spaced repetition** ([`src/srs/fsrs.ts`](src/srs/fsrs.ts)) is **FSRS-6**, replacing the SM-2
  implementation this app originally shipped. SM-2 tracks one "ease factor" and multiplies the
  interval by it; FSRS models memory with two variables — *stability* (days until recall falls to
  90%) and *difficulty* (1–10) — and predicts a recall **probability**. That is what lets the
  schedule be driven by a target the learner understands ("remember 90% of what I've learned")
  instead of an opaque ease number, and it is why difficulty uses damping plus mean reversion:
  together they prevent SM-2's "ease hell", where a few lapses trap an item at minimum ease
  forever. Formulas and the 21-parameter default vector follow the reference implementation.
  Because there is no vocabulary list, **the scheduled unit is a sentence** (`topicId:index:lang`,
  288 of them). Topic mastery aggregates its sentences, and "words learned" is reported honestly
  as *sentences held long-term* (stability ≥ 21 days).
- **Desired retention is a user setting** (Profile → Review intensity: 85 / 90 / 95%). Raising it
  shortens intervals — fewer forgotten items, more reviews. It reschedules; it never erases.
- **Exercise attempts are translated into FSRS ratings** by `ratingFromAttempt` — fast+correct =
  Easy, correct = Good, slow/hinted/accent-slipped = Hard, wrong = Again. Using response latency
  as a proxy for confidence is an approximation, and it's documented as one: it only ever moves a
  correct answer between Good and Hard/Easy.
- **Due items are ordered by predicted recall, not by due date.** FSRS knows how close each item
  is to being forgotten, so the most at-risk item leads even if another has been due longer.
- **Mastery** needs a high score *twice* — one lucky run is `practiced`, not `mastered`.
- **Streak forgiveness**: one freeze is earned every 7 consecutive days (max 3), and freezes are
  spent automatically to bridge a gap of up to 2 days. The learner is always told a freeze was
  used; silently papering over gaps would make the number meaningless.

---

## Session accounting

Finishing a lesson or a review writes exactly one row to a **study-session
ledger** ([`src/db/ledger.ts`](src/db/ledger.ts)) — the app's book of record.
XP and the daily-stats table are *derived* from it and can be recomputed from
it at any time.

This replaced a design where a finished session fanned out into five tables
with no record that the session itself happened, which had two real bugs:

- **Non-atomic commits.** Writes happened one after another with reads in
  between. A failure part-way through left XP awarded for a session whose
  stats never landed. Every commit is now a single transaction: the whole
  session lands or none of it does.
- **Double counting.** The only guard against a double submit was an
  in-memory ref, which a remount or a crash-and-retry defeated. The session id
  is now a UUID generated when the session *starts* and used as the ledger's
  primary key, so a replay hits the conflict, writes nothing, and reports
  itself as a duplicate.

The commit is structured as **read → compute → write**: gather state in one
batch, derive every consequence purely in memory (including achievements,
which used to be evaluated by re-reading tables mid-commit), then hand the
whole payload to one transaction.

### Time is counted properly now

Study time was wall-clock, which was wrong in two directions and corrupted
more than the statistics:

- A session left in the background booked that time as study.
- Per-exercise `elapsedMs` feeds `ratingFromAttempt`, so a backgrounded app
  came back to an answer that looked agonisingly slow and was downgraded to
  **Hard** — pulling that item's next review forward for no reason the learner
  could see.

[`src/utils/activeTime.ts`](src/utils/activeTime.ts) counts foreground time
only, in segments closed by `AppState`, and caps any single exercise at two
minutes. Past that the learner had stepped away, whatever the app state said.

### Auditing it

**Profile → Study record** shows how many sessions are recorded, the XP the
ledger implies, and whether the derived totals agree with it.
[`src/progress/reconcile.ts`](src/progress/reconcile.ts) does the comparison in
both directions — a day the aggregate undercounts, and the more serious case of
counted activity with no session behind it — and offers a rebuild that
recomputes XP and daily stats from the ledger. The ledger itself is never
modified or pruned.

---

## Security

There is no account, no server and no network call, so the usual surface is
absent. What's here is what a local-first app can actually get wrong:

| Area | State |
| --- | --- |
| SQL injection | Every statement is parameterised. The one interpolation is a loop counter in a `PRAGMA`, which cannot take bound parameters. |
| Untrusted input | The typed answer is the only learner-controlled string that reaches storage. The input is capped at 120 chars and truncated again at 200 on write. |
| Unbounded growth | The attempt log is pruned to 180 days / 20k rows at startup. The ledger is kept (one small row per session). |
| Deep links | `lessonId` from the router is shape-checked before use as a lookup key. |
| Content integrity | The bundle is validated on every launch ([`src/content/validate.ts`](src/content/validate.ts)) — ids, uniqueness, unit/lesson agreement, and all four languages per example. This is the gate that would have to exist before content could ever be delivered over the air. |
| Randomness | Session ids come from the platform CSPRNG via `expo-crypto`, not `Math.random`. |
| Logging | Nothing is logged; no learner data leaves the device. |

**Known, unfixed:** `npm audit` reports 14 moderate advisories, all transitive
dependencies of Expo's own tooling (`decode-uri-component` via `query-string`).
`npm audit fix` cannot resolve them without `--force`, which downgrades the SDK
and breaks the install, so they are left in place. Most are build-time only;
`expo-router` does pull `query-string` into the runtime, where the advisory is
a denial-of-service on a malformed URL — reachable in principle through a
hostile deep link. They should clear with a future Expo release.

**Not a security measure, but worth knowing:** the database is not encrypted.
`expo-sqlite` ships no SQLCipher, and the stored data is lesson progress rather
than anything sensitive. If that changes — notes, recordings, anything personal
— it should move behind an encrypted store before shipping.

---

## Design system

Every colour, size and radius comes from [`src/theme/tokens.ts`](src/theme/tokens.ts). **No
component contains a hex code.**

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#FAF8F5` warm ivory | `#1E1D1B` warm charcoal |
| Surface | `#FFFFFF` | `#252420` |
| Primary | `#3E5C55` deep forest teal | `#7FA79C` |
| Accent | `#E8956B` warm terracotta | `#D68C6A` |
| Success | `#7FA98D` sage | `#87AE95` |
| Error | `#D97B66` soft rust | `#C97A67` |
| Text primary | `#2B2A28` | `#F2EEE7` |
| Text secondary | `#6B6862` | `#A9A49B` |
| Border (decorative) | `#E8E3DB` soft sand | `#37342F` |
| Border (controls) | `#93908B` | `#6F6D69` |
| Accent text | `#945F44` | `#D68C6A` |
| Success text | `#56725F` | `#87AE95` |
| Error text | `#9C5849` | `#CB7F6D` |

Type is Plus Jakarta Sans at exactly **two weights** (Regular 400, SemiBold 600) so no screen can
drift to three. Access it through `<Text variant="…">` — the component takes no raw font size.

Dark mode is wired up and follows the OS setting; the dark values above are derived from the
charcoal you sketched. Say the word if you'd rather spec them exactly.

**The palette needed accessibility work, and this is the honest state of it.** An audit against
WCAG 2.2 AA found the brand hues are tuned for *fills*, not text: the terracotta accent was
2.22:1 on the ivory background and white-on-terracotta — the primary CTA — was 2.35:1, against a
4.5:1 requirement. Rather than change your brand, the palette now carries **text-safe siblings**
of each status hue (`accentText`, `successText`, `errorText`); `<Text color="accent">` renders
those, while `accent` stays the fill. Button text on terracotta is now the warm near-black
(6.11:1). Interactive controls get `borderStrong` (3:1), because the decorative hairline is only
~1.2:1 and an empty input has to be findable.

One limitation is *not* fixed and is pinned by a test rather than papered over: the three status
**fills** sit at 2.0–2.8:1 against the background, below the 3:1 WCAG 1.4.11 asks of meaningful
non-text content. They are kept at your specified values, and the app never lets a fill carry
meaning alone — every one is paired with a text label or a text-safe icon.

Motion respects the OS "reduce motion" setting throughout (`theme.reduceMotion`): the button
press-scale, the correct-answer settle, progress-bar tweens and the course-menu expansion all
jump straight to their final state.

Other conventions: 12–16px radii, a hairline `border` in preference to a shadow (the one
`elevation.subtle` token is reserved for genuinely floating things), lucide icons at a single
`1.75` stroke weight, and gentle feedback — a correct answer scales 1.02 and settles, an incorrect
one only changes colour. Nothing shakes and nothing buzzes.

---

## Project layout

```
app/                        expo-router routes
  (tabs)/                   Learn · Review · Course · Progress · Profile
  onboarding/               welcome → level → optional placement
  session/[lessonId].tsx    lesson run
  session/review.tsx        review run
src/
  content/                  bundled JSON + lookup indices
  exercises/                generators, grading, scoring
  srs/                      FSRS-6 scheduler + date helpers
  progress/                 streaks, achievements, session commit
  db/                       schema, migrations, repositories, session ledger
  state/                    ProgressProvider
  components/               ui primitives, exercise cards, course map
  theme/                    design tokens
scripts/                    one-time Dart → JSON importer
```

SQL lives in `src/db/repositories.ts` and `src/db/ledger.ts` (which owns the transactional session
commit); nothing else sees a row shape. Migrations are an append-only array in `src/db/schema.ts`
tracked by `PRAGMA user_version` — never edit a shipped migration.

---

## Tests

```bash
npm test
```

168 tests, concentrated on the logic that is easy to get subtly wrong:

- `src/srs/__tests__/fsrs.test.ts` — forgetting-curve calibration (recall is *exactly* 90% after
  one stability period), interval growth, lapse behaviour, the difficulty damping that avoids ease
  hell, retention trade-offs, risk-ordered queueing, rating derivation
- `src/srs/__tests__/time.test.ts` — day keys, study-day rollover, DST-safe date maths
- `src/theme/__tests__/contrast.test.ts` — every foreground/background pairing the UI renders,
  checked against WCAG AA in both colour schemes
- `src/exercises/__tests__/scoring.test.ts` — answer normalisation, the accent rule, XP, mastery
- `src/progress/__tests__/streak.test.ts` — freeze earning and spending, the forgiveness cap,
  backwards clocks, stale-streak display
- `src/exercises/__tests__/generators.test.ts` — sweeps **all 31 real lessons**, asserting every
  generated exercise is answerable, has no duplicate choices, and grades as correct when answered
  correctly
- `src/components/exercises/__tests__/ExerciseRenderer.test.tsx` — the renderer contract for all
  five types with mock exercises, in both colour schemes
- `src/utils/__tests__/activeTime.test.ts` — the exercise-time cap, including the backgrounded-app
  case that used to corrupt review scheduling
- `src/progress/__tests__/reconcile.test.ts` — ledger/aggregate drift detection in both directions
- `src/content/__tests__/validate.test.ts` — the shipped bundle passes, and each way it could be
  broken is caught

Note that React Native Testing Library v14 made `render`, `rerender`, `unmount` and every
`fireEvent` method **async** — await them.

---

## Known limitations

- **Listening exercises use device TTS**, not recorded audio. Pronunciation is serviceable for
  comprehension but is not a native speaker, and Android may lack a voice for some locales — the
  card falls back to showing the transcript rather than becoming a dead end.
- **Progress is device-local.** No account, no sync; uninstalling erases it. That is what makes
  the app work fully offline.
- **Unit descriptions are derived** from lesson titles at import time rather than authored, so
  they stay truthful when content changes.
- **FSRS runs on default parameters.** The algorithm is designed to be *optimised* against a
  learner's own review history; that trainer isn't built. Defaults are the published starting
  point and are what most users would get on day one regardless, but a learner with a long
  history would do better with fitted parameters.
- **Status fills fall short of 3:1** — see the design section above.
