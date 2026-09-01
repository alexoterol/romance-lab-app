import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  testID,
}: ButtonProps) {
  const theme = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    if (theme.reduceMotion) {
      scale.setValue(1);
      return;
    }
    Animated.timing(scale, {
      toValue: value,
      duration: theme.durations.fast,
      useNativeDriver: true,
    }).start();
  };

  const palettes: Record<ButtonVariant, { background: string; border: string; text: 'onPrimary' | 'onAccent' | 'brand' | 'secondary' }> = {
    primary: { background: theme.colors.primary, border: theme.colors.primary, text: 'onPrimary' },
    accent: { background: theme.colors.accent, border: theme.colors.accent, text: 'onAccent' },
    secondary: { background: theme.colors.surface, border: theme.colors.border, text: 'brand' },
    ghost: { background: 'transparent', border: 'transparent', text: 'secondary' },
  };

  const tone = palettes[variant];
  const height = size === 'lg' ? 56 : 48;
  const isInactive = disabled || loading;

  const iconColor =
    tone.text === 'onPrimary'
      ? theme.colors.onPrimary
      : tone.text === 'onAccent'
        ? theme.colors.onAccent
        : tone.text === 'brand'
          ? theme.colors.primary
          : theme.colors.textSecondary;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, fullWidth ? { alignSelf: 'stretch' } : null]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled: isInactive, busy: loading }}
        accessibilityLabel={label}
        disabled={isInactive}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        onPress={onPress}
        style={[
          {
            height,
            borderRadius: theme.radius.md,
            backgroundColor: tone.background,
            borderWidth: 1,
            borderColor: tone.border,
            paddingHorizontal: theme.spacing['2xl'],
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.sm,
            opacity: isInactive ? 0.5 : 1,
          },
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={iconColor} />
        ) : (
          <>
            {icon && iconPosition === 'left' ? <Icon name={icon} size={18} color={iconColor} /> : null}
            <Text variant={size === 'lg' ? 'bodyStrong' : 'smallStrong'} color={tone.text}>
              {label}
            </Text>
            {icon && iconPosition === 'right' ? <Icon name={icon} size={18} color={iconColor} /> : null}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** Spacer that keeps a sticky footer clear of the home indicator. */
export function ButtonRow({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: theme.spacing.md, alignItems: 'center' }}>{children}</View>
  );
}
