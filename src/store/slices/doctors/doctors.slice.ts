import { createSlice } from '@reduxjs/toolkit';

import { fetchDoctorById, fetchDoctors } from './doctors.thunks';
import type { DoctorsSliceState } from './doctors.types';

const initialState: DoctorsSliceState = {
  status: 'idle',
  items: [],
  nextCursor: null,
  errorMessage: null,
  selectedDoctorId: null,
  selectedDoctor: null,
  detailStatus: 'idle',
  detailErrorMessage: null,
};

/**
 * Redux Toolkit slice for Doctors Directory & Doctor Profile Details.
 * Mirrors `doctorplus-aarif/src/features/doctors/state/doctors.slice.ts`.
 */
const doctorsSlice = createSlice({
  name: 'doctors',
  initialState,
  reducers: {
    clearSelectedDoctor(state) {
      state.selectedDoctorId = null;
      state.selectedDoctor = null;
      state.detailStatus = 'idle';
      state.detailErrorMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Directory List (`fetchDoctors`) ---
      .addCase(fetchDoctors.pending, (state) => {
        state.status = 'loading';
        state.errorMessage = null;
      })
      .addCase(fetchDoctors.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = [...action.payload.items];
        state.nextCursor = action.payload.nextCursor;
      })
      .addCase(fetchDoctors.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = 'failed';
        state.errorMessage = action.payload ?? 'Could not load doctors. Please try again.';
      })

      // --- Single Doctor Profile (`fetchDoctorById`) ---
      .addCase(fetchDoctorById.pending, (state, action) => {
        state.detailStatus = 'loading';
        state.detailErrorMessage = null;
        if (state.selectedDoctorId !== action.meta.arg) {
          state.selectedDoctorId = action.meta.arg;
          state.selectedDoctor = null;
        }
      })
      .addCase(fetchDoctorById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.selectedDoctorId = action.meta.arg;
        state.selectedDoctor = action.payload;
      })
      .addCase(fetchDoctorById.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.detailStatus = 'failed';
        state.detailErrorMessage =
          action.payload ?? 'Could not load doctor profile. Please try again.';
      });
  },
});

export const { clearSelectedDoctor } = doctorsSlice.actions;
export const doctorsReducer = doctorsSlice.reducer;
export { initialState as doctorsInitialState };
