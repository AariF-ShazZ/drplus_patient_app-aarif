import { type ComponentRef, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { PAGE_SIZE_OPTIONS } from '@/constants/doctors-filters';
import { theme } from '@/theme';

export interface LimitSelectDropdownProps {
  readonly value: number;
  readonly onChange: (size: number) => void;
  /** Optional inline prefix inside the trigger pill (e.g. `"Limit:"` or `"Per page:"`). */
  readonly prefix?: string;
  /** Pill shape for mobile toolbar vs rounded-md box for pagination bar. */
  readonly pill?: boolean;
}

interface AnchorRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

const MENU_WIDTH = 164;
const ESTIMATED_ITEM_HEIGHT = 42;

/**
 * Anchored select dropdown menu for choosing backend `limit` (`5`, `10`, `15`, `20`, `50`).
 * Automatically opens downward or upward based on available screen space so it never clips
 * on Android, iOS, or Web.
 */
export function LimitSelectDropdown({
  value,
  onChange,
  prefix,
  pill = false,
}: LimitSelectDropdownProps) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);

  function handleOpen() {
    if (triggerRef.current && typeof triggerRef.current.measureInWindow === 'function') {
      triggerRef.current.measureInWindow((x, y, width, height) => {
        setAnchor({ x, y, width, height });
        setOpen(true);
      });
    } else {
      setAnchor(null);
      setOpen(true);
    }
  }

  function handleSelect(nextSize: number) {
    setOpen(false);
    if (nextSize !== value) {
      onChange(nextSize);
    }
  }

  const menuHeight = PAGE_SIZE_OPTIONS.length * ESTIMATED_ITEM_HEIGHT + theme.spacing.sm * 2 + 34;

  const menuPositionStyle = (() => {
    if (!anchor) {
      return styles.centeredFallback;
    }

    const spaceBelow = windowHeight - (anchor.y + anchor.height);
    const openUpward = spaceBelow < menuHeight + 16 && anchor.y > menuHeight;
    const top = openUpward
      ? Math.max(16, anchor.y - menuHeight - 6)
      : Math.min(windowHeight - menuHeight - 16, anchor.y + anchor.height + 6);

    const desiredLeft = anchor.x + anchor.width - MENU_WIDTH;
    const left = Math.max(12, Math.min(windowWidth - MENU_WIDTH - 12, desiredLeft));

    return {
      position: 'absolute' as const,
      top,
      left,
      width: MENU_WIDTH,
    };
  })();

  return (
    <>
      <View ref={triggerRef} collapsable={false}>
        <Pressable
          onPress={handleOpen}
          accessibilityRole="button"
          accessibilityLabel={`Results per page: ${String(value)}. Tap to change limit`}
          accessibilityState={{ expanded: open }}
          style={({ pressed }) => [
            styles.trigger,
            pill && styles.triggerPill,
            open && styles.triggerOpen,
            pressed && styles.pressed,
          ]}>
          {prefix ? <Text style={styles.prefixText}>{prefix}</Text> : null}
          <Text style={styles.valueText}>{value}</Text>
          <View style={open ? styles.chevronRotated : undefined}>
            <Icon name="chevron-down" size={14} color={theme.colors.primary} />
          </View>
        </Pressable>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.menuCard, menuPositionStyle]}
            onPress={() => {
              // Prevent backdrop close when tapping menu header/padding.
            }}>
            <Text style={styles.menuHeader}>Results per page</Text>

            {PAGE_SIZE_OPTIONS.map((size) => {
              const selected = size === value;
              return (
                <Pressable
                  key={size}
                  onPress={() => handleSelect(size)}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.optionRow,
                    selected && styles.optionRowSelected,
                    pressed && !selected && styles.optionRowPressed,
                  ]}>
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {size} per page
                  </Text>
                  {selected ? (
                    <Icon name="check" size={15} color={theme.colors.primary} />
                  ) : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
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
  triggerPill: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
  },
  triggerOpen: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  prefixText: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  valueText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  chevronRotated: {
    transform: [{ rotate: '180deg' }],
  },
  backdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredFallback: {
    width: MENU_WIDTH,
  },
  menuCard: {
    paddingVertical: theme.spacing.xs,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.floating,
  },
  menuHeader: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textMuted,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.borderLight,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
  },
  optionRowSelected: {
    backgroundColor: theme.colors.primaryLight,
  },
  optionRowPressed: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  optionText: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
  },
  optionTextSelected: {
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.bold,
  },
  pressed: {
    opacity: 0.82,
  },
});
