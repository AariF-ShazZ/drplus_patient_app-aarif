import { FORM_ERROR, type SubmissionErrors } from 'final-form';
import { type ReactNode, useMemo } from 'react';
import { Form as FinalForm } from 'react-final-form';
import { StyleSheet, View } from 'react-native';

import { AuthAlertBanner } from '@/components/auth/AuthAlertBanner';
import { describeApiError } from '@/services/api/error-messages';
import type { FieldErrors } from '@/services/api/types';
import { theme } from '@/theme';

import {
  type AnyObjectSchema,
  createYupValidator,
  type InferType,
  parseFormValues,
} from './schema';

export interface MappedSubmitError {
  readonly form?: string | undefined;
  readonly fields?: FieldErrors | undefined;
}

export interface FormProps<S extends AnyObjectSchema> {
  /** Yup object schema built using helpers from `@/components/forms`. */
  schema: S;
  /** Called with validated, trimmed, typed values. Throw an error (e.g. from Redux `.unwrap()`) to show alerts. */
  onSubmit: (values: InferType<S>) => Promise<void> | void;
  /** Optional initial values for editing forms. */
  initialValues?: Partial<Record<string, unknown>>;
  /** Optional feature-specific error mapper (e.g. `mapSignInError`, `mapRegisterError`). */
  mapError?: (error: unknown) => MappedSubmitError;
  /** Heading for the top form-level error alert banner. */
  errorTitle?: string;
  children: ReactNode;
}

/**
 * Single reusable `<Form>` wrapper combining React Final Form + Yup + DrPlus error banners.
 * Components never import `react-final-form` or `final-form` directly.
 */
export function Form<S extends AnyObjectSchema>({
  schema,
  onSubmit,
  initialValues,
  mapError,
  errorTitle = 'Please check and try again',
  children,
}: FormProps<S>) {
  const validate = useMemo(() => createYupValidator(schema), [schema]);

  async function handleSubmit(
    rawValues: Record<string, unknown>,
  ): Promise<SubmissionErrors | undefined> {
    try {
      const parsedValues = parseFormValues(schema, rawValues);
      await onSubmit(parsedValues);
      return undefined;
    } catch (error) {
      if (mapError) {
        const mapped = mapError(error);
        const submissionErrors: Record<string, string> = {};
        if (mapped.fields) {
          Object.assign(submissionErrors, mapped.fields);
        }
        if (mapped.form) {
          submissionErrors[FORM_ERROR] = mapped.form;
        }
        if (Object.keys(submissionErrors).length > 0) {
          return submissionErrors;
        }
      }
      return { [FORM_ERROR]: describeApiError(error) };
    }
  }

  return (
    <FinalForm
      onSubmit={handleSubmit}
      validate={validate}
      initialValues={initialValues}
      subscription={{ submitError: true }}>
      {({ submitError }) => (
        <View style={styles.form}>
          {typeof submitError === 'string' && submitError.length > 0 ? (
            <AuthAlertBanner tone="error" title={errorTitle} message={submitError} />
          ) : null}
          {children}
        </View>
      )}
    </FinalForm>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: theme.spacing.md,
  },
});
