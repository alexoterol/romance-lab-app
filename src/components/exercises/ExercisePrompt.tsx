import React from 'react';
import { View } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import { Text } from '../ui/Text';

/** The instruction line above every exercise. */
export function ExerciseInstruction({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Text variant="small" color="secondary" style={{ marginBottom: theme.spacing.lg }}>
      {children}
    </Text>
  );
}

/**
 * The sentence under test. Set large and quiet on the ivory ground rather
 * than boxed in a card — it should read like a line of type, not a widget.
 */
export function PromptSentence({
  text,
  sublabel,
  align = 'left',
}: {
  text: string;
  sublabel?: string;
  align?: 'left' | 'center';
}) {
  const theme = useTheme();
  return (
    <View style={{ marginBottom: theme.spacing['2xl'] }}>
      <Text variant="h2" align={align}>
        {text}
      </Text>
      {sublabel ? (
        <Text
          variant="small"
          color="tertiary"
          align={align}
          style={{ marginTop: theme.spacing.sm }}
        >
          {sublabel}
        </Text>
      ) : null}
    </View>
  );
}
