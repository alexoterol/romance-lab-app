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
| `npm test` | Jest suite (168 tests) |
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

Adding a sixth type means adding a variant to [`src/types/exercise.ts`](src/types/exercise.ts),
a case in [`ExerciseRenderer.tsx`](src/components/exercises/ExerciseRenderer.tsx), and a card
component. The session screen never learns about it — it only knows `Exercise`.

Correctness lives in [`src/exercises/grade.ts`](src/exercises/grade.ts), never in a component.
Components emit a `Draft`; grading is a pure function of `(exercise, draft)`.

### Notable decisions

- **Accents are forgiven, but flagged.** Typing `esta` for `está` counts as correct with a
  "watch the accent" note, and lowers the SM-2 grade so the item returns sooner. Mobile keyboards
  make accents genuinely hard and the course is about grammar, not orthography.
- **Distractors never come from the same example set.** Within one set all four languages share
  an English gloss, so a sibling would be a second correct answer.
- **Reorder uses taps, not drag-and-drop** — far more reliable on small screens, and it needs no
  gesture handler.

---

## Progress, review and streaks

- **Spaced repetition** ([`src/srs/sm2.ts`](src/srs/sm2.ts)) is textbook SM-2 with three
  decisions written down in the file: ease updates on *every* review including failures; a lapse
  resets repetitions and interval but **not** ease; and scheduling is day-granular, so an item
  reviewed at 23:50 is due next morning rather than next night.
  Because there is no vocabulary list, **the scheduled unit is a sentence** (`topicId:index:lang`,
  288 of them). Topic mastery aggregates its sentences, and "words learned" is reported honestly
  as *sentences held long-term* (interval ≥ 21 days).
- **Exercise attempts are translated into SM-2 grades** by `gradeFromAttempt` — fast+correct = 5,
  correct = 4, hesitant or accent-slipped = 3, wrong = 2, wrong after a hint = 1. Grade 0 is never
  produced: it means "total blackout", which a tap-based app can't distinguish from a mis-tap.
- **Mastery** needs a high score *twice* — one lucky run is `practiced`, not `mastered`.
- **Streak forgiveness**: one freeze is earned every 7 consecutive days (max 3), and freezes are
  spent automatically to bridge a gap of up to 2 days. The learner is always told a freeze was
  used; silently papering over gaps would make the number meaningless.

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
| Border | `#E8E3DB` soft sand | `#37342F` |

Type is Plus Jakarta Sans at exactly **two weights** (Regular 400, SemiBold 600) so no screen can
drift to three. Access it through `<Text variant="…">` — the component takes no raw font size.

Dark mode is wired up and follows the OS setting; the dark values above are derived from the
charcoal you sketched. Say the word if you'd rather spec them exactly.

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
  srs/                      SM-2
  progress/                 streaks, achievements, session commit
  db/                       schema, migrations, repositories
  state/                    ProgressProvider
  components/               ui primitives, exercise cards, course map
  theme/                    design tokens
scripts/                    one-time Dart → JSON importer
```

`src/db/repositories.ts` holds **every** SQL statement in the app; nothing else sees a row shape.
Migrations are an append-only array in `src/db/schema.ts` tracked by `PRAGMA user_version` —
never edit a shipped migration.

---

## Tests

```bash
npm test
```

168 tests, concentrated on the logic that is easy to get subtly wrong:

- `src/srs/__tests__/sm2.test.ts` — interval progression, the ease floor, lapse behaviour,
  day-granular due times, DST-safe date maths, grade derivation
- `src/exercises/__tests__/scoring.test.ts` — answer normalisation, the accent rule, XP, mastery
- `src/progress/__tests__/streak.test.ts` — freeze earning and spending, the forgiveness cap,
  backwards clocks, stale-streak display
- `src/exercises/__tests__/generators.test.ts` — sweeps **all 31 real lessons**, asserting every
  generated exercise is answerable, has no duplicate choices, and grades as correct when answered
  correctly
- `src/components/exercises/__tests__/ExerciseRenderer.test.tsx` — the renderer contract for all
  five types with mock exercises, in both colour schemes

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
