/**
 * Wire types for patient authentication — aligned with `doctorplus-aarif` and `drplus_backend_services`.
 */

export interface AuthCredentials {
  readonly email: string;
  readonly password: string;
}

export interface RegisterRequest {
  readonly fullName: string;
  readonly email: string;
  readonly mobileNumber: string;
  readonly password: string;
}

export interface AuthUserDto {
  readonly id: string;
  readonly displayName: string;
}

export interface PatientProfile {
  readonly id: string;
  readonly displayName: string;
  readonly email: string | undefined;
  readonly mobileNumber: string | undefined;
  readonly verified: boolean;
}

export interface AuthSession {
  readonly user: AuthUserDto;
  readonly permissions: readonly string[];
}

export interface LoginResult extends AuthSession {
  readonly accessToken: string;
  readonly refreshToken?: string | undefined;
}

export interface RefreshResult {
  readonly accessToken: string;
  readonly refreshToken?: string | undefined;
}

export interface ForgotPasswordRequest {
  readonly email: string;
}

export interface ForgotPasswordResult {
  /** Present only in local development when `EXPOSE_RESET_TOKEN_IN_DEV` is enabled on backend. */
  readonly resetToken?: string | undefined;
}

export interface ResetPasswordRequest {
  readonly token: string;
  readonly newPassword: string;
  readonly confirmNewPassword: string;
}

export interface ChangePasswordRequest {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmNewPassword: string;
}
