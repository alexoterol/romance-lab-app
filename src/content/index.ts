import nounsGender from "../../content/topics/01-nouns-gender.json";
import { validateTopic } from "../core/contentLoader";
import type { GrammarTopic, VocabCard, ComparisonRow, Curriculum } from "../core/types";

// As more chapters are written, add them to this array — everything else
// (deck building, lookups, navigation) picks them up automatically.
const rawTopics: unknown[] = [nounsGender];

export const curriculum: Curriculum = {
  version: "0.1.0",
  topics: rawTopics.map((t) => validateTopic(t)),
};

export const topicsById: Map<string, GrammarTopic> = new Map(
  curriculum.topics.map((t) => [t.id, t])
);

export const vocabCardsById: Map<string, VocabCard> = new Map(
  curriculum.topics.flatMap((t) => t.vocabCards.map((v) => [v.id, v] as const))
);

export const comparisonRowsById: Map<string, ComparisonRow> = new Map(
  curriculum.topics.flatMap((t) => t.comparisonTable.map((r) => [r.id, r] as const))
);

/** A review card's contentId points at either a vocab card or a comparison row — this resolves either. */
export function resolveContent(contentId: string): VocabCard | ComparisonRow | undefined {
  return vocabCardsById.get(contentId) ?? comparisonRowsById.get(contentId);
}
