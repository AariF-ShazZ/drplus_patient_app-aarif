# Patient Profile & My Account Guide (`src/components/profile`)

This document explains how the **DrPlus My Account** suite (**Profile**, **Settings**, and **Change Password**) is implemented inside [`src/app/(tabs)/profile.tsx`](../src/app/(tabs)/profile.tsx) with 100% visual and functional parity to the DrPlus patient website.

---

## 1. Sections & Website Parity

All copy, field labels, dropdown options, toggles, and banners are centralized in [`src/constants/profile-content.ts`](../src/constants/profile-content.ts):

1. **`Profile` (`ProfileSection.tsx`)** — Adapts `ProfilePage.tsx`:
   - Hero identity banner with circular initials avatar, `Verified Account` badge, subtitle, and soft-teal medical vector motifs.
   - **Personal Information** card (`Full Name`, `Email Address`, `Gender`, `Date of Birth`) with interactive **`Edit` / `Done`** inline mode.
   - **Contact Information** card (`Phone Number`, `Address`) with interactive **`Edit` / `Done`** inline mode.
   - **Profile Picture** card with large `116px` initials avatar and **`Choose File`** action.
   - Bottom info note: *"Keep your profile information up to date for a better healthcare experience."*
2. **`Settings` (`SettingsSection.tsx`)** — Adapts `SettingsPage.tsx`:
   - **Account Preferences:** Interactive modal pickers (`Language`, `Date Format`, `Time Zone`, `Preferred Healthcare Facility`).
   - **Notification Settings:** Custom cross-platform DrPlus switches (`Email`, `Push`, `SMS`, `Appointment Reminders`).
   - **Privacy & Security:** `Two-Factor Authentication` (`Enable`), `Download My Data` (`Download`), and `Delete Account` (opens `DeleteAccountModal`).
   - **Appearance:** Pill chips for `Theme Mode` (`Light`, `Dark`, `System`) and `Font Size` (`Small`, `Medium`, `Large`).
   - Bottom info note: *"Preference changes on this page stay for this visit. They are not saved to your account yet."*
3. **`Change Password` (`ChangePasswordSection.tsx`)** — Adapts `ChangePasswordPage.tsx` & `ChangePasswordForm.tsx`:
   - Required password fields (`Current password *`, `New password *`, `Confirm new password *`) with eye/eye-off toggles and keyboard `Next` chaining, plus `Save new password` button.

---

## 2. Responsive Breakpoints

The screen uses `useWindowDimensions()` so every device size feels native rather than cramped or stretched:

| Viewport Width | Layout Behavior |
| --- | --- |
| `< 540dp` (Phones) | Single-column stack; compact segmented section pills (`Profile` · `Settings` · `Change Password`); info fields stack cleanly so long emails never wrap mid-word; `AccountPromoCard` placed at bottom. |
| `540dp – 767dp` (Large Phones / Small Tablets) | Personal & Contact read-only fields arrange into clean 2-column rows. |
| `>= 768dp` (Tablets / Web) | Website-style 2-column `AccountShell`: `276px` left sidebar (`AccountSidebarCard` + `AccountPromoCard`) + flexible right content pane. |
| `>= 960dp` (Wide Tablets / Desktop Web) | `My Profile` arranges Personal+Contact cards (`flex: 2`) beside the `Profile Picture` card (`flex: 1`). |

---

## 3. Connecting `/me` & Auth APIs Later

1. Replace `MOCK_PATIENT_PROFILE` in [`src/app/(tabs)/profile.tsx`](../src/app/(tabs)/profile.tsx) with authenticated patient data from `GET /v1/auth/me` (`displayName`, `id`, `email`, `mobileNumber`, `verified`).
2. When unauthenticated, either show a sign-in prompt card on the Profile tab or redirect protected actions to `/(auth)/sign-in`.
3. Wire `ChangePasswordSection` submit handler to `POST /v1/auth/change-password`, clear session token on success, and navigate to `/(auth)/sign-in`.
