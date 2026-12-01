/**
 * DrPlus design system — public entry point.
 *
 *   import { theme } from '@/theme';
 *   import { colors, spacing, textVariants } from '@/theme';
 *
 * See src/theme/README.md for usage rules.
 */
export { theme } from './theme';
export type { Theme } from './theme';

export { colors, palette } from './colors';
export type { ColorToken, Colors, Palette } from './colors';

export {
  fontFamily,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  textVariants,
  typography,
} from './typography';
export type {
  FontSizeToken,
  FontWeightToken,
  TextVariant,
  Typography,
} from './typography';

export { spacing } from './spacing';
export type { Spacing, SpacingToken } from './spacing';

export { radius } from './radius';
export type { Radius, RadiusToken } from './radius';

export { shadows } from './shadows';
export type { ShadowToken, Shadows } from './shadows';

export { layout } from './layout';
export type { Layout } from './layout';
