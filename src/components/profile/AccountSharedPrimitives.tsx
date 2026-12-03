import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import type { SelectOption } from '@/constants/profile-content';
import { theme } from '@/theme';

/**
 * Breadcrumb trail (`Home › My Account › Current`) adapted from `AccountCrumbs.tsx`.
 */
export function AccountBreadcrumbs({ current }: { current: string }) {
  return (
    <View style={styles.crumbRow} accessibilityLabel={`Breadcrumb: Home, My Account, ${current}`}>
      <Pressable
        onPress={() => router.navigate('/')}
        accessibilityRole="link"
        accessibilityLabel="Home"
        hitSlop={6}>
        <Text style={styles.crumbLink}>Home</Text>
      </Pressable>
      <Icon name="chevron-right" size={14} color={theme.colors.textMuted} />
      <Text style={styles.crumbLinkMuted}>My Account</Text>
      <Icon name="chevron-right" size={14} color={theme.colors.textMuted} />
      <Text style={styles.crumbCurrent}>{current}</Text>
    </View>
  );
}

/**
 * Soft teal informational banner at the bottom of Profile & Settings pages.
 */
export function AccountInfoBanner({ message }: { message: string }) {
  return (
    <View style={styles.infoBanner}>
      <View style={styles.infoIconOffset}>
        <Icon name="info" size={18} color={theme.colors.primary} />
      </View>
      <Text style={styles.infoText}>{message}</Text>
    </View>
  );
}

export interface AccountSelectFieldProps {
  icon?: IconName;
  label: string;
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
}

/**
 * Cross-platform dropdown select field with a clean modal picker sheet
 * so selects work identically on iOS, Android, and Web without extra native modules.
 */
export function AccountSelectField({
  icon,
  label,
  value,
  options,
  onChange,
}: AccountSelectFieldProps) {
  const [open, setOpen] = useState(false);
  const selectedLabel = options.find((opt) => opt.value === value)?.label ?? options[0]?.label ?? '';

  return (
    <View style={styles.selectGroup}>
      <View style={styles.selectLabelRow}>
        {icon ? <Icon name={icon} size={15} color={theme.colors.primary} /> : null}
        <Text style={styles.selectLabel}>{label}</Text>
      </View>

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selectedLabel}`}
        style={({ pressed }) => [styles.selectTrigger, pressed && styles.selectTriggerPressed]}>
        <Text style={styles.selectValue} numberOfLines={1}>
          {selectedLabel}
        </Text>
        <Icon name="chevron-down" size={16} color={theme.colors.textSecondary} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.modalSheet} onPress={() => undefined}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <Pressable
                onPress={() => setOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close options"
                hitSlop={8}>
                <Icon name="close" size={20} color={theme.colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.modalOptions}>
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.value || '__empty'}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    onPress={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.modalOptionRow,
                      isSelected && styles.modalOptionSelected,
                      pressed && styles.selectTriggerPressed,
                    ]}>
                    <Text
                      style={[
                        styles.modalOptionText,
                        isSelected && styles.modalOptionTextSelected,
                      ]}>
                      {option.label}
                    </Text>
                    {isSelected ? (
                      <Icon name="check" size={18} color={theme.colors.primary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

export interface PreferenceToggleRowProps {
  icon: IconName;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
}

/**
 * Custom DrPlus switch row matching `PreferenceToggle.tsx` across iOS, Android, and Web.
 */
export function PreferenceToggleRow({
  icon,
  title,
  description,
  checked,
  onCheckedChange,
}: PreferenceToggleRowProps) {
  return (
    <Pressable
      onPress={() => onCheckedChange(!checked)}
      accessibilityRole="switch"
      accessibilityState={{ checked }}
      accessibilityLabel={`${title}: ${checked ? 'on' : 'off'}`}
      style={({ pressed }) => [styles.toggleRow, pressed && styles.toggleRowPressed]}>
      <View style={styles.toggleIconCircle}>
        <Icon name={icon} size={17} color={theme.colors.primary} />
      </View>

      <View style={styles.toggleTextCol}>
        <Text style={styles.toggleTitle}>{title}</Text>
        <Text style={styles.toggleDescription}>{description}</Text>
      </View>

      <View style={[styles.switchTrack, checked && styles.switchTrackOn]}>
        <View style={[styles.switchThumb, checked && styles.switchThumbOn]} />
      </View>
    </Pressable>
  );
}

export interface DeleteAccountModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation dialog matching `ConfirmDialog` in `SettingsPage.tsx`.
 */
export function DeleteAccountModal({ visible, onCancel, onConfirm }: DeleteAccountModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.modalBackdrop} onPress={onCancel}>
        <Pressable style={styles.confirmCard} onPress={() => undefined}>
          <View style={styles.confirmDangerIcon}>
            <Icon name="trash" size={22} color={theme.colors.error} />
          </View>
          <Text style={styles.confirmTitle}>Delete account?</Text>
          <Text style={styles.confirmBody}>
            Account deletion is not available in this version. Nothing will be removed.
          </Text>
          <View style={styles.confirmActions}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              style={({ pressed }) => [styles.cancelBtn, pressed && styles.selectTriggerPressed]}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              accessibilityRole="button"
              style={({ pressed }) => [styles.dangerBtn, pressed && styles.toggleRowPressed]}>
              <Text style={styles.dangerBtnText}>Delete account</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  crumbRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  crumbLink: {
    ...theme.typography.variants.caption,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  crumbLinkMuted: {
    ...theme.typography.variants.caption,
    color: theme.colors.primary,
  },
  crumbCurrent: {
    ...theme.typography.variants.caption,
    color: theme.colors.textPrimary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primarySoft,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primaryLight,
    borderRadius: theme.radius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  infoIconOffset: {
    marginTop: 2,
  },
  infoText: {
    flex: 1,
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  selectGroup: {
    gap: theme.spacing.xs,
  },
  selectLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  selectLabel: {
    ...theme.typography.variants.label,
    color: theme.colors.textPrimary,
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.sm,
  },
  selectTriggerPressed: {
    backgroundColor: theme.colors.primarySoft,
  },
  selectValue: {
    flex: 1,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textPrimary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.layout.screenPaddingHorizontal,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
    ...theme.shadows.modal,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
  modalOptions: {
    gap: theme.spacing.xs,
  },
  modalOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: theme.layout.minTouchTarget,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  modalOptionSelected: {
    backgroundColor: theme.colors.primaryLight,
  },
  modalOptionText: {
    ...theme.typography.variants.body,
    color: theme.colors.textPrimary,
  },
  modalOptionTextSelected: {
    color: theme.colors.primaryDark,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    minHeight: 54,
  },
  toggleRowPressed: {
    opacity: 0.85,
  },
  toggleIconCircle: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  toggleDescription: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  switchTrack: {
    width: 48,
    height: 28,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSecondary,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    padding: 3,
    justifyContent: 'center',
  },
  switchTrackOn: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    alignSelf: 'flex-start',
    ...theme.shadows.sm,
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },
  confirmCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.xxl,
    gap: theme.spacing.md,
    ...theme.shadows.modal,
  },
  confirmDangerIcon: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmTitle: {
    ...theme.typography.variants.sectionTitle,
    color: theme.colors.textPrimary,
  },
  confirmBody: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  cancelBtn: {
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...theme.typography.variants.label,
    color: theme.colors.textPrimary,
  },
  dangerBtn: {
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerBtnText: {
    ...theme.typography.variants.label,
    color: theme.colors.textInverse,
    fontWeight: theme.typography.fontWeight.semibold,
  },
});
