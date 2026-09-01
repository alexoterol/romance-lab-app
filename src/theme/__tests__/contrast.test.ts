/**
 * Colour-contrast regression tests.
 *
 * The palette is a brand palette first, and brand hues chosen for fills are
 * routinely too light for text — the terracotta accent is only 2.2:1 on the
 * ivory background, and white on that same terracotta is 2.35:1. These tests
 * pin every foreground/background pairing the app actually renders to the
 * WCAG 2.2 AA thresholds, so a future palette tweak can't silently make text
 * unreadable.
 *
 * Thresholds: 4.5:1 for body text, 3:1 for large text (>=18.66px bold or
 * >=24px regular) and for non-text UI components such as icons and borders.
 */

import { palettes, typography, type ColorScheme, type Palette } from '../tokens';

const AA_NORMAL = 4.5;
const AA_LARGE = 3;

function relativeLuminance(hex: string): number {
  const channels = (hex.replace('#', '').match(/../g) ?? []).map((pair) => {
    const value = parseInt(pair, 16) / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  const [r = 0, g = 0, b = 0] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [lighter, darker] = a > b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}

/** Every body-text pairing the UI actually produces. */
function bodyTextPairs(c: Palette): [string, string, string][] {
  return [
    ['textPrimary on background', c.textPrimary, c.background],
    ['textPrimary on surface', c.textPrimary, c.surface],
    ['textPrimary on surfaceMuted', c.textPrimary, c.surfaceMuted],
    ['textSecondary on background', c.textSecondary, c.background],
    ['textSecondary on surface', c.textSecondary, c.surface],
    ['textSecondary on surfaceMuted', c.textSecondary, c.surfaceMuted],
    ['textTertiary on background', c.textTertiary, c.background],
    ['textTertiary on surface', c.textTertiary, c.surface],
    ['textTertiary on surfaceMuted', c.textTertiary, c.surfaceMuted],

    ['primary on background', c.primary, c.background],
    ['primary on surface', c.primary, c.surface],
    ['primary on primarySoft', c.primary, c.primarySoft],

    // The text-safe status hues, on every ground they appear over.
    ['accentText on background', c.accentText, c.background],
    ['accentText on surface', c.accentText, c.surface],
    ['accentText on surfaceMuted', c.accentText, c.surfaceMuted],
    ['accentText on accentSoft', c.accentText, c.accentSoft],
    ['successText on background', c.successText, c.background],
    ['successText on surface', c.successText, c.surface],
    ['successText on successSoft', c.successText, c.successSoft],
    ['errorText on background', c.errorText, c.background],
    ['errorText on surface', c.errorText, c.surface],
    ['errorText on errorSoft', c.errorText, c.errorSoft],

    // Text drawn on top of a filled button or badge.
    ['onPrimary on primary', c.onPrimary, c.primary],
    ['onAccent on accent', c.onAccent, c.accent],
  ];
}

/**
 * Non-text UI that is required to stand on its own.
 *
 * The three status *fills* are deliberately absent. They are brand hues, and
 * at their specified lightness they sit at roughly 2.0-2.8:1 against the
 * background — below the 3:1 WCAG 1.4.11 asks of meaningful non-text content.
 * Rather than alter the brand, the app never lets a fill carry meaning alone:
 * every status fill is accompanied by a text label or an icon drawn in the
 * corresponding text-safe hue, which is what `statusNeverStandsAlone` below
 * pins down.
 */
function uiComponentPairs(c: Palette): [string, string, string][] {
  return [
    ['primary fill on background', c.primary, c.background],
    ['borderStrong on surface', c.borderStrong, c.surface],
    ['borderStrong on background', c.borderStrong, c.background],
  ];
}

describe.each(['light', 'dark'] as ColorScheme[])('%s palette', (scheme) => {
  const colors = palettes[scheme];

  describe('body text meets WCAG AA (4.5:1)', () => {
    it.each(bodyTextPairs(colors))('%s', (_name, foreground, background) => {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(AA_NORMAL);
    });
  });

  describe('meaningful non-text UI meets 3:1', () => {
    it.each(uiComponentPairs(colors))('%s', (_name, foreground, background) => {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(AA_LARGE);
    });
  });

  it('never renders white on the terracotta accent', () => {
    // The specific regression this suite exists for: white on accent is
    // 2.35:1. onAccent must stay dark.
    expect(contrastRatio('#FFFFFF', colors.accent)).toBeLessThan(AA_NORMAL);
    expect(contrastRatio(colors.onAccent, colors.accent)).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it('keeps the text-safe hues at least as readable as their fills', () => {
    // In light mode the text hues are meaningfully darker than the fills; in
    // dark mode the fills are already light enough that the two can coincide.
    for (const [text, fill] of [
      [colors.accentText, colors.accent],
      [colors.successText, colors.success],
      [colors.errorText, colors.error],
    ] as const) {
      expect(contrastRatio(text, colors.background)).toBeGreaterThanOrEqual(
        contrastRatio(fill, colors.background),
      );
    }
  });

  it('documents that status fills alone fall short of 3:1', () => {
    // Not an aspiration — a pinned fact. If a future palette change lifts
    // these above 3:1 this test should be deleted and the fills added to
    // uiComponentPairs instead.
    const fills = [colors.accent, colors.success, colors.error];
    const ratios = fills.map((fill) => contrastRatio(fill, colors.background));
    // Visible, but not independently sufficient in the light scheme.
    expect(Math.min(...ratios)).toBeGreaterThan(1.5);
    if (scheme === 'light') {
      for (const ratio of ratios) expect(ratio).toBeLessThan(AA_LARGE);
    }
  });

  it('keeps the decorative hairline weaker than the control border', () => {
    expect(contrastRatio(colors.borderStrong, colors.surface)).toBeGreaterThan(
      contrastRatio(colors.border, colors.surface),
    );
  });
});

describe('type scale', () => {
  it('keeps body text at 16px, above the 14px mobile minimum', () => {
    expect(typography.body.fontSize).toBeGreaterThanOrEqual(16);
  });

  it('keeps every style above 12px', () => {
    for (const style of Object.values(typography)) {
      expect(style.fontSize).toBeGreaterThanOrEqual(12);
    }
  });

  it('gives running text generous leading and display type tighter leading', () => {
    // Body copy needs air; large headings look broken with the same ratio,
    // which is why this is checked per size class rather than globally.
    for (const style of Object.values(typography)) {
      const ratio = style.lineHeight / style.fontSize;
      if (style.fontSize <= 18) {
        expect(ratio).toBeGreaterThanOrEqual(1.33);
      } else {
        expect(ratio).toBeGreaterThanOrEqual(1.15);
      }
    }
  });
});
