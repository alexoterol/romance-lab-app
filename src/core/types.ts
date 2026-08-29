/**
 * Core content schema for Romanica.
 *
 * Every piece of learning content is keyed by the same four language codes,
 * which is what makes the four-column comparative view possible everywhere
 * in the app (grammar tables, vocab cards, example sentences).
 */

export type LanguageCode = "es" | "pt" | "it" | "fr";

export const LANGUAGES: { code: LanguageCode; name: string; flagEmoji: string }[] = [
  { code: "es", name: "Spanish", flagEmoji: "🇪🇸" },
  { code: "pt", name: "Portuguese", flagEmoji: "🇵🇹" },
  { code: "it", name: "Italian", flagEmoji: "🇮🇹" },
  { code: "fr", name: "French", flagEmoji: "🇫🇷" },
];

export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

/** A single sentence rendered in all four languages plus English glosses. */
export interface ExampleSentence {
  es: string;
  pt: string;
  it: string;
  fr: string;
  /** Word-for-word-ish gloss, useful for seeing structural differences. */
  enLiteral: string;
  /** Natural, idiomatic English translation. */
  enNatural: string;
}

/** One row of a four-column comparative grammar table. */
export interface ComparisonRow {
  id: string;
  /** Short label for the concept this row illustrates, e.g. "Nouns ending in -o/-e/-a". */
  concept: string;
  /** The rule statement, phrased per language (they're often not identical). */
  rule: Record<LanguageCode, string>;
  example: ExampleSentence;
  /** Exceptions, false-friend warnings, or "gotchas" worth flagging. */
  note?: string;
}

/** A flashcard-style vocabulary or grammar-drill item, reviewed via SRS. */
export interface VocabCard {
  id: string;
  topicId: string;
  /** What's shown on the front of the card, e.g. an English prompt or an ES word. */
  prompt: string;
  answers: Record<LanguageCode, string>;
  example?: ExampleSentence;
  tags: string[];
  cefr: CEFRLevel;
}

export type ExerciseType =
  | "multiple_choice"
  | "fill_in_blank"
  | "conjugation_drill"
  | "translation"
  | "listening";

export interface Exercise {
  id: string;
  type: ExerciseType;
  language: LanguageCode;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface CulturalNote {
  id: string;
  title: string;
  body: string;
  relatedLanguages: LanguageCode[];
}

/** One teaching unit: a grammar topic taught across all four languages at once. */
export interface GrammarTopic {
  id: string;
  chapterNumber: number;
  title: string;
  cefr: CEFRLevel;
  /** Short plain-language framing before the comparison table. */
  introduction: string;
  comparisonTable: ComparisonRow[];
  vocabCards: VocabCard[];
  exercises: Exercise[];
  culturalNotes: CulturalNote[];
  /** IDs of topics that should be studied before this one. */
  prerequisites: string[];
}

export interface Curriculum {
  version: string;
  topics: GrammarTopic[];
}
