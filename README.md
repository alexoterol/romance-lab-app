# Romanica

A mobile app (iOS + Android) that teaches Spanish, Portuguese, Italian, and French
**comparatively** — as one connected system of patterns, rather than four separate
courses — using spaced repetition to schedule review.

Conceptually inspired by Mikhail Petrunin's *Comparative Grammar of Spanish,
Portuguese, Italian and French*. No text from that book (or any other copyrighted
source) is reproduced here — all grammar explanations, comparison tables, and
example sentences in this repo are original content, written for this project.

## What's actually built vs. what's scaffolded

To be precise about where things stand:

**Built, tested, and passing (`npm test` — 22/22):**
- The FSRS-based spaced-repetition engine (`src/core/srs.ts`)
- The comparative content schema + validator (`src/core/types.ts`, `contentLoader.ts`)
- The save/bookmark system (`src/core/bookmarks.ts`)
- The deck builder that turns curriculum content into review cards (`src/core/deck.ts`)
- Chapter 1 content in full: "Gender of Nouns" across all four languages (`content/topics/01-nouns-gender.json`)

**Written and typechecked (`npm run typecheck` — clean), but not yet runnable —**
**this sandbox has no iOS/Android SDK or simulator, so these haven't been run on a device:**
- All five screens (Home, Review, Lesson, Saved, Progress) and the tab/stack navigation
- The AsyncStorage persistence adapters

**Not started:**
- Chapters 2 onward (adjectives, pronouns, verb conjugation, prepositions, syntax)
- Audio/pronunciation (see the note in Roadmap below)
- Exercises beyond the three sample types included in Chapter 1
- Onboarding flow, settings, account/sync

## Try it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `i` / `a` for a simulator.

To run just the tested core logic (no device needed):

```bash
npm test         # runs the 22 tests
npm run typecheck
```

## Architecture, and why

**Cross-platform: Expo / React Native.** One TypeScript codebase for iOS and
Android, large ecosystem, and — practically — it's the stack that could actually
be installed and typechecked in the environment this was built in, which mattered
for being able to verify the code rather than just write it and hope.

**Core logic is framework-free.** Everything under `src/core/` has zero
dependency on React Native. It's plain TypeScript, unit-tested with Vitest,
and would work unchanged in a web app, a CLI, or a different mobile framework.
`src/storage/` is the one file that's RN-specific (it wraps AsyncStorage) — swap
it for a SQLite-backed adapter later without touching anything else.

**Offline-first.** The whole deck and all bookmarks live in AsyncStorage on
device. There's no backend in this scaffold; sync across devices is a `Roadmap`
item, not a v0.1 requirement.

## Spaced repetition: FSRS, not SM-2

The engine uses [`ts-fsrs`](https://www.npmjs.com/package/ts-fsrs), the official
TypeScript port of **FSRS** (Free Spaced Repetition Scheduler) — real library,
not a reimplementation, so the scheduling math matches the published, benchmarked
algorithm exactly.

Why FSRS over the older SM-2 algorithm (which is what most textbook
"spaced repetition" explanations still describe): FSRS fits a per-card, per-user
forgetting curve instead of applying fixed ease-factor multipliers, and it grew
out of published research — originally *A Stochastic Shortest Path Algorithm for
Optimizing Spaced Repetition Scheduling* (ACM SIGKDD) — that's since been refined
through several versions (FSRS-4.5, 5, 6) by the open-source
[open-spaced-repetition](https://github.com/open-spaced-repetition) project.
Anki adopted it as its own scheduler in 2023; RemNote's own comparison reports
20–30% fewer reviews than SM-2 for the same retention, because the model adapts
to the individual learner instead of using one-size-fits-all multipliers.

Each vocab card and grammar point becomes **one comparative review card**, not
four separate per-language cards (`src/core/deck.ts`). You're graded on recalling
the pattern across all four languages together, which matches the app's whole
premise: the four forms are meant to be learned as one connected shape, not
memorized in isolation per language.

## The comparative method: what the research says

The core bet of this app — that learning closely related languages together is
*faster*, not just more convenient — has real backing in cross-linguistic
transfer research. Cognates and shared grammatical patterns get noticed, processed,
and retained faster than unrelated vocabulary, because resemblance to a language
you already know facilitates recognition and retention (this is sometimes called
the "cognate advantage" in the literature on multilingual learners). More broadly,
the transfer-of-learning literature on related languages consistently finds that
linguistic similarity — shared cognates, shared word order, shared morphology —
measurably eases acquisition of the next related language.

That's also why Chapter 1 deliberately includes gender-divergent cognates
(*árbol* vs. *árvore*, *leche* vs. *leite*) right alongside the regular patterns —
the research on cross-linguistic transfer only helps when the *exceptions* are
flagged too, or false confidence from over-generalizing across languages becomes
its own source of errors.

## Certification alignment (CEFR)

Content is designed to build toward these exams, verified as of testing this
project (2026) — worth re-checking periodically since exam formats do change:

| Language   | Exams              | CEFR coverage |
|------------|---------------------|----------------|
| Spanish    | DELE, SIELE          | DELE: A1–C2. SIELE: A1–C1, computer-adaptive, on-demand. |
| French     | DELF, DALF, TCF      | DELF: A1–B2. DALF: C1–C2. Diplomas don't expire. |
| Italian    | CILS, CELI, PLIDA     | CILS & PLIDA: A1–C2. CELI: roughly A2–C2 across five levels. |
| Portuguese | CAPLE, CELPE-Bras     | CAPLE (European Portuguese): A1–C2. CELPE-Bras (Brazilian) uses its own proficiency bands rather than a direct CEFR label — flagged here as something to verify precisely before building exam-prep content around it. |

## Roadmap

**Next (MVP completion):**
1. Chapters 2–4: adjectives, pronouns, present-tense verb conjugation — the
   next-highest-leverage comparative topics after noun gender.
2. Get the app actually running on a simulator/device (this sandbox can write
   and typecheck the code but can't launch iOS/Android tooling).
3. Onboarding: track selection (all four vs. pick a subset), daily goal.

**v1:**
4. Audio. Recording native speakers for 4 languages × the full curriculum isn't
   realistic for a small team — start with a TTS API (per-language voices) for
   coverage, and layer in real recordings for the highest-traffic content later.
5. Full CEFR A1→B2 curriculum across the remaining grammar topics.
6. Exercise variety: listening, conjugation drills at scale.

**Later:**
7. Account + cross-device sync (would need a backend — currently fully offline/local).
8. Exam-specific prep tracks per certification.

## Project layout

```
src/
  core/            framework-free, unit-tested: srs.ts, types.ts, bookmarks.ts,
                    contentLoader.ts, deck.ts
  storage/          AsyncStorage adapters (the one RN-specific piece of storage code)
  content/          loads + indexes the curriculum JSON
  screens/          Home, Review, Lesson, Saved, Progress
  navigation/       tab + stack navigation
content/topics/     curriculum content, one JSON file per grammar topic
tests/              22 tests covering srs, content validation, bookmarks, deck building
```
