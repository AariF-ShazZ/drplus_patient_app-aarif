import { emailAddress, type InferType, object } from '@/components/forms';

/**
 * Yup validation schema for Forgot Password (`POST /v1/auth/forgot-password`).
 */
export const forgotPasswordSchema = object({
  email: emailAddress(),
});

export type ForgotPasswordFormValues = InferType<typeof forgotPasswordSchema>;
