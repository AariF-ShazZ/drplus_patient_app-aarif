import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';

/**
 * Subtle pulsing placeholder block using centralized `@/theme` tokens.
 */
function SkeletonBlock({
  width,
  height,
  borderRadius = theme.radius.sm,
}: {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
}) {
  const [opacity] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeletonBase,
        {
          width: width ?? '100%',
          height,
          borderRadius,
          opacity,
        },
      ]}
    />
  );
}

/**
 * Skeleton placeholder list for `Find Doctors` while `GET /v1/doctors` is loading.
 * Mirrors `DoctorCardSkeletonList` on the DrPlus website.
 */
export function DoctorCardSkeletonList({ count = 4 }: { readonly count?: number }) {
  const { isDesktop } = useBreakpoint();

  return (
    <View
      style={styles.skeletonList}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading doctors">
      {Array.from({ length: count }, (_, idx) => (
        <View key={idx} style={styles.card}>
          {isDesktop ? (
            <View style={styles.desktopSkeletonRow}>
              <View style={styles.desktopZoneIdentity}>
                <SkeletonBlock width={80} height={96} borderRadius={theme.radius.md} />
                <View style={styles.flexTextCol}>
                  <SkeletonBlock width="62%" height={18} />
                  <SkeletonBlock width="80%" height={14} />
                  <SkeletonBlock width="50%" height={13} />
                  <SkeletonBlock width="38%" height={13} />
                </View>
              </View>

              <View style={styles.desktopZoneClinic}>
                <SkeletonBlock width="78%" height={15} />
                <SkeletonBlock width="56%" height={13} />
                <View style={styles.inlineRow}>
                  <SkeletonBlock width={76} height={24} borderRadius={theme.radius.sm} />
                  <SkeletonBlock width={96} height={24} borderRadius={theme.radius.sm} />
                </View>
                <SkeletonBlock width={110} height={14} />
              </View>

              <View style={styles.desktopZoneFee}>
                <SkeletonBlock width={88} height={12} />
                <SkeletonBlock width={68} height={22} />
                <SkeletonBlock width="100%" height={44} borderRadius={theme.radius.md} />
              </View>
            </View>
          ) : (
            <View style={styles.mobileSkeletonBody}>
              <View style={styles.mobileTopRow}>
                <SkeletonBlock width={64} height={76} borderRadius={theme.radius.md} />
                <View style={styles.flexTextCol}>
                  <SkeletonBlock width="68%" height={17} />
                  <SkeletonBlock width="86%" height={14} />
                  <SkeletonBlock width="54%" height={13} />
                  <SkeletonBlock width="42%" height={13} />
                </View>
              </View>

              <SkeletonBlock width="100%" height={84} borderRadius={theme.radius.md} />

              <View style={styles.mobileFooterRow}>
                <View style={styles.feeStack}>
                  <SkeletonBlock width={36} height={11} />
                  <SkeletonBlock width={64} height={20} />
                </View>
                <SkeletonBlock width={156} height={44} borderRadius={theme.radius.md} />
              </View>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * Skeleton placeholder for `Doctor Details` while `GET /v1/doctors/:doctorId` is loading.
 * Mirrors `DoctorProfileSkeleton` on the DrPlus website.
 */
export function DoctorProfileSkeleton() {
  const { isMobile } = useBreakpoint();

  return (
    <View
      style={styles.profileSkeletonWrap}
      accessibilityRole="progressbar"
      accessibilityLabel="Loading doctor profile">
      <View style={styles.profileHeroCard}>
        <View style={[styles.profileHeroTop, !isMobile && styles.profileHeroTopWide]}>
          <SkeletonBlock
            width={isMobile ? 88 : 112}
            height={isMobile ? 104 : 132}
            borderRadius={theme.radius.lg}
          />
          <View style={styles.flexTextCol}>
            <SkeletonBlock width="65%" height={22} />
            <SkeletonBlock width="82%" height={16} />
            <SkeletonBlock width="55%" height={14} />
            <View style={styles.inlineRow}>
              <SkeletonBlock width={116} height={28} borderRadius={theme.radius.pill} />
              <SkeletonBlock width={86} height={28} borderRadius={theme.radius.pill} />
            </View>
          </View>
        </View>
        <SkeletonBlock width="100%" height={64} borderRadius={theme.radius.md} />
      </View>

      <SkeletonBlock width="100%" height={52} borderRadius={theme.radius.lg} />
      <SkeletonBlock width="100%" height={190} borderRadius={theme.radius.lg} />
      <SkeletonBlock width="100%" height={160} borderRadius={theme.radius.lg} />
    </View>
  );
}

export interface DoctorErrorStateProps {
  readonly title: string;
  readonly message: string;
  readonly onRetry: () => void;
  readonly secondaryLabel?: string;
  readonly onSecondaryPress?: () => void;
}

/**
 * Clean clinical error & retry card when `GET /v1/doctors` or `GET /v1/doctors/:doctorId` fails.
 */
export function DoctorErrorState({
  title,
  message,
  onRetry,
  secondaryLabel,
  onSecondaryPress,
}: DoctorErrorStateProps) {
  return (
    <View style={styles.errorCard} accessibilityRole="alert">
      <View style={styles.errorIconCircle}>
        <Icon name="info" size={26} color={theme.colors.error} />
      </View>

      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={styles.errorBody}>{message}</Text>

      <View style={styles.errorActions}>
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="Try again"
          style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </Pressable>

        {secondaryLabel && onSecondaryPress ? (
          <Pressable
            onPress={onSecondaryPress}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}>
            <Text style={styles.secondaryButtonText}>{secondaryLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonBase: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  skeletonList: {
    gap: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  desktopSkeletonRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    padding: theme.spacing.lg,
    minHeight: 144,
  },
  desktopZoneIdentity: {
    flex: 1.45,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingRight: theme.spacing.lg,
  },
  desktopZoneClinic: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderLeftWidth: theme.layout.borderWidth,
    borderLeftColor: theme.colors.border,
  },
  desktopZoneFee: {
    width: 172,
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingLeft: theme.spacing.lg,
    borderLeftWidth: theme.layout.borderWidth,
    borderLeftColor: theme.colors.border,
  },
  mobileSkeletonBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  mobileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  flexTextCol: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  inlineRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  mobileFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  feeStack: {
    gap: 4,
  },
  profileSkeletonWrap: {
    width: '100%',
    maxWidth: theme.layout.maxWideContentWidth,
    alignSelf: 'center',
    paddingHorizontal: theme.layout.screenPaddingHorizontal,
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  profileHeroCard: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  profileHeroTop: {
    gap: theme.spacing.lg,
  },
  profileHeroTopWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  errorCard: {
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xxxl,
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  errorIconCircle: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  errorBody: {
    ...theme.typography.variants.bodySecondary,
    maxWidth: 380,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  errorActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  retryButton: {
    minHeight: theme.layout.buttonHeight,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  retryButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  secondaryButton: {
    minHeight: theme.layout.buttonHeight,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonPressed: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  secondaryButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textPrimary,
  },
});
