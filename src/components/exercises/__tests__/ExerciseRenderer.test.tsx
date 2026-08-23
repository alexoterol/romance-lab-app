/**
 * Component tests for the generic renderer.
 *
 * These use hand-written mock exercises rather than generated ones, so they
 * test the renderer contract itself: the right card for each kind, drafts
 * flowing out, and the reveal state rendering correctness without the
 * component knowing anything about grading.
 */

import React, { useState } from 'react';

import { emptyDraftFor, gradeExercise, type Draft } from '../../../exercises/grade';
import type {
  Exercise,
  FillBlankExercise,
  ListeningExercise,
  MatchingExercise,
  MultipleChoiceExercise,
  ReorderExercise,
} from '../../../types/exercise';
import { fireEvent, renderWithProviders, screen } from '../../../test-utils/render';
import { ExerciseRenderer } from '../ExerciseRenderer';

const base = {
  topicId: 'topic_test',
  lessonId: 'ch1-l1',
  unitId: 'ch1',
  sentenceIds: ['topic_test:0:es'],
};

const multipleChoice: MultipleChoiceExercise = {
  ...base,
  id: 'mc-1',
  kind: 'multiple_choice',
  instruction: 'Which language is this?',
  prompt: 'El libro es nuevo.',
  promptSublabel: 'The book is new.',
  choices: [
    { id: 'es', label: 'Spanish', sublabel: 'Español' },
    { id: 'pt', label: 'Portuguese', sublabel: 'Português' },
    { id: 'it', label: 'Italian', sublabel: 'Italiano' },
    { id: 'fr', label: 'French', sublabel: 'Français' },
  ],
  answerId: 'es',
};

const fillBlank: FillBlankExercise = {
  ...base,
  id: 'fill-1',
  kind: 'fill_blank',
  instruction: 'Complete the Spanish sentence',
  prompt: 'El libro es ___.',
  promptSublabel: 'The book is new.',
  answer: 'nuevo',
  acceptedAnswers: [],
  language: 'es',
};

const reorder: ReorderExercise = {
  ...base,
  id: 'reorder-1',
  kind: 'reorder',
  instruction: 'Put the Spanish sentence in order',
  prompt: 'The book is new.',
  tokens: ['nuevo.', 'El', 'es', 'libro'],
  answer: ['El', 'libro', 'es', 'nuevo.'],
  language: 'es',
};

const listening: ListeningExercise = {
  ...base,
  id: 'listen-1',
  kind: 'listening',
  instruction: 'Listen — what does this Spanish sentence mean?',
  speech: { text: 'El libro es nuevo.', locale: 'es-ES' },
  choices: [
    { id: 'topic_test:0:es', label: 'The book is new.' },
    { id: 'other-1', label: 'The house is old.' },
    { id: 'other-2', label: 'We have worked a lot.' },
  ],
  answerId: 'topic_test:0:es',
  transcript: 'El libro es nuevo.',
};

const matching: MatchingExercise = {
  ...base,
  id: 'match-1',
  kind: 'matching',
  instruction: 'Match the sentences that mean the same',
  prompt: 'Spanish ↔ French',
  pairs: [
    { id: 'p1', left: 'El libro es nuevo.', right: 'Le livre est neuf.' },
    { id: 'p2', left: 'La casa es vieja.', right: 'La maison est vieille.' },
    { id: 'p3', left: 'El coche es rojo.', right: 'La voiture est rouge.' },
  ],
  leftLabel: 'Spanish',
  rightLabel: 'French',
};

/** Harness that owns draft state the way the session screen does. */
function Harness({
  exercise,
  revealed = false,
  onDraft,
}: {
  exercise: Exercise;
  revealed?: boolean;
  onDraft?: (draft: Draft) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => emptyDraftFor(exercise));

  return (
    <ExerciseRenderer
      exercise={exercise}
      draft={draft}
      onDraftChange={(next) => {
        setDraft(next);
        onDraft?.(next);
      }}
      revealed={revealed}
      correct={revealed ? gradeExercise(exercise, draft).correct : null}
      // TTS is mocked; keep playback out of these tests entirely.
      audioEnabled={false}
    />
  );
}

