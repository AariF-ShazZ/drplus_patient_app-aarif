import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { HOME_SERVICES_CONTENT, SERVICES, type ServiceItem } from '@/constants/home-content';
import { theme } from '@/theme';

import { ServiceCard } from './ServiceCard';

export interface HomeServicesSectionProps {
  onServicePress?: (service: ServiceItem) => void;
  onViewAllPress?: () => void;
}

/**
 * Preserves the exact 4 DrPlus website services in a balanced 2-column mobile grid.
 */
export function HomeServicesSection({ onServicePress, onViewAllPress }: HomeServicesSectionProps) {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, theme.layout.maxContentWidth);
  const innerWidth = contentWidth - theme.layout.screenPaddingHorizontal * 2;
  const cardWidth = Math.floor((innerWidth - theme.spacing.md) / 2);

  return (
    <View style={styles.section}>
      <View style={styles.headerBlock}>
        <View style={styles.titleRow}>
          <Text style={styles.eyebrowTitle}>{HOME_SERVICES_CONTENT.eyebrow}</Text>

          <Pressable
            onPress={onViewAllPress}
            accessibilityRole="button"
            accessibilityLabel={HOME_SERVICES_CONTENT.viewAllLabel}
            hitSlop={8}
            style={({ pressed }) => [styles.viewAllButton, pressed && styles.viewAllPressed]}>
            <Text style={styles.viewAllText}>View all</Text>
            <Icon name="arrow-right" size={15} color={theme.colors.primary} />
          </Pressable>
        </View>

        <Text style={styles.heading}>{HOME_SERVICES_CONTENT.heading}</Text>
        <Text style={styles.description}>{HOME_SERVICES_CONTENT.description}</Text>
      </View>

      <View style={styles.grid}>
        {SERVICES.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            width={cardWidth}
            onPress={onServicePress}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.lg,
  },
  headerBlock: {
    gap: theme.spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrowTitle: {
    ...theme.typography.variants.sectionTitle,
    color: theme.colors.textPrimary,
  },
  heading: {
    fontFamily: theme.typography.fontFamily.semibold,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primaryDark,
  },
  description: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 36,
    paddingHorizontal: theme.spacing.xs,
  },
  viewAllPressed: {
    opacity: 0.7,
  },
  viewAllText: {
    ...theme.typography.variants.label,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
});
