import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';

import { LimitSelectDropdown } from './LimitSelectDropdown';

export interface DoctorPaginationProps {
  readonly page: number;
  readonly totalPages: number;
  readonly startItem: number;
  readonly endItem: number;
  /** Exact total count once known (`null` when cursor pagination still has unseen pages ahead). */
  readonly totalItems: number | null;
  readonly canPrev: boolean;
  readonly canNext: boolean;
  readonly pageSize: number;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (size: number) => void;
}

function buildPageNumbers(current: number, total: number): readonly (number | 'ellipsis')[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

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
 * Responsive Doctor Directory Pagination with:
 * - Clearly distinguished Active vs Disabled `Previous` and `Next` buttons
 * - Clickable page number pills (`1`, `2`, `3`...) on Mobile, Tablet, and Desktop
 * - Anchored `Results per page` (`limit`) select dropdown on all screen sizes
 */
export function DoctorPagination({
  page,
  totalPages,
  startItem,
  endItem,
  totalItems,
  canPrev,
  canNext,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: DoctorPaginationProps) {
  const { isMobile } = useBreakpoint();
  const pageNumbers = buildPageNumbers(page, totalPages);

  const showingLabel = (
    <Text style={styles.showing}>
      Showing{' '}
      <Text style={styles.showingStrong}>
        {startItem}–{endItem}
      </Text>
      {totalItems !== null ? (
        <>
          {' '}
          of <Text style={styles.showingStrong}>{totalItems}</Text>
        </>
      ) : canNext ? (
        <>
          {' '}
          of <Text style={styles.showingStrong}>{endItem}+</Text>
        </>
      ) : null}{' '}
      doctors
    </Text>
  );

  const pageNumberButtons = pageNumbers.map((entry, index) =>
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
        style={({ pressed }) => [
          styles.pageButton,
          isMobile && styles.pageButtonCompact,
          entry === page && styles.pageButtonActive,
          pressed && entry !== page && styles.pageButtonPressed,
        ]}>
        <Text style={[styles.pageButtonText, entry === page && styles.pageButtonTextActive]}>
          {entry}
        </Text>
      </Pressable>
    ),
  );

  if (isMobile) {
    return (
      <View style={styles.mobileContainer}>
        <View style={styles.mobileNavRow}>
          <NavButton
            label="Prev"
            icon="left"
            disabled={!canPrev}
            onPress={() => onPageChange(page - 1)}
          />

          <View style={styles.mobilePageNumbers}>{pageNumberButtons}</View>

          <NavButton
            label="Next"
            icon="right"
            disabled={!canNext}
            onPress={() => onPageChange(page + 1)}
          />
        </View>

        <View style={styles.mobileMetaRow}>
          {showingLabel}

          <View style={styles.sizeGroup}>
            <Text style={styles.sizeLabel}>Per page</Text>
            <LimitSelectDropdown value={pageSize} onChange={onPageSizeChange} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wideRow}>
      {showingLabel}

      <View style={styles.pageNumbers}>
        <NavButton
          label="Previous"
          icon="left"
          disabled={!canPrev}
          onPress={() => onPageChange(page - 1)}
        />

        {pageNumberButtons}

        <NavButton
          label="Next"
          icon="right"
          disabled={!canNext}
          onPress={() => onPageChange(page + 1)}
        />
      </View>

      <View style={styles.sizeGroup}>
        <Text style={styles.sizeLabel}>Results per page</Text>
        <LimitSelectDropdown value={pageSize} onChange={onPageSizeChange} />
      </View>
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
  const iconAndTextColor = disabled ? theme.colors.textMuted : theme.colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.navButton,
        disabled ? styles.navButtonDisabled : styles.navButtonEnabled,
        pressed && !disabled && styles.navButtonPressed,
      ]}>
      {icon === 'left' ? <Icon name="chevron-left" size={16} color={iconAndTextColor} /> : null}
      <Text style={[styles.navButtonText, { color: iconAndTextColor }]}>{label}</Text>
      {icon === 'right' ? <Icon name="chevron-right" size={16} color={iconAndTextColor} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mobileContainer: {
    gap: theme.spacing.md,
    paddingTop: theme.spacing.lg,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
  },
  mobileNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.xs,
  },
  mobilePageNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flexShrink: 1,
  },
  mobileMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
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
  },
  navButtonEnabled: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  navButtonDisabled: {
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceSecondary,
    opacity: 0.6,
  },
  navButtonPressed: {
    backgroundColor: theme.colors.primaryLight,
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
  pageButtonCompact: {
    minWidth: 36,
    height: 38,
    paddingHorizontal: theme.spacing.xs,
  },
  pageButtonActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  pageButtonPressed: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primary,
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
    paddingHorizontal: 2,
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
});
