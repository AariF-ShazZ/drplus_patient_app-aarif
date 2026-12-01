import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import { HOME_CTA_CONTENT } from '@/constants/home-content';
import { theme } from '@/theme';

export interface HomeCTAProps {
  onGetStartedPress?: () => void;
}

/**
 * Mobile adaptation of the DrPlus website CTA banner (`SiteFooter.tsx`):
 * "Your Health Matters to Us" / "Join DrPlus today and take the first step towards better health."
 * with the "Get Started" inverse pill button and medical heart-pulse visual.
 */
export function HomeCTA({ onGetStartedPress }: HomeCTAProps) {
  return (
    <View style={styles.banner}>
      {/* Subtle layered medical illustration on the right */}
      <View style={styles.artworkLayer} pointerEvents="none" accessible={false}>
        <Svg width={170} height={160} viewBox="0 0 170 160" fill="none">
          <Circle cx="132" cy="82" r="76" fill={theme.colors.primaryDark} fillOpacity={0.55} />
          <Circle cx="144" cy="90" r="52" fill={theme.colors.primaryDark} fillOpacity={0.65} />
          {/* Stethoscope tubing */}
          <Path
            d="M92 34v30a20 20 0 0 0 40 0V34"
            stroke={theme.colors.primaryLight}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <Circle cx="92" cy="32" r="4" fill={theme.colors.surface} />
          <Circle cx="132" cy="32" r="4" fill={theme.colors.surface} />
          <Path
            d="M112 84v22a18 18 0 0 1-30 13"
            stroke={theme.colors.primaryDark}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <Circle cx="78" cy="118" r="9" fill={theme.colors.surface} />
          <Circle cx="78" cy="118" r="4" fill={theme.colors.primary} />
          {/* Heart with ECG pulse */}
          <Path
            d="M142 104s-18-10.5-18-23a9.8 9.8 0 0 1 18-5.6 9.8 9.8 0 0 1 18 5.6c0 12.5-18 23-18 23z"
            fill={theme.colors.surface}
          />
          <Path
            d="M130 83h6.5l3-6 4.5 12 3-6h6.5"
            stroke={theme.colors.primary}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>

      <View style={styles.contentColumn}>
        <View style={styles.heartBadge}>
          <Icon name="heart" size={18} color={theme.colors.textInverse} />
        </View>

        <Text style={styles.heading}>{HOME_CTA_CONTENT.heading}</Text>
        <Text style={styles.description}>{HOME_CTA_CONTENT.description}</Text>

        <Pressable
          onPress={onGetStartedPress}
          accessibilityRole="button"
          accessibilityLabel={HOME_CTA_CONTENT.ctaLabel}
          style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaButtonPressed]}>
          <Text style={styles.ctaButtonText}>{HOME_CTA_CONTENT.ctaLabel}</Text>
          <Icon name="arrow-right" size={16} color={theme.colors.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xl,
    overflow: 'hidden',
    position: 'relative',
    ...theme.shadows.card,
  },
  artworkLayer: {
    position: 'absolute',
    right: -6,
    bottom: -8,
  },
  contentColumn: {
    maxWidth: '76%',
    gap: theme.spacing.sm,
    zIndex: 1,
  },
  heartBadge: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    ...theme.typography.variants.sectionTitle,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.bold,
  },
  description: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.primaryLight,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 42,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    marginTop: theme.spacing.xs,
  },
  ctaButtonPressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  ctaButtonText: {
    ...theme.typography.variants.label,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
