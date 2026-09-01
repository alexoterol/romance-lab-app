/**
 * Optional placement check.
 *
 * Four generated questions drawn from across the course. Nothing here is
 * committed as progress — no XP, no streak, no review scheduling — because a
 * placement test is a measurement, not a study session. The only thing it
 * changes is how far ahead the course path is unlocked.
 */

import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { ChoiceList } from '../../src/components/exercises/ChoiceList';
import { ExerciseInstruction, PromptSentence } from '../../src/components/exercises/ExercisePrompt';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { getLessonPath, units } from '../../src/content';
import { makeLanguageIdExercise } from '../../src/exercises/generators';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import { LANGUAGE_CODES } from '../../src/types/content';
import type { MultipleChoiceExercise } from '../../src/types/exercise';
import { createRng, hashString } from '../../src/utils/random';

const QUESTION_COUNT = 4;

/** Score thresholds -> how many lessons to open up. */
function unlockThroughFor(score: number, total: number): { index: number; label: string } {
  const ratio = total > 0 ? score / total : 0;
  const path = getLessonPath();

  if (ratio >= 0.75) {
    // Confident: open through the end of the units tagged A1.
    const lastA1 = units.filter((unit) => unit.cefrLevels.every((level) => level === 'A1'));
    const lastLesson = lastA1[lastA1.length - 1]?.lessons.slice(-1)[0];
    const index = lastLesson ? path.findIndex((lesson) => lesson.id === lastLesson.id) : 0;
    return { index: Math.max(0, index), label: 'You clearly know these languages apart already.' };
  }

  if (ratio >= 0.5) {
    const firstUnit = units[0];
    const lastLesson = firstUnit?.lessons.slice(-1)[0];
    const index = lastLesson ? path.findIndex((lesson) => lesson.id === lastLesson.id) : 0;
    return { index: Math.max(0, index), label: 'A good ear already — we’ll skip the very start.' };
  }

  return { index: 0, label: 'We’ll start from the beginning, which is exactly the right place.' };
}

export default function PlacementScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { updateSettings } = useProgress();

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  /** Sample sentences from across the whole course, not just unit one. */
  const questions = useMemo<MultipleChoiceExercise[]>(() => {
    const rng = createRng(hashString('placement'));
    const allTopics = units.flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.topics));
    const picked = rng.shuffle(allTopics).slice(0, QUESTION_COUNT);

    return picked
      .map((topic) => {
        const example = topic.examples[0];
        if (!example) return null;
        const language = rng.pick(LANGUAGE_CODES);
        return makeLanguageIdExercise(
          {
            id: `${topic.id}:${example.index}:${language}`,
            topicId: topic.id,
            lessonId: topic.lessonId,
            unitId: topic.unitId,
            exampleIndex: example.index,
            language,
            sentence: example.sentences[language],
          },
          topic,
        );
      })
      .filter((exercise): exercise is MultipleChoiceExercise => exercise !== null);
  }, []);

  const finish = async (finalScore: number) => {
    setSaving(true);
    const { index: unlockIndex } = unlockThroughFor(finalScore, questions.length);
    await updateSettings({
      unlockedThroughIndex: unlockIndex,
      onboardingCompletedAt: Date.now(),
    });
    setSaving(false);
    setFinished(true);
  };

  const skip = async () => {
    setSaving(true);
    await updateSettings({ onboardingCompletedAt: Date.now() });
    setSaving(false);
    router.replace('/(tabs)');
  };

  const current = questions[index];

  if (finished) {
    const outcome = unlockThroughFor(score, questions.length);
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.successSoft,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: theme.spacing['2xl'],
            }}
          >
            <Icon name="circle-check" size={30} color={theme.colors.successText} />
          </View>

          <Text variant="h1">
            {score} of {questions.length}
          </Text>
          <Text variant="body" color="secondary" style={{ marginTop: theme.spacing.md }}>
            {outcome.label}
          </Text>

          <Card variant="muted" style={{ marginTop: theme.spacing['2xl'] }}>
            <Text variant="small" color="secondary">
              Nothing is locked away permanently — you can open any unit from the Course tab
              whenever you like.
            </Text>
          </Card>
        </View>

        <Button
          label="Start learning"
          variant="accent"
          size="lg"
          fullWidth
          icon="arrow-right"
          iconPosition="right"
          onPress={() => router.replace('/(tabs)')}
          testID="placement-done"
        />
      </Screen>
    );
  }

  if (!current) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Text variant="h2">Ready when you are</Text>
        </View>
        <Button label="Start learning" variant="accent" size="lg" fullWidth onPress={skip} />
      </Screen>
    );
  }

  const check = () => {
    if (!selected) return;
    const correct = selected === current.answerId;
    if (correct) setScore((value) => value + 1);
    setRevealed(true);
  };

  const next = () => {
    const isLast = index >= questions.length - 1;
    const finalScore = score;

    if (isLast) {
      finish(finalScore);
      return;
    }

    setIndex((value) => value + 1);
    setSelected(null);
    setRevealed(false);
  };

  return (
    <Screen scroll footerInset={140}>
      <View style={{ marginBottom: theme.spacing['2xl'] }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginBottom: theme.spacing.sm,
          }}
        >
          <Text variant="captionStrong" color="tertiary" style={{ textTransform: 'uppercase' }}>
            Quick check-in
          </Text>
          <Text variant="caption" color="tertiary">
            {index + 1} / {questions.length}
          </Text>
        </View>
        <ProgressBar value={(index + (revealed ? 1 : 0)) / questions.length} />
      </View>

      <ExerciseInstruction>{current.instruction}</ExerciseInstruction>
      <PromptSentence text={current.prompt} />

      <ChoiceList
        choices={current.choices}
        selectedId={selected}
        answerId={current.answerId}
        revealed={revealed}
        onSelect={setSelected}
        testIDPrefix="placement-choice"
      />

      <View style={{ marginTop: theme.spacing['2xl'], gap: theme.spacing.md }}>
        {revealed ? (
          <Button
            label={index >= questions.length - 1 ? 'See result' : 'Continue'}
            variant="primary"
            size="lg"
            fullWidth
            loading={saving}
            onPress={next}
            testID="placement-next"
          />
        ) : (
          <Button
            label="Check"
            variant="primary"
            size="lg"
            fullWidth
            disabled={!selected}
            onPress={check}
            testID="placement-check"
          />
        )}

        <Button label="Skip this" variant="ghost" fullWidth onPress={skip} testID="placement-skip" />
      </View>
    </Screen>
  );
}
