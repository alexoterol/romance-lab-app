/**
 * Activity calendar for the last N weeks. A filled cell means the daily goal
 * was met, a soft cell means some study happened, and a snowflake marks a day
 * a streak freeze covered.
 */

import React, { useMemo } from 'react';
import { View } from 'react-native';

import { MS_PER_DAY, dayKey } from '../../srs/time';
import { useTheme } from '../../theme/ThemeProvider';
import type { DailyStat } from '../../types/progress';
import { Icon } from '../ui/Icon';
import { Text } from '../ui/Text';

const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export interface StreakCalendarProps {
  stats: DailyStat[];
  frozenDays: string[];
  dailyGoal: number;
  weeks?: number;
}

export function StreakCalendar({ stats, frozenDays, dailyGoal, weeks = 5 }: StreakCalendarProps) {
  const theme = useTheme();

  const { cells } = useMemo(() => {
    const byDay = new Map(stats.map((stat) => [stat.day, stat]));
    const frozen = new Set(frozenDays);
    const today = new Date();

    // Wind back to the Monday that starts the earliest displayed week, so
    // columns line up under the weekday labels.
    const mondayOffset = (today.getDay() + 6) % 7;
    const lastMonday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset);
    const start = lastMonday.getTime() - (weeks - 1) * 7 * MS_PER_DAY;

    const todayKey = dayKey(today.getTime());

    const result = Array.from({ length: weeks * 7 }, (_, index) => {
      const timestamp = start + index * MS_PER_DAY;
      const key = dayKey(timestamp);
      const stat = byDay.get(key);
      const answered = stat?.exercisesAnswered ?? 0;

      return {
        key,
        isFuture: timestamp > today.getTime(),
        isToday: key === todayKey,
        goalMet: answered >= dailyGoal && dailyGoal > 0,
        partial: answered > 0,
        frozen: frozen.has(key),
      };
    });

    return { cells: result };
  }, [dailyGoal, frozenDays, stats, weeks]);

  return (
    <View>
      <View style={{ flexDirection: 'row', gap: theme.spacing.xs, marginBottom: theme.spacing.sm }}>
        {WEEKDAY_LABELS.map((label, index) => (
          <View key={`${label}-${index}`} style={{ flex: 1, alignItems: 'center' }}>
            <Text variant="caption" color="tertiary">
              {label}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ gap: theme.spacing.xs }}>
        {Array.from({ length: weeks }, (_, week) => (
          <View key={week} style={{ flexDirection: 'row', gap: theme.spacing.xs }}>
            {cells.slice(week * 7, week * 7 + 7).map(({ key, ...cell }) => (
              <DayCell key={key} {...cell} />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function DayCell({
  goalMet,
  partial,
  frozen,
  isFuture,
  isToday,
}: {
  goalMet: boolean;
  partial: boolean;
  frozen: boolean;
  isFuture: boolean;
  isToday: boolean;
}) {
  const theme = useTheme();

  const backgroundColor = isFuture
    ? 'transparent'
    : goalMet
      ? theme.colors.primary
      : frozen
        ? theme.colors.accentSoft
        : partial
          ? theme.colors.primarySoft
          : theme.colors.surfaceMuted;

  return (
    <View
      style={{
        flex: 1,
        aspectRatio: 1,
        borderRadius: theme.radius.sm,
        backgroundColor,
        borderWidth: isToday ? 2 : isFuture ? 1 : 0,
        borderColor: isToday ? theme.colors.accent : theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {frozen && !goalMet ? <Icon name="snowflake" size={12} color={theme.colors.accentText} /> : null}
    </View>
  );
}
