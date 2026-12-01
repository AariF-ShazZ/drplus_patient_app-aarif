import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { HOME_UPCOMING_CONTENT, UPCOMING_SERVICES } from '@/constants/home-content';
import { theme } from '@/theme';

const upcomingImageSource = require('../../../assets/images/home/pediatric-dental.jpg');

export interface UpcomingServicesSectionProps {
  onStayUpdatedPress?: () => void;
}

/**
 * Preserves the exact Upcoming Services section from the DrPlus website:
 * heading, Coming Soon badge, clinic image, description, Stay Updated CTA,
 * and all 4 upcoming roadmap items (`AI Health Assistant`, `Smart Health Monitoring`,
 * `Personalized Health Plans`, `And More…`).
 */
export function UpcomingServicesSection({ onStayUpdatedPress }: UpcomingServicesSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>{HOME_UPCOMING_CONTENT.eyebrow}</Text>
        <View style={styles.comingSoonBadge}>
          <Text style={styles.comingSoonText}>{HOME_UPCOMING_CONTENT.badgeLabel}</Text>
        </View>
      </View>

      <View style={styles.featureCard}>
        <Image
          source={upcomingImageSource}
          accessibilityLabel={HOME_UPCOMING_CONTENT.imageAlt}
          contentFit="cover"
          transition={200}
          style={styles.bannerImage}
        />

        <View style={styles.cardContent}>
          <Text style={styles.cardHeading}>{HOME_UPCOMING_CONTENT.heading}</Text>
          <Text style={styles.cardDescription}>{HOME_UPCOMING_CONTENT.description}</Text>

          <View style={styles.upcomingList}>
            {UPCOMING_SERVICES.map((item) => (
              <View key={item.id} style={styles.upcomingItem}>
                <View style={styles.sparkleBadge}>
                  <Icon name="sparkle" size={15} color={theme.colors.primary} />
                </View>
                <Text style={styles.upcomingItemText}>{item.title}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={onStayUpdatedPress}
            accessibilityRole="button"
            accessibilityLabel={HOME_UPCOMING_CONTENT.ctaLabel}
            style={({ pressed }) => [styles.stayUpdatedBtn, pressed && styles.stayUpdatedPressed]}>
            <Text style={styles.stayUpdatedText}>{HOME_UPCOMING_CONTENT.ctaLabel}</Text>
            <Icon name="arrow-right" size={15} color={theme.colors.primaryDark} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    ...theme.typography.variants.sectionTitle,
    color: theme.colors.textPrimary,
  },
  comingSoonBadge: {
    backgroundColor: theme.colors.primaryLight,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
  },
  comingSoonText: {
    ...theme.typography.variants.caption,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  featureCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  bannerImage: {
    width: '100%',
    height: 156,
    backgroundColor: theme.colors.primaryLight,
  },
  cardContent: {
    padding: theme.layout.cardPadding,
    gap: theme.spacing.md,
  },
  cardHeading: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  cardDescription: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  upcomingList: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  upcomingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  sparkleBadge: {
    width: 30,
    height: 30,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  upcomingItemText: {
    ...theme.typography.variants.label,
    color: theme.colors.textPrimary,
    flex: 1,
  },
  stayUpdatedBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
  },
  stayUpdatedPressed: {
    opacity: 0.8,
  },
  stayUpdatedText: {
    ...theme.typography.variants.label,
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
