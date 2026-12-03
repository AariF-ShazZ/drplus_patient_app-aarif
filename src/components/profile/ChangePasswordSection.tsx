import { router } from 'expo-router';
import { type ComponentRef, useRef } from 'react';
import { StyleSheet, Text, type TextInput, View } from 'react-native';

import { Form, FormSubmitButton, FormTextField } from '@/components/forms';
import { Icon } from '@/components/ui/Icon';
import { CHANGE_PASSWORD_COPY } from '@/constants/profile-content';
import {
  type ChangePasswordFormValues,
  changePasswordSchema,
  mapChangePasswordError,
} from '@/services/auth';
import { changePasswordThunk, useAppDispatch } from '@/store';
import { theme } from '@/theme';

import { AccountBreadcrumbs } from './AccountSharedPrimitives';

/**
 * DrPlus Change Password Section (`POST /v1/auth/change-password`).
 * Powered by `@/components/forms` (React Final Form + Yup).
 * On success, ends the invalidated session and redirects to Sign In.
 */
export function ChangePasswordSection() {
  const dispatch = useAppDispatch();

  const newPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function handleSavePassword(values: ChangePasswordFormValues) {
    await dispatch(
      changePasswordThunk({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      }),
    ).unwrap();

    router.replace({
      pathname: '/(auth)/sign-in',
      params: { passwordChanged: '1' },
    });
  }

  return (
    <View style={styles.section}>
      <AccountBreadcrumbs current="Change Password" />

      <View style={styles.titleGroup}>
        <Text style={styles.pageTitle}>{CHANGE_PASSWORD_COPY.pageTitle}</Text>
        <Text style={styles.pageSubtitle}>{CHANGE_PASSWORD_COPY.pageSubtitle}</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.cardTitleRow}>
          <Icon name="lock" size={18} color={theme.colors.primary} />
          <Text style={styles.cardTitle}>{CHANGE_PASSWORD_COPY.cardTitle}</Text>
        </View>

        <Form
          schema={changePasswordSchema}
          mapError={mapChangePasswordError}
          errorTitle="Could not change the password"
          onSubmit={handleSavePassword}>
          <FormTextField
            name="currentPassword"
            label={CHANGE_PASSWORD_COPY.currentPasswordLabel}
            required
            isPassword
            autoCapitalize="none"
            autoComplete="password"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => newPasswordRef.current?.focus()}
          />

          <FormTextField
            name="newPassword"
            inputRef={newPasswordRef}
            label={CHANGE_PASSWORD_COPY.newPasswordLabel}
            required
            isPassword
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => confirmPasswordRef.current?.focus()}
          />

          <FormTextField
            name="confirmNewPassword"
            inputRef={confirmPasswordRef}
            label={CHANGE_PASSWORD_COPY.confirmPasswordLabel}
            required
            isPassword
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="done"
          />

          <FormSubmitButton label={CHANGE_PASSWORD_COPY.submitLabel} />
        </Form>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: theme.spacing.lg,
  },
  titleGroup: {
    gap: theme.spacing.xxs,
  },
  pageTitle: {
    ...theme.typography.variants.screenTitle,
    color: theme.colors.textPrimary,
  },
  pageSubtitle: {
    ...theme.typography.variants.bodySecondary,
    color: theme.colors.textSecondary,
  },
  card: {
    maxWidth: 560,
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.xl,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.borderLight,
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    ...theme.shadows.card,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  cardTitle: {
    ...theme.typography.variants.cardTitle,
    color: theme.colors.textPrimary,
  },
});
