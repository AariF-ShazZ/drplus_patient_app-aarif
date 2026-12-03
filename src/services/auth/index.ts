export {
  AUTH_ROOT,
  CHANGE_PASSWORD_PATH,
  changePassword,
  FORGOT_PASSWORD_PATH,
  getProfile,
  getSession,
  login,
  LOGIN_PATH,
  logout,
  LOGOUT_PATH,
  ME_PATH,
  refresh,
  REFRESH_PATH,
  register,
  REGISTER_PATH,
  requestPasswordReset,
  RESET_PASSWORD_PATH,
  resetPassword,
} from './auth.api';

export {
  mapChangePasswordError,
  type MappedFormError,
  mapRegisterError,
  mapResetPasswordError,
  mapSignInError,
} from './auth.errors';

export { AUTH_ERROR_MESSAGES } from './auth.messages';

export type {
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

export { type ChangePasswordFormValues, changePasswordSchema } from './change-password.schema';
export { type ForgotPasswordFormValues, forgotPasswordSchema } from './forgot-password.schema';
export { type RegisterFormValues, registerSchema } from './register.schema';
export { type ResetPasswordFormValues, resetPasswordSchema } from './reset-password.schema';
export { type SignInFormValues, signInSchema } from './sign-in.schema';
