import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

export interface BrandMarkProps {
  /** Renders white mark + wordmark for dark/brand backgrounds. */
  inverse?: boolean;
  /**
   * `header` — medical cross with care curve + teal wordmark (Home top bar).
   * `tile`   — solid teal rounded square with `+` icon + dark ink wordmark (Auth cards & website BrandMark).
   */
  variant?: 'header' | 'tile';
}

/**
 * Official DrPlus mobile brand mark.
 * Preserves `APP_MARK` ("DrPlus") and primary teal branding from the patient website.
 */
export function BrandMark({ inverse = false, variant = 'header' }: BrandMarkProps) {
  if (variant === 'tile') {
    return (
      <View style={styles.container} accessibilityRole="header" accessibilityLabel="Doctor Plus">
        <View style={[styles.tileBox, inverse && styles.tileBoxInverse]}>
          <Icon name="plus" size={20} color={theme.colors.textInverse} strokeWidth={2.2} />
        </View>
        <Text
          style={[
            styles.tileWordmark,
            { color: inverse ? theme.colors.textInverse : theme.colors.textPrimary },
          ]}>
          DrPlus
        </Text>
      </View>
    );
  }

  const markColor = inverse ? theme.colors.textInverse : theme.colors.primary;
  const accentColor = theme.colors.primaryLight;
  const wordColor = inverse ? theme.colors.textInverse : theme.colors.primary;

  return (
    <View style={styles.container} accessibilityRole="header" accessibilityLabel="Doctor Plus">
      <View style={[styles.iconWrap, inverse && styles.iconWrapInverse]}>
        <Svg width={28} height={28} viewBox="0 0 32 32" fill="none" accessible={false}>
          <Path
            d="M12 3.5h8a2.5 2.5 0 0 1 2.5 2.5v3.5H26a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 26 22.5h-3.5V26a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 9.5 26v-3.5H6A2.5 2.5 0 0 1 3.5 20v-8A2.5 2.5 0 0 1 6 9.5h3.5V6A2.5 2.5 0 0 1 12 3.5z"
            fill={markColor}
          />
          <Path
            d="M10.5 19.5c2.2-4.2 6.3-6.5 11.2-6.8-.8 4.4-4.1 7.6-8.7 8.3"
            stroke={accentColor}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </Svg>
      </View>
      <Text style={[styles.wordmark, { color: wordColor }]}>DrPlus</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapInverse: {
    backgroundColor: theme.colors.primaryDark,
  },
  tileBox: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBoxInverse: {
    backgroundColor: theme.colors.primaryDark,
  },
  wordmark: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.xl,
    lineHeight: theme.typography.lineHeight.xl,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: theme.typography.letterSpacing.snug,
  },
  tileWordmark: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.lg,
    lineHeight: theme.typography.lineHeight.lg,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: theme.typography.letterSpacing.snug,
  },
});
