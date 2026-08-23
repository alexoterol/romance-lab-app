import { Redirect } from 'expo-router';
import React from 'react';

import { useProgress } from '../src/state/ProgressProvider';

/** Entry gate: onboarding once, then straight to the course from then on. */
export default function Index() {
  const { settings } = useProgress();

  if (!settings.onboardingCompletedAt) return <Redirect href="/onboarding" />;
  return <Redirect href="/(tabs)" />;
}
