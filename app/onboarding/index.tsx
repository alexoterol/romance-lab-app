import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { Button } from '../../src/components/ui/Button';
import { Icon } from '../../src/components/ui/Icon';
import { Screen } from '../../src/components/ui/Screen';
import { Text } from '../../src/components/ui/Text';
import { course } from '../../src/content';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function WelcomeScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: theme.spacing['3xl'],
          }}
        >
          <Icon name="languages" size={30} color={theme.colors.onPrimary} />
        </View>

        <Text variant="display">{course.title}</Text>
        <Text variant="h2" color="secondary" style={{ marginTop: theme.spacing.sm }}>
          {course.subtitle}
        </Text>

        <Text variant="body" color="secondary" style={{ marginTop: theme.spacing['2xl'] }}>
          {course.description}
        </Text>

        <View style={{ marginTop: theme.spacing['3xl'], gap: theme.spacing.lg }}>
          {course.languages.map((language) => (
            <View
              key={language.code}
              style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: theme.radius.sm,
                  backgroundColor: theme.colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text variant="captionStrong" color="brand">
                  {language.code.toUpperCase()}
                </Text>
              </View>
              <Text variant="body">{language.name}</Text>
              <Text variant="small" color="tertiary">
                {language.endonym}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Button
        label="Get started"
        variant="accent"
        size="lg"
        fullWidth
        icon="arrow-right"
        iconPosition="right"
        onPress={() => router.push('/onboarding/level')}
        testID="onboarding-start"
      />
    </Screen>
  );
}
