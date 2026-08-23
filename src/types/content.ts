/**
 * Content types. These describe the bundled, read-only JSON produced by
 * `npm run content:build`. Nothing in here knows about a user — progress
 * types live in ./progress.ts, and the two are joined only in the UI layer.
 */

/** The four languages taught side by side. */
export type LanguageCode = 'es' | 'pt' | 'it' | 'fr';

export const LANGUAGE_CODES: readonly LanguageCode[] = ['es', 'pt', 'it', 'fr'];

export interface Language {
  code: LanguageCode;
  name: string;
  endonym: string;
  /** BCP-47 tag handed to expo-speech for listening exercises. */
  speechLocale: string;
}

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/** One sentence in one language, with both glosses. */
export interface GlossedSentence {
  text: string;
  /** Word-for-word, so the learner sees *why* the order is what it is. */
  literalGloss: string;
  naturalGloss: string;
}

/** The same idea in all four languages — the comparative unit of the course. */
export interface ExampleSet {
  /** `${topicId}:${index}` */
  id: string;
  index: number;
  sentences: Record<LanguageCode, GlossedSentence>;
}

/** One grammar rule, taught once across all four languages. */
export interface Topic {
  id: string;
  unitId: string;
  lessonId: string;
  index: number;
  name: string;
  cefrLevel: CefrLevel;
  ruleSummary: string;
  /** Where the pattern stops transferring cleanly. */
  watchOut: string | null;
  examples: ExampleSet[];
}

/** A short sitting: a handful of topics with a progress bar. */
export interface Lesson {
  id: string;
  unitId: string;
  index: number;
  title: string;
  estimatedMinutes: number;
  topics: Topic[];
}

export interface Unit {
  id: string;
  index: number;
  /** Ordinal label, e.g. "Chapter 3". */
  label: string;
  /** The real name, e.g. "Adverbs — formation, position & irregulars". */
  title: string;
  /** lucide-react-native icon name, kebab-case. */
  icon: string;
  /** Derived from lesson titles at build time. */
  description: string;
  cefrLevels: CefrLevel[];
  estimatedMinutes: number;
  lessonCount: number;
  topicCount: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  languages: Language[];
  cefrRange: string;
  cefrLevels: CefrLevel[];
  estimatedMinutes: number;
  unitCount: number;
  lessonCount: number;
  topicCount: number;
  exampleCount: number;
  sentenceCount: number;
  units: Unit[];
}

export interface CourseBundle {
  schemaVersion: number;
  course: Course;
}

/**
 * A single reviewable atom: one sentence, in one language, from one example
 * set. The course has no vocabulary list, so sentences are what spaced
 * repetition schedules.
 *
 * Id format: `${topicId}:${exampleIndex}:${lang}`.
 */
export interface SentenceRef {
  id: string;
  topicId: string;
  lessonId: string;
  unitId: string;
  exampleIndex: number;
  language: LanguageCode;
  sentence: GlossedSentence;
}
