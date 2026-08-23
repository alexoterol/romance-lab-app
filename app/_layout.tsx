import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider, useTheme } from '../src/theme/ThemeProvider';
import { ProgressProvider, useProgress } from '../src/state/ProgressProvider';
import { useReminderScheduler } from '../src/notifications/reminders';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Already hidden, or unavailable in this environment — not fatal.
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
  });

  // A missing font shouldn't block the app; RN falls back to the system face.
  const fontsSettled = fontsLoaded || Boolean(fontError);

  if (!fontsSettled) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ProgressProvider>
          <AppShell />
        </ProgressProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

/**
 * Holds the splash screen until progress has loaded from SQLite, so the
 * learner never sees an empty course map that then fills in.
 */
function AppShell() {
  const theme = useTheme();
  const { ready } = useProgress();

  useReminderScheduler();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return <View style={{ flex: 1, backgroundColor: theme.colors.background }} />;

  return (
    <>
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen
          name="session"
          options={{ animation: 'slide_from_bottom', gestureEnabled: false }}
        />
      </Stack>
    </>
  );
}
