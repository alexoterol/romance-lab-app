/**
 * Turns curriculum content into an SRS deck.
 *
 * Each vocab card becomes one review card that drills all four languages
 * together ("all"), rather than four separate single-language cards. This
 * matches the app's core teaching idea: the four forms are meant to be
 * recalled as one connected pattern, not memorized in isolation per language.
 */

import type { GrammarTopic, Curriculum } from "./types";
import { newStudyCard, type StudyCard } from "./srs";

export function buildDeckFromTopic(topic: GrammarTopic, now: Date = new Date()): StudyCard[] {
  const vocabDeck = topic.vocabCards.map((card) =>
    newStudyCard(`deck_${card.id}`, card.id, "all", now)
  );
  const grammarDeck = topic.comparisonTable.map((row) =>
    newStudyCard(`deck_${row.id}`, row.id, "all", now)
  );
  return [...vocabDeck, ...grammarDeck];
}

export function buildDeckFromCurriculum(curriculum: Curriculum, now: Date = new Date()): StudyCard[] {
  return curriculum.topics.flatMap((topic) => buildDeckFromTopic(topic, now));
}
