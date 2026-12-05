import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { theme } from '@/theme';
import type { ConsultationMode } from '@/types/doctors';

import { VerifiedBadge } from '../DoctorBadges';
import { DoctorPortrait } from '../DoctorPortrait';
import {
  BOOKING_DAY_OPTIONS,
  type BookingConfirmationPreview,
  type BookingDayId,
  type BookingDoctorTarget,
  getPreviewQueueMetrics,
  IN_CLINIC_SESSIONS,
  type InClinicSessionId,
  VIDEO_TIME_SLOTS,
} from './booking.types';
import { BookingConfirmationView } from './BookingConfirmationView';
import { ConsultationModeSelector } from './ConsultationModeSelector';
import { InClinicTokenForm } from './InClinicTokenForm';
import { VideoConsultationForm } from './VideoConsultationForm';

export interface BookAppointmentModalProps {
  readonly visible: boolean;
  readonly doctor: BookingDoctorTarget | null;
  readonly initialMode?: ConsultationMode | undefined;
  readonly initialClinicId?: string | undefined;
  readonly initialDay?: BookingDayId | undefined;
  readonly onClose: () => void;
}

function resolveDefaultMode(
  doctor: BookingDoctorTarget | null,
  preferred?: ConsultationMode,
): ConsultationMode {
  if (!doctor) return preferred ?? 'IN_CLINIC';
  if (preferred === 'IN_CLINIC' && doctor.inClinicAvailable) return 'IN_CLINIC';
  if (preferred === 'VIDEO' && doctor.videoAvailable) return 'VIDEO';
  if (doctor.inClinicAvailable) return 'IN_CLINIC';
  if (doctor.videoAvailable) return 'VIDEO';
  return 'IN_CLINIC';
}

/**
 * Responsive Consultation Booking Modal:
 * - Mobile (`< 768dp`): Ergonomic bottom-sheet modal with safe-area sticky footer
 * - Tablet & Desktop (`>= 768dp`): Centered clinical dialog (`maxWidth: 620`)
 *
 * Presents two clear consultation options:
 * 1. In-Clinic Consultation (Queue Token booking with people-ahead count)
 * 2. Video Consultation (Scheduled 1-on-1 HD video call with doctor)
 */
