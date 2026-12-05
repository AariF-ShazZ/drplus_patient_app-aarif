import { createSlice } from '@reduxjs/toolkit';

import { DEFAULT_PAGE_SIZE } from '@/constants/doctors-filters';
import type { FetchDoctorsParams } from '@/types/doctors';

import { fetchDoctorById, fetchDoctors } from './doctors.thunks';
import type { DoctorsSliceState } from './doctors.types';

/**
 * Stable signature of query filters + limit (excludes `cursor` and `page` so moving
 * between pages preserves discovered cursors, while changing filters or limit resets to page 1).
 */
function buildQuerySignature(params?: FetchDoctorsParams): string {
  if (!params) return '';
  return JSON.stringify({
    spec: params.spec ?? '',
    q: params.q ?? '',
    mode: params.mode ?? 'all',
    lat: params.lat ?? null,
    lng: params.lng ?? null,
    radiusKm: params.radiusKm ?? null,
    feeMin: params.feeMin ?? null,
    feeMax: params.feeMax ?? null,
    sort: params.sort ?? 'relevance',
    limit: params.limit ?? DEFAULT_PAGE_SIZE,
  });
}

const initialState: DoctorsSliceState = {
  status: 'idle',
  items: [],
  nextCursor: null,
  cursorsByPage: {},
  knownMaxPage: 1,
  exactTotalItems: null,
  querySignature: '',
  activeRequestId: null,
  errorMessage: null,
  selectedDoctorId: null,
  selectedDoctor: null,
  detailStatus: 'idle',
  detailErrorMessage: null,
};

/**
 * Redux Toolkit slice for Doctors Directory & Doctor Profile Details.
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
      .addCase(fetchDoctors.pending, (state, action) => {
        const nextSignature = buildQuerySignature(action.meta.arg);
        if (state.querySignature !== nextSignature) {
          state.querySignature = nextSignature;
          state.cursorsByPage = {};
          state.knownMaxPage = 1;
          state.exactTotalItems = null;
        }
        state.status = 'loading';
        state.errorMessage = null;
        state.activeRequestId = action.meta.requestId;
      })
      .addCase(fetchDoctors.fulfilled, (state, action) => {
        if (state.activeRequestId !== action.meta.requestId) return;

        state.status = 'succeeded';
        state.items = [...action.payload.items];
        state.nextCursor = action.payload.nextCursor;

        const currentPage = action.meta.arg?.page ?? 1;
        const currentLimit = action.meta.arg?.limit ?? DEFAULT_PAGE_SIZE;

        if (action.payload.nextCursor !== null) {
          state.cursorsByPage[currentPage + 1] = action.payload.nextCursor;
          if (currentPage + 1 > state.knownMaxPage) {
            state.knownMaxPage = currentPage + 1;
          }
        } else {
          state.exactTotalItems =
            currentPage === 1 && action.payload.items.length === 0
              ? 0
              : (currentPage - 1) * currentLimit + action.payload.items.length;
          state.knownMaxPage = currentPage;
        }
      })
      .addCase(fetchDoctors.rejected, (state, action) => {
        if (action.meta.aborted || state.activeRequestId !== action.meta.requestId) return;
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
        if (state.selectedDoctorId !== action.meta.arg) return;
        state.detailStatus = 'succeeded';
        state.selectedDoctor = action.payload;
      })
      .addCase(fetchDoctorById.rejected, (state, action) => {
        if (action.meta.aborted || state.selectedDoctorId !== action.meta.arg) return;
        state.detailStatus = 'failed';
        state.detailErrorMessage =
          action.payload ?? 'Could not load doctor profile. Please try again.';
      });
  },
});

export const { clearSelectedDoctor } = doctorsSlice.actions;
export const doctorsReducer = doctorsSlice.reducer;
export { initialState as doctorsInitialState };
