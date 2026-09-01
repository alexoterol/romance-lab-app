/**
 * Exercise generation.
 *
 * The course content is comparative grammar — glossed sentences in four
 * languages — with no authored exercises, no vocabulary list and no audio.
 * Every exercise the learner sees is derived here from that material:
 *
 *   multiple_choice  which language is this / which sentence means the same
 *   fill_blank       one word masked, literal gloss as the clue
 *   matching         the same idea paired across two languages
 *   listening        sentence spoken via TTS, pick the meaning
 *   reorder          word bank assembled back into the sentence
 *
 * Generation is deterministic given a seed, so re-entering a lesson gives the
 * same exercises rather than reshuffling under the learner.
 */

import { getLanguage, getTopic, languages } from '../content';
import type { LanguageCode, Lesson, SentenceRef, Topic } from '../types/content';
import { LANGUAGE_CODES } from '../types/content';
import type {
  Choice,
  Exercise,
  FillBlankExercise,
  ListeningExercise,
  MatchingExercise,
  MultipleChoiceExercise,
  ReorderExercise,
} from '../types/exercise';
import { createRng, hashString, type Rng } from '../utils/random';

/** Reorder is unreadable below this and tedious above it. */
const REORDER_MIN_TOKENS = 3;
const REORDER_MAX_TOKENS = 9;
const CHOICE_COUNT = 4;
const MATCHING_MIN_PAIRS = 3;
const MATCHING_MAX_PAIRS = 4;

/** Leading/trailing punctuation around a word, so "nuevo." -> "nuevo". */
const WORD_SHAPE = /^([^\p{L}\p{N}]*)([\p{L}\p{N}''-]+)([^\p{L}\p{N}]*)$/u;

interface WordToken {
  raw: string;
  prefix: string;
  core: string;
  suffix: string;
  index: number;
}

function tokenizeSentence(text: string): WordToken[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((raw, index) => {
      const match = WORD_SHAPE.exec(raw);
      if (!match) return { raw, prefix: '', core: raw, suffix: '', index };
      return {
        raw,
        prefix: match[1] ?? '',
        core: match[2] ?? raw,
        suffix: match[3] ?? '',
        index,
      };
    });
}

/**
 * Pick `count` distractors from `pool`, excluding anything whose label
 * collides with the answer. Returns fewer than requested if the pool is thin
 * rather than padding with duplicates.
 */
function pickDistractors<T>(
  pool: readonly T[],
  labelOf: (item: T) => string,
  excludeLabels: string[],
  count: number,
  rng: Rng,
): T[] {
  const seen = new Set(excludeLabels.map((l) => l.toLowerCase()));
  const chosen: T[] = [];

  for (const item of rng.shuffle(pool)) {
    if (chosen.length >= count) break;
    const label = labelOf(item).toLowerCase();
    if (seen.has(label)) continue;
    seen.add(label);
    chosen.push(item);
  }

  return chosen;
}

function shuffledChoices(correct: Choice, distractors: Choice[], rng: Rng): Choice[] {
  return rng.shuffle([correct, ...distractors]);
}

// --- Individual generators -----------------------------------------------

/** "Which language is this?" — the pattern-recognition drill. */
export function makeLanguageIdExercise(ref: SentenceRef, topic: Topic): MultipleChoiceExercise {
  const choices: Choice[] = languages.map((language) => ({
    id: language.code,
    label: language.name,
    sublabel: language.endonym,
  }));

  return {
    id: `mc-lang:${ref.id}`,
    kind: 'multiple_choice',
    topicId: topic.id,
    lessonId: topic.lessonId,
    unitId: topic.unitId,
    sentenceIds: [ref.id],
    instruction: 'Which language is this?',
    prompt: ref.sentence.text,
    promptSublabel: ref.sentence.naturalGloss,
    choices,
    answerId: ref.language,
    teachingNote: topic.watchOut ?? undefined,
  };
}

