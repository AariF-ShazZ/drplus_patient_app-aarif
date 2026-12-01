import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import type { ServiceItem } from '@/constants/home-content';
import { theme } from '@/theme';

export interface ServiceCardProps {
  service: ServiceItem;
  width: number;
  onPress?: (service: ServiceItem) => void;
}

/**
 * Reusable mobile service card representing a DrPlus website healthcare service.
 */
export function ServiceCard({ service, width, onPress }: ServiceCardProps) {
  return (
    <Pressable
      onPress={() => onPress?.(service)}
      accessibilityRole="button"
      accessibilityLabel={`${service.title}. ${service.body}`}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.cardPressed]}>
      <View style={styles.iconBadge}>
        <Icon name={service.icon} size={22} color={theme.colors.primary} />
      </View>

      <View style={styles.textGroup}>
        <Text style={styles.title}>{service.title}</Text>
        <Text style={styles.body}>{service.body}</Text>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.arrowCircle}>
          <Icon name="arrow-right" size={14} color={theme.colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.lg,
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    ...theme.shadows.sm,
  },
  cardPressed: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.border,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textGroup: {
    gap: theme.spacing.xs,
  },
  title: {
    fontFamily: theme.typography.fontFamily.semibold,
    fontSize: theme.typography.fontSize.md,
    lineHeight: theme.typography.lineHeight.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  body: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
