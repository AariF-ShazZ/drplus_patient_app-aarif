import * as Location from 'expo-location';
import { Platform } from 'react-native';

export interface GeoCoordinates {
  readonly latitude: number;
  readonly longitude: number;
}

export type LocationPermissionState = 'undetermined' | 'granted' | 'denied';

export type DetectLocationOutcome =
  | {
      readonly granted: true;
      readonly coords: GeoCoordinates;
      readonly label: string;
    }
  | {
      readonly granted: false;
      readonly permissionStatus: LocationPermissionState;
      readonly reason: string;
    };

function formatReverseGeocode(place?: Location.LocationGeocodedAddress): string {
  if (!place) return 'Current GPS Location';
  const area = place.district || place.subregion || place.street || place.name || '';
  const city = place.city || place.region || '';
  const parts = [area, city]
    .map((p) => p.trim())
    .filter((p, idx, arr) => p !== '' && arr.indexOf(p) === idx);
  return parts.length > 0 ? parts.join(', ') : 'Current GPS Location';
}

/**
 * Requests foreground location permission from the patient and resolves
 * their live `{ latitude, longitude }` + human-readable area name.
 */
export async function requestAndGetPatientLocation(): Promise<DetectLocationOutcome> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== Location.PermissionStatus.GRANTED) {
      return {
        granted: false,
        permissionStatus: 'denied',
        reason: 'Location permission was not granted. Using selected city area instead.',
      };
    }

    let position: Location.LocationObject | null = null;
    try {
      position = await Location.getCurrentPositionAsync({
        accuracy:
          Platform.OS === 'web' ? Location.Accuracy.Low : Location.Accuracy.Balanced,
      });
    } catch {
      position = await Location.getLastKnownPositionAsync();
    }

    if (!position) {
      return {
        granted: false,
        permissionStatus: 'granted',
        reason: 'Could not read GPS signal. Make sure device Location Services are turned on.',
      };
    }

    const coords: GeoCoordinates = {
      latitude: Number(position.coords.latitude.toFixed(6)),
      longitude: Number(position.coords.longitude.toFixed(6)),
    };

    let label = 'Current GPS Location';
    if (Platform.OS !== 'web') {
      try {
        const places = await Location.reverseGeocodeAsync(coords);
        label = formatReverseGeocode(places[0]);
      } catch {
        label = 'Current GPS Location';
      }
    }

    return {
      granted: true,
      coords,
      label,
    };
  } catch {
    return {
      granted: false,
      permissionStatus: 'denied',
      reason: 'Unable to access GPS right now. You can still choose your area manually.',
    };
  }
}
