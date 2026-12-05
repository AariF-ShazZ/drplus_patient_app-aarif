import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { LOCATION_COORDS, LOCATION_OPTIONS } from '@/constants/doctors-filters';

import { detectCurrentLocation } from './location.thunks';
import type { LocationSliceState } from './location.types';

const DEFAULT_LABEL = LOCATION_OPTIONS[0] ?? 'Banjara Hills, Hyderabad';
const DEFAULT_COORDS = LOCATION_COORDS[DEFAULT_LABEL] ?? {
  latitude: 17.4126,
  longitude: 78.4482,
};

const initialState: LocationSliceState = {
  permissionStatus: 'undetermined',
  status: 'idle',
  source: 'manual',
  label: DEFAULT_LABEL,
  coords: DEFAULT_COORDS,
  errorMessage: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setManualLocation(state, action: PayloadAction<string>) {
      const nextLabel = action.payload;
      const presetCoords = LOCATION_COORDS[nextLabel];
      state.source = 'manual';
      state.label = nextLabel;
      state.errorMessage = null;
      if (presetCoords) {
        state.coords = presetCoords;
      }
    },
    clearLocationError(state) {
      state.errorMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(detectCurrentLocation.pending, (state) => {
        state.status = 'loading';
        state.errorMessage = null;
      })
      .addCase(detectCurrentLocation.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.permissionStatus = 'granted';
        state.source = 'gps';
        state.coords = action.payload.coords;
        state.label = action.payload.label;
        state.errorMessage = null;
      })
      .addCase(detectCurrentLocation.rejected, (state, action) => {
        state.status = 'failed';
        if (action.payload) {
          state.permissionStatus = action.payload.permissionStatus;
          state.errorMessage = action.payload.message;
        } else {
          state.errorMessage = 'Could not detect GPS location.';
        }
      });
  },
});

export const { setManualLocation, clearLocationError } = locationSlice.actions;
export const locationReducer = locationSlice.reducer;
export { initialState as locationInitialState };
