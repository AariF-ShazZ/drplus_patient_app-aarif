import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface ChoiceModalProps {
  visible: boolean;
  title: string;
  options: readonly ChoiceOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

/**
 * Bottom-sheet single-choice picker (location, sort, results per page).
 * Works the same on Android, iOS, and web — no native picker modules needed.
 */
export function ChoiceModal({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: ChoiceModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close">
        <Pressable
          onPress={() => undefined}
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) }]}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}>
              <Icon name="close" size={20} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView style={styles.list} bounces={false}>
            {options.map((option) => {
              const selected = option.value === selectedValue;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  onPress={() => {
                    onSelect(option.value);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.row,
                    selected && styles.rowSelected,
                    pressed && styles.rowPressed,
                  ]}>
                  <Text style={[styles.rowText, selected && styles.rowTextSelected]}>
                    {option.label}
                  </Text>
                  {selected ? <Icon name="check" size={18} color={theme.colors.primary} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: theme.colors.overlay,
  },
  sheet: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '75%',
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.xxl,
    borderTopRightRadius: theme.radius.xxl,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    ...theme.shadows.modal,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: theme.spacing.md,
  },
  title: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  list: {
    flexGrow: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: theme.layout.minTouchTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  rowSelected: {
    backgroundColor: theme.colors.primaryLight,
  },
  rowPressed: {
    backgroundColor: theme.colors.surfaceSecondary,
  },
  rowText: {
    ...theme.typography.variants.body,
    color: theme.colors.textPrimary,
  },
  rowTextSelected: {
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
