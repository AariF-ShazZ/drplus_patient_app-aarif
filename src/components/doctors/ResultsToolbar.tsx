import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { type ActiveFilterChip, SORT_OPTIONS } from '@/constants/doctors-filters';
import type { Breakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { DoctorSortOption } from '@/types/doctors';

import { ChoiceModal } from './ChoiceModal';
import { LimitSelectDropdown } from './LimitSelectDropdown';

export type DoctorsViewMode = 'list' | 'map';

export interface ResultsToolbarProps {
  breakpoint: Breakpoint;
  /** Exact total count when known, or current cumulative count. */
  totalItems: number;
  /** `true` when cursor pagination indicates additional pages exist beyond `totalItems`. */
  hasMoreItems?: boolean;
  activeFilterCount: number;
  activeChips: readonly ActiveFilterChip[];
  sortBy: DoctorSortOption;
  onSortChange: (sort: DoctorSortOption) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  viewMode: DoctorsViewMode;
  onViewModeChange: (mode: DoctorsViewMode) => void;
  onClearAll: () => void;
  /** Phone: opens the filter bottom sheet. */
  onOpenFilterSheet: () => void;
  /** Tablet: collapsible filter panel. */
  tabletPanelOpen: boolean;
  onToggleTabletPanel: () => void;
}

/**
 * Results header with Filter, Sort, Limit (`per page`), and `List ⇄ Map` toggle controls.
 */
export function ResultsToolbar({
  breakpoint,
  totalItems,
  hasMoreItems = false,
  activeFilterCount,
  activeChips,
  sortBy,
  onSortChange,
  pageSize,
  onPageSizeChange,
  viewMode,
  onViewModeChange,
  onClearAll,
  onOpenFilterSheet,
  tabletPanelOpen,
  onToggleTabletPanel,
}: ResultsToolbarProps) {
  const [sortOpen, setSortOpen] = useState(false);
  const isMobile = breakpoint === 'mobile';
  const isTablet = breakpoint === 'tablet';
  const sortLabel = SORT_OPTIONS.find((item) => item.value === sortBy)?.label ?? 'Relevance';
  const filtersActive = activeFilterCount > 0;

  const countSummary = hasMoreItems
    ? `${String(totalItems)}+ specialists found`
    : `${String(totalItems)} ${totalItems === 1 ? 'specialist' : 'specialists'} found`;

  const viewModeSwitch = (
    <View style={styles.segmentWrap} accessibilityRole="tablist">
      <Pressable
        onPress={() => onViewModeChange('list')}
        accessibilityRole="tab"
        accessibilityState={{ selected: viewMode === 'list' }}
        style={[styles.segmentBtn, viewMode === 'list' && styles.segmentBtnActive]}>
        <Icon
          name="list"
          size={15}
          color={viewMode === 'list' ? theme.colors.textInverse : theme.colors.textSecondary}
        />
        <Text style={[styles.segmentText, viewMode === 'list' && styles.segmentTextActive]}>
          List
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onViewModeChange('map')}
        accessibilityRole="tab"
        accessibilityState={{ selected: viewMode === 'map' }}
        style={[styles.segmentBtn, viewMode === 'map' && styles.segmentBtnActive]}>
        <Icon
          name="map"
          size={15}
          color={viewMode === 'map' ? theme.colors.textInverse : theme.colors.textSecondary}
        />
        <Text style={[styles.segmentText, viewMode === 'map' && styles.segmentTextActive]}>
          Map
        </Text>
      </Pressable>
    </View>
  );

  const chipsRow =
    activeChips.length > 0 ? (
      <View style={styles.chipsRow}>
        {activeChips.map((chip) => (
          <Pressable
            key={chip.id}
            onPress={chip.onRemove}
            accessibilityRole="button"
            accessibilityLabel={`Remove filter ${chip.label}`}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
            <Text style={styles.chipText}>{chip.label}</Text>
            <Icon name="close" size={12} color={theme.colors.textMuted} />
          </Pressable>
        ))}
        <Pressable onPress={onClearAll} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.clearText}>Clear all</Text>
        </Pressable>
      </View>
    ) : null;

  return (
    <View style={styles.wrapper}>
      {isMobile ? (
        <View style={styles.mobileTools}>
          <View style={styles.pillRow}>
            <Pressable
              onPress={onOpenFilterSheet}
              accessibilityRole="button"
              accessibilityLabel="Open filters"
              style={({ pressed }) => [
                styles.toolPill,
                filtersActive && styles.toolPillActive,
                pressed && styles.pressed,
              ]}>
              <Icon
                name="sliders"
                size={18}
                color={filtersActive ? theme.colors.primary : theme.colors.textPrimary}
              />
              <Text style={[styles.toolPillText, filtersActive && styles.toolPillTextActive]}>
                Filters
              </Text>
              {filtersActive ? (
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{activeFilterCount}</Text>
                </View>
              ) : null}
            </Pressable>

            <Pressable
              onPress={() => setSortOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Sort: ${sortLabel}`}
              style={({ pressed }) => [styles.toolPill, pressed && styles.pressed]}>
              <Icon name="sort-arrows" size={18} color={theme.colors.textSecondary} />
              <Text style={styles.toolPillText}>{sortLabel}</Text>
              <Icon name="chevron-down" size={14} color={theme.colors.textMuted} />
            </Pressable>

            {viewMode === 'list' ? (
              <LimitSelectDropdown
                value={pageSize}
                onChange={onPageSizeChange}
                prefix="Limit:"
                pill
              />
            ) : null}
          </View>

          {chipsRow}
        </View>
      ) : null}

      <View style={styles.headingRow}>
        <View style={styles.headingText}>
          <Text style={[styles.heading, !isMobile && styles.headingWide]}>Doctors Available</Text>
          <Text style={styles.count}>{countSummary}</Text>
        </View>

        {isMobile ? (
          viewModeSwitch
        ) : (
          <View style={styles.headingActions}>
            {viewModeSwitch}

            {isTablet ? (
              <Pressable
                onPress={onToggleTabletPanel}
                accessibilityRole="button"
                accessibilityState={{ expanded: tabletPanelOpen }}
                style={({ pressed }) => [
                  styles.wideButton,
                  (tabletPanelOpen || filtersActive) && styles.wideButtonActive,
                  pressed && styles.pressed,
                ]}>
                <Icon
                  name="sliders"
                  size={17}
                  color={
                    tabletPanelOpen || filtersActive
                      ? theme.colors.primary
                      : theme.colors.textPrimary
                  }
                />
                <Text
                  style={[
                    styles.wideButtonText,
                    (tabletPanelOpen || filtersActive) && styles.wideButtonTextActive,
                  ]}>
                  Filters
                </Text>
                {filtersActive ? (
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>{activeFilterCount}</Text>
                  </View>
                ) : null}
                <View style={tabletPanelOpen ? styles.rotated : undefined}>
                  <Icon name="chevron-down" size={14} color={theme.colors.textMuted} />
                </View>
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => setSortOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Sort by: ${sortLabel}`}
              style={({ pressed }) => [styles.wideButton, pressed && styles.pressed]}>
              <Icon name="sort-arrows" size={17} color={theme.colors.textMuted} />
              <Text style={styles.sortByLabel}>Sort by:</Text>
              <Text style={styles.sortByValue}>{sortLabel}</Text>
              <Icon name="chevron-down" size={14} color={theme.colors.textMuted} />
            </Pressable>

            {viewMode === 'list' ? (
              <LimitSelectDropdown
                value={pageSize}
                onChange={onPageSizeChange}
                prefix="Per page:"
              />
            ) : null}
          </View>
        )}
      </View>

      {!isMobile ? chipsRow : null}

      <ChoiceModal
        visible={sortOpen}
        title="Sort doctors"
        options={SORT_OPTIONS}
        selectedValue={sortBy}
        onSelect={(value) => onSortChange(value as DoctorSortOption)}
        onClose={() => setSortOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.md,
  },
  mobileTools: {
    gap: theme.spacing.md,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  toolPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 44,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  toolPillActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  toolPillText: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  toolPillTextActive: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.semibold,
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
  segmentWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  segmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  segmentText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textSecondary,
  },
  segmentTextActive: {
    color: theme.colors.textInverse,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 34,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  chipText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  clearText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  headingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  headingText: {
    gap: 2,
  },
  heading: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  headingWide: {
    fontSize: theme.typography.fontSize.xl,
  },
  count: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  headingActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  wideButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  wideButtonActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  wideButtonText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  wideButtonTextActive: {
    color: theme.colors.primary,
  },
  sortByLabel: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  sortByValue: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  rotated: {
    transform: [{ rotate: '180deg' }],
  },
  pressed: {
    opacity: 0.8,
  },
});
