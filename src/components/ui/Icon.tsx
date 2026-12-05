import Svg, { Circle, Path } from 'react-native-svg';

import { theme } from '@/theme';

/**
 * Shared 24x24 vector icon set adapted directly from the DrPlus patient website (`Icon.tsx`),
 * rendered natively on iOS, Android, and Web via `react-native-svg`.
 */
const ICON_PATHS = {
  plus: ['M12 5v14', 'M5 12h14'],
  check: ['M5 12.5l4.5 4.5L19.5 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M20 20l-4.35-4.35'],
  'chevron-right': ['M9 6l6 6-6 6'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'arrow-right': ['M5 12h14', 'M13 6l6 6-6 6'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 11v5', 'M12 8h.01'],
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
  settings: [
    'M12 3v2.5',
    'M12 18.5V21',
    'M5.05 5.05l1.77 1.77',
    'M17.18 17.18l1.77 1.77',
    'M3 12h2.5',
    'M18.5 12H21',
    'M5.05 18.95l1.77-1.77',
    'M17.18 6.82l1.77-1.77',
  ],
  pencil: ['M4 20h4L19 9l-4-4L4 16v4z', 'M13.5 6.5l4 4'],
  'map-pin': ['M12 21s7-6.8 7-12a7 7 0 1 0-14 0c0 5.2 7 12 7 12z'],
  image: ['M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', 'M4.5 16l4.5-4.5 3 3 2.5-2.5 5 5'],
  upload: ['M12 16V5', 'M8 9l4-4 4 4', 'M5 20h14'],
  download: ['M12 4v11', 'M8 11l4 4 4-4', 'M5 20h14'],
  globe: [
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
    'M3.5 12h17',
    'M12 3c2.8 3.8 2.8 14.2 0 18',
    'M12 3c-2.8 3.8-2.8 14.2 0 18',
  ],
  message: ['M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 4V6a1 1 0 0 1 1-1z'],
  trash: ['M5 7h14', 'M10 7V4.5h4V7', 'M7 7l1 12.5a1 1 0 0 0 1 .9h6a1 1 0 0 0 1-.9L17 7'],
  sun: [
    'M12 3v2',
    'M12 19v2',
    'M5 12H3',
    'M21 12h-2',
    'M6.3 6.3l1.4 1.4',
    'M16.3 16.3l1.4 1.4',
    'M17.7 6.3l-1.4 1.4',
    'M7.7 16.3l-1.4 1.4',
  ],
  building: ['M5 20V6l7-3 7 3v14', 'M9 20v-5h6v5', 'M9 9.5h.01', 'M15 9.5h.01', 'M9 12.5h.01', 'M15 12.5h.01'],
  'log-out': ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  sliders: [
    'M4 7h9',
    'M17 7h3',
    'M4 17h3',
    'M11 17h9',
    'M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
    'M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  ],
  'sort-arrows': ['M7 4v16', 'M3.5 16.5L7 20l3.5-3.5', 'M17 20V4', 'M13.5 7.5L17 4l3.5 3.5'],
  hospital: [
    'M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16',
    'M16 9h2a2 2 0 0 1 2 2v10',
    'M3 21h18',
    'M10 6.5v4',
    'M8 8.5h4',
    'M9 21v-4h2v4',
  ],
  ticket: [
    'M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2 2 0 0 0 0 3V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2 2 0 0 0 0-3V9z',
    'M10 7v10',
  ],
  users: [
    'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
    'M2.5 19.5c0-3 2.9-5 6.5-5s6.5 2 6.5 5',
    'M16 4.3a3.5 3.5 0 0 1 0 6.4',
    'M21.5 19.5c0-2.5-2-4.4-4.8-4.9',
  ],
  locate: [
    'M12 2v3',
    'M12 19v3',
    'M2 12h3',
    'M19 12h3',
    'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z',
  ],
  navigation: ['M3 11l18-8-8 18-2.5-7.5L3 11z'],
  map: ['M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z', 'M9 4v14', 'M15 6v14'],
  list: ['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3.5 6h.01', 'M3.5 12h.01', 'M3.5 18h.01'],
  mic: [
    'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z',
    'M19 10v1a7 7 0 0 1-14 0v-1',
    'M12 18v3',
    'M8.5 21h7',
  ],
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
      {name === 'settings' ? (
        <Circle cx="12" cy="12" r="3.5" stroke={color} strokeWidth={strokeWidth} />
      ) : null}
      {name === 'sun' ? (
        <Circle cx="12" cy="12" r="3.5" stroke={color} strokeWidth={strokeWidth} />
      ) : null}
      {name === 'map-pin' ? (
        <Circle cx="12" cy="9" r="2.2" stroke={color} strokeWidth={strokeWidth} />
      ) : null}
      {name === 'image' ? <Circle cx="9" cy="9" r="1.3" fill={color} /> : null}
      {name === 'locate' ? <Circle cx="12" cy="12" r="2" fill={color} /> : null}
    </Svg>
  );
}
