import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { LayoutAnimation, Platform, Pressable, UIManager, View } from 'react-native';

import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen, ScreenHeader, SectionLabel } from '../../src/components/ui/Screen';
import { MasteryTag, Tag } from '../../src/components/ui/Tag';
import { Text } from '../../src/components/ui/Text';
import { course, units } from '../../src/content';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import type { Unit } from '../../src/types/content';

// Old-architecture Android needs this opt-in for LayoutAnimation; harmless
// elsewhere and a no-op on Fabric.
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function CourseScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { unitSummary, masteryOf, isLessonUnlocked } = useProgress();
  const [expandedId, setExpandedId] = useState<string | null>(units[0]?.id ?? null);

  const toggle = (unitId: string) => {
    if (!theme.reduceMotion) {
      LayoutAnimation.configureNext(
        LayoutAnimation.create(
          theme.durations.base,
          LayoutAnimation.Types.easeInEaseOut,
          LayoutAnimation.Properties.opacity,
        ),
      );
    }
    setExpandedId((current) => (current === unitId ? null : unitId));
  };

  const totalLessons = course.lessonCount;
  const completedLessons = units.reduce((sum, unit) => sum + unitSummary(unit.id).completed, 0);

  return (
    <Screen scroll>
      <ScreenHeader title="Course" subtitle={course.subtitle} />

      {/* Overview */}
      <Card variant="raised" style={{ marginBottom: theme.spacing['3xl'] }}>
        <Text variant="body" color="secondary">
          {course.description}
        </Text>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
          <Tag label={course.cefrRange} tone="brand" icon="star" />
          <Tag label={`${formatMinutes(course.estimatedMinutes)} of material`} icon="clock" />
          <Tag label={`${course.unitCount} units`} />
          <Tag label={`${course.topicCount} grammar topics`} />
        </View>

        <View style={{ marginTop: theme.spacing.xl }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: theme.spacing.sm,
            }}
          >
            <Text variant="smallStrong">Course progress</Text>
            <Text variant="small" color="secondary">
              {completedLessons} / {totalLessons} lessons
            </Text>
          </View>
          <ProgressBar
            value={totalLessons > 0 ? completedLessons / totalLessons : 0}
            accessibilityLabel="Course progress"
          />
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.xl }}>
          {course.languages.map((language) => (
            <View
              key={language.code}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: theme.spacing.md,
                borderRadius: theme.radius.sm,
                backgroundColor: theme.colors.surfaceMuted,
              }}
            >
              <Text variant="smallStrong" color="brand">
                {language.code.toUpperCase()}
              </Text>
              <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
                {language.name}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      <SectionLabel>Units</SectionLabel>
      <View style={{ gap: theme.spacing.md }}>
        {units.map((unit) => (
          <UnitRow
            key={unit.id}
            unit={unit}
            expanded={expandedId === unit.id}
            onToggle={() => toggle(unit.id)}
            summary={unitSummary(unit.id)}
            masteryOf={masteryOf}
            isLessonUnlocked={isLessonUnlocked}
            onOpenLesson={(lessonId) =>
              router.push({ pathname: '/session/[lessonId]', params: { lessonId } })
            }
          />
        ))}
      </View>
    </Screen>
  );
}

function UnitRow({
  unit,
  expanded,
  onToggle,
  summary,
  masteryOf,
  isLessonUnlocked,
  onOpenLesson,
}: {
  unit: Unit;
  expanded: boolean;
  onToggle: () => void;
  summary: ReturnType<ReturnType<typeof useProgress>['unitSummary']>;
  masteryOf: ReturnType<typeof useProgress>['masteryOf'];
  isLessonUnlocked: ReturnType<typeof useProgress>['isLessonUnlocked'];
  onOpenLesson: (lessonId: string) => void;
}) {
  const theme = useTheme();

  return (
    <Card padded={false}>
      <Pressable
        testID={`unit-toggle-${unit.id}`}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${unit.label}, ${unit.title}`}
        onPress={onToggle}
        style={({ pressed }) => ({
          padding: theme.spacing.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.lg,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: theme.radius.sm,
            backgroundColor: theme.colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={unit.icon} size={20} color={theme.colors.primary} />
        </View>

        <View style={{ flex: 1 }}>
          <Text variant="captionStrong" color="tertiary" style={{ textTransform: 'uppercase' }}>
            {unit.label} · {unit.cefrLevels.join('/')}
          </Text>
          <Text variant="smallStrong" style={{ marginTop: 2 }}>
            {unit.title}
          </Text>
          <Text variant="caption" color="secondary" style={{ marginTop: 4 }}>
            {unit.lessonCount} {unit.lessonCount === 1 ? 'lesson' : 'lessons'} ·{' '}
            {unit.estimatedMinutes} min · {unit.description}
          </Text>
        </View>

        <Icon name={expanded ? 'chevron-down' : 'chevron-right'} size={18} color={theme.colors.textTertiary} />
      </Pressable>

      {/* Progress strip */}
      <View style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.lg }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: theme.spacing.sm,
          }}
        >
          <MasteryTag level={summary.mastery} />
          <Text variant="caption" color="tertiary">
            {summary.completed} / {summary.total}
          </Text>
        </View>
        <ProgressBar
          value={summary.total > 0 ? summary.completed / summary.total : 0}
          height={6}
          animated={false}
          color={summary.mastery === 'mastered' ? theme.colors.successText : theme.colors.primary}
        />
      </View>

      {expanded ? (
        <View
          style={{
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
            paddingVertical: theme.spacing.sm,
          }}
        >
          {unit.lessons.map((lesson) => {
            const unlocked = isLessonUnlocked(lesson.id);
            const mastery = masteryOf(lesson.id);

            return (
              <Pressable
                key={lesson.id}
                testID={`lesson-row-${lesson.id}`}
                accessibilityRole="button"
                accessibilityState={{ disabled: !unlocked }}
                accessibilityLabel={lesson.title}
                disabled={!unlocked}
                onPress={() => onOpenLesson(lesson.id)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingVertical: theme.spacing.md,
                  paddingHorizontal: theme.spacing.lg,
                  opacity: pressed ? 0.75 : unlocked ? 1 : 0.5,
                })}
              >
                <Icon
                  name={!unlocked ? 'lock' : mastery === 'mastered' ? 'circle-check' : 'circle'}
                  size={16}
                  color={
                    !unlocked
                      ? theme.colors.textTertiary
                      : mastery === 'mastered'
                        ? theme.colors.success
                        : theme.colors.primary
                  }
                />
                <View style={{ flex: 1 }}>
                  <Text variant="small">{lesson.title}</Text>
                  <Text variant="caption" color="tertiary">
                    {lesson.topics.length} {lesson.topics.length === 1 ? 'topic' : 'topics'} ·{' '}
                    {lesson.estimatedMinutes} min
                  </Text>
                </View>
                {unlocked ? (
                  <Icon name="chevron-right" size={16} color={theme.colors.textTertiary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