/** "Which Italian sentence means the same?" — cross-language recognition. */
export function makeTranslationExercise(
  from: SentenceRef,
  to: SentenceRef,
  topic: Topic,
  pool: readonly SentenceRef[],
  rng: Rng,
): MultipleChoiceExercise | null {
  const targetLanguage = getLanguage(to.language);

  const candidates = pool.filter(
    (candidate) =>
      candidate.language === to.language &&
      // A distractor from the same example set would be a synonym, not a wrong
      // answer, so exclude the whole example rather than just the sentence.
      !(candidate.topicId === to.topicId && candidate.exampleIndex === to.exampleIndex),
  );

  const distractors = pickDistractors(
    candidates,
    (candidate) => candidate.sentence.text,
    [to.sentence.text],
    CHOICE_COUNT - 1,
    rng,
  );

  if (distractors.length < 2) return null;

  const correctChoice: Choice = { id: to.id, label: to.sentence.text };
  const distractorChoices: Choice[] = distractors.map((d) => ({ id: d.id, label: d.sentence.text }));

  return {
    id: `mc-translate:${from.id}->${to.language}`,
    kind: 'multiple_choice',
    topicId: topic.id,
    lessonId: topic.lessonId,
    unitId: topic.unitId,
    sentenceIds: [from.id, to.id],
    instruction: `Which ${targetLanguage.name} sentence means the same?`,
    prompt: from.sentence.text,
    promptSublabel: `${getLanguage(from.language).name} · ${from.sentence.naturalGloss}`,
    choices: shuffledChoices(correctChoice, distractorChoices, rng),
    answerId: to.id,
    teachingNote: topic.watchOut ?? undefined,
  };
}

/** One word masked out, with the word-for-word gloss as the clue. */
export function makeFillBlankExercise(
  ref: SentenceRef,
  topic: Topic,
  rng: Rng,
): FillBlankExercise | null {
  const tokens = tokenizeSentence(ref.sentence.text);
  if (tokens.length < 2) return null;

  // Prefer a substantial word, and prefer not to mask the first one (its
  // capitalisation gives the answer away and reads oddly as "___ libro").
  const substantial = tokens.filter((t) => t.core.length >= 3);
  const preferred = substantial.filter((t) => t.index > 0);
  const candidates = preferred.length > 0 ? preferred : substantial.length > 0 ? substantial : tokens;
  if (candidates.length === 0) return null;

  const target = rng.pick(candidates);

  const prompt = tokens
    .map((token) => (token.index === target.index ? `${token.prefix}___${token.suffix}` : token.raw))
    .join(' ');

  return {
    id: `fill:${ref.id}:${target.index}`,
    kind: 'fill_blank',
    topicId: topic.id,
    lessonId: topic.lessonId,
    unitId: topic.unitId,
    sentenceIds: [ref.id],
    instruction: `Complete the ${getLanguage(ref.language).name} sentence`,
    prompt,
    promptSublabel: ref.sentence.literalGloss,
    answer: target.core,
    acceptedAnswers: [],
    language: ref.language,
    teachingNote: topic.watchOut ?? undefined,
  };
}

/** Same idea, two languages, matched up — the comparative drill. */
export function makeMatchingExercise(
  refs: readonly SentenceRef[],
  left: LanguageCode,
  right: LanguageCode,
  topic: Topic,
  rng: Rng,
): MatchingExercise | null {
  // One pair per example set, so the two columns are genuinely parallel.
  const byExample = new Map<string, { left?: SentenceRef; right?: SentenceRef }>();
  for (const ref of refs) {
    const key = `${ref.topicId}:${ref.exampleIndex}`;
    const entry = byExample.get(key) ?? {};
    if (ref.language === left) entry.left = ref;
    if (ref.language === right) entry.right = ref;
    byExample.set(key, entry);
  }

  const complete = [...byExample.entries()].filter(
    ([, entry]) => entry.left && entry.right,
  );
  if (complete.length < MATCHING_MIN_PAIRS) return null;

  const selected = rng.shuffle(complete).slice(0, MATCHING_MAX_PAIRS);

  const pairs = selected.map(([key, entry]) => ({
    id: key,
    left: entry.left!.sentence.text,
    right: entry.right!.sentence.text,
  }));

  return {
    id: `match:${topic.lessonId}:${left}-${right}`,
    kind: 'matching',
    topicId: topic.id,
    lessonId: topic.lessonId,
    unitId: topic.unitId,
    sentenceIds: selected.flatMap(([, entry]) => [entry.left!.id, entry.right!.id]),
    instruction: 'Match the sentences that mean the same',
    prompt: `${getLanguage(left).name} ↔ ${getLanguage(right).name}`,
    pairs,
    leftLabel: getLanguage(left).name,
    rightLabel: getLanguage(right).name,
  };
}

/**
 * Spoken prompt, meaning as the answer. There is no bundled audio, so the
 * sentence is synthesised with expo-speech at play time.
 */
