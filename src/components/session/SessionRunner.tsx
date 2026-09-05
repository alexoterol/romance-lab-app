/**
 * Runs a set of exercises end to end and commits the result.
 *
 * Both the lesson and review flows use this: the only difference is which
 * exercises get handed in and what `kind` the result is committed as.
 */

import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { stopSpeaking } from '../../audio/speech';
import {
  emptyDraftFor,
  gradeExercise,
  isDraftReady,
  expectedAnswerText,
  type Draft,
} from '../../exercises/grade';
import { useProgress } from '../../state/ProgressProvider';
import { useTheme } from '../../theme/ThemeProvider';
import { useActiveTimer } from '../../utils/activeTime';
import { createId } from '../../utils/id';
import type { Exercise } from '../../types/exercise';
import type { ExerciseAttempt, SessionResult } from '../../types/progress';
import { ExerciseRenderer } from '../exercises/ExerciseRenderer';
import { FeedbackBar } from '../exercises/FeedbackBar';
import { Icon } from '../ui/Icon';
import { ProgressBar } from '../ui/ProgressBar';
import { Text } from '../ui/Text';

export interface SessionRunnerProps {
  exercises: Exercise[];
  kind: SessionResult['kind'];
  lessonId: string | null;
  unitId: string | null;
  title: string;
  onExit: () => void;
  onFinished: (result: SessionResult) => void;
}

export function SessionRunner({
  exercises,
  kind,
  lessonId,
  unitId,
  title,
  onExit,
  onFinished,
}: SessionRunnerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { completeSession, settings } = useProgress();

  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<Draft>(() =>
    exercises[0] ? emptyDraftFor(exercises[0]) : { kind: 'choice', choiceId: null },
  );
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [note, setNote] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  const attempts = useRef<ExerciseAttempt[]>([]);
  const sessionStart = useRef(Date.now());

  /**
   * Generated once, when the session begins, and carried through to the
   * ledger. Because it is stable for the life of the run, a retry after a
   * crash presents the same id and is rejected as a duplicate rather than
   * counted twice.
   */
  const sessionId = useRef(createId());

  const timer = useActiveTimer();

  const exercise = exercises[index];
  const total = exercises.length;

  // Begin timing the first exercise once the screen is up.
  useEffect(() => {
    timer.startExercise();
    // Only on mount: later exercises are started in advance().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const check = useCallback(() => {
    if (!exercise || revealed) return;

    const response = gradeExercise(exercise, draft);
    // Foreground-only, and capped — see utils/activeTime.
    const elapsedMs = timer.commitExercise();

    attempts.current.push({
      exerciseId: exercise.id,
      sentenceIds: exercise.sentenceIds,
      topicId: exercise.topicId,
      correct: response.correct,
      elapsedMs,
      given: response.given,
      expected: expectedAnswerText(exercise),
    });

    setCorrect(response.correct);
    setNote(
      response.accentSlip
        ? 'Right word — watch the accent.'
        : response.correct
          ? exercise.teachingNote
          : exercise.teachingNote,
    );
    setRevealed(true);

    if (settings.hapticsEnabled) {
      // Soft on success, and only a light warning on a miss — no error buzz.
      Haptics.notificationAsync(
        response.correct
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Warning,
      ).catch(() => undefined);
    }
  }, [draft, exercise, revealed, settings.hapticsEnabled, timer]);

  const advance = useCallback(async () => {
    stopSpeaking();

    const isLast = index >= total - 1;

    if (!isLast) {
      const next = exercises[index + 1];
      setIndex(index + 1);
      setDraft(next ? emptyDraftFor(next) : { kind: 'choice', choiceId: null });
      setRevealed(false);
      setCorrect(null);
      setNote(undefined);
      timer.startExercise();
      return;
    }

    if (submitting) return;
    setSubmitting(true);

    const { result } = await completeSession({
      sessionId: sessionId.current,
      kind,
      lessonId,
      unitId,
      attempts: attempts.current,
      startedAt: sessionStart.current,
      endedAt: Date.now(),
      activeMs: timer.totalActiveMs(),
    });

    onFinished(result);
  }, [completeSession, exercises, index, kind, lessonId, onFinished, submitting, timer, total, unitId]);

  const confirmExit = useCallback(() => {
    if (attempts.current.length === 0) {
      stopSpeaking();
      onExit();
      return;
    }
    Alert.alert('Leave this lesson?', 'Your progress in this lesson won’t be saved.', [
      { text: 'Stay', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => {
          stopSpeaking();
          onExit();
        },
      },
    ]);
  }, [onExit]);

  const canCheck = useMemo(
    () => (exercise ? isDraftReady(exercise, draft) : false),
    [draft, exercise],
  );

  if (!exercise) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center' }}>
        <Text align="center" color="secondary">
          Nothing to practise here yet.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Header: progress and exit */}
      <View
        style={{
          paddingTop: insets.top + theme.spacing.md,
          paddingHorizontal: theme.spacing.xl,
          paddingBottom: theme.spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.lg,
        }}
      >
        <Pressable
          testID="session-exit"
          accessibilityRole="button"
          accessibilityLabel="Leave lesson"
          onPress={confirmExit}
          hitSlop={12}
        >
          <Icon name="x" size={22} color={theme.colors.textSecondary} />
        </Pressable>

        <View style={{ flex: 1 }}>
          <ProgressBar
            value={(index + (revealed ? 1 : 0)) / total}
            accessibilityLabel={`Exercise ${index + 1} of ${total}`}
          />
        </View>

        <Text variant="caption" color="tertiary">
          {index + 1}/{total}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.xl,
          paddingBottom: theme.spacing['3xl'],
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text
          variant="captionStrong"
          color="tertiary"
          style={{ textTransform: 'uppercase', marginBottom: theme.spacing.lg }}
        >
          {title}
        </Text>

        <ExerciseRenderer
          exercise={exercise}
          draft={draft}
          onDraftChange={setDraft}
          revealed={revealed}
          correct={correct}
          audioEnabled={settings.soundEnabled}
        />
      </ScrollView>

      <FeedbackBar
        revealed={revealed}
        correct={correct}
        expected={expectedAnswerText(exercise)}
        note={note}
        canCheck={canCheck}
        onCheck={check}
        onContinue={advance}
        continueLabel={index >= total - 1 ? 'Finish' : 'Continue'}
      />
    </View>
  );
}