export function BookAppointmentModal({
  visible,
  doctor,
  initialMode,
  initialClinicId,
  initialDay = 'today',
  onClose,
}: BookAppointmentModalProps) {
  const insets = useSafeAreaInsets();
  const { isMobile } = useBreakpoint();

  const resetKey = `${String(visible)}:${doctor?.doctorId ?? ''}:${initialMode ?? ''}:${initialClinicId ?? ''}:${initialDay}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  const [selectedMode, setSelectedMode] = useState<ConsultationMode>(() =>
    resolveDefaultMode(doctor, initialMode),
  );
  const [selectedClinicId, setSelectedClinicId] = useState<string>(
    () => initialClinicId || doctor?.clinics[0]?.clinicId || '',
  );
  const [selectedDay, setSelectedDay] = useState<BookingDayId>(initialDay);
  const [selectedSession, setSelectedSession] = useState<InClinicSessionId>('morning');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>(
    VIDEO_TIME_SLOTS[0] ?? '10:30 AM',
  );
  const [confirmation, setConfirmation] = useState<BookingConfirmationPreview | null>(null);

  // Sync defaults cleanly whenever the modal opens or switches to another doctor.
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setSelectedMode(resolveDefaultMode(doctor, initialMode));
    setSelectedClinicId(initialClinicId || doctor?.clinics[0]?.clinicId || '');
    setSelectedDay(initialDay);
    setSelectedSession('morning');
    setSelectedTimeSlot(VIDEO_TIME_SLOTS[0] ?? '10:30 AM');
    setConfirmation(null);
  }

  const queueMetrics = useMemo(
    () => getPreviewQueueMetrics(doctor?.doctorId ?? 'DOC', selectedDay, selectedSession),
    [doctor?.doctorId, selectedDay, selectedSession],
  );

  if (!doctor) {
    return null;
  }

  const activeClinic =
    doctor.clinics.find((c) => c.clinicId === selectedClinicId) ?? doctor.clinics[0];
  const activeDayLabel =
    BOOKING_DAY_OPTIONS.find((d) => d.id === selectedDay)?.label ?? 'Today';
  const activeSessionLabel =
    IN_CLINIC_SESSIONS.find((s) => s.id === selectedSession)?.label ?? 'Morning OPD';
  const activeFeeDisplay =
    selectedMode === 'IN_CLINIC' ? doctor.inClinicFeeDisplay : doctor.videoFeeDisplay;

  function handleConfirmBooking() {
    if (!doctor) return;
    const suffix = doctor.doctorId.replace(/[^A-Z0-9]/gi, '').slice(-4) || '1024';

    if (selectedMode === 'IN_CLINIC') {
      setConfirmation({
        mode: 'IN_CLINIC',
        referenceCode: `TKN-${suffix}-${queueMetrics.nextTokenNumber.replace('T-', '')}`,
        dayLabel: activeDayLabel,
        feeDisplay: doctor.inClinicFeeDisplay,
        clinic: activeClinic,
        sessionLabel: activeSessionLabel,
        queue: queueMetrics,
      });
    } else {
      setConfirmation({
        mode: 'VIDEO',
        referenceCode: `VID-${suffix}-${selectedDay.slice(0, 2).toUpperCase()}`,
        dayLabel: activeDayLabel,
        feeDisplay: doctor.videoFeeDisplay,
        timeSlot: selectedTimeSlot,
        durationMinutes: doctor.durationMinutes,
      });
    }
  }

  const primaryButtonLabel =
    selectedMode === 'IN_CLINIC'
      ? `Get Clinic Token (#${queueMetrics.nextTokenNumber})`
      : `Book Video Call (${selectedTimeSlot})`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isMobile ? 'slide' : 'fade'}
      onRequestClose={onClose}>
      <View style={[styles.backdrop, !isMobile && styles.backdropCentered]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close booking modal"
        />

        <View
          style={[
            styles.dialog,
            isMobile ? styles.dialogSheet : styles.dialogCentered,
            isMobile && { paddingBottom: Math.max(insets.bottom, theme.spacing.md) },
          ]}>
          {isMobile ? <View style={styles.dragHandle} /> : null}

          {/* Modal Header with Doctor Summary */}
          <View style={styles.header}>
            <View style={styles.doctorRow}>
              <DoctorPortrait
                src={doctor.profileImage}
                name={doctor.fullName}
                width={48}
                height={56}
              />

              <View style={styles.doctorTextCol}>
                <Text style={styles.modalEyebrow}>BOOK APPOINTMENT</Text>
                <View style={styles.nameRow}>
                  <Text style={styles.doctorName} numberOfLines={1}>
                    {doctor.fullName}
                  </Text>
                  {doctor.verified ? <VerifiedBadge size={15} /> : null}
                </View>
                <Text style={styles.doctorMeta} numberOfLines={1}>
                  {doctor.specialization} · {doctor.designation}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}>
              <Icon name="close" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          </View>

          {/* Scrollable Body */}
          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {confirmation ? (
              <BookingConfirmationView
                doctor={doctor}
                confirmation={confirmation}
                onModify={() => setConfirmation(null)}
                onDone={onClose}
              />
            ) : (
              <>
                <ConsultationModeSelector
                  doctor={doctor}
                  selectedMode={selectedMode}
                  onSelectMode={setSelectedMode}
                />

                {selectedMode === 'IN_CLINIC' ? (
                  <InClinicTokenForm
                    clinics={doctor.clinics}
                    selectedClinicId={activeClinic?.clinicId ?? ''}
                    onSelectClinic={setSelectedClinicId}
                    selectedDay={selectedDay}
                    onSelectDay={setSelectedDay}
                    selectedSession={selectedSession}
                    onSelectSession={setSelectedSession}
                    queue={queueMetrics}
                  />
                ) : (
                  <VideoConsultationForm
                    selectedDay={selectedDay}
                    onSelectDay={setSelectedDay}
                    selectedTimeSlot={selectedTimeSlot}
                    onSelectTimeSlot={setSelectedTimeSlot}
                    durationMinutes={doctor.durationMinutes}
                  />
                )}
              </>
            )}
          </ScrollView>

          {/* Sticky Action Footer (hidden when confirmation pass is shown) */}
          {!confirmation ? (
            <View style={styles.footer}>
              <View style={styles.footerFeeCol}>
                <Text style={styles.footerFeeCaption}>
                  {selectedMode === 'IN_CLINIC' ? 'Clinic Token Fee' : 'Video Consult Fee'}
                </Text>
                <Text style={styles.footerFeeValue}>{activeFeeDisplay}</Text>
              </View>

              <Pressable
                onPress={handleConfirmBooking}
                accessibilityRole="button"
                accessibilityLabel={primaryButtonLabel}
                style={({ pressed }) => [
                  styles.confirmBtn,
                  pressed && styles.confirmBtnPressed,
                ]}>
                <Icon
                  name={selectedMode === 'IN_CLINIC' ? 'ticket' : 'video'}
                  size={17}
                  color={theme.colors.textInverse}
                />
                <Text style={styles.confirmBtnText} numberOfLines={1}>
                  {primaryButtonLabel}
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: theme.colors.overlay,
  },
  backdropCentered: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  dialog: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
    ...theme.shadows.floating,
  },
  dialogSheet: {
    maxHeight: '92%',
    borderTopLeftRadius: theme.radius.xxl,
    borderTopRightRadius: theme.radius.xxl,
  },
  dialogCentered: {
    maxWidth: 620,
    maxHeight: '90%',
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  },
  dragHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.border,
    marginTop: theme.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    borderBottomWidth: theme.layout.borderWidth,
    borderBottomColor: theme.colors.border,
  },
  doctorRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  doctorTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  modalEyebrow: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.bold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.primary,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  doctorName: {
    flexShrink: 1,
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textPrimary,
  },
  doctorMeta: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    flexShrink: 1,
  },
  scrollContent: {
    padding: theme.spacing.xl,
    gap: theme.spacing.xl,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.md,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  footerFeeCol: {
    gap: 1,
  },
  footerFeeCaption: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    color: theme.colors.textSecondary,
  },
  footerFeeValue: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  confirmBtn: {
    flex: 1,
    maxWidth: 320,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    minHeight: theme.layout.buttonHeight,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
  },
  confirmBtnPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  confirmBtnText: {
    ...theme.typography.variants.button,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.8,
  },
});
