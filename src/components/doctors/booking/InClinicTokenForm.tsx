import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ClinicRouteMap } from '@/components/maps';
import { Icon } from '@/components/ui/Icon';
import {
  detectCurrentLocation,
  selectLocationLabel,
  selectLocationSource,
  selectPatientCoords,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { theme } from '@/theme';

import {
  BOOKING_DAY_OPTIONS,
  type BookingClinicOption,
  type BookingDayId,
  IN_CLINIC_SESSIONS,
  type InClinicSessionId,
  type QueuePreviewMetrics,
} from './booking.types';

export interface InClinicTokenFormProps {
  readonly clinics: readonly BookingClinicOption[];
  readonly selectedClinicId: string;
  readonly onSelectClinic: (clinicId: string) => void;
  readonly selectedDay: BookingDayId;
  readonly onSelectDay: (day: BookingDayId) => void;
  readonly selectedSession: InClinicSessionId;
  readonly onSelectSession: (session: InClinicSessionId) => void;
  readonly queue: QueuePreviewMetrics;
}

/**
 * In-Clinic Token Booking UI:
 * - Shows live queue status (Serving token, Your next token number, and how many people are ahead)
 * - Lets patient pick Clinic, Day, and OPD Session
 */
export function InClinicTokenForm({
  clinics,
  selectedClinicId,
  onSelectClinic,
  selectedDay,
  onSelectDay,
  selectedSession,
  onSelectSession,
  queue,
}: InClinicTokenFormProps) {
  const dispatch = useAppDispatch();
  const patientCoords = useAppSelector(selectPatientCoords);
  const patientLabel = useAppSelector(selectLocationLabel);
  const locationSource = useAppSelector(selectLocationSource);

  const selectedClinic =
    clinics.find((c) => c.clinicId === selectedClinicId) ?? clinics[0];
  const selectedClinicCoords =
    selectedClinic?.latitude !== undefined && selectedClinic.longitude !== undefined
      ? { latitude: selectedClinic.latitude, longitude: selectedClinic.longitude }
      : null;

  return (
    <View style={styles.container}>
      {/* Live Clinic Token & Queue Status Card */}
      <View style={styles.queueCard}>
        <View style={styles.queueHeader}>
          <View style={styles.queueTitleRow}>
            <Icon name="ticket" size={17} color={theme.colors.primary} />
            <Text style={styles.queueTitle}>Clinic Queue Token Preview</Text>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{selectedDay === 'today' ? 'Live Queue' : 'Pre-Book'}</Text>
          </View>
        </View>

        <View style={styles.metricsStrip}>
          <View style={styles.metricCell}>
            <Text style={styles.metricCaption}>Your Token</Text>
            <Text style={styles.metricTokenPrimary}>#{queue.nextTokenNumber}</Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Text style={styles.metricCaption}>People Ahead</Text>
            <View style={styles.aheadRow}>
              <Icon name="users" size={14} color={theme.colors.warningDark} />
              <Text style={styles.metricValue}>
                {queue.peopleAhead} {queue.peopleAhead === 1 ? 'person' : 'people'}
              </Text>
            </View>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricCell}>
            <Text style={styles.metricCaption}>
              {selectedDay === 'today' ? 'Serving Now' : 'Est. Wait'}
            </Text>
            <Text style={styles.metricSecondary}>
              {selectedDay === 'today'
                ? `#${queue.currentServingToken}`
                : `~${String(queue.estimatedWaitMinutes)} min`}
            </Text>
          </View>
        </View>

        <View style={styles.queueFootRow}>
          <Icon name="clock" size={14} color={theme.colors.primary} />
          <Text style={styles.queueFootText}>
            {queue.peopleAhead === 0
              ? 'You are next in line once you check in at the clinic.'
              : `Your turn comes after ${String(queue.peopleAhead)} ${
                  queue.peopleAhead === 1 ? 'patient' : 'patients'
                } (~${String(queue.estimatedWaitMinutes)} mins estimated wait).`}
          </Text>
        </View>
      </View>

      {/* Clinic Selection */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>SELECT CLINIC</Text>
        <View style={styles.stack}>
          {clinics.map((clinic) => {
            const isSelected = clinic.clinicId === selectedClinicId;
            return (
              <Pressable
                key={clinic.clinicId}
                onPress={() => onSelectClinic(clinic.clinicId)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                style={({ pressed }) => [
                  styles.clinicOption,
                  isSelected && styles.optionSelected,
                  pressed && styles.pressed,
                ]}>
                <View style={styles.clinicIconWrap}>
                  <Icon name="map-pin" size={16} color={theme.colors.primary} />
                </View>
                <View style={styles.clinicTextCol}>
                  <Text
                    style={[styles.clinicName, isSelected && styles.selectedText]}
                    numberOfLines={1}>
                    {clinic.clinicName}
                  </Text>
                  <Text style={styles.clinicArea} numberOfLines={1}>
                    {clinic.areaCity}
                  </Text>
                </View>
                {isSelected ? (
                  <Icon name="check" size={16} color={theme.colors.primary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {selectedClinic && selectedClinicCoords ? (
          <ClinicRouteMap
            patientCoords={patientCoords}
            patientLabel={patientLabel}
            isLiveGps={locationSource === 'gps'}
            clinicCoords={selectedClinicCoords}
            clinicName={selectedClinic.clinicName}
            clinicAddress={selectedClinic.areaCity}
            height={190}
            onRequestLiveGps={() => {
              void dispatch(detectCurrentLocation());
            }}
          />
        ) : null}
      </View>

      {/* Visit Day */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>SELECT VISIT DAY</Text>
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
                  {day.sublabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* OPD Session */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>PREFERRED OPD SESSION</Text>
        <View style={styles.stack}>
          {IN_CLINIC_SESSIONS.map((session) => {
            const isSelected = session.id === selectedSession;
            return (
              <Pressable
                key={session.id}
                onPress={() => onSelectSession(session.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                style={({ pressed }) => [
                  styles.sessionRow,
                  isSelected && styles.optionSelected,
                  pressed && styles.pressed,
                ]}>
                <View style={styles.sessionLeft}>
                  <Icon
                    name="clock"
                    size={15}
                    color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
                  />
                  <Text style={[styles.sessionLabel, isSelected && styles.selectedText]}>
                    {session.label}
                  </Text>
                </View>
                <Text style={styles.sessionTiming}>{session.timing}</Text>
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
  queueCard: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
  },
  queueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  queueTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    flexShrink: 1,
  },
  queueTitle: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.success,
  },
  liveText: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.successDark,
  },
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
  },
  metricDivider: {
    width: theme.layout.borderWidth,
    alignSelf: 'stretch',
    backgroundColor: theme.colors.borderLight,
  },
  metricCaption: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    color: theme.colors.textSecondary,
  },
  metricTokenPrimary: {
    ...theme.typography.variants.sectionTitle,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  aheadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricValue: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.warningDark,
  },
  metricSecondary: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  queueFootRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.xs,
  },
  queueFootText: {
    flex: 1,
    ...theme.typography.variants.caption,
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
  stack: {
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
  clinicIconWrap: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clinicTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  clinicName: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  clinicArea: {
    ...theme.typography.variants.caption,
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
  sessionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  sessionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  sessionLabel: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  sessionTiming: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  optionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryLight,
  },
  selectedText: {
    color: theme.colors.primaryDark,
  },
  pressed: {
    opacity: 0.85,
  },
});
