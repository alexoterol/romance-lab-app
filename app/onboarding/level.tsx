import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { course } from '../../src/content';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';

const LEVEL_OPTIONS = [
  {
    id: 'new',
    cefr: 'A1',
    title: 'Completely new',
    description: 'Start at chapter one with nouns and gender.',
  },
  {
    id: 'some',
    cefr: 'A2',
    title: 'I know one of them',
    description: 'You speak one Romance language and want the others to click into place.',
  },
  {
    id: 'confident',
    cefr: 'B1',
    title: 'Fairly confident',
    description: 'You want the contrasts and the exceptions, not the basics.',
  },
] as const;

export default function LevelScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { updateSettings } = useProgress();
  const [selected, setSelected] = useState<string>('new');

  const chosen = LEVEL_OPTIONS.find((option) => option.id === selected) ?? LEVEL_OPTIONS[0];

  const proceed = async () => {
    await updateSettings({ startingCefr: chosen.cefr });
    router.push('/onboarding/placement');
  };

  return (
    <Screen scroll footerInset={112}>
      <Text variant="h1">Where are you starting?</Text>
      <Text variant="body" color="secondary" style={{ marginTop: theme.spacing.md }}>
        This only sets your starting point. Every unit stays available — nothing is hidden based on
        your answer.
      </Text>

      <View style={{ gap: theme.spacing.md, marginTop: theme.spacing['3xl'] }}>
        {LEVEL_OPTIONS.map((option) => {
          const active = option.id === selected;
          return (
            <Pressable
              key={option.id}
              testID={`level-${option.id}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={option.title}
              onPress={() => setSelected(option.id)}
            >
              <Card
                style={{
                  borderWidth: active ? 2 : 1,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text variant="title">{option.title}</Text>
                  <Text variant="captionStrong" color="brand">
                    {option.cefr}
                  </Text>
                </View>
                <Text variant="small" color="secondary" style={{ marginTop: theme.spacing.sm }}>
                  {option.description}
                </Text>
              </Card>
            </Pressable>
          );
        })}
      </View>

      <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing['2xl'] }}>
        The course covers {course.cefrRange} across {course.unitCount} units.
      </Text>

      <Button
        label="Continue"
        variant="primary"
        size="lg"
        fullWidth
        style={{ marginTop: theme.spacing['3xl'] }}
        onPress={proceed}
        testID="level-continue"
      />
    </Screen>
  );
}