export function makeListeningExercise(
  ref: SentenceRef,
  topic: Topic,
  pool: readonly SentenceRef[],
  rng: Rng,
): ListeningExercise | null {
  const language = getLanguage(ref.language);

  // Distractor meanings must come from other example sets: within one set all
  // four languages share the same English gloss.
  const candidates = pool.filter(
    (candidate) => !(candidate.topicId === ref.topicId && candidate.exampleIndex === ref.exampleIndex),
  );

  const distractors = pickDistractors(
    candidates,
    (candidate) => candidate.sentence.naturalGloss,
    [ref.sentence.naturalGloss],
    CHOICE_COUNT - 1,
    rng,
  );

  if (distractors.length < 2) return null;

  const correctChoice: Choice = { id: ref.id, label: ref.sentence.naturalGloss };
  const distractorChoices: Choice[] = distractors.map((d) => ({
    id: d.id,
    label: d.sentence.naturalGloss,
  }));

  return {
    id: `listen:${ref.id}`,
    kind: 'listening',
    topicId: topic.id,
    lessonId: topic.lessonId,
    unitId: topic.unitId,
    sentenceIds: [ref.id],
    instruction: `Listen — what does this ${language.name} sentence mean?`,
    speech: { text: ref.sentence.text, locale: language.speechLocale },
    choices: shuffledChoices(correctChoice, distractorChoices, rng),
    answerId: ref.id,
    transcript: ref.sentence.text,
    teachingNote: topic.watchOut ?? undefined,
  };
}

/** Word bank reassembled into the sentence — drills word order directly. */
export function makeReorderExercise(
  ref: SentenceRef,
  topic: Topic,
  rng: Rng,
): ReorderExercise | null {
  const words = ref.sentence.text.split(/\s+/).filter(Boolean);
  if (words.length < REORDER_MIN_TOKENS || words.length > REORDER_MAX_TOKENS) return null;

  // Guarantee a shuffle that isn't already the answer.
  let tokens = rng.shuffle(words);
  for (let attempt = 0; attempt < 5 && tokens.join(' ') === words.join(' '); attempt++) {
    tokens = rng.shuffle(words);
  }
  if (tokens.join(' ') === words.join(' ')) return null;

  return {
    id: `reorder:${ref.id}`,
    kind: 'reorder',
    topicId: topic.id,
    lessonId: topic.lessonId,
    unitId: topic.unitId,
    sentenceIds: [ref.id],
    instruction: `Put the ${getLanguage(ref.language).name} sentence in order`,
    prompt: ref.sentence.naturalGloss,
    tokens,
    answer: words,
    language: ref.language,
    teachingNote: topic.watchOut ?? undefined,
  };
}

// --- Session assembly ----------------------------------------------------

export interface SessionOptions {
  /** Deterministic seed; defaults to a hash of the lesson id. */
  seed?: number;
  maxExercises?: number;
  /** Restricts which languages appear as prompts. Defaults to all four. */
  languages?: LanguageCode[];
  /**
   * Sequencing strategy. Defaults to `interleaved`; callers should pass
   * `blocked` for a learner's first pass through a lesson.
   */
  practiceOrder?: PracticeOrder;
}

/**
 * How a lesson's exercises are sequenced.
 *
 * `blocked` groups everything for one grammar topic together before moving to
 * the next; `interleaved` mixes topics and exercise kinds throughout.
 *
 * Interleaving is the better-known "desirable difficulty", but it is not
 * universally better. Hwang et al. (2025, *Language Learning*) found that
 * interleaving imposed early was an *undesirable* difficulty for lower-
 * achieving learners, who first needed blocked practice to build and automate
 * the underlying declarative knowledge; a hybrid blocked-then-interleaved
 * sequence let them benefit from interleaving once they had it. The app
 * therefore blocks a learner's first pass through a lesson and interleaves
 * every pass after that.
 */
export type PracticeOrder = 'blocked' | 'interleaved';

/**
 * Group exercises by topic, keeping content order between topics and varying
 * exercise kind within each block.
 */
export function blockByTopic(exercises: Exercise[]): Exercise[] {
  const blocks = new Map<string, Exercise[]>();
  for (const exercise of exercises) {
    const block = blocks.get(exercise.topicId);
    if (block) block.push(exercise);
    else blocks.set(exercise.topicId, [exercise]);
  }

  // Within a block, still avoid two identical kinds back to back — that is
  // varying the *task*, not the *topic*, so it doesn't undo the blocking.
  return [...blocks.values()].flatMap((block) => interleaveKinds(block));
}

