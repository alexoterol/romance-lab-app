import { getLessonPath, units } from '../../content';
import type { Lesson, SentenceRef } from '../../types/content';
import type { Exercise } from '../../types/exercise';
import { createRng, hashString } from '../../utils/random';
import {
  blockByTopic,
  buildLessonSession,
  buildReviewSession,
  interleaveKinds,
  makeFillBlankExercise,
  makeLanguageIdExercise,
  makeListeningExercise,
  makeMatchingExercise,
  makeReorderExercise,
  makeTranslationExercise,
} from '../generators';
import { emptyDraftFor, gradeExercise, isDraftReady } from '../grade';

const firstLesson = getLessonPath()[0] as Lesson;
const firstTopic = firstLesson.topics[0]!;

function refFor(language: SentenceRef['language'], exampleIndex = 0): SentenceRef {
  const example = firstTopic.examples[exampleIndex]!;
  return {
    id: `${firstTopic.id}:${example.index}:${language}`,
    topicId: firstTopic.id,
    lessonId: firstTopic.lessonId,
    unitId: firstTopic.unitId,
    exampleIndex: example.index,
    language,
    sentence: example.sentences[language],
  };
}

function allRefs(lesson: Lesson): SentenceRef[] {
  const refs: SentenceRef[] = [];
  for (const topic of lesson.topics) {
    for (const example of topic.examples) {
      for (const language of ['es', 'pt', 'it', 'fr'] as const) {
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

describe('makeLanguageIdExercise', () => {
  it('offers all four languages and marks the right one', () => {
    const ref = refFor('fr');
    const exercise = makeLanguageIdExercise(ref, firstTopic);

    expect(exercise.kind).toBe('multiple_choice');
    expect(exercise.choices).toHaveLength(4);
    expect(exercise.answerId).toBe('fr');
    expect(exercise.prompt).toBe(ref.sentence.text);
    expect(exercise.sentenceIds).toEqual([ref.id]);
  });
});

describe('makeTranslationExercise', () => {
  it('builds a choice list containing the correct counterpart', () => {
    const rng = createRng(1);
    const exercise = makeTranslationExercise(
      refFor('es'),
      refFor('fr'),
      firstTopic,
      allRefs(firstLesson),
      rng,
    );

    expect(exercise).not.toBeNull();
    expect(exercise!.choices.map((choice) => choice.id)).toContain(refFor('fr').id);
    expect(exercise!.answerId).toBe(refFor('fr').id);
  });

  it('never offers another language as a distractor', () => {
    const rng = createRng(7);
    const exercise = makeTranslationExercise(
      refFor('es'),
      refFor('it'),
      firstTopic,
      allRefs(firstLesson),
      rng,
    )!;

    const italianTexts = new Set(
      allRefs(firstLesson)
        .filter((ref) => ref.language === 'it')
        .map((ref) => ref.sentence.text),
    );

    for (const choice of exercise.choices) {
      expect(italianTexts.has(choice.label)).toBe(true);
    }
  });

  it('returns null when the pool is too small for distractors', () => {
    const rng = createRng(3);
    expect(
      makeTranslationExercise(refFor('es'), refFor('fr'), firstTopic, [refFor('fr')], rng),
    ).toBeNull();
  });
});

describe('makeFillBlankExercise', () => {
  it('masks exactly one word and keeps it as the answer', () => {
    const exercise = makeFillBlankExercise(refFor('es'), firstTopic, createRng(5))!;

    expect(exercise.kind).toBe('fill_blank');
    expect(exercise.prompt).toContain('___');
    expect(exercise.prompt.match(/___/g)).toHaveLength(1);
    expect(exercise.answer.length).toBeGreaterThan(0);
    expect(exercise.prompt).not.toContain(exercise.answer);
  });

  it('reconstructs the original sentence when the answer is filled back in', () => {
    const ref = refFor('it');
    const exercise = makeFillBlankExercise(ref, firstTopic, createRng(11))!;
    expect(exercise.prompt.replace('___', exercise.answer)).toBe(ref.sentence.text);
  });

  it('uses the literal gloss as the clue', () => {
    const ref = refFor('pt');
    const exercise = makeFillBlankExercise(ref, firstTopic, createRng(2))!;
    expect(exercise.promptSublabel).toBe(ref.sentence.literalGloss);
  });
});

describe('makeReorderExercise', () => {
  it('shuffles the words without changing the multiset', () => {
    const ref = refFor('fr');
    const exercise = makeReorderExercise(ref, firstTopic, createRng(9));

    if (!exercise) return; // sentence outside the length window
    expect([...exercise.tokens].sort()).toEqual([...exercise.answer].sort());
    expect(exercise.answer.join(' ')).toBe(ref.sentence.text);
  });

  it('never hands back the answer already in order', () => {
    for (let seed = 0; seed < 40; seed++) {
      const exercise = makeReorderExercise(refFor('es'), firstTopic, createRng(seed));
      if (!exercise) continue;
      expect(exercise.tokens.join(' ')).not.toBe(exercise.answer.join(' '));
    }
  });

  it('declines a sentence that is too short to reorder', () => {
    const ref = refFor('es');
    const shortRef: SentenceRef = {
      ...ref,
      sentence: { ...ref.sentence, text: 'Sí.' },
    };
    expect(makeReorderExercise(shortRef, firstTopic, createRng(1))).toBeNull();
  });
});

describe('makeListeningExercise', () => {
  it('speaks in the sentence language and asks for the meaning', () => {
    const ref = refFor('pt');
    const exercise = makeListeningExercise(ref, firstTopic, allRefs(firstLesson), createRng(4))!;

    expect(exercise.speech.text).toBe(ref.sentence.text);
    expect(exercise.speech.locale).toBe('pt-PT');
    expect(exercise.transcript).toBe(ref.sentence.text);
    expect(exercise.choices.map((choice) => choice.label)).toContain(ref.sentence.naturalGloss);
  });

  it('never uses a sibling translation as a distractor', () => {
    // Within one example set all four languages share an English gloss, so a
    // sibling would be a second correct answer.
    const ref = refFor('es');
    const exercise = makeListeningExercise(ref, firstTopic, allRefs(firstLesson), createRng(6))!;

    const correctLabelCount = exercise.choices.filter(
      (choice) => choice.label === ref.sentence.naturalGloss,
    ).length;

    expect(correctLabelCount).toBe(1);
  });
});

describe('makeMatchingExercise', () => {
  it('pairs the same idea across two languages', () => {
    const lessonWithEnough = getLessonPath().find(
      (lesson) => lesson.topics.reduce((sum, topic) => sum + topic.examples.length, 0) >= 3,
    )!;

    const exercise = makeMatchingExercise(
      allRefs(lessonWithEnough),
      'es',
      'fr',
      lessonWithEnough.topics[0]!,
      createRng(8),
    );

    expect(exercise).not.toBeNull();
    expect(exercise!.pairs.length).toBeGreaterThanOrEqual(3);
    expect(exercise!.leftLabel).toBe('Spanish');
    expect(exercise!.rightLabel).toBe('French');
  });

  it('returns null when there is not enough parallel material', () => {
    expect(
      makeMatchingExercise([refFor('es'), refFor('fr')], 'es', 'fr', firstTopic, createRng(1)),
    ).toBeNull();
  });
});

describe('interleaveKinds', () => {
  it('avoids two exercises of the same kind in a row where possible', () => {
    const exercises = [
      { kind: 'fill_blank' },
      { kind: 'fill_blank' },
      { kind: 'listening' },
      { kind: 'listening' },
    ] as unknown as Exercise[];

    const ordered = interleaveKinds(exercises);

    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i]!.kind).not.toBe(ordered[i - 1]!.kind);
    }
  });

  it('accepts a repeat when only one kind remains', () => {
    const exercises = [{ kind: 'listening' }, { kind: 'listening' }] as unknown as Exercise[];
    expect(interleaveKinds(exercises)).toHaveLength(2);
  });

  it('keeps every exercise', () => {
    const exercises = Array.from({ length: 9 }, (_, i) => ({
      kind: i % 3 === 0 ? 'fill_blank' : i % 3 === 1 ? 'listening' : 'reorder',
      id: String(i),
    })) as unknown as Exercise[];

    expect(interleaveKinds(exercises)).toHaveLength(9);
  });
});

describe('blockByTopic', () => {
  it('keeps every exercise for one topic together', () => {
    const exercises = [
      { kind: 'fill_blank', topicId: 'a', id: '1' },
      { kind: 'listening', topicId: 'b', id: '2' },
      { kind: 'reorder', topicId: 'a', id: '3' },
      { kind: 'fill_blank', topicId: 'b', id: '4' },
    ] as unknown as Exercise[];

    const ordered = blockByTopic(exercises);
    const topicRun = ordered.map((exercise) => exercise.topicId);

    // Each topic should appear as one contiguous run.
    const runs = topicRun.filter((topic, index) => topic !== topicRun[index - 1]);
    expect(runs).toHaveLength(new Set(topicRun).size);
  });

  it('still varies exercise kind inside a block', () => {
    const exercises = [
      { kind: 'fill_blank', topicId: 'a', id: '1' },
      { kind: 'fill_blank', topicId: 'a', id: '2' },
      { kind: 'listening', topicId: 'a', id: '3' },
      { kind: 'listening', topicId: 'a', id: '4' },
    ] as unknown as Exercise[];

    const ordered = blockByTopic(exercises);
    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i]!.kind).not.toBe(ordered[i - 1]!.kind);
    }
  });

  it('keeps every exercise', () => {
    const exercises = [
      { kind: 'fill_blank', topicId: 'a', id: '1' },
      { kind: 'listening', topicId: 'b', id: '2' },
      { kind: 'reorder', topicId: 'c', id: '3' },
    ] as unknown as Exercise[];
    expect(blockByTopic(exercises)).toHaveLength(3);
  });
});

