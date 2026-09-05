import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';

import { SessionRunner } from '../../src/components/session/SessionRunner';
import { SessionSummary } from '../../src/components/session/SessionSummary';
import { Button } from '../../src/components/ui/Button';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { getLesson, getNextLesson, isContentId } from '../../src/content';
import { buildLessonSession } from '../../src/exercises/generators';
import { useProgress } from '../../src/state/ProgressProvider';
import type { SessionResult } from '../../src/types/progress';

export default function LessonSessionScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const router = useRouter();
  const { settings, lessonProgress } = useProgress();
  const [result, setResult] = useState<SessionResult | null>(null);

  // `lessonId` arrives from the router and can therefore come from a deep
  // link. Shape-check before it is used as a lookup key: getLesson() would
  // return undefined for anything unknown anyway, but rejecting malformed
  // input at the boundary keeps that guarantee from depending on the lookup.
  const lesson = isContentId(lessonId) ? getLesson(lessonId) : undefined;

  /**
   * Seeded by lesson id *and* attempt count, so a repeat of the same lesson
   * gives a fresh set of exercises rather than the identical run.
   */
  const exercises = useMemo(() => {
    if (!lesson) return [];
    const attempts = lessonProgress.get(lesson.id)?.attempts ?? 0;
    return buildLessonSession(lesson, {
      seed: hashSeed(`${lesson.id}#${attempts}`),
      languages: settings.comparisonLanguages,
      // First pass through a lesson is blocked by topic so the rule can be
      // built before it has to be discriminated from others; later passes
      // interleave. See PracticeOrder in exercises/generators.ts.
      practiceOrder: attempts === 0 ? 'blocked' : 'interleaved',
    });
    // Exercises must not regenerate mid-session, so this depends only on the
    // lesson identity — the attempt count is read once when the screen mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id]);

  if (!lesson) {
    return (
      <Screen>
        <Text variant="h2">Lesson not found</Text>
        <Text color="secondary" style={{ marginTop: 8 }}>
          This lesson isn’t part of the current course content.
        </Text>
        <Button label="Go back" variant="secondary" style={{ marginTop: 24 }} onPress={() => router.back()} />
      </Screen>
    );
  }

  if (result) {
    const next = getNextLesson(lesson.id);
    return (
      <SessionSummary
        result={result}
        title={lesson.title}
        onDone={() => router.dismissTo('/(tabs)')}
        secondaryAction={
          next
            ? {
                label: 'Next lesson',
                onPress: () =>
                  router.replace({ pathname: '/session/[lessonId]', params: { lessonId: next.id } }),
              }
            : undefined
        }
      />
    );
  }

  return (
    <SessionRunner
      exercises={exercises}
      kind="lesson"
      lessonId={lesson.id}
      unitId={lesson.unitId}
      title={lesson.title}
      onExit={() => router.back()}
      onFinished={setResult}
    />
  );
}

/** Local copy of the content hash so this route has no generator import cycle. */
function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
