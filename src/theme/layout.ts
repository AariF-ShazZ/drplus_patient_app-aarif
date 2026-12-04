import { spacing } from './spacing';

/**
 * Layout constants shared across screens and components.
 */
export const layout = {
  /** Horizontal padding for screen content. */
  screenPaddingHorizontal: spacing.lg,
  /** Vertical padding for screen content. */
  screenPaddingVertical: spacing.lg,
  /** Gap between major sections on a screen. */
  sectionGap: spacing.xxl,
  /** Inner padding for cards. */
  cardPadding: spacing.lg,
  /** Gap between stacked cards/list items. */
  listItemGap: spacing.md,

  /** Minimum touch target (Apple HIG 44pt / Material 48dp). */
  minTouchTarget: 44,
  /** Standard heights for controls. */
  buttonHeight: 48,
  buttonHeightSm: 36,
  inputHeight: 48,
  headerHeight: 56,

  /** Border widths. */
  borderWidth: 1,
  borderWidthFocus: 1.5,

  /** Icon sizes. */
  iconSize: {
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
  },

  /** Avatar sizes (e.g., doctor photos). */
  avatarSize: {
    sm: 32,
    md: 48,
    lg: 64,
    xl: 96,
  },

  /** Caps content width on tablets / web so layouts stay readable. */
  maxContentWidth: 800,

  /** Width breakpoints (dp). Use via `useBreakpoint()` — mobile < tablet < desktop. */
  breakpoints: {
    tablet: 768,
    desktop: 1024,
  },

  /** Wider content cap for listing / dashboard screens on tablets and web. */
  maxWideContentWidth: 1140,
} as const;

export type Layout = typeof layout;
