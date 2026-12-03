import {
  emailAddress,
  type InferType,
  mobileNumber,
  mustBeTrue,
  mustEqualField,
  object,
  requiredText,
  strongPassword,
} from '@/components/forms';

const FULL_NAME_PATTERN = /^[\p{L}\s.'-]+$/u;

/**
 * Yup validation schema for Patient Registration (`POST /v1/auth/register`).
 * `confirmPassword` and `acceptedTerms` stay on the client form and are never sent to the API.
 */
export const registerSchema = object({
  fullName: requiredText('Full name', { min: 2, max: 100 }).matches(
    FULL_NAME_PATTERN,
    'Full name may contain letters, spaces, apostrophes, dots and hyphens only.',
  ),
  email: emailAddress(),
  mobileNumber: mobileNumber(),
  password: strongPassword('Password'),
  confirmPassword: mustEqualField('password', 'Passwords do not match.'),
  acceptedTerms: mustBeTrue('Confirm that you agree before creating an account.'),
});

export type RegisterFormValues = InferType<typeof registerSchema>;