describe('buildLessonSession', () => {
  it('is deterministic for a given seed', () => {
    const a = buildLessonSession(firstLesson, { seed: 42 });
    const b = buildLessonSession(firstLesson, { seed: 42 });
    expect(a.map((exercise) => exercise.id)).toEqual(b.map((exercise) => exercise.id));
  });

  it('produces a different set for a different seed', () => {
    const a = buildLessonSession(firstLesson, { seed: 1 });
    const b = buildLessonSession(firstLesson, { seed: 999 });
    expect(a.map((exercise) => exercise.id)).not.toEqual(b.map((exercise) => exercise.id));
  });

  it('respects the exercise cap', () => {
    expect(buildLessonSession(firstLesson, { seed: 1, maxExercises: 4 })).toHaveLength(4);
  });

  it('blocks by topic on a first pass and interleaves afterwards', () => {
    // Hwang et al. (2025) found early interleaving is an *undesirable*
    // difficulty; the first pass through a lesson should be blocked.
    const multiTopic = getLessonPath().find((lesson) => lesson.topics.length > 1);
    if (!multiTopic) return;

    const blocked = buildLessonSession(multiTopic, { seed: 5, practiceOrder: 'blocked' });
    const topics = blocked.map((exercise) => exercise.topicId);
    const transitions = topics.filter((topic, index) => topic !== topics[index - 1]).length;

    expect(transitions).toBe(new Set(topics).size);

    const interleaved = buildLessonSession(multiTopic, { seed: 5, practiceOrder: 'interleaved' });
    expect(interleaved.map((e) => e.id).sort()).toEqual(blocked.map((e) => e.id).sort());
  });

  it('defaults to interleaved ordering', () => {
    const explicit = buildLessonSession(firstLesson, { seed: 9, practiceOrder: 'interleaved' });
    const implicit = buildLessonSession(firstLesson, { seed: 9 });
    expect(implicit.map((e) => e.id)).toEqual(explicit.map((e) => e.id));
  });

  it('only uses the languages it is given', () => {
    const exercises = buildLessonSession(firstLesson, { seed: 3, languages: ['es', 'fr'] });

    for (const exercise of exercises) {
      for (const sentenceId of exercise.sentenceIds) {
        const language = sentenceId.split(':').pop();
        expect(['es', 'fr']).toContain(language);
      }
    }
  });

  it('generates a usable session for every lesson in the course', () => {
    for (const lesson of getLessonPath()) {
      const exercises = buildLessonSession(lesson);

      expect(exercises.length).toBeGreaterThan(0);

      for (const exercise of exercises) {
        // Every generated exercise must be answerable and self-consistent.
        expect(exercise.sentenceIds.length).toBeGreaterThan(0);
        expect(exercise.instruction.length).toBeGreaterThan(0);
        expect(exercise.lessonId).toBe(lesson.id);
        expect(exercise.unitId).toBe(lesson.unitId);

        if (exercise.kind === 'multiple_choice' || exercise.kind === 'listening') {
          expect(exercise.choices.length).toBeGreaterThanOrEqual(3);
          // The answer must be among the choices.
          expect(exercise.choices.some((choice) => choice.id === exercise.answerId)).toBe(true);
          // No duplicate labels, which would create two correct answers.
          const labels = exercise.choices.map((choice) => choice.label);
          expect(new Set(labels).size).toBe(labels.length);
        }
      }
    }
  });

  it('produces exercises that grade as correct when answered correctly', () => {
    for (const lesson of getLessonPath().slice(0, 8)) {
      for (const exercise of buildLessonSession(lesson)) {
        const draft = correctDraftFor(exercise);
        expect(isDraftReady(exercise, draft)).toBe(true);
        expect(gradeExercise(exercise, draft).correct).toBe(true);
      }
    }
  });

  it('covers several exercise kinds across the course', () => {
    const kinds = new Set<string>();
    for (const lesson of getLessonPath()) {
      for (const exercise of buildLessonSession(lesson)) kinds.add(exercise.kind);
    }

    // All five types should be reachable from the real content.
    expect(kinds).toEqual(
      new Set(['multiple_choice', 'fill_blank', 'listening', 'reorder', 'matching']),
    );
  });
});

