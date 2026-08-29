/**
 * Spaced-repetition engine.
 *
 * Built on `ts-fsrs`, the TypeScript port of FSRS (Free Spaced Repetition
 * Scheduler) — the algorithm that has replaced SM-2 as the state of the art
 * (Anki and RemNote both ship it as their default/recommended scheduler).
 * Published benchmarks report ~20-30% fewer reviews than SM-2 for the same
 * retention, because it fits a per-user forgetting curve instead of using
 * fixed ease-factor multipliers. We use the real library rather than a
 * hand-rolled scheduler so the math matches the published, benchmarked
 * algorithm exactly.
 *
 * Source: open-spaced-repetition/fsrs4anki (GitHub), "A Stochastic Shortest
 * Path Algorithm for Optimizing Spaced Repetition Scheduling" (ACM SIGKDD).
 */

import {
  fsrs,
  createEmptyCard,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
} from "ts-fsrs";

export { Rating, State };

export type StudyLanguageFocus = "es" | "pt" | "it" | "fr" | "all";

/** A due-for-review card, tied back to a piece of Romanica content. */
export interface StudyCard extends Card {
  id: string;
  /** ID of the VocabCard or ComparisonRow this card drills. */
  contentId: string;
  /** Which language this card tests recall in — "all" for a four-way comparative drill. */
  language: StudyLanguageFocus;
}

const params = generatorParameters({
  enable_fuzz: true, // spreads out due dates so reviews don't all clump on one day
  maximum_interval: 36500, // cap at 100 years, i.e. effectively unbounded
});

const scheduler = fsrs(params);

/** Create a brand-new, never-reviewed study card. */
export function newStudyCard(
  id: string,
  contentId: string,
  language: StudyLanguageFocus,
  now: Date = new Date()
): StudyCard {
  return { ...createEmptyCard(now), id, contentId, language };
}

/**
 * Grade a review and return the updated card with its next due date.
 * `rating` should come from the four user-facing buttons: Again / Hard / Good / Easy.
 */
export function gradeCard(card: StudyCard, rating: Grade, now: Date = new Date()): StudyCard {
  const { card: updated } = scheduler.next(card, now, rating);
  return { ...card, ...updated };
}

/** All cards currently due, oldest-due first — this is the day's review queue. */
export function getDueCards(cards: StudyCard[], now: Date = new Date()): StudyCard[] {
  return cards
    .filter((c) => c.due.getTime() <= now.getTime())
    .sort((a, b) => a.due.getTime() - b.due.getTime());
}

/** How many cards are due today, split by state — useful for the home screen summary. */
export function reviewSummary(cards: StudyCard[], now: Date = new Date()) {
  const due = getDueCards(cards, now);
  return {
    dueCount: due.length,
    newCount: due.filter((c) => c.state === State.New).length,
    learningCount: due.filter((c) => c.state === State.Learning || c.state === State.Relearning)
      .length,
    reviewCount: due.filter((c) => c.state === State.Review).length,
  };
}

/** Model's current estimate of recall probability for a card, 0-1. Useful for progress UI. */
export function retrievability(card: StudyCard, now: Date = new Date()): number {
  return scheduler.get_retrievability(card, now, false);
}
