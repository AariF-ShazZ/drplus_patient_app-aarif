import { LOCATION_COORDS } from '@/constants/doctors-filters';
import type { GeoCoordinates } from '@/services/location';
import type { Doctor } from '@/types/doctors';

export interface ClinicRouteMapProps {
  readonly patientCoords: GeoCoordinates;
  readonly patientLabel: string;
  readonly isLiveGps: boolean;
  readonly clinicCoords: GeoCoordinates;
  readonly clinicName: string;
  readonly clinicAddress?: string | undefined;
  readonly height?: number | undefined;
  readonly onRequestLiveGps?: (() => void) | undefined;
}

export interface NearbyDoctorsMapProps {
  readonly doctors: readonly Doctor[];
  readonly patientCoords: GeoCoordinates;
  readonly patientLabel: string;
  readonly isLiveGps: boolean;
  readonly radiusKm?: number | null | undefined;
  readonly onRequestLiveGps: () => void;
  readonly onViewProfile: (doctor: Doctor) => void;
  readonly onBookAppointment: (doctor: Doctor) => void;
}

export interface MappedDoctorPin {
  readonly doctor: Doctor;
  readonly coords: GeoCoordinates;
  readonly distanceKm: number;
}

export interface RouteSummary {
  readonly points: GeoCoordinates[];
  readonly distanceKm: number;
  readonly durationMinutes: number;
  readonly isRoadGeometry: boolean;
}

