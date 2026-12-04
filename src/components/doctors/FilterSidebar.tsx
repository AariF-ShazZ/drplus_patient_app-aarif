import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import {
  AVAILABILITY_OPTIONS,
  CONSULTATION_MODE_OPTIONS,
  DISTANCE_OPTIONS,
  FEE_RANGE_OPTIONS,
  RATING_OPTIONS,
  toggleInList,
} from '@/constants/doctors-filters';
import { theme } from '@/theme';
import type { DoctorFilterState } from '@/types/doctors';

import { StarIcon } from './DoctorBadges';

export interface FilterSidebarProps {
  filters: DoctorFilterState;
  activeCount: number;
  onChange: (next: DoctorFilterState) => void;
  onClearAll: () => void;
}

/**
 * Desktop-width filter sidebar with collapsible groups, radio and checkbox rows
 * (same structure as the website's left filter column).
 */
export function FilterSidebar({ filters, activeCount, onChange, onClearAll }: FilterSidebarProps) {
  return (
    <View style={styles.card} accessibilityLabel="Filter doctors">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Filters</Text>
        {activeCount > 0 ? (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{activeCount}</Text>
          </View>
        ) : null}
        <Pressable onPress={onClearAll} accessibilityRole="button" hitSlop={8} style={styles.clear}>
          <Text style={styles.clearText}>Clear all</Text>
        </Pressable>
      </View>

      <Group title="Consultation Mode">
        {CONSULTATION_MODE_OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            type="radio"
            selected={filters.consultationMode === option.value}
            onPress={() => onChange({ ...filters, consultationMode: option.value })}>
            <Text style={styles.optionText}>{option.label}</Text>
          </OptionRow>
        ))}
      </Group>

      <Group title="Availability" badgeCount={filters.availability.length}>
        {AVAILABILITY_OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            type="checkbox"
            selected={filters.availability.includes(option.value)}
            onPress={() =>
              onChange({ ...filters, availability: toggleInList(filters.availability, option.value) })
            }>
            <Text style={styles.optionText}>{option.label}</Text>
          </OptionRow>
        ))}
      </Group>

      <Group title="Distance" badgeCount={filters.distanceKm !== null ? 1 : 0}>
        {DISTANCE_OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            type="radio"
            selected={filters.distanceKm === option.value}
            onPress={() => onChange({ ...filters, distanceKm: option.value })}>
            <Text style={styles.optionText}>{option.label}</Text>
          </OptionRow>
        ))}
      </Group>

      <Group title="Rating" badgeCount={filters.minRating !== null ? 1 : 0}>
        {RATING_OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            type="radio"
            selected={filters.minRating === option.value}
            onPress={() => onChange({ ...filters, minRating: option.value })}>
            <StarIcon />
            <Text style={styles.optionText}>{option.label}</Text>
          </OptionRow>
        ))}
      </Group>

      <Group title="Consultation Fee" badgeCount={filters.feeRanges.length} defaultOpen={false}>
        {FEE_RANGE_OPTIONS.map((option) => (
          <OptionRow
            key={option.value}
            type="checkbox"
            selected={filters.feeRanges.includes(option.value)}
            onPress={() =>
              onChange({ ...filters, feeRanges: toggleInList(filters.feeRanges, option.value) })
            }>
            <Text style={styles.optionText}>{option.label}</Text>
          </OptionRow>
        ))}
      </Group>
    </View>
  );
}

function Group({
  title,
  badgeCount = 0,
  defaultOpen = true,
  children,
}: {
  title: string;
  badgeCount?: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.group}>
      <Pressable
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.groupHeader, pressed && styles.groupHeaderPressed]}>
        <Text style={styles.groupTitle}>{title}</Text>
        {badgeCount > 0 ? (
          <View style={styles.groupBadge}>
            <Text style={styles.groupBadgeText}>{badgeCount}</Text>
          </View>
        ) : null}
        <View style={[styles.chevron, !open && styles.chevronClosed]}>
          <Icon name="chevron-down" size={16} color={theme.colors.textMuted} />
        </View>
      </Pressable>
      {open ? <View style={styles.groupBody}>{children}</View> : null}
    </View>
  );
}

function OptionRow({
  type,
  selected,
  onPress,
  children,
}: {
  type: 'radio' | 'checkbox';
  selected: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={type}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [styles.optionRow, pressed && styles.optionRowPressed]}>
      {type === 'radio' ? (
        <View style={[styles.radio, selected && styles.radioSelected]}>
          {selected ? <View style={styles.radioDot} /> : null}
        </View>
      ) : (
        <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
          {selected ? (
            <Icon name="check" size={12} color={theme.colors.textInverse} strokeWidth={3} />
          ) : null}
        </View>
      )}
      <View style={styles.optionContent}>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    ...theme.typography.variants.cardTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  countBadge: {
    minWidth: 20,
    height: 20,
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
  },
  clearText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  group: {
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 46,
    paddingHorizontal: theme.spacing.lg,
  },
  groupHeaderPressed: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  groupTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  groupBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
  },
  groupBadgeText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  chevron: {
    marginLeft: 'auto',
  },
  chevronClosed: {
    transform: [{ rotate: '-90deg' }],
  },
  groupBody: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: 36,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.md,
  },
  optionRowPressed: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  optionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  optionText: {
    ...theme.typography.variants.bodySecondary,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.textMuted,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: theme.colors.primary,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: theme.radius.sm,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.textMuted,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
});
