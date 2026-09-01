/**
 * Design tokens. Every colour, size and radius in the app comes from here —
 * components must never inline a hex code.
 */

export type ColorScheme = 'light' | 'dark';

export interface Palette {
  /** Page background — warm ivory, not stark white. */
  background: string;
  /** Cards and raised surfaces. */
  surface: string;
  /** A slightly recessed surface, for wells and inactive tracks. */
  surfaceMuted: string;
  /** Deep forest teal — brand, headings, active states. */
  primary: string;
  /** Primary at low opacity, for tinted backgrounds. */
  primarySoft: string;
  /** Text/icons drawn on top of `primary`. */
  onPrimary: string;
  /** Warm terracotta — calls to action only, used sparingly. */
  accent: string;
  accentSoft: string;
  onAccent: string;
  /** Sage — correct answers. Muted on purpose: praise, not fireworks. */
  success: string;
  successSoft: string;
  /** Soft rust — "needs review", never an alarm red. */
  error: string;
  errorSoft: string;

  /**
   * Text-safe variants of the three status hues.
   *
   * The brand hues above are tuned for *fills* — at their given lightness they
   * only reach ~2.2-2.8:1 against the ivory background, well under the 4.5:1
   * WCAG AA needs for body text. These darker siblings keep the same hue and
   * are what `<Text color="accent" | "success" | "error">` actually renders,
   * so a status colour never becomes unreadable to carry brand.
   */
  accentText: string;
  successText: string;
  errorText: string;

  textPrimary: string;
  textSecondary: string;
  /** For text on muted surfaces that must stay legible but recede. */
  textTertiary: string;
  /** Hairline separator for cards. Decorative only. */
  border: string;
  /**
   * Border for interactive controls (text inputs, unselected options).
   * WCAG 1.4.11 wants 3:1 for the boundary of a control the user must find,
   * which the decorative `border` above deliberately doesn't meet.
   */
  borderStrong: string;
  /** Locked/disabled nodes on the course map. */
  locked: string;
}

const lightPalette: Palette = {
  background: '#FAF8F5',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EFE9',
  primary: '#3E5C55',
  primarySoft: '#E4EBE8',
  onPrimary: '#FFFFFF',
  accent: '#E8956B',
  accentSoft: '#FBEBE1',
  // White on terracotta is only 2.35:1. The warm near-black reaches 6.11:1
  // on the same fill, so the brand colour is kept and the text is darkened.
  onAccent: '#2B2A28',
  success: '#7FA98D',
  successSoft: '#E7F0EA',
  error: '#D97B66',
  errorSoft: '#FAE8E3',
  accentText: '#945F44',
  successText: '#56725F',
  errorText: '#9C5849',
  textPrimary: '#2B2A28',
  textSecondary: '#6B6862',
  textTertiary: '#706D67',
  border: '#E8E3DB',
  borderStrong: '#93908B',
  locked: '#DDD7CD',
};

/**
 * Dark mode mirrors the warm palette rather than inverting it: charcoal with
 * a warm cast, and the accents desaturated a step so they don't glow against
 * the darker ground.
 */
const darkPalette: Palette = {
  background: '#1E1D1B',
  surface: '#252420',
  surfaceMuted: '#2E2C28',
  primary: '#7FA79C',
  primarySoft: '#2C3833',
  onPrimary: '#16211E',
  accent: '#D68C6A',
  accentSoft: '#3A2C24',
  onAccent: '#1E1611',
  success: '#87AE95',
  successSoft: '#26332B',
  error: '#C97A67',
  errorSoft: '#372622',
  // Dark mode starts from lighter hues, so only the rust needs nudging.
  accentText: '#D68C6A',
  successText: '#87AE95',
  errorText: '#CB7F6D',
  textPrimary: '#F2EEE7',
  textSecondary: '#A9A49B',
  textTertiary: '#97938B',
  border: '#37342F',
  borderStrong: '#6F6D69',
  locked: '#3A3733',
};

export const palettes: Record<ColorScheme, Palette> = {
  light: lightPalette,
  dark: darkPalette,
};

/** 4pt base scale. Generous by default — the layout brief asks for air. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/**
 * Only two weights are loaded, so no screen can accidentally use three.
 * Everything is Plus Jakarta Sans; Manrope is the documented fallback if you
 * ever swap the family out.
 */
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  semibold: 'PlusJakartaSans_600SemiBold',
} as const;

export interface TypeStyle {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
}

/**
 * Large confident headings against compact UI text — the contrast is the
 * whole personality of the type system.
 */
export const typography = {
  display: { fontFamily: fontFamily.semibold, fontSize: 34, lineHeight: 40, letterSpacing: -0.6 },
  h1: { fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  h2: { fontFamily: fontFamily.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  title: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16, letterSpacing: 0.2 },
  captionStrong: { fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
} satisfies Record<string, TypeStyle>;

export type TypographyToken = keyof typeof typography;

/**
 * Deliberately barely-there. The brief prefers a hairline border over a
 * shadow, so this is reserved for genuinely floating things.
 */
export const elevation = {
  none: {},
  subtle: {
    shadowColor: '#2B2A28',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

/** Single stroke weight for every lucide icon in the app. */
export const iconStroke = 1.75;

export const durations = {
  fast: 140,
  base: 220,
  slow: 380,
} as const;
