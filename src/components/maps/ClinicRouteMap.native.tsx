import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Icon } from '@/components/ui/Icon';
import { theme } from '@/theme';

import {
  buildCurvedRouteArc,
  buildGoogleDirectionsUrl,
  type ClinicRouteMapProps,
  computeBoundingRegion,
  estimateDriveMinutes,
  fetchDrivingRoute,
  formatDistanceLabel,
  formatDurationLabel,
  haversineDistanceKm,
  type RouteSummary,
} from './route-utils';

const EDGE_PADDING = { top: 58, right: 48, bottom: 58, left: 48 };

/**
 * Native iOS & Android Ola/Uber-style Dual-Marker Route Map (`react-native-maps`):
 * - Patient Origin Marker ("You")
 * - Doctor Clinic Destination Marker (Hospital badge)
 * - Real Street / Curved Route `<Polyline>` connecting both markers
 * - Auto-fit camera + Recenter & Turn-by-Turn Google Maps Navigation controls
 */
export function ClinicRouteMap({
  patientCoords,
  patientLabel,
  isLiveGps,
  clinicCoords,
  clinicName,
  clinicAddress,
  height = 250,
  onRequestLiveGps,
}: ClinicRouteMapProps) {
  const mapRef = useRef<ComponentRef<typeof MapView>>(null);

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
  const initialRegion = useMemo(
    () => computeBoundingRegion([patientCoords, clinicCoords]),
    [clinicCoords, patientCoords],
  );

  function fitBothMarkers() {
    mapRef.current?.fitToCoordinates([patientCoords, clinicCoords], {
      edgePadding: EDGE_PADDING,
      animated: true,
    });
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      mapRef.current?.fitToCoordinates([patientCoords, clinicCoords], {
        edgePadding: EDGE_PADDING,
        animated: true,
      });
    }, 250);
    return () => {
      clearTimeout(timer);
    };
  }, [clinicCoords, patientCoords]);

  const directionsUrl = buildGoogleDirectionsUrl(patientCoords, clinicCoords);

  return (
    <View style={styles.card}>
      <View style={[styles.mapWrap, { height }]}>
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={initialRegion}
          onMapReady={fitBothMarkers}
          showsCompass={false}
          toolbarEnabled={false}>
          {/* Connecting Route Polyline (Ola / Uber style) */}
          <Polyline
            coordinates={route.points}
            strokeColor={theme.colors.primary}
            strokeWidth={4}
          />

          {/* Patient Marker (Origin) */}
          <Marker
            coordinate={patientCoords}
            title="Your Location"
            description={patientLabel}
            anchor={{ x: 0.5, y: 0.5 }}>
            <View style={styles.patientMarkerOuter}>
              <View style={styles.patientMarkerInner} />
            </View>
          </Marker>

          {/* Clinic Marker (Destination) */}
          <Marker
            coordinate={clinicCoords}
            title={clinicName}
            description={clinicAddress ?? 'Doctor Clinic'}>
            <View style={styles.clinicMarkerWrap}>
              <View style={styles.clinicMarkerBubble}>
                <Icon name="hospital" size={16} color={theme.colors.textInverse} />
              </View>
              <View style={styles.clinicMarkerStem} />
            </View>
          </Marker>
        </MapView>

        {/* Top Floating Distance + ETA Pill */}
        <View style={styles.topBar} pointerEvents="box-none">
          <View style={styles.etaBadge}>
            <Icon name="navigation" size={13} color={theme.colors.primary} />
            <Text style={styles.etaText}>
              {formatDistanceLabel(route.distanceKm)} · {formatDurationLabel(route.durationMinutes)}
            </Text>
          </View>

          <View style={styles.topRightActions}>
            {!isLiveGps && onRequestLiveGps ? (
              <Pressable
                onPress={onRequestLiveGps}
                accessibilityRole="button"
                accessibilityLabel="Use live GPS location"
                style={({ pressed }) => [styles.gpsPill, pressed && styles.pressed]}>
                <Icon name="locate" size={13} color={theme.colors.primary} />
                <Text style={styles.gpsPillText}>Live GPS</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={fitBothMarkers}
              accessibilityRole="button"
              accessibilityLabel="Recenter map to show both you and clinic"
              style={({ pressed }) => [styles.recenterBtn, pressed && styles.pressed]}>
              <Icon name="locate" size={16} color={theme.colors.textPrimary} />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Bottom Route Summary + Navigate Button */}
      <View style={styles.footerBar}>
        <View style={styles.stopsCol}>
          <View style={styles.stopRow}>
            <View style={styles.patientLegendDot} />
            <Text style={styles.stopText} numberOfLines={1}>
              You: <Text style={styles.stopStrong}>{patientLabel}</Text>
            </Text>
          </View>
          <View style={styles.stopRow}>
            <View style={styles.clinicLegendDot} />
            <Text style={styles.stopText} numberOfLines={1}>
              Clinic: <Text style={styles.stopStrong}>{clinicName}</Text>
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => {
            void Linking.openURL(directionsUrl);
          }}
          accessibilityRole="link"
          accessibilityLabel={`Start Google Maps navigation to ${clinicName}`}
          style={({ pressed }) => [styles.navButton, pressed && styles.navButtonPressed]}>
          <Icon name="navigation" size={14} color={theme.colors.textInverse} />
          <Text style={styles.navButtonText}>Navigate</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
  },
  mapWrap: {
    width: '100%',
    position: 'relative',
    backgroundColor: theme.colors.primarySoft,
  },
  topBar: {
    position: 'absolute',
    top: theme.spacing.sm,
    left: theme.spacing.sm,
    right: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  etaBadge: {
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
  etaText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.textPrimary,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  gpsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.primary,
    ...theme.shadows.sm,
  },
  gpsPillText: {
    ...theme.typography.variants.caption,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.primary,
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
  patientMarkerOuter: {
    width: 26,
    height: 26,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.infoLight,
    borderWidth: 2,
    borderColor: theme.colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientMarkerInner: {
    width: 11,
    height: 11,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.info,
  },
  clinicMarkerWrap: {
    alignItems: 'center',
  },
  clinicMarkerBubble: {
    width: 34,
    height: 34,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    borderWidth: 2,
    borderColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  clinicMarkerStem: {
    width: 4,
    height: 7,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: theme.colors.primaryDark,
    marginTop: -1,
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
  patientLegendDot: {
    width: 8,
    height: 8,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.info,
  },
  clinicLegendDot: {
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
