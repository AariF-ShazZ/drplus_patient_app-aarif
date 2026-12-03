import type { ComponentRef, Ref } from 'react';
import { useField, useForm, useFormState } from 'react-final-form';
import { StyleSheet, Text, type TextInput, type TextInputProps, View } from 'react-native';

import { AuthCheckbox } from '@/components/auth/AuthCheckbox';
import { AuthPrimaryButton } from '@/components/auth/AuthPrimaryButton';
import { AuthTextField } from '@/components/auth/AuthTextField';
import type { IconName } from '@/components/ui/Icon';
import { theme } from '@/theme';

function getVisibleError(meta: {
  touched?: boolean;
  error?: unknown;
  submitError?: unknown;
  dirtySinceLastSubmit?: boolean;
}): string | undefined {
  if (!meta.touched) return undefined;
  const message =
    typeof meta.error === 'string'
      ? meta.error
      : !meta.dirtySinceLastSubmit && typeof meta.submitError === 'string'
        ? meta.submitError
        : undefined;
  return message;
}

export interface FormTextFieldProps
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'style' | 'placeholderTextColor'> {
  /** Key matching the Yup schema property. */
  name: string;
  /** Optional visible field label above the input (also used for accessibility). */
  label?: string;
  /** Shows a red `*` beside `label`. */
  required?: boolean;
  /** Optional leading icon from DrPlus shared Icon set. */
  icon?: IconName;
  /** Enables password masking with eye/eye-off toggle. */
  isPassword?: boolean;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
}

/**
 * Reusable text/email/phone/password input wired to React Final Form.
 */
export function FormTextField({
  name,
  label,
  required = false,
  icon,
  isPassword = false,
  inputRef,
  placeholder,
  ...rest
}: FormTextFieldProps) {
  const { input, meta } = useField<string>(name, {
    parse: (value) => (value === undefined ? '' : value),
  });
  const { submitting } = useFormState({ subscription: { submitting: true } });
  const error = getVisibleError(meta);

  return (
    <View style={styles.fieldGroup}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.requiredMark}> *</Text> : null}
        </Text>
      ) : null}

      <AuthTextField
        inputRef={inputRef}
        icon={icon}
        accessibilityLabel={label ?? placeholder ?? name}
        placeholder={placeholder}
        isPassword={isPassword}
        value={input.value ?? ''}
        onChangeText={input.onChange}
        onBlur={() => input.onBlur()}
        onFocus={() => input.onFocus()}
        editable={!submitting && rest.editable !== false}
        error={error}
        {...rest}
      />
    </View>
  );
}

export interface FormCheckboxFieldProps {
  /** Key matching the boolean Yup schema property. */
  name: string;
  label: string;
  required?: boolean;
}

/**
 * Reusable boolean checkbox wired to React Final Form.
 */
export function FormCheckboxField({ name, label, required = false }: FormCheckboxFieldProps) {
  const { input, meta } = useField<boolean>(name, { type: 'checkbox' });
  const error = getVisibleError(meta);

  return (
    <AuthCheckbox
      checked={Boolean(input.checked ?? input.value)}
      onChange={(next) => {
        input.onChange(next);
        input.onBlur();
      }}
      label={label}
      required={required}
      error={error}
    />
  );
}

export interface FormSubmitButtonProps {
  label: string;
  disabled?: boolean;
}

/**
 * Full-width DrPlus primary submit button that automatically submits the enclosing `<Form>`
 * and shows a loading indicator while submitting.
 */
export function FormSubmitButton({ label, disabled = false }: FormSubmitButtonProps) {
  const form = useForm();
  const { submitting } = useFormState({ subscription: { submitting: true } });

  return (
    <AuthPrimaryButton
      label={label}
      loading={submitting}
      disabled={disabled}
      onPress={() => {
        void form.submit();
      }}
    />
  );
}

const styles = StyleSheet.create({
  fieldGroup: {
    gap: theme.spacing.xs,
  },
  label: {
    ...theme.typography.variants.label,
    color: theme.colors.textPrimary,
  },
  requiredMark: {
    color: theme.colors.error,
  },
});