export interface MapBoundingRegion {
  readonly latitude: number;
  readonly longitude: number;
  readonly latitudeDelta: number;
  readonly longitudeDelta: number;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates straight-line Haversine distance in kilometers between two GPS coordinates.
 */
export function haversineDistanceKm(a: GeoCoordinates, b: GeoCoordinates): number {
  const earthRadiusKm = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * sinLng * sinLng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  return Math.round(earthRadiusKm * c * 10) / 10;
}

/**
 * Estimates urban driving duration in minutes from distance in km (~22 km/h city average).
 */
export function estimateDriveMinutes(distanceKm: number): number {
  if (distanceKm <= 0.2) return 2;
  return Math.max(3, Math.round((distanceKm / 22) * 60));
}

export function formatDurationLabel(minutes: number): string {
  if (minutes < 60) {
    return `~${String(minutes)} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `~${String(hrs)}h ${String(rem)}m` : `~${String(hrs)} hr`;
}

export function formatDistanceLabel(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${String(Math.max(100, Math.round(distanceKm * 1000)))} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

/**
 * Builds a smooth Ola/Uber-style quadratic Bezier arc between Patient and Clinic
 * when offline or before street geometry resolves.
 */
export function buildCurvedRouteArc(
  origin: GeoCoordinates,
  destination: GeoCoordinates,
  steps = 28,
): GeoCoordinates[] {
  const midLat = (origin.latitude + destination.latitude) / 2;
  const midLng = (origin.longitude + destination.longitude) / 2;
  const dLat = destination.latitude - origin.latitude;
  const dLng = destination.longitude - origin.longitude;

  // Perpendicular control point offset (~14% of chord length) for a gentle arc.
  const controlLat = midLat - dLng * 0.14;
  const controlLng = midLng + dLat * 0.14;

  const points: GeoCoordinates[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const latitude =
      inv * inv * origin.latitude + 2 * inv * t * controlLat + t * t * destination.latitude;
    const longitude =
      inv * inv * origin.longitude + 2 * inv * t * controlLng + t * t * destination.longitude;
    points.push({ latitude, longitude });
  }
  return points;
}

/**
 * Fetches real street-level driving route geometry via public OSRM when Patient and Clinic
 * are within 80 km; falls back cleanly to the smooth curved arc otherwise.
 */
export async function fetchDrivingRoute(
  origin: GeoCoordinates,
  destination: GeoCoordinates,
  signal?: AbortSignal,
): Promise<RouteSummary> {
  const directKm = haversineDistanceKm(origin, destination);
  const fallback: RouteSummary = {
    points: buildCurvedRouteArc(origin, destination),
    distanceKm: directKm,
    durationMinutes: estimateDriveMinutes(directKm),
    isRoadGeometry: false,
  };

  if (directKm <= 0.05 || directKm > 80) {
    return fallback;
  }

  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${String(origin.longitude)},${String(origin.latitude)};` +
      `${String(destination.longitude)},${String(destination.latitude)}` +
      `?overview=full&geometries=geojson`;

    const response = await fetch(url, { signal });
    if (!response.ok) return fallback;

    const json: unknown = await response.json();
    if (typeof json !== 'object' || json === null || !('routes' in json)) {
      return fallback;
    }

    const routes = (json as { routes?: unknown }).routes;
    if (!Array.isArray(routes) || routes.length === 0) return fallback;

    const first = routes[0] as {
      distance?: unknown;
      duration?: unknown;
      geometry?: { coordinates?: unknown };
    };
    const rawCoords = first.geometry?.coordinates;
    if (!Array.isArray(rawCoords) || rawCoords.length < 2) return fallback;

    const points: GeoCoordinates[] = rawCoords
      .filter(
        (pair): pair is [number, number] =>
          Array.isArray(pair) &&
          pair.length >= 2 &&
          typeof pair[0] === 'number' &&
          typeof pair[1] === 'number',
      )
      .map(([lng, lat]) => ({ latitude: lat, longitude: lng }));

    if (points.length < 2) return fallback;

    const roadKm =
      typeof first.distance === 'number' && first.distance > 0
        ? Math.round((first.distance / 1000) * 10) / 10
        : directKm;
    const roadMins =
      typeof first.duration === 'number' && first.duration > 0
        ? Math.max(2, Math.round(first.duration / 60))
        : estimateDriveMinutes(roadKm);

    return {
      points,
      distanceKm: roadKm,
      durationMinutes: roadMins,
      isRoadGeometry: true,
    };
  } catch {
    return fallback;
  }
}

/**
 * Computes a padded bounding region framing every supplied coordinate on `<MapView />`.
 */
export function computeBoundingRegion(points: readonly GeoCoordinates[]): MapBoundingRegion {
  if (points.length === 0) {
    return {
      latitude: 17.4126,
      longitude: 78.4482,
      latitudeDelta: 0.06,
      longitudeDelta: 0.06,
    };
  }

  let minLat = points[0]?.latitude ?? 17.4126;
  let maxLat = minLat;
  let minLng = points[0]?.longitude ?? 78.4482;
  let maxLng = minLng;

  for (const pt of points) {
    if (pt.latitude < minLat) minLat = pt.latitude;
    if (pt.latitude > maxLat) maxLat = pt.latitude;
    if (pt.longitude < minLng) minLng = pt.longitude;
    if (pt.longitude > maxLng) maxLng = pt.longitude;
  }

  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;
  const latSpan = Math.max(0.015, (maxLat - minLat) * 1.55);
  const lngSpan = Math.max(0.015, (maxLng - minLng) * 1.55);

  return {
    latitude: centerLat,
    longitude: centerLng,
    latitudeDelta: Math.min(120, latSpan),
    longitudeDelta: Math.min(120, lngSpan),
  };
}

/**
 * Builds a Google Maps turn-by-turn navigation deep link from Patient to Clinic.
 */
export function buildGoogleDirectionsUrl(
  origin: GeoCoordinates,
  destination: GeoCoordinates,
): string {
  return (
    `https://www.google.com/maps/dir/?api=1` +
    `&origin=${String(origin.latitude)},${String(origin.longitude)}` +
    `&destination=${String(destination.latitude)},${String(destination.longitude)}` +
    `&travelmode=driving`
  );
}

/**
 * Resolves valid map marker coordinates and distance from the patient for each doctor.
 */
export function resolveDoctorPins(
  doctors: readonly Doctor[],
  patientCoords: GeoCoordinates,
): MappedDoctorPin[] {
  return doctors.flatMap((doc, idx) => {
    let lat = doc.clinic.latitude;
    let lng = doc.clinic.longitude;

    if (lat === undefined || lng === undefined) {
      const key = `${doc.clinic.area}, ${doc.clinic.city}`;
      const preset = LOCATION_COORDS[key];
      if (preset) {
        lat = preset.latitude + ((idx % 5) - 2) * 0.0025;
        lng = preset.longitude + ((Math.floor(idx / 5) % 5) - 2) * 0.0025;
      }
    }

    if (lat === undefined || lng === undefined) return [];
    const coords: GeoCoordinates = { latitude: lat, longitude: lng };
    const distanceKm = doc.clinic.distanceKm ?? haversineDistanceKm(patientCoords, coords);

    return [{ doctor: doc, coords, distanceKm }];
  });
}
