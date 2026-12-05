import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthAlertBanner } from '@/components/auth/AuthAlertBanner';
import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';
import type { ConsultationMode, DoctorProfileDetail } from '@/types/doctors';

import type { BookingDayId } from '../booking/booking.types';

export interface ProfileBookingCardProps {
  doctor: DoctorProfileDetail;
  onOpenBookingModal?: (preset: {
    readonly mode: ConsultationMode;
    readonly clinicId: string;
    readonly day: BookingDayId;
  }) => void;
}

const DAY_OPTIONS: readonly {
  readonly id: BookingDayId;
  readonly label: string;
  readonly sublabel: string;
}[] = [
  { id: 'today', label: 'Today', sublabel: 'Available' },
  { id: 'tomorrow', label: 'Tomorrow', sublabel: 'Available' },
  { id: 'next_day', label: 'Day After', sublabel: 'Slots open' },
];

/**
 * Interactive consultation booking panel adapted directly from `ProfileBookingCard.tsx`:
 * - Fee + duration + "No booking fee" shield badge
 * - In-Clinic / Video Consult mode switcher
 * - Clinic selector (when In-Clinic)
 * - Preferred Day selector (Today, Tomorrow, Next Working Day)
 * - Primary Book CTA + confirmation banner
 */
export function ProfileBookingCard({ doctor, onOpenBookingModal }: ProfileBookingCardProps) {
  const options = doctor.consultationOptions;
  const firstEnabled = options.find((opt) => opt.isAvailable && opt.bookingEnabled) ?? options[0];
  const defaultMode: ConsultationMode = firstEnabled?.type ?? 'IN_CLINIC';

  const [selectedMode, setSelectedMode] = useState<ConsultationMode>(defaultMode);
  const [selectedClinicId, setSelectedClinicId] = useState<string>(
    doctor.clinics[0]?.clinicId ?? '',
  );
  const [selectedDay, setSelectedDay] = useState<BookingDayId>('today');
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);

  const activeOption = options.find((opt) => opt.type === selectedMode) ??
    firstEnabled ?? {
      type: selectedMode,
      title: selectedMode === 'IN_CLINIC' ? 'In-Clinic Consultation' : 'Video Consultation',
      description: '',
      feeAmount: 0,
      feeDisplay: '—',
      durationMinutes: 15,
      isAvailable: true,
      bookingEnabled: true,
    };

  const activeClinic =
    doctor.clinics.find((clinic) => clinic.clinicId === selectedClinicId) ?? doctor.clinics[0];
  const activeDayLabel = DAY_OPTIONS.find((day) => day.id === selectedDay)?.label ?? 'Today';
  const canBook =
    doctor.availability.isAcceptingAppointments &&
    activeOption.isAvailable &&
    activeOption.bookingEnabled;

  function handleConfirmBooking() {
    if (onOpenBookingModal) {
      onOpenBookingModal({
        mode: selectedMode,
        clinicId: activeClinic?.clinicId ?? '',
        day: selectedDay,
      });
      return;
    }
    const place =
      selectedMode === 'IN_CLINIC' && activeClinic ? ` at ${activeClinic.clinicName}` : '';
    setBookingMessage(
      `${activeOption.title} selected for ${activeDayLabel}${place}. Slot booking integration is next.`,
    );
  }

  return (
    <View style={styles.card}>
      {/* Fee Header */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={styles.feeEyebrow}>CONSULTATION FEE</Text>
            <View style={styles.feeValueRow}>
              <Text style={styles.feeAmount}>{activeOption.feeDisplay}</Text>
              <Text style={styles.feeDuration}>· {activeOption.durationMinutes} min</Text>
            </View>
          </View>

          <View style={styles.noFeeBadge}>
            <Icon name="shield" size={14} color={theme.colors.primary} />
            <Text style={styles.noFeeText}>No booking fee</Text>
          </View>
        </View>

        {activeOption.description ? (
          <Text style={styles.feeDesc}>{activeOption.description}</Text>
        ) : null}
      </View>

      <View style={styles.body}>
        {/* Consultation Mode */}
        {options.length > 0 ? (
          <View style={styles.group}>
            <Text style={styles.groupLabel}>CONSULTATION MODE</Text>
            <View style={styles.modeRow}>
              {options.map((option) => {
                const isSelected = option.type === selectedMode;
                const isDisabled = !option.isAvailable || !option.bookingEnabled;
                const accentColor = isSelected ? theme.colors.primaryDark : theme.colors.textPrimary;

                return (
                  <Pressable
                    key={option.type}
                    disabled={isDisabled}
                    onPress={() => {
                      setSelectedMode(option.type);
                      setBookingMessage(null);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected, disabled: isDisabled }}
                    style={({ pressed }) => [
                      styles.modeOption,
                      isSelected && styles.optionSelected,
                      isDisabled && styles.optionDisabled,
                      pressed && !isDisabled && styles.pressed,
                    ]}>
                    <View style={styles.modeTitleRow}>
                      <Icon
                        name={option.type === 'IN_CLINIC' ? 'building' : 'video'}
                        size={15}
                        color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
                      />
                      <Text style={[styles.modeOptionTitle, { color: accentColor }]}>
                        {option.type === 'IN_CLINIC' ? 'In-Clinic' : 'Video Consult'}
                      </Text>
                    </View>
                    <Text style={styles.modeOptionSub}>
                      {option.feeDisplay} · {option.durationMinutes}m
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Select Clinic */}
        {selectedMode === 'IN_CLINIC' && doctor.clinics.length > 0 ? (
          <View style={styles.group}>
            <Text style={styles.groupLabel}>SELECT CLINIC</Text>
            <View style={styles.clinicStack}>
              {doctor.clinics.map((clinic) => {
                const isSelected = clinic.clinicId === (activeClinic?.clinicId ?? '');
                return (
                  <Pressable
                    key={clinic.clinicId}
                    onPress={() => {
                      setSelectedClinicId(clinic.clinicId);
                      setBookingMessage(null);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    style={({ pressed }) => [
                      styles.clinicOption,
                      isSelected && styles.optionSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Icon name="map-pin" size={16} color={theme.colors.primary} />
                    <View style={styles.clinicOptionText}>
                      <Text
                        style={[
                          styles.clinicOptionName,
                          isSelected && styles.clinicOptionNameSelected,
                        ]}
                        numberOfLines={1}>
                        {clinic.clinicName}
                      </Text>
                      <Text style={styles.clinicOptionArea} numberOfLines={1}>
                        {clinic.area}, {clinic.city}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        {/* Preferred Day */}
        <View style={styles.group}>
          <Text style={styles.groupLabel}>PREFERRED DAY</Text>
          <View style={styles.dayRow}>
            {DAY_OPTIONS.map((day) => {
              const isSelected = day.id === selectedDay;
              return (
                <Pressable
                  key={day.id}
                  onPress={() => {
                    setSelectedDay(day.id);
                    setBookingMessage(null);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={({ pressed }) => [
                    styles.dayOption,
                    isSelected && styles.optionSelected,
                    pressed && styles.pressed,
                  ]}>
                  <Text
                    style={[styles.dayLabel, isSelected && styles.clinicOptionNameSelected]}
                    numberOfLines={1}>
                    {day.label}
                  </Text>
                  <Text style={styles.daySublabel}>{day.sublabel}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {bookingMessage ? <AuthAlertBanner tone="success" message={bookingMessage} /> : null}

        {/* Book CTA */}
        <View style={styles.ctaFooter}>
          <Pressable
            disabled={!canBook}
            onPress={handleConfirmBooking}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canBook }}
            style={({ pressed }) => [
              styles.bookButton,
              !canBook && styles.optionDisabled,
              pressed && canBook && styles.bookButtonPressed,
            ]}>
            <Text style={styles.bookButtonText}>
              {canBook ? 'Book Appointment' : 'Currently Not Accepting'}
            </Text>
          </Pressable>

          <Text style={styles.footerNote}>
            {doctor.availability.availabilityMessage || 'Instant confirmation · Free rescheduling'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.card,
  },
  headerBanner: {
    backgroundColor: theme.colors.primarySoft,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  headerTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  feeEyebrow: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
  },
  feeValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: theme.spacing.xs,
    marginTop: 2,
  },
  feeAmount: {
    ...theme.typography.variants.screenTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  feeDuration: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  noFeeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.sm,
  },
  noFeeText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  feeDesc: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  body: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  group: {
    gap: theme.spacing.sm,
  },
  groupLabel: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
  },
  modeRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  modeOption: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: 3,
  },
  modeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  modeOptionTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  modeOptionSub: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  clinicStack: {
    gap: theme.spacing.sm,
  },
  clinicOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  clinicOptionText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  clinicOptionName: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  clinicOptionNameSelected: {
    color: theme.colors.primaryDark,
  },
  clinicOptionArea: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  dayRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  dayOption: {
    flex: 1,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: 2,
  },
  dayLabel: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  daySublabel: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    color: theme.colors.successDark,
    fontWeight: theme.typography.fontWeight.medium,
  },
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  optionDisabled: {
    opacity: 0.55,
  },
  ctaFooter: {
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  bookButton: {
    width: '100%',
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  bookButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  footerNote: {
    ...theme.typography.variants.caption,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
