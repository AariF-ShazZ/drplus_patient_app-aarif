import { apiCall, type ApiCallOptions } from '@/services/api/apiCall';
import { isApiError } from '@/services/api/errors';
import { expectRecord, expectString, invalidResponse, isRecord } from '@/services/api/parse';

import type {
  AuthCredentials,
  AuthSession,
  AuthUserDto,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ForgotPasswordResult,
  LoginResult,
  PatientProfile,
  RefreshResult,
  RegisterRequest,
  ResetPasswordRequest,
} from './auth.types';

/**
 * Auth endpoint paths relative to `EXPO_PUBLIC_API_BASE_URL` (`http://localhost:5000/api`).
 * Mirrors `doctorplus-aarif/src/features/auth/api/auth.api.ts`.
 */
export const AUTH_ROOT = '/v1/auth';
export const ME_PATH = `${AUTH_ROOT}/me`;
export const LOGIN_PATH = `${AUTH_ROOT}/login`;
export const REGISTER_PATH = `${AUTH_ROOT}/register`;
export const LOGOUT_PATH = `${AUTH_ROOT}/logout`;
export const REFRESH_PATH = `${AUTH_ROOT}/refresh`;
export const FORGOT_PASSWORD_PATH = `${AUTH_ROOT}/forgot-password`;
export const RESET_PASSWORD_PATH = `${AUTH_ROOT}/reset-password`;
export const CHANGE_PASSWORD_PATH = `${AUTH_ROOT}/change-password`;

function parseUser(value: unknown): AuthUserDto {
  const record = expectRecord(value);
  const displayName =
    typeof record.fullName === 'string'
      ? record.fullName
      : typeof record.displayName === 'string'
        ? record.displayName
        : invalidResponse();
  return {
    id: expectString(record.id ?? record._id),
    displayName,
  };
}

function sessionFromUser(user: AuthUserDto): AuthSession {
  return { user, permissions: [] };
}

/**
 * Current session via `GET /v1/auth/me`, or `null` when signed out (`401` / `404`).
 */
export async function getSession(options?: ApiCallOptions): Promise<AuthSession | null> {
  try {
    const data = await apiCall<unknown>('GET', ME_PATH, undefined, options);
    const payload = expectRecord(data);
    const userValue = isRecord(payload.user) ? payload.user : payload;
    return sessionFromUser(parseUser(userValue));
  } catch (error) {
    if (isApiError(error) && (error.kind === 'unauthorized' || error.kind === 'not-found')) {
      return null;
    }
    throw error;
  }
}

export async function login(
  credentials: AuthCredentials,
  options?: ApiCallOptions,
): Promise<LoginResult> {
  const data = await apiCall<unknown>(
    'POST',
    LOGIN_PATH,
    {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    },
    options,
  );
  const payload = expectRecord(data);
  const session = sessionFromUser(parseUser(payload.user));
  return {
    ...session,
    accessToken: expectString(payload.accessToken),
    refreshToken: typeof payload.refreshToken === 'string' ? payload.refreshToken : undefined,
  };
}

export async function register(
  body: RegisterRequest,
  options?: ApiCallOptions,
): Promise<AuthUserDto> {
  const data = await apiCall<unknown>(
    'POST',
    REGISTER_PATH,
    {
      fullName: body.fullName.trim(),
      email: body.email.trim().toLowerCase(),
      mobileNumber: body.mobileNumber.trim().replace(/[\s()-]/g, ''),
      password: body.password,
    },
    options,
  );
  const payload = expectRecord(data);
  return parseUser(payload.user);
}

export async function logout(
  refreshToken?: string | null,
  options?: ApiCallOptions,
): Promise<void> {
  const body = refreshToken ? { refreshToken } : undefined;
  await apiCall<undefined>('POST', LOGOUT_PATH, body, options);
}

/**
 * Refreshes the access token using either the HttpOnly cookie (`withCredentials: true`)
 * or an encrypted mobile `refreshToken` when `EXPOSE_REFRESH_TOKEN_IN_RESPONSE` is enabled.
 */
export async function refresh(
  refreshToken?: string | null,
  options?: ApiCallOptions,
): Promise<RefreshResult> {
  const body = refreshToken ? { refreshToken } : undefined;
  const data = await apiCall<unknown>('POST', REFRESH_PATH, body, options);
  const payload = expectRecord(data);
  return {
    accessToken: expectString(payload.accessToken),
    refreshToken: typeof payload.refreshToken === 'string' ? payload.refreshToken : undefined,
  };
}

export async function requestPasswordReset(
  body: ForgotPasswordRequest,
  options?: ApiCallOptions,
): Promise<ForgotPasswordResult> {
  const data = await apiCall<unknown>(
    'POST',
    FORGOT_PASSWORD_PATH,
    { email: body.email.trim().toLowerCase() },
    options,
  );
  if (isRecord(data) && typeof data.resetToken === 'string') {
    return { resetToken: data.resetToken };
  }
  return {};
}

export async function resetPassword(
  body: ResetPasswordRequest,
  options?: ApiCallOptions,
): Promise<void> {
  await apiCall<undefined>(
    'POST',
    RESET_PASSWORD_PATH,
    {
      token: body.token.trim(),
      newPassword: body.newPassword,
      confirmNewPassword: body.confirmNewPassword,
    },
    options,
  );
}

export async function changePassword(
  body: ChangePasswordRequest,
  options?: ApiCallOptions,
): Promise<void> {
  await apiCall<undefined>('POST', CHANGE_PASSWORD_PATH, body, options);
}

/**
 * Full patient details for the Profile screen from `GET /v1/auth/me`.
 */
export async function getProfile(options?: ApiCallOptions): Promise<PatientProfile> {
  const data = await apiCall<unknown>('GET', ME_PATH, undefined, options);
  const payload = expectRecord(data);
  const record = isRecord(payload.user) ? payload.user : payload;
  const sessionUser = parseUser(record);
  const email = typeof record.email === 'string' && record.email !== '' ? record.email : undefined;
  const mobileNumber =
    typeof record.mobileNumber === 'string' && record.mobileNumber !== ''
      ? record.mobileNumber
      : undefined;
  return {
    id: sessionUser.id,
    displayName: sessionUser.displayName,
    email,
    mobileNumber,
    verified: record.status === 'ACTIVE',
  };
}
