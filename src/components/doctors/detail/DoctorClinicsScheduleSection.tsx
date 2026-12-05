import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { ClinicRouteMap } from '@/components/maps';
import { Icon } from '@/components/ui/Icon';
import { LOCATION_COORDS } from '@/constants/doctors-filters';
import {
  detectCurrentLocation,
  selectLocationLabel,
  selectLocationSource,
  selectPatientCoords,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { theme } from '@/theme';
import type { DoctorClinicDetail, DoctorProfileDetail } from '@/types/doctors';

export interface DoctorClinicsScheduleSectionProps {
  doctor: DoctorProfileDetail;
}

function formatDayName(day: string): string {
  if (day.length === 0) return day;
  return day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();
}

function resolveClinicCoords(clinic: DoctorClinicDetail) {
  if (clinic.latitude !== undefined && clinic.longitude !== undefined) {
    return { latitude: clinic.latitude, longitude: clinic.longitude };
  }
  const key = `${clinic.area}, ${clinic.city}`;
  return LOCATION_COORDS[key] ?? null;
}

/**
 * Clinics & Weekly Schedule card: Clinic addresses, contact info, Ola/Uber-style
 * Patient -> Clinic route map, clinic facilities, and Monday–Sunday OPD timings.
 */
export function DoctorClinicsScheduleSection({ doctor }: DoctorClinicsScheduleSectionProps) {
  const dispatch = useAppDispatch();
  const patientCoords = useAppSelector(selectPatientCoords);
  const patientLabel = useAppSelector(selectLocationLabel);
  const locationSource = useAppSelector(selectLocationSource);
  const isLiveGps = locationSource === 'gps';

  return (
    <View style={styles.card}>
      <Text style={styles.heading}>Clinics & Schedule</Text>

      {doctor.clinics.length > 0 ? (
        <View style={styles.clinicsStack}>
          {doctor.clinics.map((clinic) => {
            const clinicCoords = resolveClinicCoords(clinic);

            return (
              <View key={clinic.clinicId} style={styles.clinicCard}>
                <View style={styles.clinicTopRow}>
                  <View style={styles.clinicInfoRow}>
                    <View style={styles.hospitalIconBox}>
                      <Icon name="hospital" size={20} color={theme.colors.primary} />
                    </View>

                    <View style={styles.clinicMeta}>
                      <Text style={styles.clinicName}>{clinic.clinicName}</Text>
                      <Text style={styles.clinicAddress}>{clinic.fullAddress}</Text>

                      {clinic.phone || clinic.email ? (
                        <View style={styles.contactRow}>
                          {clinic.phone ? (
                            <Text style={styles.contactText}>Phone: {clinic.phone}</Text>
                          ) : null}
                          {clinic.email ? (
                            <Text style={styles.contactText}>Email: {clinic.email}</Text>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  </View>

                  {clinic.googleMapsUrl ? (
                    <Pressable
                      onPress={() => {
                        if (clinic.googleMapsUrl) {
                          void Linking.openURL(clinic.googleMapsUrl);
                        }
                      }}
                      accessibilityRole="link"
                      accessibilityLabel={`Get directions to ${clinic.clinicName}`}
                      style={({ pressed }) => [styles.directionsPill, pressed && styles.pressed]}>
                      <Icon name="map-pin" size={14} color={theme.colors.primary} />
                      <Text style={styles.directionsText}>Open Map</Text>
                    </Pressable>
                  ) : null}
                </View>

                {clinicCoords ? (
                  <ClinicRouteMap
                    patientCoords={patientCoords}
                    patientLabel={patientLabel}
                    isLiveGps={isLiveGps}
                    clinicCoords={clinicCoords}
                    clinicName={clinic.clinicName}
                    clinicAddress={clinic.fullAddress}
                    height={235}
                    onRequestLiveGps={() => {
                      void dispatch(detectCurrentLocation());
                    }}
                  />
                ) : null}

                {clinic.facilities.length > 0 ? (
                  <View style={styles.facilitiesWrap}>
                    {clinic.facilities.map((facility) => (
                      <View key={facility} style={styles.facilityTag}>
                        <Icon
                          name="check"
                          size={12}
                          color={theme.colors.primary}
                          strokeWidth={2.5}
                        />
                        <Text style={styles.facilityText}>{facility}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {doctor.weeklySchedule.length > 0 ? (
        <View style={styles.scheduleSection}>
          <View style={styles.scheduleHeader}>
            <View style={styles.scheduleTitleRow}>
              <Icon name="clock" size={15} color={theme.colors.primary} />
              <Text style={styles.subHeading}>WEEKLY TIMINGS</Text>
            </View>
            <Text style={styles.timezoneText}>{doctor.timezone}</Text>
          </View>

          <View style={styles.scheduleTable}>
            {doctor.weeklySchedule.map((entry, idx) => (
              <View
                key={entry.day}
                style={[styles.scheduleRow, idx > 0 && styles.scheduleRowDivider]}>
                <Text style={styles.dayName}>{formatDayName(entry.day)}</Text>
                {entry.isWorking && entry.sessions.length > 0 ? (
                  <Text style={styles.sessionsText}>
                    {entry.sessions.map((s) => `${s.startTime} – ${s.endTime}`).join(' · ')}
                  </Text>
                ) : (
                  <Text style={styles.closedText}>Closed</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  heading: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  clinicsStack: {
    gap: theme.spacing.md,
  },
  clinicCard: {
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    gap: theme.spacing.md,
  },
  clinicTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  clinicInfoRow: {
    flex: 1,
    minWidth: 220,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.md,
  },
  hospitalIconBox: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clinicMeta: {
    flex: 1,
    gap: 2,
  },
  clinicName: {
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  clinicAddress: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    marginTop: 4,
  },
  contactText: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  directionsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    minHeight: 36,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
  },
  directionsText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  facilitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  facilityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  facilityText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.textSecondary,
  },
  scheduleSection: {
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  scheduleHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  scheduleTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  subHeading: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    letterSpacing: theme.typography.letterSpacing.wider,
    color: theme.colors.textSecondary,
  },
  timezoneText: {
    ...theme.typography.variants.caption,
    color: theme.colors.textMuted,
  },
  scheduleTable: {
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  scheduleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  scheduleRowDivider: {
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
  },
  dayName: {
    ...theme.typography.variants.label,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  sessionsText: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  closedText: {
    ...theme.typography.variants.label,
    color: theme.colors.textMuted,
  },
  pressed: {
    opacity: 0.8,
  },
});
