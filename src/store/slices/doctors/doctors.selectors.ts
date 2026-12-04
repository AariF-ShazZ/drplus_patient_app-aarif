import type { DoctorsSliceState } from './doctors.types';

interface WithDoctorsState {
  readonly doctors: DoctorsSliceState;
}

// --- Directory List Selectors ---
export const selectDoctors = (state: WithDoctorsState) => state.doctors.items;
export const selectDoctorsStatus = (state: WithDoctorsState) => state.doctors.status;
export const selectDoctorsError = (state: WithDoctorsState) => state.doctors.errorMessage;
export const selectDoctorsNextCursor = (state: WithDoctorsState) => state.doctors.nextCursor;

// --- Single Doctor Profile Selectors ---
export const selectSelectedDoctor = (state: WithDoctorsState) => state.doctors.selectedDoctor;
export const selectSelectedDoctorId = (state: WithDoctorsState) => state.doctors.selectedDoctorId;
export const selectDoctorDetailStatus = (state: WithDoctorsState) => state.doctors.detailStatus;
export const selectDoctorDetailError = (state: WithDoctorsState) =>
  state.doctors.detailErrorMessage;
