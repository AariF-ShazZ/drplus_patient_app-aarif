import {
  type InferType,
  mustEqualField,
  object,
  ref,
  requiredText,
  strongPassword,
} from '@/components/forms';

/**
 * Yup validation schema for Change Password (`POST /v1/auth/change-password`).
 */
export const changePasswordSchema = object({
  currentPassword: requiredText('Current password', { max: 72 }),
  newPassword: strongPassword('New password').notOneOf(
    [ref('currentPassword')],
    'New password must be different from the current password.',
  ),
  confirmNewPassword: mustEqualField('newPassword', 'Passwords do not match.'),
});

export type ChangePasswordFormValues = InferType<typeof changePasswordSchema>;
