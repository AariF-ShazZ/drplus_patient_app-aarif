import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

import {
  BOOKING_DAY_OPTIONS,
  type BookingDayId,
  VIDEO_TIME_SLOTS,
} from './booking.types';

export interface VideoConsultationFormProps {
  readonly selectedDay: BookingDayId;
  readonly onSelectDay: (day: BookingDayId) => void;
  readonly selectedTimeSlot: string;
  readonly onSelectTimeSlot: (slot: string) => void;
  readonly durationMinutes: number;
}

/**
 * Video Consultation Booking UI:
 * - Explains 1-on-1 video call consultation + digital prescription
 * - Lets patient pick Preferred Date and Video Call Time Slot
 */
export function VideoConsultationForm({
  selectedDay,
  onSelectDay,
  selectedTimeSlot,
  onSelectTimeSlot,
  durationMinutes,
}: VideoConsultationFormProps) {
  return (
    <View style={styles.container}>
      {/* Video Call Info Card */}
      <View style={styles.infoBanner}>
        <View style={styles.infoTopRow}>
          <View style={styles.videoIconCircle}>
            <Icon name="video" size={18} color={theme.colors.primary} />
          </View>
          <View style={styles.infoTextCol}>
            <Text style={styles.infoTitle}>1-on-1 Video Call Consultation</Text>
            <Text style={styles.infoBody}>
              Connect directly with the doctor via secure HD video call ({durationMinutes} mins) from
              the comfort of your home.
            </Text>
          </View>
        </View>

        <View style={styles.perksRow}>
          <View style={styles.perkBadge}>
            <Icon name="check" size={12} color={theme.colors.primary} />
            <Text style={styles.perkText}>Instant Video Link</Text>
          </View>
          <View style={styles.perkBadge}>
            <Icon name="check" size={12} color={theme.colors.primary} />
            <Text style={styles.perkText}>Digital Prescription</Text>
          </View>
          <View style={styles.perkBadge}>
            <Icon name="shield" size={12} color={theme.colors.primary} />
            <Text style={styles.perkText}>Private & Secure</Text>
          </View>
        </View>
      </View>

      {/* Consultation Date */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>SELECT CONSULTATION DATE</Text>
        <View style={styles.dayRow}>
          {BOOKING_DAY_OPTIONS.map((day) => {
            const isSelected = day.id === selectedDay;
            return (
              <Pressable
                key={day.id}
                onPress={() => onSelectDay(day.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={({ pressed }) => [
                  styles.dayPill,
                  isSelected && styles.optionSelected,
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.dayLabel, isSelected && styles.selectedText]} numberOfLines={1}>
                  {day.label}
                </Text>
                <Text style={styles.daySublabel} numberOfLines={1}>
                  Available
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Video Call Time Slots */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>SELECT VIDEO CALL SLOT</Text>
        <View style={styles.slotGrid}>
          {VIDEO_TIME_SLOTS.map((slot) => {
            const isSelected = slot === selectedTimeSlot;
            return (
              <Pressable
                key={slot}
                onPress={() => onSelectTimeSlot(slot)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                style={({ pressed }) => [
                  styles.slotChip,
                  isSelected && styles.slotChipSelected,
                  pressed && !isSelected && styles.pressed,
                ]}>
                <Icon
                  name="clock"
                  size={13}
                  color={isSelected ? theme.colors.textInverse : theme.colors.primary}
                />
                <Text style={[styles.slotText, isSelected && styles.slotTextSelected]}>{slot}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.lg,
  },
  infoBanner: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  infoTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  videoIconCircle: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextCol: {
    flex: 1,
    gap: 3,
  },
  infoTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
  infoBody: {
    ...theme.typography.variants.caption,
    lineHeight: theme.typography.lineHeight.sm,
    color: theme.colors.textPrimary,
  },
  perksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  perkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  },
  perkText: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textPrimary,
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
  dayRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  dayPill: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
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
  selectedText: {
    color: theme.colors.primaryDark,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  slotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: '30%',
    flexGrow: 1,
    minHeight: 42,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  slotChipSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  slotText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  slotTextSelected: {
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
