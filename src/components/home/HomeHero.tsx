import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import { HERO_FEATURES, HOME_HERO_CONTENT } from '@/constants/home-content';
import { theme } from '@/theme';

const heroDoctorSource = require('../../../assets/images/home/hero-doctor.png');

export interface HomeHeroProps {
  onExploreServicesPress?: () => void;
  onFindDoctorsPress?: () => void;
}

/**
 * Mobile adaptation of the DrPlus website HeroSection.
 * Preserves the exact eyebrow, headline, description, doctor portrait, decorative medical motifs,
 * primary CTA, and trust highlights without desktop clutter or horizontal overflow.
 */
export function HomeHero({ onExploreServicesPress, onFindDoctorsPress }: HomeHeroProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 375;

  return (
    <View style={styles.heroWrapper}>
      {/* Background decorative medical shapes adapted from website HeroDecor */}
      <View style={styles.decorLayer} pointerEvents="none" accessible={false}>
        <Svg width="100%" height="100%" viewBox="0 0 400 280" preserveAspectRatio="xMaxYMid slice">
          <Circle cx="318" cy="138" r="105" fill={theme.colors.primaryLight} />
          <Circle cx="350" cy="210" r="64" fill={theme.colors.primary} fillOpacity={0.08} />
          {/* Medical cross */}
          <Path
            d="M368 46h8v12h12v8h-12v12h-8V66h-12v-8h12V46z"
            fill={theme.colors.primary}
            fillOpacity={0.22}
          />
          {/* Heart + ECG pulse */}
          <Path
            d="M234 58s-12-7.5-12-16.5a6.8 6.8 0 0 1 12-4.2 6.8 6.8 0 0 1 12 4.2c0 9-12 16.5-12 16.5z"
            stroke={theme.colors.primary}
            strokeOpacity={0.45}
            strokeWidth={1.8}
            fill={theme.colors.primaryLight}
          />
          <Path
            d="M225 43h5l2.2-4.2 3.4 8.4 2.2-4.2h5.2"
            stroke={theme.colors.primary}
            strokeOpacity={0.65}
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      </View>

      <View style={styles.heroInner}>
        <View style={styles.topRow}>
          <View style={styles.copyColumn}>
            <Text style={styles.eyebrow}>{HOME_HERO_CONTENT.eyebrow}</Text>
            <Text style={[styles.heading, isCompact && styles.headingCompact]}>
              {HOME_HERO_CONTENT.heading}
            </Text>
            <Text style={styles.description}>{HOME_HERO_CONTENT.description}</Text>

            <View style={styles.ctaRow}>
              <Pressable
                onPress={onExploreServicesPress}
                accessibilityRole="button"
                accessibilityLabel={HOME_HERO_CONTENT.primaryCtaLabel}
                style={({ pressed }) => [styles.primaryCta, pressed && styles.primaryCtaPressed]}>
                <Text style={styles.primaryCtaText}>{HOME_HERO_CONTENT.primaryCtaLabel}</Text>
                <Icon
                  name="chevron-right"
                  size={theme.layout.iconSize.sm}
                  color={theme.colors.textInverse}
                />
              </Pressable>

              <Pressable
                onPress={onFindDoctorsPress}
                accessibilityRole="button"
                accessibilityLabel={HOME_HERO_CONTENT.secondaryCtaLabel}
                style={({ pressed }) => [
                  styles.secondaryCta,
                  pressed && styles.secondaryCtaPressed,
                ]}>
                <Text style={styles.secondaryCtaText}>{HOME_HERO_CONTENT.secondaryCtaLabel}</Text>
              </Pressable>
            </View>
          </View>

          <View
            style={[
              styles.portraitWrap,
              isCompact ? styles.portraitWrapCompact : styles.portraitWrapRegular,
            ]}>
            <Image
              source={heroDoctorSource}
              accessibilityLabel={HOME_HERO_CONTENT.doctorImageAlt}
              contentFit="contain"
              contentPosition="bottom center"
              transition={200}
              style={styles.portrait}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

/**
 * Compact wrapped highlight strip preserving the 5 `HERO_FEATURES` from the DrPlus website
 * without introducing horizontal page overflow.
 */
export function HeroHighlightsStrip() {
  return (
    <View style={styles.highlightsContainer}>
      {HERO_FEATURES.map((item) => (
        <View key={item.id} style={styles.highlightChip}>
          <View style={styles.highlightIconWrap}>
            <Icon name={item.icon} size={14} color={theme.colors.primary} />
          </View>
          <Text style={styles.highlightText} numberOfLines={1}>
            {item.title}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heroWrapper: {
    backgroundColor: theme.colors.primarySoft,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.borderLight,
    overflow: 'hidden',
    paddingBottom: theme.spacing.xxxl,
  },
  decorLayer: {
    ...StyleSheet.absoluteFill,
  },
  heroInner: {
    maxWidth: theme.layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingTop: theme.spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  copyColumn: {
    flex: 1,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  eyebrow: {
    ...theme.typography.variants.label,
    color: theme.colors.primary,
    fontStyle: 'italic',
  },
  heading: {
    ...theme.typography.variants.screenTitle,
    fontSize: theme.typography.fontSize.xxl,
    lineHeight: theme.typography.lineHeight.xxl,
    color: theme.colors.textPrimary,
  },
  headingCompact: {
    fontSize: theme.typography.fontSize.xl,
    lineHeight: theme.typography.lineHeight.xl,
  },
  description: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
  },
  primaryCtaPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryCtaText: {
    ...theme.typography.variants.label,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  secondaryCta: {
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCtaPressed: {
    backgroundColor: theme.colors.primaryLight,
  },
  secondaryCtaText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  portraitWrap: {
    alignSelf: 'flex-end',
    justifyContent: 'flex-end',
  },
  portraitWrapRegular: {
    width: 142,
    height: 210,
  },
  portraitWrapCompact: {
    width: 118,
    height: 184,
  },
  portrait: {
    width: '100%',
    height: '100%',
  },
  highlightsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
  },
  highlightIconWrap: {
    width: 22,
    height: 22,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightText: {
    ...theme.typography.variants.caption,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.medium,
  },
});
