/**
 * Accuracy over the last N active days, as a compact bar chart.
 *
 * Days with no activity are skipped rather than drawn as 0% — a rest day is
 * not a bad day, and plotting it as zero would misrepresent the trend.
 */

import React, { useMemo } from 'react';
import { View } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import type { DailyStat } from '../../types/progress';
import { Text } from '../ui/Text';

const CHART_HEIGHT = 120;

export interface AccuracyTrendProps {
  stats: DailyStat[];
  days?: number;
}

export function AccuracyTrend({ stats, days = 10 }: AccuracyTrendProps) {
  const theme = useTheme();

  const points = useMemo(
    () =>
      stats
        .filter((stat) => stat.exercisesAnswered > 0)
        .slice(-days)
        .map((stat) => ({
          day: stat.day,
          accuracy: stat.exercisesCorrect / stat.exercisesAnswered,
          answered: stat.exercisesAnswered,
        })),
    [days, stats],
  );

  if (points.length === 0) {
    return (
      <Text variant="small" color="tertiary">
        Finish a lesson and your accuracy trend appears here.
      </Text>
    );
  }

  const average = points.reduce((sum, point) => sum + point.accuracy, 0) / points.length;

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: theme.spacing.sm,
          height: CHART_HEIGHT,
        }}
      >
        {points.map((point) => {
          // Floor the bar so a very low score is still a visible mark.
          const height = Math.max(6, point.accuracy * CHART_HEIGHT);
          const color =
            point.accuracy >= 0.9
              ? theme.colors.success
              : point.accuracy >= 0.6
                ? theme.colors.primary
                : theme.colors.accent;

          return (
            <View key={point.day} style={{ flex: 1, alignItems: 'center', gap: theme.spacing.xs }}>
              <View
                accessibilityLabel={`${point.day}: ${Math.round(point.accuracy * 100)}% over ${point.answered} exercises`}
                style={{
                  width: '100%',
                  height,
                  borderRadius: theme.radius.sm,
                  backgroundColor: color,
                }}
              />
            </View>
          );
        })}
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: theme.spacing.md,
        }}
      >
        <Text variant="caption" color="tertiary">
          Last {points.length} active {points.length === 1 ? 'day' : 'days'}
        </Text>
        <Text variant="captionStrong" color="secondary">
          {Math.round(average * 100)}% average
        </Text>
      </View>
    </View>
  );
}