describe('buildReviewSession', () => {
  it('builds one exercise per due sentence', () => {
    const refs = allRefs(firstLesson).slice(0, 5);
    const exercises = buildReviewSession(refs, { seed: 2 });
    expect(exercises.length).toBeGreaterThan(0);
    expect(exercises.length).toBeLessThanOrEqual(refs.length);
  });

  it('respects the batch cap', () => {
    const refs = getLessonPath().flatMap((lesson) => allRefs(lesson));
    expect(buildReviewSession(refs, { seed: 1, maxExercises: 6 }).length).toBeLessThanOrEqual(6);
  });

  it('handles an empty due list', () => {
    expect(buildReviewSession([])).toEqual([]);
  });
});

/** The draft a learner would submit if they answered perfectly. */
function correctDraftFor(exercise: Exercise) {
  switch (exercise.kind) {
    case 'multiple_choice':
    case 'listening':
      return { kind: 'choice' as const, choiceId: exercise.answerId };
    case 'fill_blank':
      return { kind: 'text' as const, text: exercise.answer };
    case 'reorder':
      return { kind: 'tokens' as const, tokens: exercise.answer };
    case 'matching':
      return {
        kind: 'pairs' as const,
        assignments: Object.fromEntries(exercise.pairs.map((pair) => [pair.id, pair.id])),
      };
  }
}

describe('content sanity', () => {
  it('has the expected shape', () => {
    expect(units).toHaveLength(14);
    expect(getLessonPath()).toHaveLength(31);
  });

  it('gives every lesson at least one topic with examples', () => {
    for (const lesson of getLessonPath()) {
      expect(lesson.topics.length).toBeGreaterThan(0);
      for (const topic of lesson.topics) {
        expect(topic.examples.length).toBeGreaterThan(0);
        for (const example of topic.examples) {
          for (const language of ['es', 'pt', 'it', 'fr'] as const) {
            expect(example.sentences[language].text.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it('has unique lesson and topic ids', () => {
    const lessonIds = getLessonPath().map((lesson) => lesson.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);

    const topicIds = getLessonPath().flatMap((lesson) => lesson.topics.map((topic) => topic.id));
    expect(new Set(topicIds).size).toBe(topicIds.length);
  });
});

describe('hashString', () => {
  it('is stable and distinct', () => {
    expect(hashString('ch1-l1')).toBe(hashString('ch1-l1'));
    expect(hashString('ch1-l1')).not.toBe(hashString('ch1-l2'));
  });
});
