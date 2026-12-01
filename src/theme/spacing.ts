/**
 * Spacing scale (in density-independent pixels).
 * Use for padding, margin, and gap. Avoid arbitrary numbers in screens.
 */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
} as const;

export type Spacing = typeof spacing;
export type SpacingToken = keyof Spacing;
