/**
 * Structural validation for the course bundle.
 *
 * The content that ships today is bundled with the binary and therefore
 * trusted, so this is not defending against an attacker. It is defending
 * against a *bad content ship* — a truncated file, a renamed id, a missing
 * language — which would otherwise surface as an undefined-property crash deep
 * inside exercise generation, on a learner's device, with no useful message.
 *
 * It also draws the line that has to exist before content could ever be
 * delivered over the air: nothing from the bundle reaches the app without
 * passing through here first.
 *
 * The check is O(topics) over a few dozen entries, so it runs on every launch.
 */

import { LANGUAGE_CODES, type CourseBundle } from '../types/content';

export class ContentValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Course content failed validation:\n  - ${issues.join('\n  - ')}`);
    this.name = 'ContentValidationError';
    this.issues = issues;
  }
}

/** Ids are used as database keys and in generated exercise ids. */
const ID_PATTERN = /^[A-Za-z0-9_:-]{1,120}$/;

const MAX_ISSUES = 20;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validate a parsed bundle. Returns the list of problems; empty means valid.
 * Collection stops at `MAX_ISSUES` so a wholly malformed file doesn't produce
 * a thousand-line error.
 */
export function collectContentIssues(bundle: unknown): string[] {
  const issues: string[] = [];
  const add = (issue: string) => {
    if (issues.length < MAX_ISSUES) issues.push(issue);
  };

  if (typeof bundle !== 'object' || bundle === null) return ['bundle is not an object'];

  const { schemaVersion, course } = bundle as Partial<CourseBundle>;

  if (typeof schemaVersion !== 'number') add('schemaVersion is missing or not a number');
  if (typeof course !== 'object' || course === null) return [...issues, 'course is missing'];

  if (!isNonEmptyString(course.id)) add('course.id is missing');
  if (!isNonEmptyString(course.title)) add('course.title is missing');

  if (!Array.isArray(course.languages) || course.languages.length === 0) {
    add('course.languages is missing or empty');
  } else {
    for (const language of course.languages) {
      if (!LANGUAGE_CODES.includes(language?.code)) add(`unknown language code: ${language?.code}`);
      if (!isNonEmptyString(language?.speechLocale)) {
        add(`language ${language?.code} has no speechLocale`);
      }
    }
  }

  if (!Array.isArray(course.units) || course.units.length === 0) {
    return [...issues, 'course.units is missing or empty'];
  }

  const unitIds = new Set<string>();
  const lessonIds = new Set<string>();
  const topicIds = new Set<string>();

  for (const unit of course.units) {
    if (!isNonEmptyString(unit?.id) || !ID_PATTERN.test(unit.id)) {
      add(`unit has a missing or malformed id: ${String(unit?.id)}`);
      continue;
    }
    if (unitIds.has(unit.id)) add(`duplicate unit id: ${unit.id}`);
    unitIds.add(unit.id);

    if (!isNonEmptyString(unit.title)) add(`unit ${unit.id} has no title`);
    if (!isNonEmptyString(unit.icon)) add(`unit ${unit.id} has no icon`);

    if (!Array.isArray(unit.lessons) || unit.lessons.length === 0) {
      add(`unit ${unit.id} has no lessons`);
      continue;
    }

    for (const lesson of unit.lessons) {
      if (!isNonEmptyString(lesson?.id) || !ID_PATTERN.test(lesson.id)) {
        add(`lesson in unit ${unit.id} has a missing or malformed id`);
        continue;
      }
      if (lessonIds.has(lesson.id)) add(`duplicate lesson id: ${lesson.id}`);
      lessonIds.add(lesson.id);

      // Progress rows are keyed by lesson id and carry unit id; a mismatch
      // would silently misfile a learner's progress.
      if (lesson.unitId !== unit.id) {
        add(`lesson ${lesson.id} claims unit ${lesson.unitId} but sits under ${unit.id}`);
      }

      if (!Array.isArray(lesson.topics) || lesson.topics.length === 0) {
        add(`lesson ${lesson.id} has no topics`);
        continue;
      }

      for (const topic of lesson.topics) {
        if (!isNonEmptyString(topic?.id) || !ID_PATTERN.test(topic.id)) {
          add(`topic in lesson ${lesson.id} has a missing or malformed id`);
          continue;
        }
        if (topicIds.has(topic.id)) add(`duplicate topic id: ${topic.id}`);
        topicIds.add(topic.id);

        if (!isNonEmptyString(topic.ruleSummary)) add(`topic ${topic.id} has no ruleSummary`);

        if (!Array.isArray(topic.examples) || topic.examples.length === 0) {
          add(`topic ${topic.id} has no examples`);
          continue;
        }

        for (const example of topic.examples) {
          if (typeof example?.index !== 'number') {
            add(`example in topic ${topic.id} has no index`);
            continue;
          }
          const sentences = example.sentences;
          if (typeof sentences !== 'object' || sentences === null) {
            add(`example ${topic.id}:${example.index} has no sentences`);
            continue;
          }
          // Every example must carry all four languages: the comparative
          // exercises assume it, and a missing one becomes an undefined
          // sentence at generation time.
          for (const code of LANGUAGE_CODES) {
            const sentence = sentences[code];
            if (!isNonEmptyString(sentence?.text)) {
              add(`example ${topic.id}:${example.index} is missing ${code} text`);
            }
          }
        }
      }
    }
  }

  return issues;
}

/** Throw if the bundle is unusable. */
export function assertValidContent(bundle: unknown): asserts bundle is CourseBundle {
  const issues = collectContentIssues(bundle);
  if (issues.length > 0) throw new ContentValidationError(issues);
}
