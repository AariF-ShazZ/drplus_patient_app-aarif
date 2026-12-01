import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, type TextInput, View } from 'react-native';

import { AuthPrimaryButton, AuthScreenLayout, AuthTextField } from '@/components/auth';
import { SIGN_IN_CONTENT } from '@/constants/auth-content';
import { theme } from '@/theme';

/**
 * DrPlus Patient Sign In Screen (UI stage — API & session wiring will be added next).
 */
export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  return (
    <AuthScreenLayout
      title={SIGN_IN_CONTENT.title}
      description={SIGN_IN_CONTENT.description}
      footerPrompt={SIGN_IN_CONTENT.footerPrompt}
      footerActionLabel={SIGN_IN_CONTENT.footerActionLabel}
      onFooterActionPress={() => router.replace('/(auth)/register')}>
      <AuthTextField
        icon="mail"
        accessibilityLabel="Email address"
        placeholder={SIGN_IN_CONTENT.emailPlaceholder}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordInputRef.current?.focus()}
      />

      <AuthTextField
        inputRef={passwordInputRef}
        icon="lock"
        accessibilityLabel="Password"
        placeholder={SIGN_IN_CONTENT.passwordPlaceholder}
        value={password}
        onChangeText={setPassword}
        isPassword
        autoCapitalize="none"
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
      />

      <View style={styles.forgotRow}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={SIGN_IN_CONTENT.forgotPasswordLabel}
          hitSlop={8}
          style={({ pressed }) => pressed && styles.forgotPressed}>
          <Text style={styles.forgotText}>{SIGN_IN_CONTENT.forgotPasswordLabel}</Text>
        </Pressable>
      </View>

      <AuthPrimaryButton label={SIGN_IN_CONTENT.submitLabel} />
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
