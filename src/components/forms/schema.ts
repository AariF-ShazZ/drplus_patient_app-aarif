import { FORM_ERROR, setIn, type ValidationErrors } from 'final-form';
import {
  type AnyObjectSchema,
  type AnySchema,
  array,
  boolean,
  type InferType,
  mixed,
  number,
  object,
  type ObjectSchema,
  ref,
  setLocale,
  string,
  ValidationError,
} from 'yup';

/**
 * Single centralized Yup entry point for the entire DrPlus mobile app.
 * Screens and feature schemas import helpers from `@/components/forms` — never directly from `yup`.
 */
setLocale({
  mixed: {
    required: ({ label }: { label?: string }) => `${label ?? 'This field'} is required.`,
    notType: ({ label }: { label?: string }) => `${label ?? 'This field'} is not valid.`,
    oneOf: 'Choose one of the available options.',
    defined: ({ label }: { label?: string }) => `${label ?? 'This field'} is required.`,
  },
  string: {
    email: 'Enter a valid email address.',
    min: ({ min }: { min: number }) => `Use at least ${String(min)} characters.`,
    max: ({ max }: { max: number }) => `Use ${String(max)} characters or fewer.`,
  },
  number: {
    integer: 'Enter a whole number.',
    min: ({ min }: { min: number }) => `Enter ${String(min)} or more.`,
    max: ({ max }: { max: number }) => `Enter ${String(max)} or less.`,
  },
});

export { array, boolean, mixed, number, object, ref, string };
export type { AnyObjectSchema, AnySchema, InferType, ObjectSchema };

// --- Reusable schema helpers aligned with DrPlus backend validators -------------------------

export function requiredText(label: string, options: { min?: number; max: number }) {
  let rule = string().trim().label(label).max(options.max);
  if (options.min !== undefined) rule = rule.min(options.min);
  return rule.required();
}

export function optionalText(label: string, options: { min?: number; max: number }) {
  let rule = string()
    .trim()
    .label(label)
    .max(options.max)
    .transform((value: unknown) => (value === '' ? undefined : (value as string | undefined)));
  if (options.min !== undefined) rule = rule.min(options.min);
  return rule;
}

export function emailAddress(label = 'Email address') {
  return string().trim().lowercase().label(label).required().email().max(254);
}

export function mobileNumber(label = 'Phone number') {
  return string()
    .trim()
    .label(label)
    .required()
    .transform((value: unknown) =>
      typeof value === 'string' ? value.replace(/[\s()-]/g, '') : value,
    )
    .matches(/^\+?[1-9]\d{9,14}$/, 'Enter a mobile number with 10 to 15 digits.');
}

export function strongPassword(label = 'Password') {
  return string()
    .label(label)
    .required()
    .min(8)
    .max(72)
    .matches(/[a-z]/, `${label} must include a lowercase letter.`)
    .matches(/[A-Z]/, `${label} must include an uppercase letter.`)
    .matches(/[0-9]/, `${label} must include a number.`)
    .matches(/[^A-Za-z0-9]/, `${label} must include a special character.`);
}

export function mustEqualField(otherField: string, message = 'Values do not match.') {
  return string()
    .required(message)
    .oneOf([ref(otherField)], message);
}

export function mustBeTrue(message: string) {
  return boolean().required(message).oneOf([true], message);
}

// --- Final Form <-> Yup bridge --------------------------------------------------------------

function toFormErrors(error: ValidationError): ValidationErrors {
  let errors: Record<string, unknown> = {};
  const seen = new Set<string>();

  for (const problem of error.inner.length > 0 ? error.inner : [error]) {
    const path = problem.path ?? '';
    if (seen.has(path)) continue;
    seen.add(path);

    errors =
      path === ''
        ? { ...errors, [FORM_ERROR]: problem.message }
        : (setIn(errors, path, problem.message) as Record<string, unknown>);
  }

  return errors;
}

/** Synchronous Final Form validator powered by a Yup object schema. */
export function createYupValidator(
  schema: AnyObjectSchema,
): (values: Record<string, unknown>) => ValidationErrors {
  return (values) => {
    try {
      schema.validateSync(values, { abortEarly: false });
      return undefined;
    } catch (error) {
      if (ValidationError.isError(error)) return toFormErrors(error);
      throw error;
    }
  };
}

/** Casts & trims validated values according to the schema before passing to `onSubmit`. */
export function parseFormValues<S extends AnyObjectSchema>(
  schema: S,
  values: Record<string, unknown>,
): InferType<S> {
  return schema.validateSync(values, { abortEarly: false });
}
