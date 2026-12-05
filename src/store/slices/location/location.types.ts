import type { GeoCoordinates, LocationPermissionState } from '@/services/location';

export type LocationSource = 'gps' | 'manual';
export type LocationFetchStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface LocationSliceState {
  readonly permissionStatus: LocationPermissionState;
  readonly status: LocationFetchStatus;
  readonly source: LocationSource;
  readonly label: string;
  readonly coords: GeoCoordinates;
  readonly errorMessage: string | null;
}
