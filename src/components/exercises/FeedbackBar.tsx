/**
 * The sticky bottom bar: Check while answering, then feedback plus Continue.
 *
 * Incorrect feedback is deliberately low-key — "Not quite" in rust on a soft
 * rust ground, with the right answer shown. It fades in rather than snapping,
 * and nothing shakes.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme/ThemeProvider';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Text } from '../ui/Text';

export interface FeedbackBarProps {
  revealed: boolean;
  correct: boolean | null;
  /** Shown when the answer was wrong (or right with an accent slip). */
  expected?: string;
  note?: string;
  canCheck: boolean;
  onCheck: () => void;
  onContinue: () => void;
  continueLabel?: string;
}

export function FeedbackBar({
  revealed,
  correct,
  expected,
  note,
  canCheck,
  onCheck,
  onContinue,
  continueLabel = 'Continue',
}: FeedbackBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (theme.reduceMotion) {
      opacity.setValue(revealed ? 1 : 0);
      return;
    }
    Animated.timing(opacity, {
      toValue: revealed ? 1 : 0,
      duration: theme.durations.base,
      useNativeDriver: true,
    }).start();
  }, [opacity, revealed, theme.durations.base, theme.reduceMotion]);

  const background = !revealed
    ? theme.colors.background
    : correct
      ? theme.colors.successSoft
      : theme.colors.errorSoft;

  return (
    <View
      style={{
        backgroundColor: background,
        borderTopWidth: 1,
        borderTopColor: revealed ? 'transparent' : theme.colors.border,
        paddingHorizontal: theme.spacing.xl,
        paddingTop: theme.spacing.lg,
        paddingBottom: insets.bottom + theme.spacing.lg,
        gap: theme.spacing.md,
      }}
    >
      {revealed ? (
        <Animated.View style={{ opacity, gap: theme.spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <Icon
              name={correct ? 'circle-check' : 'triangle-alert'}
              size={18}
              color={correct ? theme.colors.successText : theme.colors.errorText}
            />
            <Text variant="bodyStrong" color={correct ? 'success' : 'error'}>
              {correct ? 'Correct' : 'Not quite'}
            </Text>
          </View>

          {!correct && expected ? (
            <Text variant="small" color="secondary">
              Answer: {expected}
            </Text>
          ) : null}

          {note ? (
            <Text variant="small" color="secondary">
              {note}
            </Text>
          ) : null}
        </Animated.View>
      ) : null}

      {revealed ? (
        <Button
          label={continueLabel}
          onPress={onContinue}
          variant={correct ? 'primary' : 'accent'}
          size="lg"
          fullWidth
          testID="feedback-continue"
        />
      ) : (
        <Button
          label="Check"
          onPress={onCheck}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!canCheck}
          testID="feedback-check"
        />
      )}
    </View>
  );
}
