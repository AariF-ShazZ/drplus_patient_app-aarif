import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import type { TextInput } from 'react-native';

import {
  AuthCheckbox,
  AuthPrimaryButton,
  AuthScreenLayout,
  AuthTextField,
} from '@/components/auth';
import { REGISTER_CONTENT } from '@/constants/auth-content';

/**
 * DrPlus Patient Registration Screen (UI stage — API & validation wiring will be added next).
 */
export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);

  return (
    <AuthScreenLayout
      title={REGISTER_CONTENT.title}
      description={REGISTER_CONTENT.description}
      footerPrompt={REGISTER_CONTENT.footerPrompt}
      footerActionLabel={REGISTER_CONTENT.footerActionLabel}
      onFooterActionPress={() => router.replace('/(auth)/sign-in')}>
      <AuthTextField
        icon="user"
        accessibilityLabel="Full name"
        placeholder={REGISTER_CONTENT.fullNamePlaceholder}
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => emailRef.current?.focus()}
      />

      <AuthTextField
        inputRef={emailRef}
        icon="mail"
        accessibilityLabel="Email address"
        placeholder={REGISTER_CONTENT.emailPlaceholder}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => phoneRef.current?.focus()}
      />

      <AuthTextField
        inputRef={phoneRef}
        icon="phone"
        accessibilityLabel="Phone number"
        placeholder={REGISTER_CONTENT.phonePlaceholder}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
      />

      <AuthTextField
        inputRef={passwordRef}
        icon="lock"
        accessibilityLabel="Password"
        placeholder={REGISTER_CONTENT.passwordPlaceholder}
        value={password}
        onChangeText={setPassword}
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
      />

      <AuthTextField
        inputRef={confirmPasswordRef}
        icon="lock"
        accessibilityLabel="Confirm password"
        placeholder={REGISTER_CONTENT.confirmPasswordPlaceholder}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        isPassword
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
      />

      <AuthCheckbox
        checked={acceptedTerms}
        onChange={setAcceptedTerms}
        label={REGISTER_CONTENT.termsLabel}
        required
      />

      <AuthPrimaryButton label={REGISTER_CONTENT.submitLabel} />
    </AuthScreenLayout>
  );
}
