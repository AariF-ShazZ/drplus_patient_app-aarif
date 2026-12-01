/**
 * Exact copy, placeholders, and action labels adapted from the DrPlus patient website
 * (`doctorplus-aarif/src/features/auth/pages/SignInPage.tsx`, `RegisterPage.tsx`,
 * `SignInForm.tsx`, and `RegisterForm.tsx`).
 */

export const SIGN_IN_CONTENT = {
  title: 'Sign In',
  description: 'Enter your details to continue',
  emailPlaceholder: 'Email Address',
  passwordPlaceholder: 'Password',
  forgotPasswordLabel: 'Forgot password?',
  submitLabel: 'Sign In',
  footerPrompt: "Don't have an account?",
  footerActionLabel: 'Register',
} as const;

export const REGISTER_CONTENT = {
  title: 'Create Account',
  description: 'Fill in the details to get started',
  fullNamePlaceholder: 'Full Name',
  emailPlaceholder: 'Email Address',
  phonePlaceholder: 'Phone Number',
  passwordPlaceholder: 'Password',
  confirmPasswordPlaceholder: 'Confirm Password',
  termsLabel: 'I agree to the Terms & Conditions and Privacy Policy',
  submitLabel: 'Register',
  footerPrompt: 'Already have an account?',
  footerActionLabel: 'Sign In',
} as const;
