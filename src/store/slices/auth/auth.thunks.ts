import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  clearStoredTokens,
  loadStoredTokens,
  saveStoredTokens,
} from '@/services/api/token-storage';
import {
  type AuthCredentials,
  type AuthSession,
  type AuthUserDto,
  changePassword,
  type ChangePasswordRequest,
  type ForgotPasswordRequest,
  type ForgotPasswordResult,
  getProfile,
  getSession,
  login,
  type LoginResult,
  logout,
  type PatientProfile,
  refresh,
  type RefreshResult,
  register,
  type RegisterRequest,
  requestPasswordReset,
  resetPassword,
  type ResetPasswordRequest,
} from '@/services/auth';
import { sessionEnded } from '@/store/session';

import { tokenHydrated } from './auth.slice';

/**
 * POST /v1/auth/login -> stores encrypted token on mobile & updates Redux session.
 */
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: AuthCredentials): Promise<LoginResult> => {
    const result = await login(credentials);
    await saveStoredTokens({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    return result;
  },
);

/**
 * POST /v1/auth/register -> creates patient account (`201`).
 * Matches website behavior: registration does not auto-login; user proceeds to Sign In.
 */
export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: RegisterRequest): Promise<AuthUserDto> => register(payload),
);

/**
 * Bootstraps session on app startup:
 * 1. Restores encrypted access token from `expo-secure-store` (if present on iOS/Android)
 * 2. Verifies session via `GET /v1/auth/me`
 *    - 401 -> clears stale stored tokens and resolves `null` (unauthenticated)
 *    - Network/5xx -> throws so UI can distinguish offline/server failure from signed-out
 */
export const fetchSession = createAsyncThunk(
  'auth/fetchSession',
  async (_, { dispatch, getState }): Promise<AuthSession | null> => {
    const currentAccessToken = (
      getState() as { auth: { accessToken: string | null } }
    ).auth.accessToken;

    if (!currentAccessToken) {
      const stored = await loadStoredTokens();
      if (stored.accessToken) {
        dispatch(tokenHydrated(stored.accessToken));
      }
    }

    const session = await getSession();
    if (session === null) {
      await clearStoredTokens();
    }
    return session;
  },
);

/**
 * GET /v1/auth/me -> loads full `PatientProfile` (`id`, `displayName`, `email`, `mobileNumber`, `verified`)
 * for the Profile tab.
 */
export const fetchPatientProfile = createAsyncThunk(
  'auth/fetchPatientProfile',
  async (): Promise<PatientProfile> => getProfile(),
);

/**
 * POST /v1/auth/refresh -> used automatically by the Axios 401 interceptor.
 */
export const refreshAccessToken = createAsyncThunk(
  'auth/refreshAccessToken',
  async (): Promise<RefreshResult> => {
    const stored = await loadStoredTokens();
    const result = await refresh(stored.refreshToken);
    await saveStoredTokens({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
    return result;
  },
);

/**
 * POST /v1/auth/logout -> revokes server session, wipes SecureStore, and resets all Redux slices.
 */
export const logoutUser = createAsyncThunk('auth/logout', async (_, { dispatch }) => {
  try {
    const stored = await loadStoredTokens();
    await logout(stored.refreshToken);
  } catch {
    // Always clear local session even if network/server logout fails.
  }
  await clearStoredTokens();
  dispatch(sessionEnded());
});

/**
 * POST /v1/auth/forgot-password
 */
export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async (payload: ForgotPasswordRequest): Promise<ForgotPasswordResult> =>
    requestPasswordReset(payload),
);

/**
 * POST /v1/auth/reset-password
 */
export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async (payload: ResetPasswordRequest): Promise<void> => {
    await resetPassword(payload);
  },
);

/**
 * POST /v1/auth/change-password -> invalidates existing tokens on backend,
 * then signs out locally so the patient logs in cleanly with their new password.
 */
export const changePasswordThunk = createAsyncThunk(
  'auth/changePassword',
  async (payload: ChangePasswordRequest, { dispatch }): Promise<void> => {
    await changePassword(payload);
    await dispatch(logoutUser());
  },
);
