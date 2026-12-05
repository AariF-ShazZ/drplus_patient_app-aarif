import { createAsyncThunk } from '@reduxjs/toolkit';

import { describeApiError } from '@/services/api/error-messages';
import { getDoctorById, getDoctors } from '@/services/doctors';
import type { DoctorListResult, DoctorProfileDetail, FetchDoctorsParams } from '@/types/doctors';

/**
 * GET /v1/doctors -> fetches filtered & sorted doctors list.
 * Supports automatic AbortController cancellation (`signal`) when filters/search change rapidly.
 */
export const fetchDoctors = createAsyncThunk<
  DoctorListResult,
  FetchDoctorsParams | undefined,
  { readonly rejectValue: string }
>('doctors/fetchDoctors', async (params, { rejectWithValue, signal }) => {
  try {
    return await getDoctors(params, { signal });
  } catch (error: unknown) {
    return rejectWithValue(describeApiError(error));
  }
});

/**
 * GET /v1/doctors/:doctorId -> fetches full doctor profile details.
 */
export const fetchDoctorById = createAsyncThunk<
  DoctorProfileDetail,
  string,
  { readonly rejectValue: string }
>('doctors/fetchDoctorById', async (doctorId, { rejectWithValue, signal }) => {
  try {
    return await getDoctorById(doctorId, { signal });
  } catch (error: unknown) {
    return rejectWithValue(describeApiError(error));
  }
});
