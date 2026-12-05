import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { VerifiedBadge } from '@/components/doctors/DoctorBadges';
import { DoctorPortrait } from '@/components/doctors/DoctorPortrait';
import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

import { ClinicRouteMap } from './ClinicRouteMap';
import {
  buildGoogleDirectionsUrl,
  formatDistanceLabel,
  type NearbyDoctorsMapProps,
  resolveDoctorPins,
} from './route-utils';

/**
 * Web & TypeScript fallback for `<NearbyDoctorsMap />`.
 * On Android & iOS, Metro resolves `NearbyDoctorsMap.native.tsx` (`react-native-maps`).
 */
export function NearbyDoctorsMap({
  doctors,
  patientCoords,
  patientLabel,
  isLiveGps,
  onRequestLiveGps,
  onViewProfile,
  onBookAppointment,
}: NearbyDoctorsMapProps) {
  const pins = useMemo(
    () => resolveDoctorPins(doctors, patientCoords),
    [doctors, patientCoords],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activePin = pins.find((p) => p.doctor.id === selectedId) ?? pins[0] ?? null;

  useEffect(() => {
    // Keep selection clean when pins list changes.
  }, [pins]);

  if (!activePin) {
    return null;
  }

  const directionsUrl = buildGoogleDirectionsUrl(patientCoords, activePin.coords);

  return (
    <View style={styles.container}>
      {/* Interactive Doctor Selector Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pinStrip}>
        {pins.map((item) => {
          const isSelected = item.doctor.id === activePin.doctor.id;
          return (
            <Pressable
              key={item.doctor.id}
              onPress={() => setSelectedId(item.doctor.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.pinChip,
                isSelected && styles.pinChipSelected,
                pressed && styles.pressed,
              ]}>
              <Icon
                name="map-pin"
                size={14}
                color={isSelected ? theme.colors.textInverse : theme.colors.primary}
              />
              <Text style={[styles.pinChipName, isSelected && styles.pinChipTextSelected]}>
                {item.doctor.fullName}
              </Text>
              <Text style={[styles.pinChipDist, isSelected && styles.pinChipTextSelected]}>
                · {formatDistanceLabel(item.distanceKm)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Route Preview for Active Doctor */}
      <ClinicRouteMap
        patientCoords={patientCoords}
        patientLabel={patientLabel}
        isLiveGps={isLiveGps}
        clinicCoords={activePin.coords}
        clinicName={activePin.doctor.clinic.clinicName}
        clinicAddress={`${activePin.doctor.clinic.area}, ${activePin.doctor.clinic.city}`}
        height={240}
        onRequestLiveGps={onRequestLiveGps}
      />

      {/* Selected Doctor Preview Card */}
      <View style={styles.previewCard}>
        <View style={styles.previewTop}>
          <DoctorPortrait
            src={activePin.doctor.profileImage}
            name={activePin.doctor.fullName}
            width={56}
            height={66}
          />

          <View style={styles.previewInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.doctorName} numberOfLines={1}>
                {activePin.doctor.fullName}
              </Text>
              {activePin.doctor.verified ? <VerifiedBadge size={15} /> : null}
            </View>
            <Text style={styles.doctorSub} numberOfLines={1}>
              {activePin.doctor.specialization} · {activePin.doctor.clinic.clinicName}
            </Text>
            <Text style={styles.distanceBadgeText}>
              {formatDistanceLabel(activePin.distanceKm)} from your location · ₹
              {activePin.doctor.feeInr.toLocaleString('en-IN')}
            </Text>
          </View>
        </View>

        <View style={styles.previewActions}>
          <Pressable
            onPress={() => {
              void Linking.openURL(directionsUrl);
            }}
            accessibilityRole="link"
            style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}>
            <Icon name="navigation" size={14} color={theme.colors.primary} />
            <Text style={styles.outlineBtnText}>Directions</Text>
          </Pressable>

          <Pressable
            onPress={() => onViewProfile(activePin.doctor)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.outlineBtn, pressed && styles.pressed]}>
            <Text style={styles.outlineBtnText}>Profile</Text>
          </Pressable>

          <Pressable
            onPress={() => onBookAppointment(activePin.doctor)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.bookBtn, pressed && styles.bookBtnPressed]}>
            <Text style={styles.bookBtnText}>Book Appointment</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: theme.spacing.md,
  },
  pinStrip: {
    gap: theme.spacing.sm,
    paddingVertical: 2,
  },
  pinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pinChipSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primary,
  },
  pinChipName: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  pinChipDist: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  pinChipTextSelected: {
    color: theme.colors.textInverse,
  },
  previewCard: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.card,
  },
  previewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  previewInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  doctorName: {
    flexShrink: 1,
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
  },
  doctorSub: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  distanceBadgeText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
    marginTop: 2,
  },
  previewActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  outlineBtnText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  bookBtn: {
    flex: 1,
    minWidth: 140,
    minHeight: 40,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  bookBtnText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
