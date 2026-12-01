import type { ViewStyle } from 'react-native';

import { colors } from './colors';

/**
 * Elevation presets that render consistently on iOS (shadow*) and
 * Android (elevation). Keep them subtle — healthcare UI should feel calm.
 *
 * Note: on Android, `elevation` requires the view to have a backgroundColor.
 */

type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

export const shadows = {
  none: {
    shadowColor: colors.transparent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  /** Subtle lift — inputs, chips, list rows. */
  sm: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  /** Default card elevation — doctor cards, info cards. */
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  /** Floating elements — FABs, sticky bottom bars, dropdowns. */
  floating: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 6,
  },
  /** Modals and bottom sheets. */
  modal: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 12,
  },
} as const satisfies Record<string, ShadowStyle>;

export type Shadows = typeof shadows;
export type ShadowToken = keyof Shadows;
