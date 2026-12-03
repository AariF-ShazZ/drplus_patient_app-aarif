import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import {
  ACCOUNT_PROMO_CONTENT,
  ACCOUNT_SECTIONS,
  type AccountSectionKey,
  getInitials,
} from '@/constants/profile-content';
import { theme } from '@/theme';

export interface AccountSidebarCardProps {
  displayName: string;
  patientId: string;
  activeSection: AccountSectionKey;
  onSelectSection: (section: AccountSectionKey) => void;
  /** Renders vertical sidebar nav on tablets/desktops (`>=768dp`) and compact segmented pills on phones. */
  isWideLayout?: boolean;
}

/**
 * Patient summary + My Account navigation (`Profile`, `Settings`, `Change Password`),
 * matching `AccountSidebar.tsx` on the DrPlus website.
 */
export function AccountSidebarCard({
  displayName,
  patientId,
  activeSection,
  onSelectSection,
  isWideLayout = false,
}: AccountSidebarCardProps) {
  const initials = getInitials(displayName);

  return (
    <View style={styles.card}>
      <View style={styles.identityRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.identityMeta}>
          <Text style={styles.patientName} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.patientId} numberOfLines={1}>
            Patient ID: {patientId}
          </Text>
        </View>
      </View>

      <Text style={styles.groupHeading}>My Account</Text>

      <View
        style={[styles.navContainer, !isWideLayout && styles.navContainerMobile]}
        accessibilityRole="tablist">
        {ACCOUNT_SECTIONS.map((section) => {
          const isActive = activeSection === section.key;
          const color = isActive ? theme.colors.primary : theme.colors.textSecondary;

          return (
            <Pressable
              key={section.key}
              accessibilityRole="tab"
              accessibilityState={isActive ? { selected: true } : {}}
              accessibilityLabel={section.label}
              onPress={() => onSelectSection(section.key)}
              style={({ pressed }) => [
                styles.navItem,
                !isWideLayout && styles.navItemMobile,
                isActive && styles.navItemActive,
                pressed && styles.navItemPressed,
              ]}>
              <Icon name={section.icon} size={17} color={color} />
              <Text
                style={[styles.navLabel, { color }, isActive && styles.navLabelActive]}
                numberOfLines={1}>
                {section.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Brand promo card ("Your Health / Our Priority — Stay healthy, stay happy with DrPlus.")
 * adapted from `AccountPromoCard.tsx`.
 */
export function AccountPromoCard() {
  return (
    <View style={styles.promoCard}>
      <View style={styles.promoDecor} pointerEvents="none" accessible={false}>
        <Svg width={110} height={110} viewBox="0 0 110 110">
          <Circle cx="86" cy="24" r="46" fill={theme.colors.primary} fillOpacity={0.14} />
        </Svg>
      </View>

      <View style={styles.promoIconCircle}>
        <Icon name="heart" size={20} color={theme.colors.primary} />
      </View>

      <View>
        <Text style={styles.promoHeading}>{ACCOUNT_PROMO_CONTENT.headingLine1}</Text>
        <Text style={styles.promoHeading}>{ACCOUNT_PROMO_CONTENT.headingLine2}</Text>
      </View>

      <Text style={styles.promoDescription}>{ACCOUNT_PROMO_CONTENT.description}</Text>

      <Pressable
        onPress={() => router.navigate('/')}
        accessibilityRole="button"
        accessibilityLabel={ACCOUNT_PROMO_CONTENT.ctaLabel}
        style={({ pressed }) => [styles.promoButton, pressed && styles.promoButtonPressed]}>
        <Text style={styles.promoButtonText}>{ACCOUNT_PROMO_CONTENT.ctaLabel}</Text>
        <Icon name="chevron-right" size={15} color={theme.colors.textInverse} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.layout.cardPadding,
    gap: theme.spacing.md,
    ...theme.shadows.card,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: theme.typography.fontSize.lg,
    lineHeight: theme.typography.lineHeight.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  identityMeta: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  patientName: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.md,
    color: theme.colors.textPrimary,
  },
  patientId: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  groupHeading: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textSecondary,
  },
  navContainer: {
    gap: theme.spacing.xs,
  },
  navContainerMobile: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.transparent,
  },
  navItemMobile: {
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    backgroundColor: theme.colors.surfaceSecondary,
  },
  navItemActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primaryLight,
  },
  navItemPressed: {
    opacity: 0.8,
  },
  navLabel: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.medium,
  },
  navLabelActive: {
    fontWeight: theme.typography.fontWeight.semibold,
  },
  promoCard: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    padding: theme.spacing.xl,
    gap: theme.spacing.sm,
    overflow: 'hidden',
    position: 'relative',
  },
  promoDecor: {
    position: 'absolute',
    top: -10,
    right: -10,
  },
  promoIconCircle: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  promoHeading: {
    ...theme.typography.variants.cardTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  promoDescription: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  promoButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 38,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    marginTop: theme.spacing.xxs,
  },
  promoButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  promoButtonText: {
    ...theme.typography.variants.label,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
