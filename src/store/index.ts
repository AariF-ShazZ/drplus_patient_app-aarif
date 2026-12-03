import { createAppStore } from './store';
import { setupApi } from './setupApi';

/** Singleton Redux store initialized and bound to Axios once at module load. */
export const appStore = createAppStore();
setupApi(appStore);

export { useAppDispatch, useAppSelector } from './hooks';
export { sessionEnded } from './session';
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
export type { AppDispatch, AppStore, RootState } from './store';
