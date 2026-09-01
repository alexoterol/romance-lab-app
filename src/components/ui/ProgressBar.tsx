import React, { useEffect, useRef } from 'react';
import { Animated, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';

export interface ProgressBarProps {
  /** 0..1; clamped. */
  value: number;
  height?: number;
  color?: string;
  trackColor?: string;
  style?: ViewStyle;
  /** Animate changes. Off for static displays inside lists. */
  animated?: boolean;
  accessibilityLabel?: string;
}

export function ProgressBar({
  value,
  height = 8,
  color,
  trackColor,
  style,
  animated = true,
  accessibilityLabel,
}: ProgressBarProps) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
  const width = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    if (!animated || theme.reduceMotion) {
      width.setValue(clamped);
      return;
    }
    Animated.timing(width, {
      toValue: clamped,
      duration: theme.durations.base,
      // Width can't be driven natively; these bars are short-lived and cheap.
      useNativeDriver: false,
    }).start();
  }, [animated, clamped, theme.durations.base, theme.reduceMotion, width]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[
        {
          height,
          borderRadius: theme.radius.pill,
          backgroundColor: trackColor ?? theme.colors.surfaceMuted,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          height: '100%',
          borderRadius: theme.radius.pill,
          backgroundColor: color ?? theme.colors.primary,
          width: width.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  );
}
