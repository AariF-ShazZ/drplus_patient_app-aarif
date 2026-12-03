import { type ComponentRef, type Ref, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { theme } from '@/theme';

export interface AuthTextFieldProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  icon?: IconName;
  accessibilityLabel: string;
  /** Renders password visibility eye toggle when true. */
  isPassword?: boolean;
  /** Validation or backend field error message. */
  error?: string | undefined;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
}

/**
 * Reusable themed text input for DrPlus authentication screens.
 * Supports leading vector icon, soft tinted focus highlight, field-level error message,
 * and show/hide password toggle.
 */
export function AuthTextField({
  icon,
  accessibilityLabel,
  isPassword = false,
  error,
  inputRef,
  onFocus,
  onBlur,
  ...inputProps
}: AuthTextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const hasError = Boolean(error);

  const iconColor = hasError
    ? theme.colors.error
    : isFocused
      ? theme.colors.primary
      : theme.colors.textSecondary;

  return (
    <View style={styles.fieldWrapper}>
      <View
        style={[
          styles.container,
          isFocused && styles.containerFocused,
          hasError && styles.containerError,
        ]}>
        {icon ? (
          <View style={styles.leadingIcon}>
            <Icon name={icon} size={18} color={iconColor} />
          </View>
        ) : null}

        <TextInput
          ref={inputRef}
          accessibilityLabel={accessibilityLabel}
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={isPassword && !isPasswordVisible}
          autoCorrect={false}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={styles.input}
          {...inputProps}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            hitSlop={6}
            style={({ pressed }) => [styles.eyeButton, pressed && styles.eyeButtonPressed]}>
            <Icon
              name={isPasswordVisible ? 'eye-off' : 'eye'}
              size={20}
              color={theme.colors.primary}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrapper: {
    gap: theme.spacing.xs,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: theme.layout.inputHeight,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.sm,
    gap: theme.spacing.md,
  },
  containerFocused: {
    backgroundColor: theme.colors.primarySoft,
    borderWidth: theme.layout.borderWidthFocus,
    borderColor: theme.colors.borderFocus,
  },
  containerError: {
    backgroundColor: theme.colors.errorLight,
    borderWidth: theme.layout.borderWidthFocus,
    borderColor: theme.colors.error,
  },
  leadingIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minHeight: theme.layout.inputHeight,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textPrimary,
    paddingVertical: theme.spacing.sm,
  },
  eyeButton: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeButtonPressed: {
    backgroundColor: theme.colors.primaryLight,
  },
  errorText: {
    ...theme.typography.variants.caption,
    color: theme.colors.error,
    paddingHorizontal: theme.spacing.xs,
  },
});
