/**
 * Content access layer.
 *
 * The bundled JSON is read-only and shipped with the binary, so it is parsed
 * once at module load and indexed for O(1) lookup. Nothing here touches user
 * progress — that separation is what lets content be replaced wholesale
 * without migrating user data.
 */

import courseBundle from './course.json';
import { assertValidContent } from './validate';
import {
  LANGUAGE_CODES,
  type Course,
  type CourseBundle,
  type Language,
  type LanguageCode,
  type Lesson,
  type SentenceRef,
  type Topic,
  type Unit,
} from '../types/content';

// Nothing from the bundle reaches the app without passing validation first.
// A bad content ship fails loudly here rather than as an undefined-property
// crash deep inside exercise generation on a learner's device.
assertValidContent(courseBundle);
const bundle = courseBundle as unknown as CourseBundle;

export const course: Course = bundle.course;
export const contentSchemaVersion = bundle.schemaVersion;

export const units: Unit[] = course.units;
export const languages: Language[] = course.languages;

const unitsById = new Map<string, Unit>();
const lessonsById = new Map<string, Lesson>();
const topicsById = new Map<string, Topic>();
const sentencesById = new Map<string, SentenceRef>();
/** Ordered lesson list, flattened across units — the course "path". */
const lessonPath: Lesson[] = [];

for (const unit of units) {
  unitsById.set(unit.id, unit);
  for (const lesson of unit.lessons) {
    lessonsById.set(lesson.id, lesson);
    lessonPath.push(lesson);
    for (const topic of lesson.topics) {
      topicsById.set(topic.id, topic);
      for (const example of topic.examples) {
        for (const language of LANGUAGE_CODES) {
          const ref: SentenceRef = {
            id: `${topic.id}:${example.index}:${language}`,
            topicId: topic.id,
            lessonId: lesson.id,
            unitId: unit.id,
            exampleIndex: example.index,
            language,
            sentence: example.sentences[language],
          };
          sentencesById.set(ref.id, ref);
        }
      }
    }
  }
}

export const languagesByCode = new Map(languages.map((l) => [l.code, l]));

export function getUnit(unitId: string): Unit | undefined {
  return unitsById.get(unitId);
}

export function getLesson(lessonId: string): Lesson | undefined {
  return lessonsById.get(lessonId);
}

export function getTopic(topicId: string): Topic | undefined {
  return topicsById.get(topicId);
}

export function getSentence(sentenceId: string): SentenceRef | undefined {
  return sentencesById.get(sentenceId);
}

export function getLanguage(code: LanguageCode): Language {
  const language = languagesByCode.get(code);
  if (!language) throw new Error(`Unknown language code: ${code}`);
  return language;
}

/** Every lesson in course order. */
export function getLessonPath(): Lesson[] {
  return lessonPath;
}

/** The lesson immediately after `lessonId`, or undefined at the end. */
export function getNextLesson(lessonId: string): Lesson | undefined {
  const index = lessonPath.findIndex((l) => l.id === lessonId);
  if (index < 0) return undefined;
  return lessonPath[index + 1];
}

/** All sentence refs belonging to a lesson, in content order. */
export function getLessonSentences(lessonId: string): SentenceRef[] {
  const lesson = lessonsById.get(lessonId);
  if (!lesson) return [];
  const refs: SentenceRef[] = [];
  for (const topic of lesson.topics) {
    for (const example of topic.examples) {
      for (const language of LANGUAGE_CODES) {
        const ref = sentencesById.get(`${topic.id}:${example.index}:${language}`);
        if (ref) refs.push(ref);
      }
    }
  }
  return refs;
}

export function getTopicSentences(topicId: string): SentenceRef[] {
  const topic = topicsById.get(topicId);
  if (!topic) return [];
  const refs: SentenceRef[] = [];
  for (const example of topic.examples) {
    for (const language of LANGUAGE_CODES) {
      const ref = sentencesById.get(`${topic.id}:${example.index}:${language}`);
      if (ref) refs.push(ref);
    }
  }
  return refs;
}

/**
 * Shape guard for ids that arrive from outside the app — router params, deep
 * links, stored rows written by an older version.
 */
const CONTENT_ID_PATTERN = /^[A-Za-z0-9_:-]{1,120}$/;

export function isContentId(value: unknown): value is string {
  return typeof value === 'string' && CONTENT_ID_PATTERN.test(value);
}

export const totalSentenceCount = sentencesById.size;
export const totalLessonCount = lessonPath.length;
