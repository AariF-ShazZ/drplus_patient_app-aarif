import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { ConsultationMode } from '@/types/doctors';

import type { BookingDoctorTarget } from './booking.types';

export interface ConsultationModeSelectorProps {
  readonly doctor: BookingDoctorTarget;
  readonly selectedMode: ConsultationMode;
  readonly onSelectMode: (mode: ConsultationMode) => void;
}

/**
 * Two rich consultation mode option cards inside `<BookAppointmentModal />`:
 * 1. In-Clinic Consultation (Queue Token System)
 * 2. Video Consultation (Online Video Call)
 */
export function ConsultationModeSelector({
  doctor,
  selectedMode,
  onSelectMode,
}: ConsultationModeSelectorProps) {
  const { isMobile } = useBreakpoint();

  const cards: readonly {
    readonly mode: ConsultationMode;
    readonly title: string;
    readonly badge: string;
    readonly description: string;
    readonly feeDisplay: string;
    readonly available: boolean;
    readonly icon: 'hospital' | 'video';
  }[] = [
    {
      mode: 'IN_CLINIC',
      title: 'In-Clinic Consultation',
      badge: 'Queue Token',
      description:
        'Book your clinic token & see live queue position (how many patients are ahead of you).',
      feeDisplay: doctor.inClinicFeeDisplay,
      available: doctor.inClinicAvailable,
      icon: 'hospital',
    },
    {
      mode: 'VIDEO',
      title: 'Video Consultation',
      badge: 'HD Video Call',
      description:
        'Consult the doctor face-to-face on video call from home with digital prescription.',
      feeDisplay: doctor.videoFeeDisplay,
      available: doctor.videoAvailable,
      icon: 'video',
    },
  ];

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>CHOOSE CONSULTATION TYPE</Text>

      <View style={[styles.grid, !isMobile && styles.gridWide]}>
        {cards.map((item) => {
          const isSelected = selectedMode === item.mode;
          const disabled = !item.available;

          return (
            <Pressable
              key={item.mode}
              disabled={disabled}
              onPress={() => onSelectMode(item.mode)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected, disabled }}
              style={({ pressed }) => [
                styles.card,
                !isMobile && styles.cardWide,
                isSelected && styles.cardSelected,
                disabled && styles.cardDisabled,
                pressed && !disabled && styles.pressed,
              ]}>
              <View style={styles.topRow}>
                <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
                  <Icon
                    name={item.icon}
                    size={20}
                    color={isSelected ? theme.colors.textInverse : theme.colors.primary}
                  />
                </View>

                <View style={[styles.badgePill, isSelected && styles.badgePillSelected]}>
                  <Text style={[styles.badgeText, isSelected && styles.badgeTextSelected]}>
                    {disabled ? 'Unavailable' : item.badge}
                  </Text>
                </View>

                <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                  {isSelected ? <View style={styles.radioInner} /> : null}
                </View>
              </View>

              <Text style={[styles.title, isSelected && styles.titleSelected]}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>

              <View style={styles.footerRow}>
                <Text style={styles.feeLabel}>Consultation Fee</Text>
                <Text style={[styles.feeValue, isSelected && styles.titleSelected]}>
                  {item.feeDisplay}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.sm,
  },
  sectionLabel: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
  },
  grid: {
    gap: theme.spacing.md,
  },
  gridWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  card: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderRadius: theme.radius.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  cardWide: {
    flex: 1,
  },
  cardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  cardDisabled: {
    opacity: 0.5,
    backgroundColor: theme.colors.surfaceSecondary,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: theme.colors.primary,
  },
  badgePill: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSecondary,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  },
  badgePillSelected: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
  },
  badgeText: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textSecondary,
  },
  badgeTextSelected: {
    color: theme.colors.primaryDark,
  },
  radioOuter: {
    marginLeft: 'auto',
    width: 20,
    height: 20,
    borderRadius: theme.radius.pill,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: theme.colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
  },
  title: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
    marginTop: 2,
  },
  titleSelected: {
    color: theme.colors.primaryDark,
  },
  description: {
    ...theme.typography.variants.caption,
    lineHeight: theme.typography.lineHeight.sm,
    color: theme.colors.textSecondary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: theme.spacing.sm,
    marginTop: 'auto',
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.borderLight,
  },
  feeLabel: {
    ...theme.typography.variants.caption,
    color: theme.colors.textMuted,
  },
  feeValue: {
    ...theme.typography.variants.label,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
});
