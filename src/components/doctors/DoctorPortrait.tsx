import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { theme } from '@/theme';

export interface DoctorPortraitProps {
  /** Remote photo URL. Falls back to the clinical placeholder when empty or failing to load. */
  src?: string | undefined;
  name: string;
  width: number;
  height: number;
}

/**
 * Doctor portrait frame. Shows the photo when available, otherwise the same clinical
 * placeholder silhouette the website uses.
 */
export function DoctorPortrait({ src, name, width, height }: DoctorPortraitProps) {
  const [failed, setFailed] = useState(false);
  const showPlaceholder = failed || !src;

  return (
    <View style={[styles.frame, { width, height }]}>
      {showPlaceholder ? (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 80 96"
          preserveAspectRatio="xMidYMid slice"
          accessibilityLabel={name}
          accessible>
          <Rect width="80" height="96" fill={theme.colors.primaryLight} />
          <Path d="M8 96c2.5-17 13.5-25.5 32-25.5S69.5 79 72 96z" fill={theme.colors.surface} />
          <Path
            d="M31 71.5 40 86l9-14.5c-3-1-5.8-1.5-9-1.5s-6 .5-9 1.5z"
            fill={theme.colors.primary}
            fillOpacity={0.25}
          />
          <Rect
            x="35"
            y="54"
            width="10"
            height="16"
            rx="4.5"
            fill={theme.colors.primary}
            fillOpacity={0.35}
          />
          <Ellipse
            cx="40"
            cy="40"
            rx="12.5"
            ry="15"
            fill={theme.colors.primary}
            fillOpacity={0.45}
          />
          <Path
            d="M29 75c-2.5 9 2 15 11 15"
            fill="none"
            stroke={theme.colors.textSecondary}
            strokeWidth={1.6}
          />
          <Circle cx="40.5" cy="90" r="2.4" fill={theme.colors.textSecondary} />
        </Svg>
      ) : (
        <Image
          source={{ uri: src }}
          accessibilityLabel={name}
          contentFit="cover"
          contentPosition="top"
          transition={200}
          onError={() => setFailed(true)}
          style={styles.photo}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    backgroundColor: theme.colors.primaryLight,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
});
