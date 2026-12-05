import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  type GeoCoordinates,
  type LocationPermissionState,
  requestAndGetPatientLocation,
} from '@/services/location';

export interface DetectedLocationPayload {
  readonly coords: GeoCoordinates;
  readonly label: string;
}

export interface RejectedLocationPayload {
  readonly permissionStatus: LocationPermissionState;
  readonly message: string;
}

/**
 * Asks the patient for foreground GPS permission and resolves live `{ latitude, longitude }`
 * + human-readable area name.
 */
export const detectCurrentLocation = createAsyncThunk<
  DetectedLocationPayload,
  void,
  { readonly rejectValue: RejectedLocationPayload }
>('location/detectCurrentLocation', async (_, { rejectWithValue }) => {
  const outcome = await requestAndGetPatientLocation();
  if (!outcome.granted) {
    return rejectWithValue({
      permissionStatus: outcome.permissionStatus,
      message: outcome.reason,
    });
  }
  return {
    coords: outcome.coords,
    label: outcome.label,
  };
});
