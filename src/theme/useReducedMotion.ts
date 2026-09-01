/**
 * Tracks the OS "reduce motion" accessibility setting.
 *
 * The app's animations are already gentle, but motion sensitivity is a real
 * accessibility need (WCAG 2.2 §2.3.3 Animation from Interactions), and a
 * learner who has asked the system to reduce motion should not have a card
 * scale under them on every answer. Components read this and jump straight to
 * the final state instead of animating.
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (!cancelled) setReduced(enabled);
      })
      .catch(() => {
        // Unsupported platform or an early call: assume motion is fine.
      });

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReduced(enabled);
    });

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);

  return reduced;
}
