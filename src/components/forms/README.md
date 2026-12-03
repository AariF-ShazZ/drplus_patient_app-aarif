# DrPlus Reusable Form Library (`@/components/forms`)

Centralized wrapper around **React Final Form** + **Yup** + **DrPlus Theme**.

**Rule:** Never import `react-final-form`, `final-form`, or `yup` directly in screens — always import everything from `@/components/forms`.

## Files

| File | Purpose |
| --- | --- |
| `schema.ts` | Single Yup entry point, default error locale, common validators (`emailAddress`, `strongPassword`, `mobileNumber`, `requiredText`, `mustEqualField`, `mustBeTrue`), and Final Form validator bridge. |
| `Form.tsx` | `<Form>` wrapper that validates with Yup, casts values before `onSubmit`, maps API errors (`mapError`), and displays form-level error banners automatically. |
| `fields.tsx` | Reusable themed fields (`FormTextField`, `FormCheckboxField`, `FormSubmitButton`). |
| `index.ts` | Single public barrel export (`@/components/forms`). |

## Example Usage

```tsx
import {
  emailAddress,
  Form,
  FormSubmitButton,
  FormTextField,
  object,
  requiredText,
} from '@/components/forms';
import { mapSignInError } from '@/services/auth';

const signInSchema = object({
  email: emailAddress(),
  password: requiredText('Password', { max: 72 }),
});

export function ExampleSignInForm() {
  return (
    <Form
      schema={signInSchema}
      mapError={mapSignInError}
      errorTitle="Could not sign in"
      onSubmit={async (values) => {
        // `values` is typed, trimmed, and validated automatically!
        console.log(values.email);
      }}>
      <FormTextField
        name="email"
        icon="mail"
        placeholder="Email Address"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <FormTextField
        name="password"
        icon="lock"
        placeholder="Password"
        isPassword
        autoCapitalize="none"
      />
      <FormSubmitButton label="Sign In" />
    </Form>
  );
}
```
