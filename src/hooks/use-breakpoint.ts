import { useWindowDimensions } from 'react-native';

import { theme } from '@/theme';

export type Breakpoint = 'mobile' | 'tablet' | 'desktop';

/**
 * Single source of truth for responsive layout decisions.
 *
 *   mobile  (< 768dp)   phones
 *   tablet  (768–1023)  tablets, large foldables, phones in landscape
 *   desktop (>= 1024)   large tablets and web
 *
 * Breakpoint values live in `theme.layout.breakpoints`.
 */
export function useBreakpoint() {
  const { width } = useWindowDimensions();
  const { tablet, desktop } = theme.layout.breakpoints;

  const breakpoint: Breakpoint = width >= desktop ? 'desktop' : width >= tablet ? 'tablet' : 'mobile';

  return {
    width,
    breakpoint,
    isMobile: breakpoint === 'mobile',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
  };
}
