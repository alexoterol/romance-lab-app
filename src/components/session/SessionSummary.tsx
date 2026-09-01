/**
 * End-of-session summary: accuracy, time, XP, anything unlocked, and the
 * specific items that were missed. Mistakes are listed as content, not as a
 * failure tally — they're the input to the next review, so they're framed as
 * "worth another look".
 */

import React, { useMemo } from 'react';
import { View } from 'react-native';

import { getSentence, getTopic } from '../../content';
import { achievementsById } from '../../progress/achievements';
import { useTheme } from '../../theme/ThemeProvider';
import type { SessionResult } from '../../types/progress';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { Screen } from '../ui/Screen';
import { SectionLabel } from '../ui/Screen';
import { Text } from '../ui/Text';

export interface SessionSummaryProps {
  result: SessionResult;
  title: string;
  onDone: () => void;
  /** Optional second button, e.g. "Next lesson". */
  secondaryAction?: { label: string; onPress: () => void };
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes}m` : `${minutes}m ${rest}s`;
}

export function SessionSummary({ result, title, onDone, secondaryAction }: SessionSummaryProps) {
  const theme = useTheme();
  const accuracyPercent = Math.round(result.accuracy * 100);

  const mistakes = useMemo(
    () => result.attempts.filter((attempt) => !attempt.correct),
    [result.attempts],
  );

  const headline =
    accuracyPercent === 100
      ? 'Perfect run'
      : accuracyPercent >= 80
        ? 'Nicely done'
        : accuracyPercent >= 50
          ? 'Good work'
          : 'Solid effort';

  return (
    <Screen scroll footerInset={96}>
      <View style={{ alignItems: 'center', marginTop: theme.spacing['3xl'] }}>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: theme.radius.pill,
            backgroundColor: accuracyPercent >= 80 ? theme.colors.successSoft : theme.colors.accentSoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: theme.spacing.xl,
          }}
        >
          <Icon
            name={accuracyPercent >= 80 ? 'sparkles' : 'target'}
            size={32}
            color={accuracyPercent >= 80 ? theme.colors.successText : theme.colors.accentText}
          />
        </View>

        <Text variant="h1" align="center">
          {headline}
        </Text>
        <Text variant="small" color="secondary" align="center" style={{ marginTop: theme.spacing.sm }}>
          {title}
        </Text>
      </View>

      {/* Stats */}
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, marginTop: theme.spacing['3xl'] }}>
        <StatTile label="Accuracy" value={`${accuracyPercent}%`} />
        <StatTile label="Time" value={formatDuration(result.elapsedSeconds)} />
        <StatTile label="XP" value={`+${result.xpEarned}`} tone="accent" />
      </View>

      <Text
        variant="small"
        color="secondary"
        align="center"
        style={{ marginTop: theme.spacing.lg }}
      >
        {result.correctCount} of {result.totalCount} correct
      </Text>

      {/* Achievements */}
      {result.newAchievements.length > 0 ? (
        <View style={{ marginTop: theme.spacing['3xl'] }}>
          <SectionLabel>Unlocked</SectionLabel>
          <View style={{ gap: theme.spacing.md }}>
            {result.newAchievements.map((id) => {
              const achievement = achievementsById.get(id);
              if (!achievement) return null;
              return (
                <Card key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.lg }}>
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: theme.radius.pill,
                      backgroundColor: theme.colors.accentSoft,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={achievement.icon} size={20} color={theme.colors.accentText} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="smallStrong">{achievement.title}</Text>
                    <Text variant="caption" color="secondary">
                      {achievement.description}
                    </Text>
                  </View>
                </Card>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Mistakes */}
      {mistakes.length > 0 ? (
        <View style={{ marginTop: theme.spacing['3xl'] }}>
          <SectionLabel>Worth another look</SectionLabel>
          <View style={{ gap: theme.spacing.md }}>
            {mistakes.map((attempt, position) => {
              const sentenceId = attempt.sentenceIds[0];
              const sentence = sentenceId ? getSentence(sentenceId) : undefined;
              const topic = getTopic(attempt.topicId);

              return (
                <Card key={`${attempt.exerciseId}-${position}`} variant="muted">
                  {topic ? (
                    <Text variant="captionStrong" color="tertiary" style={{ marginBottom: theme.spacing.xs }}>
                      {topic.name}
                    </Text>
                  ) : null}

                  {sentence ? (
                    <Text variant="body" style={{ marginBottom: theme.spacing.sm }}>
                      {sentence.sentence.text}
                    </Text>
                  ) : null}

                  <Text variant="small" color="secondary">
                    You wrote: {attempt.given || '—'}
                  </Text>
                  <Text variant="small" color="success">
                    Answer: {attempt.expected}
                  </Text>
                </Card>
              );
            })}
          </View>

          <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.lg }}>
            These are scheduled to come back in your Review tab.
          </Text>
        </View>
      ) : null}

      <View style={{ marginTop: theme.spacing['4xl'], gap: theme.spacing.md }}>
        <Button label="Done" variant="primary" size="lg" fullWidth onPress={onDone} testID="summary-done" />
        {secondaryAction ? (
          <Button
            label={secondaryAction.label}
            variant="secondary"
            size="lg"
            fullWidth
            onPress={secondaryAction.onPress}
          />
        ) : null}
      </View>
    </Screen>
  );
}

function StatTile({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'accent';
}) {
  const theme = useTheme();
  return (
    <Card style={{ flex: 1, alignItems: 'center', paddingVertical: theme.spacing.xl }}>
      <Text variant="h2" color={tone === 'accent' ? 'accent' : 'primary'}>
        {value}
      </Text>
      <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>
        {label}
      </Text>
    </Card>
  );
}
