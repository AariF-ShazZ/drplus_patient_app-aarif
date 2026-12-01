import Svg, { Circle, Path } from 'react-native-svg';

import { theme } from '@/theme';

/**
 * Shared 24x24 vector icon set adapted directly from the DrPlus patient website (`Icon.tsx`),
 * rendered natively on iOS, Android, and Web via `react-native-svg`.
 */
const ICON_PATHS = {
  plus: ['M12 5v14', 'M5 12h14'],
  check: ['M5 12.5l4.5 4.5L19.5 7'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4.35-4.35'],
  'chevron-right': ['M9 6l6 6-6 6'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  bell: ['M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2z', 'M10 20h4'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6'],
  mail: [
    'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z',
    'M3.5 7l8.5 6 8.5-6',
  ],
  phone: [
    'M6.5 3.5h3l1.5 4-2.5 1.5a12 12 0 0 0 6 6L16 12.5l4 1.5v3A2 2 0 0 1 18 19 16 16 0 0 1 5 6a2 2 0 0 1 1.5-2.5z',
  ],
  lock: [
    'M8 11V7.5a4 4 0 0 1 8 0V11',
    'M7 11h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 7 11z',
  ],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z'],
  'eye-off': [
    'M3 3l18 18',
    'M10.6 10.6a3 3 0 0 0 4.2 4.2',
    'M9.9 5.1A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.7 2.7',
    'M6.6 6.6A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6',
  ],
  home: ['M3 10.5L12 3l9 7.5', 'M5 9.5V20h5v-6h4v6h5V9.5'],
  calendar: [
    'M7 3v3',
    'M17 3v3',
    'M4 9h16',
    'M6 4h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  ],
  stethoscope: ['M6 4v6a4 4 0 0 0 8 0V4', 'M5 4h3', 'M12 4h3', 'M10 14v2a4 4 0 0 0 8 0v-3'],
  flask: [
    'M9 3h6',
    'M10 3v5.5L5.2 17.2A2 2 0 0 0 7 20h10a2 2 0 0 0 1.8-2.8L14 8.5V3',
    'M7.5 14h9',
  ],
  video: ['M15 10l5-3v10l-5-3v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2z'],
  shield: ['M12 3l8 3v6c0 5-3.4 8.4-8 9.5C7.4 20.4 4 17 4 12V6l8-3z', 'M9 12l2 2 4-4'],
  headset: ['M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-1v-7h3', 'M4 13v5a2 2 0 0 0 2 2h1v-7H4'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'],
  'heart-pulse': [
    'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    'M7.5 11.5h2.3l1.3-2.5 2 5 1.3-2.5h2.1',
  ],
  sparkle: [
    'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z',
    'M19 3v3',
    'M17.5 4.5h3',
  ],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
} as const;

export type IconName = keyof typeof ICON_PATHS;

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Renders a solid filled variant where supported (e.g. active bottom tab Home icon). */
  filled?: boolean;
}

export function Icon({
  name,
  size = theme.layout.iconSize.md,
  color = theme.colors.textPrimary,
  strokeWidth = 2,
  filled = false,
}: IconProps) {
  if (filled && name === 'home') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
        <Path
          d="M12 3.2L3.5 10.2a1 1 0 0 0-.36.77V20a1 1 0 0 0 1 1h5.36v-6h5v6h5.36a1 1 0 0 0 1-1v-9.03a1 1 0 0 0-.36-.77L12 3.2z"
          fill={color}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
      {ICON_PATHS[name].map((d) => (
        <Path
          key={d}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={filled && name === 'heart' ? color : 'none'}
        />
      ))}
      {name === 'stethoscope' ? (
        <Circle cx="18" cy="11" r="1.5" stroke={color} strokeWidth={strokeWidth} />
      ) : null}
      {name === 'eye' ? (
        <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={strokeWidth} />
      ) : null}
    </Svg>
  );
}
