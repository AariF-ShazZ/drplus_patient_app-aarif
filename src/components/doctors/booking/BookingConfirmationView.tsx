import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

import type { BookingConfirmationPreview, BookingDoctorTarget } from './booking.types';

export interface BookingConfirmationViewProps {
  readonly doctor: BookingDoctorTarget;
  readonly confirmation: BookingConfirmationPreview;
  readonly onModify: () => void;
  readonly onDone: () => void;
}

/**
 * UI-stage confirmation view displayed after clicking "Book Clinic Token" or "Book Video Call":
 * - In-Clinic: Renders the issued Clinic Token Card (`#T-16`) + exact count of people ahead in queue.
 * - Video: Renders the scheduled Video Call Pass + room activation notice.
 */
export function BookingConfirmationView({
  doctor,
  confirmation,
  onModify,
  onDone,
}: BookingConfirmationViewProps) {
  const isInClinic = confirmation.mode === 'IN_CLINIC';

  return (
    <View style={styles.container}>
      {/* Success Header */}
      <View style={styles.successBanner}>
        <View style={styles.checkCircle}>
          <Icon name="check" size={22} color={theme.colors.successDark} />
        </View>
        <Text style={styles.successTitle}>
          {isInClinic ? 'Clinic Queue Token Reserved!' : 'Video Consultation Scheduled!'}
        </Text>
        <Text style={styles.successSub}>
          Booking Reference: <Text style={styles.refStrong}>{confirmation.referenceCode}</Text>
        </Text>
      </View>

      {isInClinic && confirmation.queue ? (
        /* In-Clinic Token Pass Card */
        <View style={styles.ticketCard}>
          <View style={styles.ticketTop}>
            <Text style={styles.ticketEyebrow}>YOUR CLINIC TOKEN NUMBER</Text>
            <Text style={styles.tokenGiant}>#{confirmation.queue.nextTokenNumber}</Text>

            <View style={styles.aheadBadge}>
              <Icon name="users" size={15} color={theme.colors.warningDark} />
              <Text style={styles.aheadBadgeText}>
                {confirmation.queue.peopleAhead === 0
                  ? '0 people ahead · You are first in queue!'
                  : `${String(confirmation.queue.peopleAhead)} ${
                      confirmation.queue.peopleAhead === 1 ? 'person' : 'people'
                    } ahead of your number`}
              </Text>
            </View>
          </View>

          <View style={styles.ticketDivider} />

          <View style={styles.detailList}>
            <DetailRow label="Doctor" value={doctor.fullName} />
            {confirmation.clinic ? (
              <DetailRow
                label="Clinic"
                value={`${confirmation.clinic.clinicName} (${confirmation.clinic.areaCity})`}
              />
            ) : null}
            <DetailRow
              label="Visit Schedule"
              value={`${confirmation.dayLabel} · ${confirmation.sessionLabel ?? 'OPD'}`}
            />
            <DetailRow
              label="Estimated Wait"
              value={`~${String(confirmation.queue.estimatedWaitMinutes)} mins`}
            />
            <DetailRow label="Consultation Fee" value={confirmation.feeDisplay} />
          </View>
        </View>
      ) : (
        /* Video Consultation Pass Card */
        <View style={styles.ticketCard}>
          <View style={styles.ticketTop}>
            <View style={styles.videoBadgeCircle}>
              <Icon name="video" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.ticketEyebrow}>SCHEDULED VIDEO CALL SLOT</Text>
            <Text style={styles.videoSlotHero}>
              {confirmation.dayLabel} · {confirmation.timeSlot}
            </Text>
          </View>

          <View style={styles.ticketDivider} />

          <View style={styles.detailList}>
            <DetailRow label="Doctor" value={doctor.fullName} />
            <DetailRow label="Specialization" value={doctor.specialization} />
            <DetailRow
              label="Call Duration"
              value={`${String(confirmation.durationMinutes ?? 15)} mins HD Video Call`}
            />
            <DetailRow label="Consultation Fee" value={confirmation.feeDisplay} />
          </View>

          <View style={styles.videoJoinHint}>
            <Icon name="video" size={16} color={theme.colors.primary} />
            <Text style={styles.videoJoinText}>
              The &quot;Join Video Call&quot; button will activate in My Appointments 5 minutes before
              your slot.
            </Text>
          </View>
        </View>
      )}

      {/* UI Preview Note */}
      <View style={styles.infoNote}>
        <Icon name="info" size={15} color={theme.colors.primary} />
        <Text style={styles.infoNoteText}>
          UI Preview Ready — live token &amp; video appointment API integration will connect here next.
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={onModify}
          accessibilityRole="button"
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
          <Text style={styles.secondaryButtonText}>Change Option</Text>
        </Pressable>

        <Pressable
          onPress={onDone}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}>
          <Text style={styles.primaryButtonText}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

function DetailRow({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.lg,
  },
  successBanner: {
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
  },
  checkCircle: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  successTitle: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  successSub: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  refStrong: {
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
  ticketCard: {
    borderRadius: theme.radius.xl,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  ticketTop: {
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xl,
    backgroundColor: theme.colors.primarySoft,
  },
  ticketEyebrow: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
  },
  tokenGiant: {
    fontFamily: theme.typography.fontFamily.bold,
    fontSize: 36,
    lineHeight: 44,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  aheadBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.warningLight,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.warning,
  },
  aheadBadgeText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.warningDark,
  },
  videoBadgeCircle: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  videoSlotHero: {
    ...theme.typography.variants.screenTitle,
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
  ticketDivider: {
    height: theme.layout.borderWidth,
    backgroundColor: theme.colors.border,
  },
  detailList: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  detailLabel: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  videoJoinHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primaryLight,
  },
  videoJoinText: {
    flex: 1,
    ...theme.typography.variants.caption,
    color: theme.colors.primaryDark,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceSecondary,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  },
  infoNoteText: {
    flex: 1,
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  secondaryButton: {
    flex: 1,
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textPrimary,
  },
  primaryButton: {
    flex: 1.3,
    minHeight: theme.layout.buttonHeight,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryButtonText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.85,
  },
});
