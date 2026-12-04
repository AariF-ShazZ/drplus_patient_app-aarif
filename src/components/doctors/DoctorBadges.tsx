import Svg, { Path } from 'react-native-svg';

import { theme } from '@/theme';

/** Verified clinician seal shown next to the doctor's name (same shape as the website). */
export function VerifiedBadge({ size = 16 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      accessibilityLabel="Verified by DrPlus"
      accessible>
      <Path
        fill={theme.colors.primary}
        d="M12 1.8l2.5 1.9 3.1.1 1 3 2.5 1.8-.9 3 .9 3-2.5 1.8-1 3-3.1.1L12 22.2l-2.5-1.9-3.1-.1-1-3L2.9 15.4l.9-3-.9-3 2.5-1.8 1-3 3.1-.1z"
      />
      <Path
        d="m8.4 12.2 2.4 2.4 4.8-4.9"
        fill="none"
        stroke={theme.colors.textInverse}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Filled rating star. */
export function StarIcon({ size = 14 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        fill={theme.colors.warning}
        d="M12 2.8l2.75 5.6 6.15.9-4.45 4.34 1.05 6.13L12 16.9l-5.5 2.87 1.05-6.13L3.1 9.3l6.15-.9z"
      />
    </Svg>
  );
}
