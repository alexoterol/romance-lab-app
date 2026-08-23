import React from 'react';
import { ScrollView, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme/ThemeProvider';
import { Text } from './Text';

export interface ScreenProps {
  children: React.ReactNode;
  /** Wraps content in a ScrollView. Off for screens that own their scrolling. */
  scroll?: boolean;
  padded?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  /** Extra bottom padding so content clears a sticky footer. */
  footerInset?: number;
  testID?: string;
}

export function Screen({
  children,
  scroll = false,
  padded = true,
  style,
  contentStyle,
  footerInset = 0,
  testID,
}: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: theme.colors.background,
  };

  const inner: ViewStyle = {
    paddingHorizontal: padded ? theme.spacing.xl : 0,
    paddingTop: insets.top + theme.spacing.lg,
    paddingBottom: insets.bottom + theme.spacing.xl + footerInset,
  };

  if (scroll) {
    return (
      <View testID={testID} style={[containerStyle, style]}>
        <ScrollView
          contentContainerStyle={[inner, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return (
    <View testID={testID} style={[containerStyle, style]}>
      <View style={[{ flex: 1 }, inner, contentStyle]}>{children}</View>
    </View>
  );
}

/** Screen title plus optional supporting line — used at the top of each tab. */
export function ScreenHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: theme.spacing['2xl'],
        gap: theme.spacing.lg,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text variant="h1">{title}</Text>
        {subtitle ? (
          <Text variant="small" color="secondary" style={{ marginTop: theme.spacing.xs }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

/** Small caps-ish label above a group of cards. */
export function SectionLabel({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const theme = useTheme();
  return (
    <Text
      variant="captionStrong"
      color="tertiary"
      style={[{ marginBottom: theme.spacing.md, textTransform: 'uppercase' }, style]}
    >
      {children}
    </Text>
  );
}
