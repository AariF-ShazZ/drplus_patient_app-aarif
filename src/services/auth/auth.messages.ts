export const AUTH_ERROR_MESSAGES = {
  EMAIL_IN_USE: 'This email address is already registered. Use a different one, or sign in.',
  MOBILE_IN_USE: 'This mobile number is already registered. Use a different one, or sign in.',
  ACCOUNT_EXISTS: 'An account with this email or mobile number already exists.',
  INVALID_CREDENTIALS: 'Email or password is not correct.',
  INVALID_CURRENT_PASSWORD: 'Current password is not correct.',
  INVALID_RESET_TOKEN: 'This reset code is not valid or has expired. Request a new one.',
} as const;
