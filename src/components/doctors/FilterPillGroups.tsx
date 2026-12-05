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

export interface FilterPillGroupsProps {
  filters: DoctorFilterState;
  onChange: (next: DoctorFilterState) => void;
  /** `stacked` = one section per row (phone sheet). `columns` = 2 columns (tablet panel). */
  layout?: 'stacked' | 'columns';
}

/**
 * Touch-friendly pill filters used in the phone bottom sheet and the tablet panel.
 * Mode / distance / rating are single choice (tap again to clear); availability and fee are multi.
 */
export function FilterPillGroups({ filters, onChange, layout = 'stacked' }: FilterPillGroupsProps) {
  const isColumns = layout === 'columns';

  return (
    <View style={isColumns ? styles.columns : undefined}>
      <Section title="Consultation Mode" isColumns={isColumns}>
        {CONSULTATION_MODE_OPTIONS.map((option) => (
          <Pill
            key={option.value}
            label={option.shortLabel}
            selected={filters.consultationMode === option.value}
            showCheck
            onPress={() => onChange({ ...filters, consultationMode: option.value })}
          />
        ))}
      </Section>

      <Section title="Availability" isColumns={isColumns}>
        {AVAILABILITY_OPTIONS.map((option) => (
          <Pill
            key={option.value}
            label={option.shortLabel}
            selected={filters.availability.includes(option.value)}
            onPress={() =>
              onChange({ ...filters, availability: toggleInList(filters.availability, option.value) })
            }
          />
        ))}
      </Section>

      <Section title="Distance" isColumns={isColumns}>
        {DISTANCE_OPTIONS.map((option) => (
          <Pill
            key={option.value}
            label={option.shortLabel}
            selected={filters.distanceKm === option.value}
            onPress={() =>
              onChange({
                ...filters,
                distanceKm: filters.distanceKm === option.value ? null : option.value,
              })
            }
          />
        ))}
      </Section>

      <Section title="Rating" isColumns={isColumns}>
        {RATING_OPTIONS.map((option) => (
          <Pill
            key={option.value}
            label={`${option.shortLabel} ★`}
            selected={filters.minRating === option.value}
            onPress={() =>
              onChange({
                ...filters,
                minRating: filters.minRating === option.value ? null : option.value,
              })
            }
          />
        ))}
      </Section>

      <Section title="Consultation Fee" isColumns={isColumns}>
        {FEE_RANGE_OPTIONS.map((option) => (
          <Pill
            key={option.value}
            label={option.shortLabel}
            selected={filters.feeRanges.includes(option.value)}
            onPress={() =>
              onChange({ ...filters, feeRanges: toggleInList(filters.feeRanges, option.value) })
            }
          />
        ))}
      </Section>
    </View>
  );
}

function Section({
  title,
  isColumns,
  children,
}: {
  title: string;
  isColumns: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.section, isColumns && styles.sectionColumn]}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.pillRow}>{children}</View>
    </View>
  );
}

function Pill({
  label,
  selected,
  showCheck = false,
  onPress,
}: {
  label: string;
  selected: boolean;
  showCheck?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.pill,
        selected && styles.pillSelected,
        pressed && styles.pillPressed,
      ]}>
      {selected && showCheck ? (
        <Icon name="check" size={16} color={theme.colors.primaryDark} strokeWidth={2.4} />
      ) : null}
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: theme.spacing.lg,
  },
  section: {
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.lg,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  sectionColumn: {
    width: '48%',
    paddingHorizontal: 0,
  },
  sectionTitle: {
    ...theme.typography.variants.cardTitle,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pillSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  pillPressed: {
    opacity: 0.8,
  },
  pillText: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
  },
  pillTextSelected: {
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
