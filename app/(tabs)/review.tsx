import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { Screen, ScreenHeader, SectionLabel } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { getSentence, getTopic, totalSentenceCount } from '../../src/content';
import { reviewRepo } from '../../src/db/repositories';
import { MASTERED_STABILITY_DAYS } from '../../src/progress/commitSession';
import { MS_PER_DAY } from '../../src/srs/time';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import type { ReviewItem } from '../../src/types/progress';

interface ReviewOverview {
  due: number;
  learning: number;
  known: number;
  tracked: number;
  nextDueAt: number | null;
  upcoming: { label: string; count: number }[];
  hardest: ReviewItem[];
}

const EMPTY: ReviewOverview = {
  due: 0,
  learning: 0,
  known: 0,
  tracked: 0,
  nextDueAt: null,
  upcoming: [],
  hardest: [],
};

export default function ReviewScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { refresh } = useProgress();
  const [overview, setOverview] = useState<ReviewOverview>(EMPTY);

  const load = useCallback(async () => {
    const now = Date.now();
    const items = await reviewRepo.all();

    const due = items.filter((item) => item.dueAt <= now);
    const known = items.filter((item) => (item.stability ?? 0) >= MASTERED_STABILITY_DAYS);
    const upcomingItems = items.filter((item) => item.dueAt > now);

    const buckets = [
      { label: 'Today', within: 1 },
      { label: 'This week', within: 7 },
      { label: 'This month', within: 30 },
    ];

    const upcoming = buckets.map(({ label, within }) => ({
      label,
      count: upcomingItems.filter((item) => item.dueAt - now <= within * MS_PER_DAY).length,
    }));

    setOverview({
      due: due.length,
      learning: items.length - known.length,
      known: known.length,
      tracked: items.length,
      nextDueAt: upcomingItems.length
        ? Math.min(...upcomingItems.map((item) => item.dueAt))
        : null,
      upcoming,
      // Highest FSRS difficulty = the items fighting back hardest.
      hardest: [...items]
        .filter((item) => item.lapses > 0)
        .sort((a, b) => (b.difficulty ?? 0) - (a.difficulty ?? 0))
        .slice(0, 4),
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
      refresh();
    }, [load, refresh]),
  );

  const coverage = totalSentenceCount > 0 ? overview.tracked / totalSentenceCount : 0;

  return (
    <Screen scroll>
      <ScreenHeader
        title="Review"
        subtitle="Spaced repetition over everything you've seen"
      />

      <Card variant="raised" style={{ marginBottom: theme.spacing['2xl'] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.lg }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: theme.radius.pill,
              backgroundColor: overview.due > 0 ? theme.colors.accentSoft : theme.colors.successSoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon
              name={overview.due > 0 ? 'repeat' : 'check'}
              size={24}
              color={overview.due > 0 ? theme.colors.accentText : theme.colors.successText}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="h2">{overview.due}</Text>
            <Text variant="small" color="secondary">
              {overview.due === 1 ? 'item due now' : 'items due now'}
            </Text>
          </View>
        </View>

        {overview.due > 0 ? (
          <Button
            label="Start review"
            variant="accent"
            size="lg"
            fullWidth
            icon="arrow-right"
            iconPosition="right"
            style={{ marginTop: theme.spacing.xl }}
            onPress={() => router.push('/session/review')}
            testID="start-review"
          />
        ) : (
          <Text variant="small" color="secondary" style={{ marginTop: theme.spacing.lg }}>
            {overview.tracked === 0
              ? 'Finish a lesson and the sentences you saw will start appearing here.'
              : overview.nextDueAt
                ? `Nothing due. Next batch ${formatRelativeDay(overview.nextDueAt)}.`
                : 'Nothing due right now.'}
          </Text>
        )}
      </Card>

      {overview.tracked > 0 ? (
        <>
          <SectionLabel>Your collection</SectionLabel>
          <Card style={{ marginBottom: theme.spacing['2xl'] }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: theme.spacing.md,
              }}
            >
              <Text variant="smallStrong">{overview.tracked} sentences tracked</Text>
              <Text variant="small" color="secondary">
                of {totalSentenceCount}
              </Text>
            </View>
            <ProgressBar value={coverage} accessibilityLabel="Share of course sentences in review" />

            <View style={{ flexDirection: 'row', gap: theme.spacing.xl, marginTop: theme.spacing.xl }}>
              <Metric label="Learning" value={overview.learning} tone={theme.colors.accentText} />
              <Metric label="Known" value={overview.known} tone={theme.colors.successText} />
            </View>

            <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.lg }}>
              “Known” means memory stability has passed {MASTERED_STABILITY_DAYS} days.
            </Text>
          </Card>

          <SectionLabel>Coming up</SectionLabel>
          <Card style={{ marginBottom: theme.spacing['2xl'], gap: theme.spacing.md }}>
            {overview.upcoming.map((bucket) => (
              <View
                key={bucket.label}
                style={{ flexDirection: 'row', justifyContent: 'space-between' }}
              >
                <Text variant="small" color="secondary">
                  {bucket.label}
                </Text>
                <Text variant="smallStrong">{bucket.count}</Text>
              </View>
            ))}
          </Card>
        </>
      ) : null}

      {overview.hardest.length > 0 ? (
        <>
          <SectionLabel>Giving you trouble</SectionLabel>
          <View style={{ gap: theme.spacing.md }}>
            {overview.hardest.map((item) => {
              const ref = getSentence(item.id);
              const topic = getTopic(item.topicId);
              return (
                <Card key={item.id} variant="muted">
                  <Text variant="captionStrong" color="tertiary">
                    {topic?.name ?? item.topicId}
                  </Text>
                  {ref ? (
                    <Text variant="body" style={{ marginTop: theme.spacing.xs }}>
                      {ref.sentence.text}
                    </Text>
                  ) : null}
                  <Text variant="caption" color="secondary" style={{ marginTop: theme.spacing.xs }}>
                    {item.lapses} {item.lapses === 1 ? 'lapse' : 'lapses'} · difficulty{' '}
                    {(item.difficulty ?? 0).toFixed(1)}/10
                  </Text>
                </Card>
              );
            })}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

function Metric({ label, value, tone }: { label: string; value: number; tone: string }) {
  const theme = useTheme();
  return (
    <View>
      <Text variant="h2" style={{ color: tone }}>
        {value}
      </Text>
      <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>
        {label}
      </Text>
    </View>
  );
}

function formatRelativeDay(timestamp: number): string {
  const days = Math.ceil((timestamp - Date.now()) / MS_PER_DAY);
  if (days <= 1) return 'tomorrow';
  if (days < 7) return `in ${days} days`;
  const weeks = Math.round(days / 7);
  return weeks === 1 ? 'in a week' : `in ${weeks} weeks`;
}
