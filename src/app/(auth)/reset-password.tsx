import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
import type { TextInput } from 'react-native';

import { AuthScreenLayout } from '@/components/auth';
import { Form, FormSubmitButton, FormTextField } from '@/components/forms';
import {
  mapResetPasswordError,
  type ResetPasswordFormValues,
  resetPasswordSchema,
} from '@/services/auth';
import { resetPasswordThunk, useAppDispatch } from '@/store';

/**
 * DrPlus Reset Password Screen (`POST /v1/auth/reset-password`).
 * Powered by `@/components/forms` (React Final Form + Yup).
 */
export default function ResetPasswordScreen() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{ token?: string }>();

  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function handleReset(values: ResetPasswordFormValues) {
    await dispatch(
      resetPasswordThunk({
        token: values.token,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      }),
    ).unwrap();

    router.replace({
      pathname: '/(auth)/sign-in',
      params: { passwordReset: '1' },
    });
  }

  return (
    <AuthScreenLayout
      title="Reset Password"
      description="Paste the reset code from your email and choose a new password"
      footerPrompt="Back to"
      footerActionLabel="Sign In"
      onFooterActionPress={() => router.replace('/(auth)/sign-in')}>
      <Form
        schema={resetPasswordSchema}
        initialValues={{ token: params.token ?? '' }}
        mapError={mapResetPasswordError}
        errorTitle="Could not update the password"
        onSubmit={handleReset}>
        <FormTextField
          name="token"
          icon="shield"
          placeholder="Reset Code"
          autoCapitalize="none"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />

        <FormTextField
          name="newPassword"
          inputRef={passwordRef}
          icon="lock"
          placeholder="New Password"
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => confirmRef.current?.focus()}
        />

        <FormTextField
          name="confirmNewPassword"
          inputRef={confirmRef}
          icon="lock"
          placeholder="Confirm Password"
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
        />

        <FormSubmitButton label="Update Password" />
      </Form>
    </AuthScreenLayout>
  );
}
