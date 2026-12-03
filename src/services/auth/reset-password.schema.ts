import {
  type InferType,
  mustEqualField,
  object,
  requiredText,
  strongPassword,
} from '@/components/forms';

/**
 * Yup validation schema for Reset Password (`POST /v1/auth/reset-password`).
 */
export const resetPasswordSchema = object({
  token: requiredText('Reset code', { min: 20, max: 2048 }),
  newPassword: strongPassword('New password'),
  confirmNewPassword: mustEqualField('newPassword', 'Passwords do not match.'),
});

export type ResetPasswordFormValues = InferType<typeof resetPasswordSchema>;
