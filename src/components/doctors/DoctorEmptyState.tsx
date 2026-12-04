import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

export interface DoctorEmptyStateProps {
  onClearFilters: () => void;
  onBackToHome: () => void;
}

/** Shown when no doctor matches the current search and filters. */
export function DoctorEmptyState({ onClearFilters, onBackToHome }: DoctorEmptyStateProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconCircle}>
        <Icon name="search" size={40} color={theme.colors.primary} />
        <View style={styles.closeBadge}>
          <Icon name="close" size={14} color={theme.colors.textSecondary} />
        </View>
      </View>

      <Text style={styles.title}>No doctors found</Text>
      <Text style={styles.body}>Try changing your filters or searching another specialty.</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onClearFilters}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}>
          <Text style={styles.primaryText}>Clear all filters</Text>
        </Pressable>
        <Pressable
          onPress={onBackToHome}
          accessibilityRole="button"
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
          <Text style={styles.secondaryText}>Back to Home</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.section,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  closeBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  body: {
    maxWidth: 320,
    textAlign: 'center',
    ...theme.typography.variants.bodySecondary,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  actions: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  primaryButton: {
    width: '100%',
    maxWidth: 320,
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  secondaryButton: {
    width: '100%',
    maxWidth: 320,
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    ...theme.typography.variants.button,
    color: theme.colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
