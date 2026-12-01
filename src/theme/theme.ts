import { colors, palette } from './colors';
import { layout } from './layout';
import { radius } from './radius';
import { shadows } from './shadows';
import { spacing } from './spacing';
import { typography } from './typography';

/**
 * The single DrPlus theme object. Import via `import { theme } from '@/theme'`.
 *
 * Token files only import from each other in one direction
 * (colors/spacing → typography/shadows/layout → theme → index),
 * so there are no circular imports.
 */
export const theme = {
  colors,
  palette,
  typography,
  spacing,
  radius,
  shadows,
  layout,
} as const;

export type Theme = typeof theme;
