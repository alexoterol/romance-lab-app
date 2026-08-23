/**
 * Test render helper: wraps a component in the providers it needs, with a
 * fixed colour scheme and fixed safe-area metrics so assertions don't depend
 * on the host device.
 *
 * Note that React Native Testing Library v14 made `render`, `rerender`,
 * `unmount` and every `fireEvent` method asynchronous, so callers must await
 * them.
 */

import { render, type RenderOptions } from '@testing-library/react-native';
import React from 'react';
import { SafeAreaProvider, type Metrics } from 'react-native-safe-area-context';

import { ThemeProvider } from '../theme/ThemeProvider';
import type { ColorScheme } from '../theme/tokens';

const TEST_METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

export function renderWithProviders(
  ui: React.ReactElement,
  { scheme = 'light' as ColorScheme, ...options }: RenderOptions & { scheme?: ColorScheme } = {},
) {
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <SafeAreaProvider initialMetrics={TEST_METRICS}>
        <ThemeProvider forcedScheme={scheme}>{children}</ThemeProvider>
      </SafeAreaProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...options });
}

export * from '@testing-library/react-native';
