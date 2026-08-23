import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { SessionRunner } from '../../src/components/session/SessionRunner';
import { SessionSummary } from '../../src/components/session/SessionSummary';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { getSentence } from '../../src/content';
import { reviewRepo } from '../../src/db/repositories';
import { buildReviewSession } from '../../src/exercises/generators';
import { useTheme } from '../../src/theme/ThemeProvider';
import type { SentenceRef } from '../../src/types/content';
import type { Exercise } from '../../src/types/exercise';
import type { SessionResult } from '../../src/types/progress';

/** How many due items one review sitting covers. */
const REVIEW_BATCH_SIZE = 15;

export default function ReviewSessionScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [result, setResult] = useState<SessionResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const due = await reviewRepo.due(Date.now(), REVIEW_BATCH_SIZE);
      // A scheduled item whose sentence no longer exists (content was edited)
      // is skipped rather than crashing the session.
      const refs = due
        .map((item) => getSentence(item.id))
        .filter((ref): ref is SentenceRef => Boolean(ref));

      if (cancelled) return;
      setExercises(buildReviewSession(refs, { maxExercises: REVIEW_BATCH_SIZE }));
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (result) {
    return (
      <SessionSummary result={result} title="Review" onDone={() => router.dismissTo('/(tabs)/review')} />
    );
  }

  if (!exercises) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  if (exercises.length === 0) {
    return (
      <Screen>
        <Text variant="h2">Nothing due</Text>
        <Text color="secondary" style={{ marginTop: 8 }}>
          You’re all caught up. New items appear here as you finish lessons.
        </Text>
        <Button label="Go back" variant="secondary" style={{ marginTop: 24 }} onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <SessionRunner
      exercises={exercises}
      kind="review"
      lessonId={null}
      unitId={null}
      title="Review"
      onExit={() => router.back()}
      onFinished={setResult}
    />
  );
}
