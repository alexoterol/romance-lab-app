/**
 * Typed text. Variants come from the type scale; colour comes from the
 * palette. There is no way to pass a raw font size, which is what keeps the
 * scale from drifting.
 */

import React from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import type { TypographyToken } from '../../theme/tokens';

type ColorToken = 'primary' | 'secondary' | 'tertiary' | 'brand' | 'accent' | 'success' | 'error' | 'onPrimary' | 'onAccent';

export interface TextProps extends RNTextProps {
  variant?: TypographyToken;
  color?: ColorToken;
  align?: TextStyle['textAlign'];
}

export function Text({
  variant = 'body',
  color = 'primary',
  align,
  style,
  ...rest
}: TextProps) {
  const theme = useTheme();

  const colorMap: Record<ColorToken, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    tertiary: theme.colors.textTertiary,
    brand: theme.colors.primary,
    // The text-safe siblings, not the fill hues — see Palette in tokens.ts.
    accent: theme.colors.accentText,
    success: theme.colors.successText,
    error: theme.colors.errorText,
    onPrimary: theme.colors.onPrimary,
    onAccent: theme.colors.onAccent,
  };

  return (
    <RNText
      {...rest}
      style={[theme.typography[variant], { color: colorMap[color], textAlign: align }, style]}
    />
  );
}
