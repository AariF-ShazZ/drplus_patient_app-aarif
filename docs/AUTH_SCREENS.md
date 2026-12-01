# Authentication Screens Guide (`(auth)`)

This document covers the **DrPlus Patient Sign In & Create Account** mobile UI screens, their reusable components, responsive behavior, and where API/validation logic will be connected in the next phase.

---

## 1. Routes & Navigation

Auth screens live inside the `(auth)` Expo Router group so they render full-screen without the bottom tab bar:

| Route File | URL Path | Screen |
| --- | --- | --- |
| [`src/app/(auth)/_layout.tsx`](../src/app/(auth)/_layout.tsx) | — | Stack navigator for auth screens |
| [`src/app/(auth)/sign-in.tsx`](../src/app/(auth)/sign-in.tsx) | `/sign-in` (`/(auth)/sign-in`) | **Sign In** screen |
| [`src/app/(auth)/register.tsx`](../src/app/(auth)/register.tsx) | `/register` (`/(auth)/register`) | **Create Account** screen |

### Entry Points in the App
- **Home Screen CTA (`Get Started`):** Navigates to `/(auth)/register`.
- **Profile Tab (`Patient Account`):** Provides **Sign In** (`/(auth)/sign-in`) and **Create Account** (`/(auth)/register`) buttons.
- **Auth Card Logo (`DrPlus`):** Tapping the top-left brand mark returns to Home (`/`).
- **Footer Cross-Links:** `Sign In` ↔ `Register` use `router.replace(...)` so switching forms does not stack duplicate history entries.

---

## 2. Reusable Auth Components (`src/components/auth/`)

| File | Responsibility |
| --- | --- |
| [`AuthScreenLayout.tsx`](../src/components/auth/AuthScreenLayout.tsx) | Soft-teal canvas (`theme.colors.primaryLight`), `SafeAreaView`, `KeyboardAvoidingView`, vertical `ScrollView`, and centered elevated white card (`maxWidth: 440`, compact `<360dp` scaling). |
| [`AuthTextField.tsx`](../src/components/auth/AuthTextField.tsx) | Rounded input with leading vector icon, soft tinted focus ring (`primarySoft` + `borderFocus`), keyboard `Next` ref forwarding, and optional `isPassword` eye/eye-off toggle. |
| [`AuthCheckbox.tsx`](../src/components/auth/AuthCheckbox.tsx) | Accessible `44pt` touch-target checkbox row with optional required asterisk (`*`). |
| [`AuthPrimaryButton.tsx`](../src/components/auth/AuthPrimaryButton.tsx) | Full-width `48pt` pill CTA button (`Sign In`, `Register`). |

All labels and placeholders mirror the DrPlus patient website via [`src/constants/auth-content.ts`](../src/constants/auth-content.ts).

---

## 3. Connecting Functionality Later

When authentication APIs are wired:
1. Add field-level `error?: string` and `disabled?: boolean` / `loading?: boolean` props to `AuthTextField` and `AuthPrimaryButton`.
2. Reuse the website's validation rules (`email`, `password`, `fullName`, `mobileNumber`, `confirmPassword`, `acceptedTerms`).
3. On **Register** success: show confirmation feedback and `router.replace('/(auth)/sign-in')` (matching the DrPlus web flow where registration directs the patient to sign in).
4. On **Sign In** success: store token securely via `expo-secure-store`, hydrate `/me` session state, and `router.replace('/(tabs)/index')`.