/** Spread exercise kinds out so the same type never lands twice in a row. */
export function interleaveKinds(exercises: Exercise[]): Exercise[] {
  const remaining = [...exercises];
  const ordered: Exercise[] = [];
  let lastKind: string | null = null;

  while (remaining.length > 0) {
    let index = remaining.findIndex((exercise) => exercise.kind !== lastKind);
    if (index === -1) index = 0; // only one kind left; accept the repeat
    const [next] = remaining.splice(index, 1);
    if (!next) break;
    ordered.push(next);
    lastKind = next.kind;
  }

  return ordered;
}

function refsFor(lesson: Lesson, allowed: LanguageCode[]): SentenceRef[] {
  const refs: SentenceRef[] = [];
  for (const topic of lesson.topics) {
    for (const example of topic.examples) {
      for (const language of allowed) {
        refs.push({
          id: `${topic.id}:${example.index}:${language}`,
          topicId: topic.id,
          lessonId: lesson.id,
          unitId: lesson.unitId,
          exampleIndex: example.index,
          language,
          sentence: example.sentences[language],
        });
      }
    }
  }
  return refs;
}

/**
 * Build a lesson's exercise set. Rotates through languages and kinds so a
 * lesson covers all four languages rather than drilling one.
 */
export function buildLessonSession(lesson: Lesson, options: SessionOptions = {}): Exercise[] {
  const {
    seed = hashString(lesson.id),
    maxExercises = 10,
    languages: allowed = [...LANGUAGE_CODES],
    practiceOrder = 'interleaved',
  } = options;

  const rng = createRng(seed);
  const refs = refsFor(lesson, allowed);
  if (refs.length === 0) return [];

  const generated: Exercise[] = [];

  let rotation = 0;
  for (const topic of lesson.topics) {
    for (const example of topic.examples) {
      const exampleRefs = refs.filter(
        (ref) => ref.topicId === topic.id && ref.exampleIndex === example.index,
      );
      if (exampleRefs.length === 0) continue;

      // Rotate the prompt language per example so all four get airtime.
      const primary = exampleRefs[rotation % exampleRefs.length] as SentenceRef;
      const secondary = exampleRefs[(rotation + 1) % exampleRefs.length] as SentenceRef;
      rotation++;

      const translation = makeTranslationExercise(primary, secondary, topic, refs, rng);
      if (translation) generated.push(translation);

      const fill = makeFillBlankExercise(secondary, topic, rng);
      if (fill) generated.push(fill);

      const listening = makeListeningExercise(primary, topic, refs, rng);
      if (listening) generated.push(listening);

      const reorder = makeReorderExercise(secondary, topic, rng);
      if (reorder) generated.push(reorder);

      generated.push(makeLanguageIdExercise(primary, topic));
    }
  }

  // One matching exercise per lesson, if there is enough parallel material.
  const firstTopic = lesson.topics[0];
  if (firstTopic && allowed.length >= 2) {
    const left = allowed[0] as LanguageCode;
    const right = allowed[allowed.length - 1] as LanguageCode;
    const matching = makeMatchingExercise(refs, left, right, firstTopic, rng);
    if (matching) generated.push(matching);
  }

  // Cap first, then order: trimming after sequencing could lop the tail off a
  // topic block and leave the lesson lopsided.
  const selected = rng.shuffle(generated).slice(0, maxExercises);

  return practiceOrder === 'blocked' ? blockByTopic(selected) : interleaveKinds(selected);
}

/**
 * Build a review session from due items. One exercise per due sentence, with
 * the kind varied by position so review doesn't become the same drill twice.
 */
export function buildReviewSession(
  dueRefs: readonly SentenceRef[],
  options: SessionOptions = {},
): Exercise[] {
  const { seed = hashString(dueRefs.map((r) => r.id).join('|')), maxExercises = 20 } = options;
  const rng = createRng(seed);

  const pool = dueRefs.length >= CHOICE_COUNT ? dueRefs : dueRefs;
  const exercises: Exercise[] = [];

  dueRefs.slice(0, maxExercises).forEach((ref, index) => {
    const topic = getTopic(ref.topicId);
    if (!topic) return;

    // Cycle the kind by position, falling back when content can't support it.
    const attempts = [
      () => makeFillBlankExercise(ref, topic, rng),
      () => makeListeningExercise(ref, topic, pool, rng),
      () => makeReorderExercise(ref, topic, rng),
      () => makeLanguageIdExercise(ref, topic),
    ];

    for (let offset = 0; offset < attempts.length; offset++) {
      const attempt = attempts[(index + offset) % attempts.length];
      const exercise = attempt?.();
      if (exercise) {
        exercises.push(exercise);
        return;
      }
    }
  });

  return interleaveKinds(exercises);
}
