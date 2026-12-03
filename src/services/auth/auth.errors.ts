import { describeApiError } from '@/services/api/error-messages';
import { normalizeError } from '@/services/api/errors';
import type { FieldErrors } from '@/services/api/types';

import { AUTH_ERROR_MESSAGES } from './auth.messages';

export interface MappedFormError {
  readonly form?: string | undefined;
  readonly fields?: FieldErrors | undefined;
}

export function mapSignInError(error: unknown): MappedFormError {
  const apiError = normalizeError(error);
  if (apiError.code === 'INVALID_CREDENTIALS' || apiError.kind === 'unauthorized') {
    return { form: AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS };
  }
  return {
    form: describeApiError(apiError, { codes: AUTH_ERROR_MESSAGES }),
    fields: apiError.fieldErrors,
  };
}

export function mapRegisterError(error: unknown): MappedFormError {
  const apiError = normalizeError(error);
  if (apiError.code === 'EMAIL_IN_USE') {
    return { fields: { email: AUTH_ERROR_MESSAGES.EMAIL_IN_USE } };
  }
  if (apiError.code === 'MOBILE_IN_USE') {
    return { fields: { mobileNumber: AUTH_ERROR_MESSAGES.MOBILE_IN_USE } };
  }
  if (apiError.kind === 'conflict') {
    return { form: AUTH_ERROR_MESSAGES.ACCOUNT_EXISTS };
  }
  return {
    form: apiError.fieldErrors
      ? undefined
      : describeApiError(apiError, { codes: AUTH_ERROR_MESSAGES }),
    fields: apiError.fieldErrors,
  };
}

export function mapChangePasswordError(error: unknown): MappedFormError {
  const apiError = normalizeError(error);
  if (apiError.code === 'INVALID_CURRENT_PASSWORD') {
    return { fields: { currentPassword: AUTH_ERROR_MESSAGES.INVALID_CURRENT_PASSWORD } };
  }
  return {
    form: apiError.fieldErrors
      ? undefined
      : describeApiError(apiError, { codes: AUTH_ERROR_MESSAGES }),
    fields: apiError.fieldErrors,
  };
}

export function mapResetPasswordError(error: unknown): MappedFormError {
  const apiError = normalizeError(error);
  if (apiError.code === 'INVALID_RESET_TOKEN') {
    return { fields: { token: AUTH_ERROR_MESSAGES.INVALID_RESET_TOKEN } };
  }
  return {
    form: apiError.fieldErrors
      ? undefined
      : describeApiError(apiError, { codes: AUTH_ERROR_MESSAGES }),
    fields: apiError.fieldErrors,
  };
}
