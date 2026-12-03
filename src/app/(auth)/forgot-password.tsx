import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthAlertBanner, AuthPrimaryButton, AuthScreenLayout } from '@/components/auth';
import { Form, FormSubmitButton, FormTextField } from '@/components/forms';
import { type ForgotPasswordFormValues, forgotPasswordSchema } from '@/services/auth';
import { forgotPasswordThunk, useAppDispatch } from '@/store';
import { theme } from '@/theme';

/**
 * DrPlus Forgot Password Screen (`POST /v1/auth/forgot-password`).
 * Powered by `@/components/forms` (React Final Form + Yup).
 */
export default function ForgotPasswordScreen() {
  const dispatch = useAppDispatch();
  const [sent, setSent] = useState(false);
  const [devResetToken, setDevResetToken] = useState<string | undefined>(undefined);

  async function handleSubmit(values: ForgotPasswordFormValues) {
    const result = await dispatch(forgotPasswordThunk({ email: values.email })).unwrap();
    setDevResetToken(result.resetToken);
    setSent(true);
  }

  return (
    <AuthScreenLayout
      title="Forgot Password"
      description="Enter your registered email to receive password reset instructions"
      footerPrompt="Remember your password?"
      footerActionLabel="Sign In"
      onFooterActionPress={() => router.replace('/(auth)/sign-in')}>
      {sent ? (
        <View style={styles.sentStack}>
          <AuthAlertBanner
            tone="info"
            title="Check your email"
            message="If an account exists for that address, we sent instructions. Check your spam folder."
          />

          <AuthPrimaryButton
            label="Enter Reset Code"
            onPress={() =>
              router.push({
                pathname: '/(auth)/reset-password',
                ...(devResetToken ? { params: { token: devResetToken } } : {}),
              })
            }
          />
        </View>
      ) : (
        <Form
          schema={forgotPasswordSchema}
          errorTitle="Could not send instructions"
          onSubmit={handleSubmit}>
          <FormTextField
            name="email"
            icon="mail"
            placeholder="Email Address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="done"
          />

          <FormSubmitButton label="Send Instructions" />

          <View style={styles.codeLinkRow}>
            <Pressable
              onPress={() => router.push('/(auth)/reset-password')}
              accessibilityRole="link"
              hitSlop={8}>
              <Text style={styles.codeLinkText}>Already have a reset code?</Text>
            </Pressable>
          </View>
        </Form>
      )}
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  sentStack: {
    gap: theme.spacing.md,
  },
  codeLinkRow: {
    alignItems: 'center',
    paddingTop: theme.spacing.xs,
  },
  codeLinkText: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
});
