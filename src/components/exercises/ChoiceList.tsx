/**
 * Shared option list for the choice-based exercises.
 *
 * Feedback behaviour follows the design brief: a correct answer gets a gentle
 * scale-and-settle, an incorrect one only changes colour — no shake, no
 * buzzer. Wrong answers are rust rather than red, and the correct option is
 * always revealed alongside so a mistake ends in an answer, not a scolding.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import type { Choice } from '../../types/exercise';
import { Icon } from '../ui/Icon';
import { Text } from '../ui/Text';

export interface ChoiceListProps {
  choices: Choice[];
  selectedId: string | null;
  answerId: string;
  revealed: boolean;
  onSelect: (choiceId: string) => void;
  testIDPrefix?: string;
}

export function ChoiceList({
  choices,
  selectedId,
  answerId,
  revealed,
  onSelect,
  testIDPrefix = 'choice',
}: ChoiceListProps) {
  const theme = useTheme();

  return (
    <View style={{ gap: theme.spacing.md }}>
      {choices.map((choice) => (
        <ChoiceOption
          key={choice.id}
          choice={choice}
          selected={selectedId === choice.id}
          isAnswer={choice.id === answerId}
          revealed={revealed}
          onPress={() => onSelect(choice.id)}
          testID={`${testIDPrefix}-${choice.id}`}
        />
      ))}
    </View>
  );
}

function ChoiceOption({
  choice,
  selected,
  isAnswer,
  revealed,
  onPress,
  testID,
}: {
  choice: Choice;
  selected: boolean;
  isAnswer: boolean;
  revealed: boolean;
  onPress: () => void;
  testID: string;
}) {
  const theme = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  // Only the correct answer animates, and only once, on reveal.
  useEffect(() => {
    if (!revealed || !isAnswer) return;
    if (theme.reduceMotion) return;
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.02,
        duration: theme.durations.fast,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: theme.durations.base,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isAnswer, revealed, scale, theme.durations, theme.reduceMotion]);

  const showAsCorrect = revealed && isAnswer;
  const showAsWrong = revealed && selected && !isAnswer;

  const borderColor = showAsCorrect
    ? theme.colors.success
    : showAsWrong
      ? theme.colors.error
      : selected
        ? theme.colors.primary
        : theme.colors.border;

  const backgroundColor = showAsCorrect
    ? theme.colors.successSoft
    : showAsWrong
      ? theme.colors.errorSoft
      : selected
        ? theme.colors.primarySoft
        : theme.colors.surface;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        testID={testID}
        accessibilityRole="radio"
        accessibilityState={{ selected, disabled: revealed }}
        accessibilityLabel={choice.label}
        disabled={revealed}
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          borderWidth: selected || showAsCorrect ? 2 : 1,
          borderColor,
          backgroundColor,
          borderRadius: theme.radius.md,
          paddingVertical: theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
          // Compensate the extra border so rows don't jump on selection.
          margin: selected || showAsCorrect ? 0 : 1,
          opacity: pressed ? 0.8 : revealed && !isAnswer && !selected ? 0.55 : 1,
        })}
      >
        <View style={{ flex: 1 }}>
          <Text variant="body">{choice.label}</Text>
          {choice.sublabel ? (
            <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
              {choice.sublabel}
            </Text>
          ) : null}
        </View>

        {showAsCorrect ? <Icon name="check" size={18} color={theme.colors.successText} /> : null}
        {showAsWrong ? <Icon name="x" size={18} color={theme.colors.errorText} /> : null}
      </Pressable>
    </Animated.View>
  );
}
