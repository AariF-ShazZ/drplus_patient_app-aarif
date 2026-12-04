import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { PAGE_SIZE_OPTIONS } from '@/constants/doctors-filters';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';

import { ChoiceModal } from './ChoiceModal';

export interface DoctorPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

function buildPageNumbers(current: number, total: number): readonly (number | 'ellipsis')[] {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);

  const pages: (number | 'ellipsis')[] = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

/**
 * Pagination.
 * - phone: Prev · "Page 1 of N" · Next
 * - tablet / desktop: "Showing 1–20 of 20 doctors", page numbers, results-per-page picker
 */
export function DoctorPagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: DoctorPaginationProps) {
  const { isMobile } = useBreakpoint();
  const [sizeOpen, setSizeOpen] = useState(false);

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, page * pageSize);
  const canPrev = page > 1;
  const canNext = page < totalPages;

  if (isMobile) {
    return (
      <View style={styles.mobileRow}>
        <NavButton label="Prev" icon="left" disabled={!canPrev} onPress={() => onPageChange(page - 1)} />
        <Text style={styles.pageSummary}>
          Page <Text style={styles.pageSummaryStrong}>{page}</Text> of {totalPages}
        </Text>
        <NavButton label="Next" icon="right" disabled={!canNext} onPress={() => onPageChange(page + 1)} />
      </View>
    );
  }

  return (
    <View style={styles.wideRow}>
      <Text style={styles.showing}>
        Showing{' '}
        <Text style={styles.showingStrong}>
          {startItem}–{endItem}
        </Text>{' '}
        of <Text style={styles.showingStrong}>{totalItems}</Text> doctors
      </Text>

      <View style={styles.pageNumbers}>
        <NavButton label="Previous" icon="left" disabled={!canPrev} onPress={() => onPageChange(page - 1)} />

        {buildPageNumbers(page, totalPages).map((entry, index) =>
          entry === 'ellipsis' ? (
            <Text key={`ellipsis-${String(index)}`} style={styles.ellipsis}>
              …
            </Text>
          ) : (
            <Pressable
              key={entry}
              onPress={() => onPageChange(entry)}
              accessibilityRole="button"
              accessibilityLabel={`Page ${String(entry)}`}
              accessibilityState={{ selected: entry === page }}
              style={[styles.pageButton, entry === page && styles.pageButtonActive]}>
              <Text style={[styles.pageButtonText, entry === page && styles.pageButtonTextActive]}>
                {entry}
              </Text>
            </Pressable>
          ),
        )}

        <NavButton label="Next" icon="right" disabled={!canNext} onPress={() => onPageChange(page + 1)} />
      </View>

      <View style={styles.sizeGroup}>
        <Text style={styles.sizeLabel}>Results per page</Text>
        <Pressable
          onPress={() => setSizeOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Results per page: ${String(pageSize)}`}
          style={styles.sizeTrigger}>
          <Text style={styles.sizeValue}>{pageSize}</Text>
          <Icon name="chevron-down" size={14} color={theme.colors.textMuted} />
        </Pressable>
      </View>

      <ChoiceModal
        visible={sizeOpen}
        title="Results per page"
        options={PAGE_SIZE_OPTIONS.map((size) => ({ value: String(size), label: String(size) }))}
        selectedValue={String(pageSize)}
        onSelect={(value) => onPageSizeChange(Number(value))}
        onClose={() => setSizeOpen(false)}
      />
    </View>
  );
}

function NavButton({
  label,
  icon,
  disabled,
  onPress,
}: {
  label: string;
  icon: 'left' | 'right';
  disabled: boolean;
  onPress: () => void;
}) {
  const color = disabled ? theme.colors.textMuted : theme.colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.navButton, pressed && !disabled && styles.pressed]}>
      {icon === 'left' ? <Icon name="chevron-left" size={16} color={color} /> : null}
      <Text style={[styles.navButtonText, { color }]}>{label}</Text>
      {icon === 'right' ? <Icon name="chevron-right" size={16} color={color} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mobileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.lg,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
  },
  pageSummary: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  pageSummaryStrong: {
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  wideRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
  },
  showing: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  showingStrong: {
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  pageNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  navButtonText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  pageButton: {
    minWidth: 40,
    height: 40,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageButtonActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  pageButtonText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  pageButtonTextActive: {
    color: theme.colors.textInverse,
  },
  ellipsis: {
    ...theme.typography.variants.label,
    color: theme.colors.textMuted,
  },
  sizeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  sizeLabel: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  sizeTrigger: {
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
  sizeValue: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  pressed: {
    opacity: 0.8,
  },
});