describe('ExerciseRenderer dispatch', () => {
  it.each([
    ['multiple_choice', multipleChoice],
    ['fill_blank', fillBlank],
    ['reorder', reorder],
    ['listening', listening],
    ['matching', matching],
  ] as const)('renders the %s card', async (kind, exercise) => {
    await renderWithProviders(<Harness exercise={exercise} />);
    expect(screen.getByTestId(`exercise-${kind}`)).toBeTruthy();
  });

  it('shows the instruction for every kind', async () => {
    for (const exercise of [multipleChoice, fillBlank, reorder, listening, matching]) {
      const { unmount } = await renderWithProviders(<Harness exercise={exercise} />);
      expect(screen.getByText(exercise.instruction)).toBeTruthy();
      await unmount();
    }
  });
});

describe('multiple choice', () => {
  it('shows the prompt and every choice', async () => {
    await renderWithProviders(<Harness exercise={multipleChoice} />);

    expect(screen.getByText('El libro es nuevo.')).toBeTruthy();
    for (const choice of multipleChoice.choices) {
      expect(screen.getByText(choice.label)).toBeTruthy();
    }
  });

  it('hides the translation until the answer is revealed', async () => {
    const { rerender } = await renderWithProviders(<Harness exercise={multipleChoice} />);
    expect(screen.queryByText('The book is new.')).toBeNull();

    await rerender(<Harness exercise={multipleChoice} revealed />);
    expect(screen.getByText('The book is new.')).toBeTruthy();
  });

  it('reports the chosen answer as a draft', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={multipleChoice} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('choice-pt'));

    expect(onDraft).toHaveBeenCalledWith({ kind: 'choice', choiceId: 'pt' });
  });

  it('stops accepting taps once revealed', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={multipleChoice} revealed onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('choice-fr'));

    expect(onDraft).not.toHaveBeenCalled();
  });

  it('marks the correct choice as disabled-but-selected for screen readers', async () => {
    await renderWithProviders(<Harness exercise={multipleChoice} revealed />);
    expect(screen.getByTestId('choice-es').props.accessibilityState.disabled).toBe(true);
  });
});

describe('fill in the blank', () => {
  it('shows the masked sentence and the literal gloss', async () => {
    await renderWithProviders(<Harness exercise={fillBlank} />);

    expect(screen.getByText('El libro es ___.')).toBeTruthy();
    expect(screen.getByText('The book is new.')).toBeTruthy();
  });

  it('reports typed text as a draft', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={fillBlank} onDraft={onDraft} />);

    await fireEvent.changeText(screen.getByTestId('fill-blank-input'), 'nuevo');

    expect(onDraft).toHaveBeenCalledWith({ kind: 'text', text: 'nuevo' });
  });

  it('reveals the answer after an incorrect attempt', async () => {
    await renderWithProviders(<Harness exercise={fillBlank} revealed />);
    // Draft is empty, so this renders the incorrect branch.
    expect(screen.getByText('nuevo')).toBeTruthy();
  });

  it('does not autocomplete or autocorrect, which would leak the answer', async () => {
    await renderWithProviders(<Harness exercise={fillBlank} />);
    const input = screen.getByTestId('fill-blank-input');

    expect(input.props.autoCorrect).toBe(false);
    expect(input.props.autoComplete).toBe('off');
    expect(input.props.spellCheck).toBe(false);
  });
});

