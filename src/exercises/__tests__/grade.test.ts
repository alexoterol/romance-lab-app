import type {
  FillBlankExercise,
  ListeningExercise,
  MatchingExercise,
  MultipleChoiceExercise,
  ReorderExercise,
} from '../../types/exercise';
import { emptyDraftFor, expectedAnswerText, gradeExercise, isDraftReady } from '../grade';

const base = {
  topicId: 't',
  lessonId: 'ch1-l1',
  unitId: 'ch1',
  sentenceIds: ['t:0:es'],
};

const mc: MultipleChoiceExercise = {
  ...base,
  id: 'mc',
  kind: 'multiple_choice',
  instruction: 'Which language?',
  prompt: 'El libro es nuevo.',
  choices: [
    { id: 'es', label: 'Spanish' },
    { id: 'fr', label: 'French' },
  ],
  answerId: 'es',
};

const fill: FillBlankExercise = {
  ...base,
  id: 'fill',
  kind: 'fill_blank',
  instruction: 'Complete it',
  prompt: 'El libro es ___.',
  answer: 'nuevo',
  acceptedAnswers: [],
  language: 'es',
};

const reorder: ReorderExercise = {
  ...base,
  id: 'reorder',
  kind: 'reorder',
  instruction: 'Order it',
  prompt: 'The book is new.',
  tokens: ['libro', 'El', 'nuevo.', 'es'],
  answer: ['El', 'libro', 'es', 'nuevo.'],
  language: 'es',
};

const listening: ListeningExercise = {
  ...base,
  id: 'listen',
  kind: 'listening',
  instruction: 'What did you hear?',
  speech: { text: 'El libro es nuevo.', locale: 'es-ES' },
  choices: [
    { id: 'a', label: 'The book is new.' },
    { id: 'b', label: 'The house is old.' },
  ],
  answerId: 'a',
  transcript: 'El libro es nuevo.',
};

const matching: MatchingExercise = {
  ...base,
  id: 'match',
  kind: 'matching',
  instruction: 'Match them',
  prompt: 'ES <-> FR',
  pairs: [
    { id: 'p1', left: 'uno', right: 'un' },
    { id: 'p2', left: 'dos', right: 'deux' },
  ],
  leftLabel: 'Spanish',
  rightLabel: 'French',
};

describe('emptyDraftFor', () => {
  it('gives each kind the right empty shape', () => {
    expect(emptyDraftFor(mc)).toEqual({ kind: 'choice', choiceId: null });
    expect(emptyDraftFor(listening)).toEqual({ kind: 'choice', choiceId: null });
    expect(emptyDraftFor(fill)).toEqual({ kind: 'text', text: '' });
    expect(emptyDraftFor(reorder)).toEqual({ kind: 'tokens', tokens: [] });
    expect(emptyDraftFor(matching)).toEqual({ kind: 'pairs', assignments: {} });
  });
});

describe('isDraftReady', () => {
  it('is false for every kind before the learner does anything', () => {
    for (const exercise of [mc, fill, reorder, listening, matching]) {
      expect(isDraftReady(exercise, emptyDraftFor(exercise))).toBe(false);
    }
  });

  it('needs a selection for choice exercises', () => {
    expect(isDraftReady(mc, { kind: 'choice', choiceId: 'fr' })).toBe(true);
  });

  it('treats whitespace-only text as not ready', () => {
    expect(isDraftReady(fill, { kind: 'text', text: '   ' })).toBe(false);
    expect(isDraftReady(fill, { kind: 'text', text: 'n' })).toBe(true);
  });

  it('needs every token placed before reorder is ready', () => {
    expect(isDraftReady(reorder, { kind: 'tokens', tokens: ['El', 'libro'] })).toBe(false);
    expect(isDraftReady(reorder, { kind: 'tokens', tokens: reorder.answer })).toBe(true);
  });

  it('needs every pair connected before matching is ready', () => {
    expect(isDraftReady(matching, { kind: 'pairs', assignments: { p1: 'p1' } })).toBe(false);
    expect(isDraftReady(matching, { kind: 'pairs', assignments: { p1: 'p1', p2: 'p2' } })).toBe(true);
  });
});

describe('gradeExercise', () => {
  it('grades a correct multiple choice', () => {
    expect(gradeExercise(mc, { kind: 'choice', choiceId: 'es' })).toEqual({
      given: 'Spanish',
      correct: true,
    });
  });

  it('grades an incorrect multiple choice and records what was chosen', () => {
    expect(gradeExercise(mc, { kind: 'choice', choiceId: 'fr' })).toEqual({
      given: 'French',
      correct: false,
    });
  });

  it('grades a fill-in-the-blank, flagging an accent slip', () => {
    const accented: FillBlankExercise = { ...fill, answer: 'está' };
    expect(gradeExercise(accented, { kind: 'text', text: 'esta' })).toEqual({
      given: 'esta',
      correct: true,
      accentSlip: true,
    });
  });

  it('grades reorder on exact order', () => {
    expect(gradeExercise(reorder, { kind: 'tokens', tokens: reorder.answer }).correct).toBe(true);
    expect(
      gradeExercise(reorder, { kind: 'tokens', tokens: ['libro', 'El', 'es', 'nuevo.'] }).correct,
    ).toBe(false);
  });

  it('grades matching as all-or-nothing', () => {
    expect(
      gradeExercise(matching, { kind: 'pairs', assignments: { p1: 'p1', p2: 'p2' } }).correct,
    ).toBe(true);
    expect(
      gradeExercise(matching, { kind: 'pairs', assignments: { p1: 'p2', p2: 'p1' } }).correct,
    ).toBe(false);
  });

  it('grades a mismatched draft shape as incorrect instead of throwing', () => {
    // Defensive: the session engine should never do this, but a wrong draft
    // must not crash a lesson.
    expect(gradeExercise(mc, { kind: 'text', text: 'Spanish' })).toEqual({
      given: '',
      correct: false,
    });
    expect(gradeExercise(fill, { kind: 'choice', choiceId: 'es' }).correct).toBe(false);
  });

  it('grades an unanswered exercise as incorrect', () => {
    for (const exercise of [mc, fill, reorder, listening, matching]) {
      expect(gradeExercise(exercise, emptyDraftFor(exercise)).correct).toBe(false);
    }
  });
});

describe('expectedAnswerText', () => {
  it('renders the answer for each kind', () => {
    expect(expectedAnswerText(mc)).toBe('Spanish');
    expect(expectedAnswerText(listening)).toBe('The book is new.');
    expect(expectedAnswerText(fill)).toBe('nuevo');
    expect(expectedAnswerText(reorder)).toBe('El libro es nuevo.');
    expect(expectedAnswerText(matching)).toBe('uno → un\ndos → deux');
  });
});
