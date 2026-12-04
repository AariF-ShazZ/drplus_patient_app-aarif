import { setupApi } from './setupApi';
import { createAppStore } from './store';

/** Singleton Redux store initialized and bound to Axios once at module load. */
export const appStore = createAppStore();
setupApi(appStore);

export { useAppDispatch, useAppSelector } from './hooks';
export { sessionEnded } from './session';

// --- Auth Slice Exports ---
export {
  selectAccessToken,
  selectAuth,
  selectAuthPermissions,
  selectAuthStatus,
  selectAuthUser,
  selectIsAuthenticated,
  selectPatientProfile,
  selectProfileStatus,
} from './slices/auth/auth.selectors';
export { authReducer, sessionAccepted, tokenHydrated } from './slices/auth/auth.slice';
export {
  changePasswordThunk,
  fetchPatientProfile,
  fetchSession,
  forgotPasswordThunk,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  resetPasswordThunk,
} from './slices/auth/auth.thunks';

// --- Doctors Slice Exports ---
export {
  selectDoctorDetailError,
  selectDoctorDetailStatus,
  selectDoctors,
  selectDoctorsError,
  selectDoctorsNextCursor,
  selectDoctorsStatus,
  selectSelectedDoctor,
  selectSelectedDoctorId,
} from './slices/doctors/doctors.selectors';
export {
  clearSelectedDoctor,
  doctorsInitialState,
  doctorsReducer,
} from './slices/doctors/doctors.slice';
export { fetchDoctorById, fetchDoctors } from './slices/doctors/doctors.thunks';
export type { DoctorsSliceState, DoctorsStatus } from './slices/doctors/doctors.types';

export type { AppDispatch, AppStore, RootState } from './store';
