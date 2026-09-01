import React from 'react';
import { View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme/ThemeProvider';
import type { MasteryLevel } from '../../types/progress';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type TagTone = 'neutral' | 'brand' | 'accent' | 'success' | 'error';

export interface TagProps {
  label: string;
  tone?: TagTone;
  icon?: IconName;
  style?: ViewStyle;
}

export function Tag({ label, tone = 'neutral', icon, style }: TagProps) {
  const theme = useTheme();

  const tones: Record<TagTone, { background: string; text: string }> = {
    neutral: { background: theme.colors.surfaceMuted, text: theme.colors.textSecondary },
    brand: { background: theme.colors.primarySoft, text: theme.colors.primary },
    accent: { background: theme.colors.accentSoft, text: theme.colors.accentText },
    success: { background: theme.colors.successSoft, text: theme.colors.successText },
    error: { background: theme.colors.errorSoft, text: theme.colors.errorText },
  };

  const palette = tones[tone];

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.xs,
          alignSelf: 'flex-start',
          backgroundColor: palette.background,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.xs + 2,
          borderRadius: theme.radius.pill,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={13} color={palette.text} /> : null}
      <Text variant="captionStrong" style={{ color: palette.text }}>
        {label}
      </Text>
    </View>
  );
}

const MASTERY_LABELS: Record<MasteryLevel, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  practiced: 'Practiced',
  mastered: 'Mastered',
};

const MASTERY_TONES: Record<MasteryLevel, TagTone> = {
  not_started: 'neutral',
  in_progress: 'accent',
  practiced: 'brand',
  mastered: 'success',
};

const MASTERY_ICONS: Record<MasteryLevel, IconName | undefined> = {
  not_started: undefined,
  in_progress: 'circle',
  practiced: 'circle-check',
  mastered: 'check',
};

export function MasteryTag({ level, style }: { level: MasteryLevel; style?: ViewStyle }) {
  return (
    <Tag label={MASTERY_LABELS[level]} tone={MASTERY_TONES[level]} icon={MASTERY_ICONS[level]} style={style} />
  );
}

export { MASTERY_LABELS };
