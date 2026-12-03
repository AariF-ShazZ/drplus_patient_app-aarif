import { router } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
import type { TextInput } from 'react-native';

import { AuthScreenLayout } from '@/components/auth';
import {
  Form,
  FormCheckboxField,
  FormSubmitButton,
  FormTextField,
} from '@/components/forms';
import { REGISTER_CONTENT } from '@/constants/auth-content';
import {
  mapRegisterError,
  type RegisterFormValues,
  registerSchema,
} from '@/services/auth';
import { registerUser, useAppDispatch } from '@/store';

/**
 * DrPlus Patient Registration Screen (`POST /v1/auth/register`).
 * Powered by the reusable `@/components/forms` library (React Final Form + Yup).
 */
export default function RegisterScreen() {
  const dispatch = useAppDispatch();

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function handleRegister(values: RegisterFormValues) {
    await dispatch(
      registerUser({
        fullName: values.fullName,
        email: values.email,
        mobileNumber: values.mobileNumber,
        password: values.password,
      }),
    ).unwrap();

    router.replace({
      pathname: '/(auth)/sign-in',
      params: { registered: '1' },
    });
  }

  return (
    <AuthScreenLayout
      title={REGISTER_CONTENT.title}
      description={REGISTER_CONTENT.description}
      footerPrompt={REGISTER_CONTENT.footerPrompt}
      footerActionLabel={REGISTER_CONTENT.footerActionLabel}
      onFooterActionPress={() => router.replace('/(auth)/sign-in')}>
      <Form
        schema={registerSchema}
        mapError={mapRegisterError}
        errorTitle="Could not create the account"
        onSubmit={handleRegister}>
        <FormTextField
          name="fullName"
          icon="user"
          placeholder={REGISTER_CONTENT.fullNamePlaceholder}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => emailRef.current?.focus()}
        />

        <FormTextField
          name="email"
          inputRef={emailRef}
          icon="mail"
          placeholder={REGISTER_CONTENT.emailPlaceholder}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => phoneRef.current?.focus()}
        />

        <FormTextField
          name="mobileNumber"
          inputRef={phoneRef}
          icon="phone"
          placeholder={REGISTER_CONTENT.phonePlaceholder}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />

        <FormTextField
          name="password"
          inputRef={passwordRef}
          icon="lock"
          placeholder={REGISTER_CONTENT.passwordPlaceholder}
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => confirmPasswordRef.current?.focus()}
        />

        <FormTextField
          name="confirmPassword"
          inputRef={confirmPasswordRef}
          icon="lock"
          placeholder={REGISTER_CONTENT.confirmPasswordPlaceholder}
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
        />

        <FormCheckboxField
          name="acceptedTerms"
          label={REGISTER_CONTENT.termsLabel}
          required
        />

        <FormSubmitButton label={REGISTER_CONTENT.submitLabel} />
      </Form>
    </AuthScreenLayout>
  );
}
