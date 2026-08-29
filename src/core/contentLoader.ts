import type { GrammarTopic, LanguageCode, ComparisonRow, VocabCard } from "./types";

const LANGS: LanguageCode[] = ["es", "pt", "it", "fr"];

export class ContentValidationError extends Error {}

/**
 * Validates a parsed JSON object against the GrammarTopic shape at runtime.
 * Content is authored by hand (or eventually by a CMS), so this is the
 * safety net that catches a missing translation or a typo'd field before
 * it ships to the app rather than crashing a lesson screen at runtime.
 */
export function validateTopic(data: unknown): GrammarTopic {
  const errors: string[] = [];
  const t = data as Partial<GrammarTopic>;

  if (!t.id) errors.push("missing id");
  if (!t.title) errors.push("missing title");
  if (!t.cefr) errors.push("missing cefr level");
  if (!Array.isArray(t.comparisonTable) || t.comparisonTable.length === 0) {
    errors.push("comparisonTable must be a non-empty array");
  } else {
    t.comparisonTable.forEach((row: ComparisonRow, i: number) => {
      for (const lang of LANGS) {
        if (!row.rule?.[lang]) errors.push(`comparisonTable[${i}] (${row.id}) missing rule.${lang}`);
        if (!row.example?.[lang]) errors.push(`comparisonTable[${i}] (${row.id}) missing example.${lang}`);
      }
      if (!row.example?.enNatural) errors.push(`comparisonTable[${i}] (${row.id}) missing example.enNatural`);
    });
  }

  if (!Array.isArray(t.vocabCards)) {
    errors.push("vocabCards must be an array");
  } else {
    t.vocabCards.forEach((card: VocabCard, i: number) => {
      for (const lang of LANGS) {
        if (!card.answers?.[lang]) errors.push(`vocabCards[${i}] (${card.id}) missing answers.${lang}`);
      }
    });
  }

  if (!Array.isArray(t.exercises)) errors.push("exercises must be an array");
  if (!Array.isArray(t.culturalNotes)) errors.push("culturalNotes must be an array");

  if (errors.length > 0) {
    throw new ContentValidationError(
      `Invalid topic${t.id ? ` "${t.id}"` : ""}:\n  - ${errors.join("\n  - ")}`
    );
  }

  return data as GrammarTopic;
}

export function validateTopics(rawTopics: unknown[]): GrammarTopic[] {
  return rawTopics.map(validateTopic);
}

/** Sorts topics into a valid study order, respecting `prerequisites`. */
export function sortByPrerequisites(topics: GrammarTopic[]): GrammarTopic[] {
  const byId = new Map(topics.map((t) => [t.id, t]));
  const visited = new Set<string>();
  const ordered: GrammarTopic[] = [];

  function visit(topic: GrammarTopic, stack: Set<string>) {
    if (visited.has(topic.id)) return;
    if (stack.has(topic.id)) {
      throw new ContentValidationError(`Circular prerequisite involving "${topic.id}"`);
    }
    stack.add(topic.id);
    for (const prereqId of topic.prerequisites) {
      const prereq = byId.get(prereqId);
      if (!prereq) {
        throw new ContentValidationError(`"${topic.id}" lists unknown prerequisite "${prereqId}"`);
      }
      visit(prereq, stack);
    }
    stack.delete(topic.id);
    visited.add(topic.id);
    ordered.push(topic);
  }

  for (const topic of topics) visit(topic, new Set());
  return ordered;
}
