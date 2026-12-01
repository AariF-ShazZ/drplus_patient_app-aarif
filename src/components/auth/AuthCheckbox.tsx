import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

export interface AuthCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  required?: boolean;
}

/**
 * Accessible themed checkbox row used on the Create Account screen.
 */
export function AuthCheckbox({
  checked,
  onChange,
  label,
  required = false,
}: AuthCheckboxProps) {
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? (
          <Icon name="check" size={14} color={theme.colors.textInverse} strokeWidth={2.5} />
        ) : null}
      </View>

      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: theme.layout.minTouchTarget,
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  rowPressed: {
    opacity: 0.8,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: theme.radius.sm,
    borderWidth: theme.layout.borderWidthFocus,
    borderColor: theme.colors.textMuted,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  label: {
    flex: 1,
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textPrimary,
  },
  requiredMark: {
    color: theme.colors.error,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
