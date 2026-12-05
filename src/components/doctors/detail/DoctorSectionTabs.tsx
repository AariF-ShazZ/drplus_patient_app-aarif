import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { theme } from '@/theme';

export const DOCTOR_PROFILE_TABS = [
  { id: 'about', label: 'Overview' },
  { id: 'credentials', label: 'Education & Experience' },
  { id: 'clinic', label: 'Clinics & Schedule' },
  { id: 'reviews', label: 'Ratings' },
] as const;

export type DoctorProfileTabId = (typeof DOCTOR_PROFILE_TABS)[number]['id'];

export interface DoctorSectionTabsProps {
  activeTab: DoctorProfileTabId;
  onSelectTab: (tab: DoctorProfileTabId) => void;
}

/**
 * Scrollable section jump-pills matching `PROFILE_SECTIONS` on `DoctorProfilePage.tsx`.
 */
export function DoctorSectionTabs({ activeTab, onSelectTab }: DoctorSectionTabsProps) {
  return (
    <View style={styles.card}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        accessibilityRole="tablist">
        {DOCTOR_PROFILE_TABS.map((tab) => {
          const selected = tab.id === activeTab;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onSelectTab(tab.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.pill,
                selected && styles.pillActive,
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.pillText, selected && styles.pillTextActive]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    padding: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  pill: {
    minHeight: 38,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: theme.colors.primary,
  },
  pillText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textSecondary,
  },
  pillTextActive: {
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.8,
  },
});
