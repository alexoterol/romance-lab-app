import { useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { AccuracyTrend } from '../../src/components/progress/AccuracyTrend';
import { StreakCalendar } from '../../src/components/progress/StreakCalendar';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen, ScreenHeader, SectionLabel } from '../../src/components/ui/Screen';
import { Tag } from '../../src/components/ui/Tag';
import { Text } from '../../src/components/ui/Text';
import { getUnit, totalSentenceCount, units } from '../../src/content';
import { attemptRepo, reviewRepo } from '../../src/db/repositories';
import { ACHIEVEMENTS, achievementsById } from '../../src/progress/achievements';
import { MASTERED_STABILITY_DAYS } from '../../src/progress/commitSession';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';

interface UnitAccuracy {
  unitId: string;
  title: string;
  accuracy: number;
  total: number;
}

export default function ProgressScreen() {
  const theme = useTheme();
  const {
    xp,
    level,
    levelProgress,
    streak,
    displayStreak,
    dailyStats,
    settings,
    achievements,
    lessonProgress,
  } = useProgress();

  const [unitAccuracy, setUnitAccuracy] = useState<UnitAccuracy[]>([]);
  const [sentencesKnown, setSentencesKnown] = useState(0);
  const [sentencesTracked, setSentencesTracked] = useState(0);

  const load = useCallback(async () => {
    const [rows, known, tracked] = await Promise.all([
      attemptRepo.accuracyByUnit(),
      reviewRepo.countMastered(MASTERED_STABILITY_DAYS),
      reviewRepo.countAll(),
    ]);

    setUnitAccuracy(
      rows
        // A handful of answers isn't a trend; require a minimum sample.
        .filter((row) => row.total >= 4)
        .map((row) => ({
          unitId: row.unitId,
          title: getUnit(row.unitId)?.title ?? row.unitId,
          accuracy: row.total > 0 ? row.correct / row.total : 0,
          total: row.total,
        }))
        .sort((a, b) => b.accuracy - a.accuracy),
    );
    setSentencesKnown(known);
    setSentencesTracked(tracked);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const totals = useMemo(() => {
    const seconds = dailyStats.reduce((sum, stat) => sum + stat.secondsStudied, 0);
    const answered = dailyStats.reduce((sum, stat) => sum + stat.exercisesAnswered, 0);
    const correct = dailyStats.reduce((sum, stat) => sum + stat.exercisesCorrect, 0);
    const lessonsDone = [...lessonProgress.values()].filter((p) => p.attempts > 0).length;

    return {
      minutes: Math.round(seconds / 60),
      answered,
      accuracy: answered > 0 ? correct / answered : 0,
      lessonsDone,
    };
  }, [dailyStats, lessonProgress]);

  const strongest = unitAccuracy.slice(0, 3);
  const weakest = [...unitAccuracy].reverse().slice(0, 3);

  return (
    <Screen scroll>
      <ScreenHeader title="Progress" subtitle="How the four languages are settling in" />

      {/* Level */}
      <Card variant="raised" style={{ marginBottom: theme.spacing['2xl'] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text variant="captionStrong" color="tertiary" style={{ textTransform: 'uppercase' }}>
              Level {level}
            </Text>
            <Text variant="h1" style={{ marginTop: theme.spacing.xs }}>
              {xp} XP
            </Text>
          </View>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.primarySoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="trending-up" size={22} color={theme.colors.primary} />
          </View>
        </View>
        <ProgressBar value={levelProgress} style={{ marginTop: theme.spacing.lg }} />
        <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.sm }}>
          {Math.round((1 - levelProgress) * 100)} XP to level {level + 1}
        </Text>
      </Card>

      {/* Headline numbers */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginBottom: theme.spacing['2xl'] }}>
        <StatTile icon="flame" value={String(displayStreak)} label="Day streak" tone={theme.colors.accentText} />
        <StatTile icon="clock" value={`${totals.minutes}m`} label="Studied" tone={theme.colors.primary} />
        <StatTile
          icon="target"
          value={`${Math.round(totals.accuracy * 100)}%`}
          label="Accuracy"
          tone={theme.colors.successText}
        />
      </View>

      {/* Streak calendar */}
      <SectionLabel>Activity</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <StreakCalendar
          stats={dailyStats}
          frozenDays={streak.frozenDays}
          dailyGoal={settings.dailyGoal}
        />
        <View
          style={{
            flexDirection: 'row',
            gap: theme.spacing.md,
            marginTop: theme.spacing.lg,
            flexWrap: 'wrap',
          }}
        >
          <Tag label={`Longest ${streak.longest} days`} icon="trophy" />
          <Tag
            label={`${streak.freezesAvailable} ${streak.freezesAvailable === 1 ? 'freeze' : 'freezes'}`}
            icon="snowflake"
            tone="accent"
          />
        </View>
      </Card>

      {/* Accuracy trend */}
      <SectionLabel>Accuracy over time</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <AccuracyTrend stats={dailyStats} />
      </Card>

      {/* Sentences learned */}
      <SectionLabel>Sentences learned</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.spacing.sm }}>
          <Text variant="h1">{sentencesKnown}</Text>
          <Text variant="small" color="secondary">
            held long-term
          </Text>
        </View>
        <ProgressBar
          value={totalSentenceCount > 0 ? sentencesKnown / totalSentenceCount : 0}
          color={theme.colors.success}
          style={{ marginTop: theme.spacing.lg }}
        />
        <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.sm }}>
          {sentencesTracked} of {totalSentenceCount} course sentences in review · {totals.lessonsDone}{' '}
          {totals.lessonsDone === 1 ? 'lesson' : 'lessons'} completed
        </Text>
      </Card>

      {/* Strongest / weakest */}
      {unitAccuracy.length > 0 ? (
        <>
          <SectionLabel>Strongest areas</SectionLabel>
          <Card style={{ marginBottom: theme.spacing.xl, gap: theme.spacing.lg }}>
            {strongest.map((unit) => (
              <UnitAccuracyRow key={unit.unitId} unit={unit} tone={theme.colors.successText} />
            ))}
          </Card>

          {unitAccuracy.length > 3 ? (
            <>
              <SectionLabel>Worth revisiting</SectionLabel>
              <Card style={{ marginBottom: theme.spacing['2xl'], gap: theme.spacing.lg }}>
                {weakest.map((unit) => (
                  <UnitAccuracyRow key={unit.unitId} unit={unit} tone={theme.colors.errorText} />
                ))}
              </Card>
            </>
          ) : null}
        </>
      ) : null}

      {/* Achievements */}
      <SectionLabel>Badges</SectionLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
        {ACHIEVEMENTS.map((achievement) => {
          const unlocked = achievements.has(achievement.id);
          const definition = achievementsById.get(achievement.id);
          return (
            <Card
              key={achievement.id}
              variant={unlocked ? 'flat' : 'muted'}
              style={{
                width: '47.5%',
                alignItems: 'center',
                opacity: unlocked ? 1 : 0.55,
                paddingVertical: theme.spacing.xl,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: theme.radius.pill,
                  backgroundColor: unlocked ? theme.colors.accentSoft : theme.colors.surfaceMuted,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: theme.spacing.md,
                }}
              >
                <Icon
                  name={unlocked ? (definition?.icon ?? 'star') : 'lock'}
                  size={20}
                  color={unlocked ? theme.colors.accentText : theme.colors.textTertiary}
                />
              </View>
              <Text variant="smallStrong" align="center">
                {achievement.title}
              </Text>
              <Text variant="caption" color="tertiary" align="center" style={{ marginTop: 4 }}>
                {achievement.description}
              </Text>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function StatTile({
  icon,
  value,
  label,
  tone,
}: {
  icon: string;
  value: string;
  label: string;
  tone: string;
}) {
  const theme = useTheme();
  return (
    <Card style={{ flex: 1, alignItems: 'center', paddingVertical: theme.spacing.lg }}>
      <Icon name={icon} size={18} color={tone} />
      <Text variant="title" style={{ marginTop: theme.spacing.sm }}>
        {value}
      </Text>
      <Text variant="caption" color="tertiary" align="center" style={{ marginTop: 2 }}>
        {label}
      </Text>
    </Card>
  );
}

function UnitAccuracyRow({ unit, tone }: { unit: UnitAccuracy; tone: string }) {
  const theme = useTheme();
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: theme.spacing.sm,
          gap: theme.spacing.md,
        }}
      >
        <Text variant="small" style={{ flex: 1 }} numberOfLines={1}>
          {unit.title}
        </Text>
        <Text variant="smallStrong" style={{ color: tone }}>
          {Math.round(unit.accuracy * 100)}%
        </Text>
      </View>
      <ProgressBar value={unit.accuracy} height={6} color={tone} animated={false} />
    </View>
  );
}
