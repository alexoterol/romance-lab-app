import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

import {
  durations,
  elevation,
  iconStroke,
  palettes,
  radius,
  spacing,
  typography,
  type ColorScheme,
  type Palette,
} from './tokens';

export interface Theme {
  scheme: ColorScheme;
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  elevation: typeof elevation;
  durations: typeof durations;
  iconStroke: number;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({
  children,
  forcedScheme,
}: {
  children: React.ReactNode;
  /** Test/preview escape hatch; production follows the OS setting. */
  forcedScheme?: ColorScheme;
}) {
  const systemScheme = useColorScheme();
  const scheme: ColorScheme = forcedScheme ?? (systemScheme === 'dark' ? 'dark' : 'light');

  const value = useMemo<Theme>(
    () => ({
      scheme,
      colors: palettes[scheme],
      spacing,
      radius,
      typography,
      elevation,
      durations,
      iconStroke,
    }),
    [scheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside a <ThemeProvider>');
  return theme;
}
