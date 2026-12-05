/**
 * DrPlus color tokens.
 *
 * `palette` holds the raw brand values (the ONLY place hex codes may live).
 * `colors` maps those values to semantic roles consumed by the app.
 *
 * To rebrand: change a value in `palette` — every semantic role and every
 * component that consumes `theme.colors.*` updates automatically.
 */

export const palette = {
  // Brand
  teal700: '#09665F',
  teal600: '#0E7C74',
  teal100: '#E6F4F2',
  teal50: '#F0F9F8',

  // Neutrals (surfaces)
  white: '#FFFFFF',
  gray50: '#F7FAFA',
  gray100: '#F3F7F6',

  // Neutrals (text)
  ink900: '#183331',
  ink500: '#6B8180',
  ink300: '#96A6A5',

  // Neutrals (borders)
  line200: '#E2EBE9',
  line100: '#EDF2F1',

  // Semantic
  green700: '#15803D',
  green600: '#16A34A',
  green50: '#EAF8EF',
  amber700: '#B45309',
  amber500: '#F59E0B',
  amber50: '#FFF7E6',
  red600: '#DC2626',
  red50: '#FEF2F2',
  sky600: '#0284C7',
  sky50: '#EFF8FF',

  // Utility
  black: '#000000',
  transparent: 'transparent',
} as const;

export const colors = {
  // Primary
  primary: palette.teal600,
  primaryDark: palette.teal700,
  primaryLight: palette.teal100,
  primarySoft: palette.teal50,

  // Backgrounds
  background: palette.gray50,
  surface: palette.white,
  surfaceSecondary: palette.gray100,

  // Text
  textPrimary: palette.ink900,
  textSecondary: palette.ink500,
  textMuted: palette.ink300,
  textInverse: palette.white,

  // Borders
  border: palette.line200,
  borderLight: palette.line100,
  borderFocus: palette.teal600,

  // Semantic
  success: palette.green600,
  successDark: palette.green700, // readable success text on white/light surfaces
  successLight: palette.green50,
  warning: palette.amber500,
  warningDark: palette.amber700, // readable warning text on white/light surfaces
  warningLight: palette.amber50,
  error: palette.red600,
  errorLight: palette.red50,
  info: palette.sky600,
  infoLight: palette.sky50,

  // Utility
  shadow: palette.black,
  overlay: 'rgba(24, 51, 49, 0.45)', // textPrimary @ 45% — for modal backdrops
  transparent: palette.transparent,
} as const;

export type Palette = typeof palette;
export type Colors = typeof colors;
export type ColorToken = keyof Colors;
