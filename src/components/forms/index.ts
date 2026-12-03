/**
 * DrPlus Reusable Form Library (`react-final-form` + `yup`).
 *
 * Always import form components and schema helpers from `@/components/forms` —
 * never import `react-final-form`, `final-form`, or `yup` directly in screens.
 */

export { Form } from './Form';
export type { FormProps, MappedSubmitError } from './Form';

export { FormCheckboxField, FormSubmitButton, FormTextField } from './fields';
export type {
  FormCheckboxFieldProps,
  FormSubmitButtonProps,
  FormTextFieldProps,
} from './fields';

export {
  array,
  boolean,
  createYupValidator,
  emailAddress,
  mixed,
  mobileNumber,
  mustBeTrue,
  mustEqualField,
  number,
  object,
  optionalText,
  parseFormValues,
  ref,
  requiredText,
  string,
  strongPassword,
} from './schema';
export type { AnyObjectSchema, AnySchema, InferType, ObjectSchema } from './schema';