describe('reorder', () => {
  it('shows every token in the bank', async () => {
    await renderWithProviders(<Harness exercise={reorder} />);

    for (const token of reorder.tokens) {
      expect(screen.getByTestId(`reorder-bank-${token}`)).toBeTruthy();
    }
  });

  it('moves a tapped token from the bank into the answer', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={reorder} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('reorder-bank-El'));

    expect(onDraft).toHaveBeenCalledWith({ kind: 'tokens', tokens: ['El'] });
    expect(screen.getByTestId('reorder-selected-0')).toBeTruthy();
    expect(screen.queryByTestId('reorder-bank-El')).toBeNull();
  });

  it('builds the full answer in tap order', async () => {
    await renderWithProviders(<Harness exercise={reorder} />);

    for (const token of reorder.answer) {
      await fireEvent.press(screen.getByTestId(`reorder-bank-${token}`));
    }

    reorder.answer.forEach((token, index) => {
      expect(screen.getByTestId(`reorder-selected-${index}`)).toBeTruthy();
    });
  });

  it('returns a token to the bank when tapped in the answer line', async () => {
    await renderWithProviders(<Harness exercise={reorder} />);

    await fireEvent.press(screen.getByTestId('reorder-bank-libro'));
    await fireEvent.press(screen.getByTestId('reorder-selected-0'));

    expect(screen.getByTestId('reorder-bank-libro')).toBeTruthy();
    expect(screen.queryByTestId('reorder-selected-0')).toBeNull();
  });
});

describe('listening', () => {
  it('falls back to the transcript when audio is unavailable', async () => {
    await renderWithProviders(<Harness exercise={listening} />);

    expect(screen.getByText('AUDIO UNAVAILABLE ON THIS DEVICE')).toBeTruthy();
    expect(screen.getByText('El libro es nuevo.')).toBeTruthy();
  });

  it('offers the meanings as choices', async () => {
    await renderWithProviders(<Harness exercise={listening} />);

    for (const choice of listening.choices) {
      expect(screen.getByText(choice.label)).toBeTruthy();
    }
  });

  it('reports the chosen meaning', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={listening} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('listening-choice-other-1'));

    expect(onDraft).toHaveBeenCalledWith({ kind: 'choice', choiceId: 'other-1' });
  });

  it('exposes a replay control', async () => {
    await renderWithProviders(<Harness exercise={listening} />);
    expect(screen.getByTestId('listening-play')).toBeTruthy();
  });
});

describe('matching', () => {
  it('renders both columns', async () => {
    await renderWithProviders(<Harness exercise={matching} />);

    for (const pair of matching.pairs) {
      expect(screen.getByTestId(`match-left-${pair.id}`)).toBeTruthy();
      expect(screen.getByTestId(`match-right-${pair.id}`)).toBeTruthy();
    }
  });

  it('connects a left cell to a right cell in two taps', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={matching} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('match-left-p1'));
    await fireEvent.press(screen.getByTestId('match-right-p1'));

    expect(onDraft).toHaveBeenCalledWith({ kind: 'pairs', assignments: { p1: 'p1' } });
  });

  it('ignores a right-cell tap with nothing selected', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={matching} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('match-right-p2'));

    expect(onDraft).not.toHaveBeenCalled();
  });

  it('clears a connection when the paired left cell is tapped again', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={matching} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('match-left-p1'));
    await fireEvent.press(screen.getByTestId('match-right-p1'));
    await fireEvent.press(screen.getByTestId('match-left-p1'));

    expect(onDraft).toHaveBeenLastCalledWith({ kind: 'pairs', assignments: {} });
  });

  it('allows a wrong pairing to be made', async () => {
    const onDraft = jest.fn();
    await renderWithProviders(<Harness exercise={matching} onDraft={onDraft} />);

    await fireEvent.press(screen.getByTestId('match-left-p1'));
    await fireEvent.press(screen.getByTestId('match-right-p3'));

    expect(onDraft).toHaveBeenCalledWith({ kind: 'pairs', assignments: { p1: 'p3' } });
  });
});

describe('dark mode', () => {
  it('renders every kind without crashing', async () => {
    for (const exercise of [multipleChoice, fillBlank, reorder, listening, matching]) {
      const { unmount } = await renderWithProviders(<Harness exercise={exercise} />, { scheme: 'dark' });
      expect(screen.getByText(exercise.instruction)).toBeTruthy();
      await unmount();
    }
  });
});
