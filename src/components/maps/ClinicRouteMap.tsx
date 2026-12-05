import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle as SvgCircle, Line, Path } from 'react-native-svg';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

import {
  buildCurvedRouteArc,
  buildGoogleDirectionsUrl,
  type ClinicRouteMapProps,
  estimateDriveMinutes,
  fetchDrivingRoute,
  formatDistanceLabel,
  formatDurationLabel,
  haversineDistanceKm,
  type RouteSummary,
} from './route-utils';

/**
 * Web & universal TypeScript fallback for `<ClinicRouteMap />` (on Android & iOS, Metro
 * automatically resolves `ClinicRouteMap.native.tsx` powered by `react-native-maps`).
 */
export function ClinicRouteMap({
  patientCoords,
  patientLabel,
  isLiveGps,
  clinicCoords,
  clinicName,
  clinicAddress,
  height = 230,
  onRequestLiveGps,
}: ClinicRouteMapProps) {
  const fallbackRoute = useMemo<RouteSummary>(() => {
    const km = haversineDistanceKm(patientCoords, clinicCoords);
    return {
      points: buildCurvedRouteArc(patientCoords, clinicCoords),
      distanceKm: km,
      durationMinutes: estimateDriveMinutes(km),
      isRoadGeometry: false,
    };
  }, [clinicCoords, patientCoords]);

  const [roadRoute, setRoadRoute] = useState<RouteSummary | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetchDrivingRoute(patientCoords, clinicCoords, controller.signal).then((res) => {
      if (!controller.signal.aborted) {
        setRoadRoute(res);
      }
    });
    return () => {
      controller.abort();
    };
  }, [clinicCoords, patientCoords]);

  const route = roadRoute ?? fallbackRoute;
  const directionsUrl = buildGoogleDirectionsUrl(patientCoords, clinicCoords);

  return (
    <View style={[styles.container, { minHeight: height }]}>
      {/* Visual SVG Route Canvas */}
      <View style={styles.mapCanvas}>
        <Svg width="100%" height="100%" viewBox="0 0 400 150" preserveAspectRatio="none">
          <Line x1="0" y1="38" x2="400" y2="38" stroke={theme.colors.borderLight} strokeWidth="1" />
          <Line x1="0" y1="75" x2="400" y2="75" stroke={theme.colors.borderLight} strokeWidth="1" />
          <Line x1="0" y1="112" x2="400" y2="112" stroke={theme.colors.borderLight} strokeWidth="1" />
          <Line x1="100" y1="0" x2="100" y2="150" stroke={theme.colors.borderLight} strokeWidth="1" />
          <Line x1="200" y1="0" x2="200" y2="150" stroke={theme.colors.borderLight} strokeWidth="1" />
          <Line x1="300" y1="0" x2="300" y2="150" stroke={theme.colors.borderLight} strokeWidth="1" />

          <Path
            d="M 68 106 Q 200 28 332 62"
            fill="none"
            stroke={theme.colors.primary}
            strokeWidth="3.5"
            strokeDasharray="7 5"
          />
          <SvgCircle cx="68" cy="106" r="11" fill={theme.colors.infoLight} />
          <SvgCircle cx="68" cy="106" r="6" fill={theme.colors.info} />
          <SvgCircle cx="332" cy="62" r="12" fill={theme.colors.primaryLight} />
          <SvgCircle cx="332" cy="62" r="6.5" fill={theme.colors.primary} />
        </Svg>

        {/* Top Floating Distance + ETA Pill */}
        <View style={styles.topOverlay}>
          <View style={styles.etaPill}>
            <Icon name="navigation" size={13} color={theme.colors.primary} />
            <Text style={styles.etaText}>
              {formatDistanceLabel(route.distanceKm)} · {formatDurationLabel(route.durationMinutes)}
            </Text>
          </View>

          {!isLiveGps && onRequestLiveGps ? (
            <Pressable
              onPress={onRequestLiveGps}
              accessibilityRole="button"
              style={({ pressed }) => [styles.gpsChip, pressed && styles.pressed]}>
              <Icon name="locate" size={13} color={theme.colors.primary} />
              <Text style={styles.gpsChipText}>Use My GPS</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Origin -> Destination Legend + Navigate Button */}
      <View style={styles.footerBar}>
        <View style={styles.stopsCol}>
          <View style={styles.stopRow}>
            <View style={styles.patientDot} />
            <Text style={styles.stopText} numberOfLines={1}>
              You: <Text style={styles.stopStrong}>{patientLabel}</Text>
            </Text>
          </View>
          <View style={styles.stopRow}>
            <View style={styles.clinicDot} />
            <Text style={styles.stopText} numberOfLines={1}>
              Clinic: <Text style={styles.stopStrong}>{clinicName}</Text>
              {clinicAddress ? ` · ${clinicAddress}` : ''}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => {
            void Linking.openURL(directionsUrl);
          }}
          accessibilityRole="link"
          accessibilityLabel={`Navigate to ${clinicName} in Google Maps`}
          style={({ pressed }) => [styles.navButton, pressed && styles.navButtonPressed]}>
          <Icon name="navigation" size={14} color={theme.colors.textInverse} />
          <Text style={styles.navButtonText}>Navigate</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
  },
  mapCanvas: {
    height: 150,
    backgroundColor: theme.colors.primarySoft,
    position: 'relative',
  },
  topOverlay: {
    position: 'absolute',
    top: theme.spacing.sm,
    left: theme.spacing.sm,
    right: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  etaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  etaText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  gpsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
  },
  gpsChipText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
  },
  footerBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderTopWidth: theme.layout.borderWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  stopsCol: {
    flex: 1,
    minWidth: 180,
    gap: 4,
  },
  stopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  patientDot: {
    width: 8,
    height: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.info,
  },
  clinicDot: {
    width: 8,
    height: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
  },
  stopText: {
    flex: 1,
    ...theme.typography.variants.caption,
    color: theme.colors.textSecondary,
  },
  stopStrong: {
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.textPrimary,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
  },
  navButtonPressed: {
    backgroundColor: theme.colors.primaryDark,
  },
  navButtonText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textInverse,
  },
  pressed: {
    opacity: 0.82,
  },
});
