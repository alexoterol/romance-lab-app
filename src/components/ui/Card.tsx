/**
 * Surface container. Defaults to a hairline border rather than a shadow —
 * the "minimal" half of the brief.
 */

import React from 'react';
import { Pressable, View, type ViewProps, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';

export interface CardProps extends ViewProps {
  /** `flat` is the default; `raised` adds the one subtle shadow token. */
  variant?: 'flat' | 'raised' | 'muted';
  padded?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

export function Card({
  variant = 'flat',
  padded = true,
  onPress,
  disabled = false,
  style,
  children,
  ...rest
}: CardProps) {
  const theme = useTheme();

  const base: ViewStyle = {
    backgroundColor: variant === 'muted' ? theme.colors.surfaceMuted : theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: padded ? theme.spacing.lg : 0,
    ...(variant === 'raised' ? theme.elevation.subtle : theme.elevation.none),
  };

  if (!onPress) {
    return (
      <View {...rest} style={[base, style]}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        base,
        // Gentle press feedback: a small opacity shift, never a scale bounce.
        pressed && !disabled ? { opacity: 0.75 } : null,
        disabled ? { opacity: 0.55 } : null,
        style as ViewStyle,
      ]}
    >
      {children}
    </Pressable>
  );
}
