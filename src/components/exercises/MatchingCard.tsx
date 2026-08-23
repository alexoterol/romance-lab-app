/**
 * Matching pairs. Tap a sentence on the left, then its match on the right.
 * Connected pairs are shown by a shared index number rather than drawn lines
 * — lines between wrapped, variable-height text blocks are fragile, and the
 * number reads clearly at a glance.
 */

import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import type { Draft } from '../../exercises/grade';
import { useTheme } from '../../theme/ThemeProvider';
import type { MatchingExercise } from '../../types/exercise';
import { createRng, hashString } from '../../utils/random';
import { Text } from '../ui/Text';
import { ExerciseInstruction } from './ExercisePrompt';

export interface MatchingCardProps {
  exercise: MatchingExercise;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  revealed: boolean;
}

export function MatchingCard({ exercise, draft, onDraftChange, revealed }: MatchingCardProps) {
  const theme = useTheme();
  const assignments = draft.kind === 'pairs' ? draft.assignments : {};
  const [activeLeft, setActiveLeft] = useState<string | null>(null);

  // Deterministic per exercise, so the right column doesn't reshuffle on
  // every keystroke-free re-render.
  const rightColumn = useMemo(
    () => createRng(hashString(exercise.id)).shuffle(exercise.pairs),
    [exercise.id, exercise.pairs],
  );

  const rightToLeft = useMemo(() => {
    const map = new Map<string, string>();
    for (const [leftId, rightId] of Object.entries(assignments)) map.set(rightId, leftId);
    return map;
  }, [assignments]);

  const orderOf = (leftId: string) => exercise.pairs.findIndex((pair) => pair.id === leftId) + 1;

  const selectLeft = (leftId: string) => {
    if (revealed) return;
    if (assignments[leftId]) {
      const { [leftId]: _removed, ...rest } = assignments;
      onDraftChange({ kind: 'pairs', assignments: rest });
      setActiveLeft(null);
      return;
    }
    setActiveLeft((current) => (current === leftId ? null : leftId));
  };

  const selectRight = (rightId: string) => {
    if (revealed) return;

    const existingLeft = rightToLeft.get(rightId);
    if (existingLeft) {
      const { [existingLeft]: _removed, ...rest } = assignments;
      onDraftChange({ kind: 'pairs', assignments: rest });
      return;
    }

    if (!activeLeft) return;
    onDraftChange({ kind: 'pairs', assignments: { ...assignments, [activeLeft]: rightId } });
    setActiveLeft(null);
  };

  return (
    <View testID="exercise-matching">
      <ExerciseInstruction>{exercise.instruction}</ExerciseInstruction>

      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <View style={{ flex: 1, gap: theme.spacing.sm }}>
          <ColumnLabel>{exercise.leftLabel}</ColumnLabel>
          {exercise.pairs.map((pair) => {
            const assigned = assignments[pair.id];
            const isCorrect = revealed && assigned === pair.id;
            const isWrong = revealed && assigned !== undefined && assigned !== pair.id;
            return (
              <MatchCell
                key={pair.id}
                testID={`match-left-${pair.id}`}
                label={pair.left}
                badge={assigned ? orderOf(pair.id) : null}
                active={activeLeft === pair.id}
                state={isCorrect ? 'correct' : isWrong ? 'wrong' : 'neutral'}
                onPress={() => selectLeft(pair.id)}
                disabled={revealed}
              />
            );
          })}
        </View>

        <View style={{ flex: 1, gap: theme.spacing.sm }}>
          <ColumnLabel>{exercise.rightLabel}</ColumnLabel>
          {rightColumn.map((pair) => {
            const leftId = rightToLeft.get(pair.id);
            const isCorrect = revealed && leftId === pair.id;
            const isWrong = revealed && leftId !== undefined && leftId !== pair.id;
            return (
              <MatchCell
                key={pair.id}
                testID={`match-right-${pair.id}`}
                label={pair.right}
                badge={leftId ? orderOf(leftId) : null}
                active={false}
                state={isCorrect ? 'correct' : isWrong ? 'wrong' : 'neutral'}
                onPress={() => selectRight(pair.id)}
                disabled={revealed}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

function ColumnLabel({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Text variant="captionStrong" color="tertiary" style={{ marginBottom: theme.spacing.xs }}>
      {String(children).toUpperCase()}
    </Text>
  );
}

function MatchCell({
  label,
  badge,
  active,
  state,
  onPress,
  disabled,
  testID,
}: {
  label: string;
  badge: number | null;
  active: boolean;
  state: 'neutral' | 'correct' | 'wrong';
  onPress: () => void;
  disabled: boolean;
  testID: string;
}) {
  const theme = useTheme();

  const borderColor =
    state === 'correct'
      ? theme.colors.success
      : state === 'wrong'
        ? theme.colors.error
        : active || badge !== null
          ? theme.colors.primary
          : theme.colors.border;

  const backgroundColor =
    state === 'correct'
      ? theme.colors.successSoft
      : state === 'wrong'
        ? theme.colors.errorSoft
        : active
          ? theme.colors.primarySoft
          : theme.colors.surface;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active || badge !== null, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        borderWidth: 1.5,
        borderColor,
        backgroundColor,
        borderRadius: theme.radius.md,
        padding: theme.spacing.md,
        minHeight: 72,
        justifyContent: 'space-between',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Text variant="small">{label}</Text>
      {badge !== null ? (
        <View
          style={{
            alignSelf: 'flex-end',
            width: 22,
            height: 22,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: theme.spacing.xs,
          }}
        >
          <Text variant="captionStrong" color="onPrimary">
            {badge}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
