/**
 * Border radius tokens.
 *
 * Suggested usage:
 * - sm   → tags, small chips, checkboxes
 * - md   → inputs, buttons
 * - lg   → cards
 * - xl   → large cards, bottom-sheet content
 * - xxl  → modals, bottom sheets (top corners)
 * - pill → pills, avatars, fully rounded buttons
 */
export const radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  xxl: 24,
  pill: 999,
} as const;

export type Radius = typeof radius;
export type RadiusToken = keyof Radius;
