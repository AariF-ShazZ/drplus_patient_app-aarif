import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { countActiveFilters, EMPTY_DOCTOR_FILTERS } from '@/constants/doctors-filters';
import { theme } from '@/theme';
import type { DoctorFilterState } from '@/types/doctors';

import { FilterPillGroups } from './FilterPillGroups';

export interface MobileFilterSheetProps {
  open: boolean;
  /** Filters being edited. Nothing is applied until the user taps "Apply Filters". */
  draftFilters: DoctorFilterState;
  onDraftChange: (next: DoctorFilterState) => void;
  onApply: () => void;
  onClose: () => void;
}

/**
 * Phone filter bottom sheet: pill groups with Reset / Apply Filters footer.
 * Edits stay in a draft until Apply, exactly like the website's mobile sheet.
 */
export function MobileFilterSheet({
  open,
  draftFilters,
  onDraftChange,
  onApply,
  onClose,
}: MobileFilterSheetProps) {
  const insets = useSafeAreaInsets();
  const activeCount = countActiveFilters(draftFilters);

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable
          style={styles.backdropTouch}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close filters"
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            {activeCount > 0 ? (
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{activeCount}</Text>
              </View>
            ) : null}
            <Pressable
              onPress={() => onDraftChange(EMPTY_DOCTOR_FILTERS)}
              accessibilityRole="button"
              hitSlop={8}
              style={styles.clear}>
              <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close filters"
              hitSlop={8}>
              <Icon name="close" size={22} color={theme.colors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.body} bounces={false} showsVerticalScrollIndicator={false}>
            <FilterPillGroups filters={draftFilters} onChange={onDraftChange} layout="stacked" />
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) }]}>
            <Pressable
              onPress={() => onDraftChange(EMPTY_DOCTOR_FILTERS)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}>
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
            <Pressable
              onPress={onApply}
              accessibilityRole="button"
              style={({ pressed }) => [styles.applyButton, pressed && styles.applyPressed]}>
              <Text style={styles.applyText}>
                {activeCount > 0 ? `Apply Filters (${String(activeCount)})` : 'Apply Filters'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: theme.colors.overlay,
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.xxl,
    borderTopRightRadius: theme.radius.xxl,
    ...theme.shadows.modal,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    marginTop: theme.spacing.sm,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...theme.typography.variants.sectionTitle,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  countBadge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
  },
  clear: {
    marginLeft: 'auto',
    marginRight: theme.spacing.sm,
  },
  clearText: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  body: {
    flexGrow: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  resetButton: {
    minHeight: 52,
    paddingHorizontal: theme.spacing.xxl,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidthFocus,
    borderColor: theme.colors.textPrimary,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    ...theme.typography.variants.button,
    color: theme.colors.textPrimary,
  },
  applyButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  applyText: {
    ...theme.typography.variants.button,
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.8,
  },
});
