import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, Marker, Polyline } from 'react-native-maps';

import { VerifiedBadge } from '@/components/doctors/DoctorBadges';
import { DoctorPortrait } from '@/components/doctors/DoctorPortrait';
import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

import {
  buildCurvedRouteArc,
  buildGoogleDirectionsUrl,
  computeBoundingRegion,
  estimateDriveMinutes,
  fetchDrivingRoute,
  formatDistanceLabel,
  formatDurationLabel,
  haversineDistanceKm,
  type NearbyDoctorsMapProps,
  resolveDoctorPins,
  type RouteSummary,
} from './route-utils';

const MAP_EDGE_PADDING = { top: 64, right: 48, bottom: 200, left: 48 };

/**
 * Native iOS & Android Ola/Uber-style Multi-Doctor Discovery Map:
 * - Shows Patient GPS Marker ("You") + optional radius circle
 * - Shows interactive Fee/Clinic Markers for every nearby doctor
 * - Draws live street/curved `<Polyline>` from Patient -> Selected Doctor
 * - Renders floating bottom Doctor Card with Directions, Profile & Book Appointment actions
 */
export function NearbyDoctorsMap({
  doctors,
  patientCoords,
  patientLabel,
  isLiveGps,
  radiusKm,
  onRequestLiveGps,
  onViewProfile,
  onBookAppointment,
}: NearbyDoctorsMapProps) {
  const mapRef = useRef<ComponentRef<typeof MapView>>(null);
  const pins = useMemo(
    () => resolveDoctorPins(doctors, patientCoords),
    [doctors, patientCoords],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const activePin = pins.find((p) => p.doctor.id === selectedId) ?? pins[0] ?? null;

  const fallbackRoute = useMemo<RouteSummary | null>(() => {
    if (!activePin) return null;
    const km = haversineDistanceKm(patientCoords, activePin.coords);
    return {
      points: buildCurvedRouteArc(patientCoords, activePin.coords),
      distanceKm: km,
      durationMinutes: estimateDriveMinutes(km),
      isRoadGeometry: false,
    };
  }, [activePin, patientCoords]);

  const [roadRoute, setRoadRoute] = useState<RouteSummary | null>(null);

  useEffect(() => {
    if (!activePin) return undefined;
    const controller = new AbortController();
    void fetchDrivingRoute(patientCoords, activePin.coords, controller.signal).then((res) => {
      if (!controller.signal.aborted) {
        setRoadRoute(res);
      }
    });
    return () => {
      controller.abort();
    };
  }, [activePin, patientCoords]);

  const activeRoute = roadRoute ?? fallbackRoute;

  const allCoords = useMemo(
    () => [patientCoords, ...pins.map((p) => p.coords)],
    [patientCoords, pins],
  );
  const initialRegion = useMemo(() => computeBoundingRegion(allCoords), [allCoords]);

  function fitActiveRoute() {
    if (activePin) {
      mapRef.current?.fitToCoordinates([patientCoords, activePin.coords], {
        edgePadding: MAP_EDGE_PADDING,
        animated: true,
      });
    } else if (allCoords.length > 0) {
      mapRef.current?.fitToCoordinates(allCoords, {
        edgePadding: MAP_EDGE_PADDING,
        animated: true,
      });
    }
  }

  useEffect(() => {
    if (!activePin) return undefined;
    const timer = setTimeout(() => {
      mapRef.current?.fitToCoordinates([patientCoords, activePin.coords], {
        edgePadding: MAP_EDGE_PADDING,
        animated: true,
      });
    }, 260);
    return () => {
      clearTimeout(timer);
    };
  }, [activePin, patientCoords]);

  return (
    <View style={styles.mapShell}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        onMapReady={fitActiveRoute}
        showsCompass={false}
        toolbarEnabled={false}>
        {/* Optional Search Radius Circle */}
        {radiusKm ? (
          <Circle
            center={patientCoords}
            radius={radiusKm * 1000}
            strokeColor={theme.colors.primary}
            strokeWidth={1.5}
          />
        ) : null}

        {/* Active Ola/Uber Route Polyline from Patient -> Selected Doctor */}
        {activeRoute ? (
          <Polyline
            coordinates={activeRoute.points}
            strokeColor={theme.colors.primary}
            strokeWidth={4}
          />
        ) : null}

        {/* Patient GPS Marker */}
        <Marker
          coordinate={patientCoords}
          title="Your Location"
          description={patientLabel}
          anchor={{ x: 0.5, y: 0.5 }}>
          <View style={styles.patientOuter}>
            <View style={styles.patientInner} />
          </View>
        </Marker>

        {/* Nearby Doctor Clinic Markers */}
        {pins.map((pin) => {
          const isSelected = activePin?.doctor.id === pin.doctor.id;
          return (
            <Marker
              key={pin.doctor.id}
              coordinate={pin.coords}
              onPress={() => setSelectedId(pin.doctor.id)}>
              <View style={styles.pinWrap}>
                <View style={[styles.pinPill, isSelected && styles.pinPillSelected]}>
                  <Icon
                    name="hospital"
                    size={12}
                    color={isSelected ? theme.colors.textInverse : theme.colors.primary}
                  />
                  <Text style={[styles.pinText, isSelected && styles.pinTextSelected]}>
                    ₹{pin.doctor.feeInr}
                  </Text>
                </View>
                <View style={[styles.pinTip, isSelected && styles.pinTipSelected]} />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Top Floating Route Summary + GPS Controls */}
      <View style={styles.topOverlay} pointerEvents="box-none">
        {activeRoute ? (
          <View style={styles.routeBadge}>
            <Icon name="navigation" size={13} color={theme.colors.primary} />
            <Text style={styles.routeBadgeText}>
              {formatDistanceLabel(activeRoute.distanceKm)} ·{' '}
              {formatDurationLabel(activeRoute.durationMinutes)}
            </Text>
          </View>
        ) : (
          <View />
        )}

        <View style={styles.topRightRow}>
          <Pressable
            onPress={onRequestLiveGps}
            accessibilityRole="button"
            accessibilityLabel="Detect live GPS location"
            style={({ pressed }) => [
              styles.gpsBtn,
              isLiveGps && styles.gpsBtnActive,
              pressed && styles.pressed,
            ]}>
            <Icon
              name="locate"
              size={14}
              color={isLiveGps ? theme.colors.textInverse : theme.colors.primary}
            />
            <Text style={[styles.gpsBtnText, isLiveGps && styles.gpsBtnTextActive]}>
              {isLiveGps ? 'GPS Active' : 'Use My GPS'}
            </Text>
          </Pressable>

          <Pressable
            onPress={fitActiveRoute}
            accessibilityRole="button"
            accessibilityLabel="Recenter map"
            style={({ pressed }) => [styles.recenterBtn, pressed && styles.pressed]}>
            <Icon name="map-pin" size={15} color={theme.colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      {/* Bottom Floating Ola/Uber Style Doctor Card */}
      {activePin ? (
        <View style={styles.bottomCard}>
          <Pressable
            onPress={() => onViewProfile(activePin.doctor)}
            style={styles.cardTopRow}>
            <DoctorPortrait
              src={activePin.doctor.profileImage}
              name={activePin.doctor.fullName}
              width={54}
              height={64}
            />

            <View style={styles.cardInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.docName} numberOfLines={1}>
                  {activePin.doctor.fullName}
                </Text>
                {activePin.doctor.verified ? <VerifiedBadge size={15} /> : null}
              </View>
              <Text style={styles.docSpec} numberOfLines={1}>
                {activePin.doctor.specialization} · {activePin.doctor.clinic.clinicName}
              </Text>
              <View style={styles.metaStrip}>
                <Text style={styles.distChip}>
                  {formatDistanceLabel(activeRoute?.distanceKm ?? activePin.distanceKm)} away
                </Text>
                <Text style={styles.feeText}>
                  · ₹{activePin.doctor.feeInr.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </Pressable>

          <View style={styles.cardActions}>
            <Pressable
              onPress={() => {
                const url = buildGoogleDirectionsUrl(patientCoords, activePin.coords);
                void Linking.openURL(url);
              }}
              accessibilityRole="link"
              style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}>
              <Icon name="navigation" size={14} color={theme.colors.primary} />
              <Text style={styles.secondaryActionText}>Navigate</Text>
            </Pressable>

            <Pressable
              onPress={() => onViewProfile(activePin.doctor)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}>
              <Text style={styles.secondaryActionText}>Profile</Text>
            </Pressable>

            <Pressable
              onPress={() => onBookAppointment(activePin.doctor)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.primaryAction, pressed && styles.primaryActionPressed]}>
              <Text style={styles.primaryActionText}>Book Appointment</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mapShell: {
    height: 490,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.primarySoft,
    overflow: 'hidden',
    position: 'relative',
    ...theme.shadows.card,
  },
  topOverlay: {
    position: 'absolute',
    top: theme.spacing.md,
    left: theme.spacing.md,
    right: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  routeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  routeBadgeText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
    ...theme.shadows.sm,
  },
  gpsBtnActive: {
    backgroundColor: theme.colors.primary,
  },
  gpsBtnText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  gpsBtnTextActive: {
    color: theme.colors.textInverse,
  },
  recenterBtn: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  patientOuter: {
    width: 28,
    height: 28,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.infoLight,
    borderWidth: 2,
    borderColor: theme.colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientInner: {
    width: 12,
    height: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.info,
  },
  pinWrap: {
    alignItems: 'center',
  },
  pinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    ...theme.shadows.sm,
  },
  pinPillSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.surface,
  },
  pinText: {
    ...theme.typography.variants.caption,
    fontSize: theme.typography.fontSize.xxs,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primaryDark,
  },
  pinTextSelected: {
    color: theme.colors.textInverse,
  },
  pinTip: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: theme.colors.primary,
    transform: [{ rotate: '45deg' }],
    marginTop: -3,
  },
  pinTipSelected: {
    backgroundColor: theme.colors.primaryDark,
  },
  bottomCard: {
    position: 'absolute',
    left: theme.spacing.md,
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.floating,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  cardInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  docName: {
    flexShrink: 1,
    ...theme.typography.variants.cardTitle,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
  },
  docSpec: {
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  metaStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  distChip: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  feeText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  secondaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  secondaryActionText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  primaryAction: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  primaryActionText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
