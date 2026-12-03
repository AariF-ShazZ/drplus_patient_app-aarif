import { emailAddress, type InferType, object, requiredText } from '@/components/forms';

/**
 * Yup validation schema for Patient Sign In (`POST /v1/auth/login`).
 */
export const signInSchema = object({
  email: emailAddress(),
  password: requiredText('Password', { max: 72 }),
});

export type SignInFormValues = InferType<typeof signInSchema>;
