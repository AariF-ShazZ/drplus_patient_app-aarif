import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
import { Pressable, StyleSheet, Text, type TextInput, View } from 'react-native';

import { AuthAlertBanner, AuthScreenLayout } from '@/components/auth';
import { Form, FormSubmitButton, FormTextField } from '@/components/forms';
import { SIGN_IN_CONTENT } from '@/constants/auth-content';
import { mapSignInError, type SignInFormValues, signInSchema } from '@/services/auth';
import { loginUser, useAppDispatch } from '@/store';
import { theme } from '@/theme';

/**
 * DrPlus Patient Sign In Screen (`POST /v1/auth/login`).
 * Powered by the reusable `@/components/forms` library (React Final Form + Yup).
 */
export default function SignInScreen() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams<{
    registered?: string;
    passwordChanged?: string;
    passwordReset?: string;
    returnTo?: string;
  }>();

  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const statusNotice =
    params.registered === '1'
      ? 'Account created successfully. Please sign in to continue.'
      : params.passwordChanged === '1'
        ? 'Password changed. Please sign in with your new password.'
        : params.passwordReset === '1'
          ? 'Password updated. Please sign in with your new password.'
          : undefined;

  async function handleSignIn(values: SignInFormValues) {
    await dispatch(
      loginUser({
        email: values.email,
        password: values.password,
      }),
    ).unwrap();

    if (params.returnTo === 'profile') {
      router.replace('/profile');
    } else {
      router.replace('/');
    }
  }

  return (
    <AuthScreenLayout
      title={SIGN_IN_CONTENT.title}
      description={SIGN_IN_CONTENT.description}
      footerPrompt={SIGN_IN_CONTENT.footerPrompt}
      footerActionLabel={SIGN_IN_CONTENT.footerActionLabel}
      onFooterActionPress={() => router.replace('/(auth)/register')}>
      {statusNotice ? <AuthAlertBanner tone="success" message={statusNotice} /> : null}

      <Form
        schema={signInSchema}
        mapError={mapSignInError}
        errorTitle="Could not sign in"
        onSubmit={handleSignIn}>
        <FormTextField
          name="email"
          icon="mail"
          placeholder={SIGN_IN_CONTENT.emailPlaceholder}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordInputRef.current?.focus()}
        />

        <FormTextField
          name="password"
          inputRef={passwordInputRef}
          icon="lock"
          placeholder={SIGN_IN_CONTENT.passwordPlaceholder}
          isPassword
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
        />

        <View style={styles.forgotRow}>
          <Pressable
            onPress={() => router.push('/(auth)/forgot-password')}
            accessibilityRole="link"
            accessibilityLabel={SIGN_IN_CONTENT.forgotPasswordLabel}
            hitSlop={8}
            style={({ pressed }) => pressed && styles.forgotPressed}>
            <Text style={styles.forgotText}>{SIGN_IN_CONTENT.forgotPasswordLabel}</Text>
          </Pressable>
        </View>

        <FormSubmitButton label={SIGN_IN_CONTENT.submitLabel} />
      </Form>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  forgotRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingVertical: theme.spacing.xxs,
  },
  forgotPressed: {
    opacity: 0.75,
  },
  forgotText: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
});
