import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { View } from 'react-native';

import { UnitPath, type NodeState, type PathNode } from '../../src/components/course/UnitPath';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen, ScreenHeader } from '../../src/components/ui/Screen';
import { Tag } from '../../src/components/ui/Tag';
import { Text } from '../../src/components/ui/Text';
import { course, getLessonPath, units } from '../../src/content';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import type { Lesson } from '../../src/types/content';

export default function LearnScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { masteryOf, isLessonUnlocked, displayStreak, todayStat, settings, lessonProgress } =
    useProgress();

  /** The first lesson that hasn't been attempted — where "Continue" goes. */
  const nextLesson = useMemo(() => {
    const path = getLessonPath();
    return path.find((lesson) => (lessonProgress.get(lesson.id)?.attempts ?? 0) === 0) ?? path[0];
  }, [lessonProgress]);

  const openLesson = (lesson: Lesson) => {
    router.push({ pathname: '/session/[lessonId]', params: { lessonId: lesson.id } });
  };

  const goalProgress = (todayStat?.exercisesAnswered ?? 0) / Math.max(1, settings.dailyGoal);

  // Global node counter keeps the serpentine continuous across unit sections.
  let phase = 0;

  return (
    <Screen scroll>
      <ScreenHeader
        title={course.title}
        subtitle={course.subtitle}
        right={
          <View style={{ alignItems: 'flex-end', gap: theme.spacing.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
              <Icon name="flame" size={18} color={theme.colors.accentText} />
              <Text variant="title" color="accent">
                {displayStreak}
              </Text>
            </View>
            <Text variant="caption" color="tertiary">
              day streak
            </Text>
          </View>
        }
      />

      {/* Daily goal */}
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing.md,
          }}
        >
          <Text variant="smallStrong">Today’s goal</Text>
          <Text variant="small" color="secondary">
            {todayStat?.exercisesAnswered ?? 0} / {settings.dailyGoal}
          </Text>
        </View>
        <ProgressBar
          value={goalProgress}
          color={goalProgress >= 1 ? theme.colors.success : theme.colors.accent}
          accessibilityLabel="Daily goal progress"
        />
      </Card>

      {/* Continue */}
      {nextLesson ? (
        <Card variant="raised" style={{ marginBottom: theme.spacing['3xl'] }}>
          <Text variant="captionStrong" color="tertiary" style={{ textTransform: 'uppercase' }}>
            {(lessonProgress.get(nextLesson.id)?.attempts ?? 0) > 0 ? 'Keep going' : 'Up next'}
          </Text>
          <Text variant="h2" style={{ marginTop: theme.spacing.sm }}>
            {nextLesson.title}
          </Text>
          <Text variant="small" color="secondary" style={{ marginTop: theme.spacing.xs }}>
            {units.find((unit) => unit.id === nextLesson.unitId)?.title}
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
            <Tag label={`${nextLesson.estimatedMinutes} min`} icon="clock" />
            <Tag
              label={`${nextLesson.topics.length} ${nextLesson.topics.length === 1 ? 'topic' : 'topics'}`}
              tone="brand"
            />
          </View>
          <Button
            label="Start lesson"
            variant="accent"
            size="lg"
            icon="arrow-right"
            iconPosition="right"
            fullWidth
            style={{ marginTop: theme.spacing.xl }}
            onPress={() => openLesson(nextLesson)}
            testID="continue-lesson"
          />
        </Card>
      ) : null}

      {/* Course map */}
      {units.map((unit) => {
        const nodes: PathNode[] = unit.lessons.map((lesson) => {
          const unlocked = isLessonUnlocked(lesson.id);
          const mastery = masteryOf(lesson.id);
          const state: NodeState = !unlocked
            ? 'locked'
            : mastery === 'not_started'
              ? 'available'
              : mastery;

          return { lesson, state, isCurrent: lesson.id === nextLesson?.id };
        });

        const section = (
          <View key={unit.id} style={{ marginBottom: theme.spacing.xl }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                marginBottom: theme.spacing.md,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: theme.radius.sm,
                  backgroundColor: theme.colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={unit.icon} size={18} color={theme.colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="captionStrong" color="tertiary" style={{ textTransform: 'uppercase' }}>
                  {unit.label}
                </Text>
                <Text variant="smallStrong">{unit.title}</Text>
              </View>
            </View>

            <UnitPath nodes={nodes} phaseOffset={phase} onSelect={openLesson} />
          </View>
        );

        phase += unit.lessons.length;
        return section;
      })}
    </Screen>
  );
}
