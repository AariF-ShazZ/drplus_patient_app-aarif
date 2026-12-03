import type { IconName } from '@/components/ui/Icon';

/**
 * Exact copy, options, and UI mock defaults adapted from the DrPlus patient website
 * (`AccountSidebar.tsx`, `AccountPromoCard.tsx`, `ProfilePage.tsx`, `SettingsPage.tsx`,
 * and `ChangePasswordPage.tsx`).
 *
 * When `/v1/auth/me` API & session state are wired in the next stage, `MOCK_PATIENT_PROFILE`
 * will be replaced seamlessly by live patient data.
 */

export type AccountSectionKey = 'profile' | 'settings' | 'change-password';
export type ThemeModePreference = 'light' | 'dark' | 'system';
export type FontSizePreference = 'small' | 'medium' | 'large';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
}

export const ACCOUNT_SECTIONS: readonly {
  readonly key: AccountSectionKey;
  readonly label: string;
  readonly icon: IconName;
}[] = [
  { key: 'profile', label: 'Profile', icon: 'user' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
  { key: 'change-password', label: 'Change Password', icon: 'lock' },
] as const;

/** Default preview patient matching the DrPlus web UI until `/me` API is connected. */
export const MOCK_PATIENT_PROFILE = {
  patientId: '6b02879cafa8da4069892ea8',
  fullName: 'Aarif Khan',
  email: 'aarif568khan@gmail.com',
  phone: '9717971424',
  gender: '',
  dateOfBirth: '',
  address: '',
  verified: true,
} as const;

export const EMPTY_FIELD_PLACEHOLDER = '—';

export const GENDER_OPTIONS: readonly SelectOption[] = [
  { value: '', label: 'Not provided' },
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
] as const;

export const LANGUAGE_OPTIONS: readonly SelectOption[] = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'Hindi' },
] as const;

export const DATE_FORMAT_OPTIONS: readonly SelectOption[] = [
  { value: 'dd-mmm-yyyy', label: 'DD MMM YYYY' },
  { value: 'dd-mm-yyyy', label: 'DD/MM/YYYY' },
] as const;

export const TIME_ZONE_OPTIONS: readonly SelectOption[] = [
  { value: 'Asia/Kolkata', label: '(GMT+05:30) India Standard Time' },
  { value: 'UTC', label: '(GMT+00:00) UTC' },
] as const;

export const FACILITY_OPTIONS: readonly SelectOption[] = [
  { value: 'any', label: 'Any hospital' },
  { value: 'nearest', label: 'Nearest clinic' },
] as const;

export const THEME_MODE_OPTIONS: readonly {
  readonly value: ThemeModePreference;
  readonly label: string;
}[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const;

export const FONT_SIZE_OPTIONS: readonly {
  readonly value: FontSizePreference;
  readonly label: string;
}[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
] as const;

export const ACCOUNT_PROMO_CONTENT = {
  headingLine1: 'Your Health',
  headingLine2: 'Our Priority',
  description: 'Stay healthy, stay happy with DrPlus.',
  ctaLabel: 'Explore Services',
} as const;

export const PROFILE_COPY = {
  pageTitle: 'My Profile',
  verifiedBadge: 'Verified Account',
  heroSubtitle: "Your health is our priority. We're here to help you live a healthier life.",
  personalTitle: 'Personal Information',
  contactTitle: 'Contact Information',
  pictureTitle: 'Profile Picture',
  uploadTitle: 'Upload a new photo',
  uploadHint: 'JPG, PNG up to 5MB',
  chooseFileLabel: 'Choose File',
  infoNote: 'Keep your profile information up to date for a better healthcare experience.',
} as const;

export const SETTINGS_COPY = {
  pageTitle: 'Settings',
  pageSubtitle: 'Manage your account preferences and notifications',
  preferencesTitle: 'Account Preferences',
  preferencesSubtitle: 'Customise your account settings',
  notificationsTitle: 'Notification Settings',
  notificationsSubtitle: 'Choose how you want to receive notifications',
  privacyTitle: 'Privacy & Security',
  privacySubtitle: 'Manage your privacy and security settings',
  appearanceTitle: 'Appearance',
  appearanceSubtitle: 'Choose your preferred appearance',
  infoNote: 'Preference changes on this page stay for this visit. They are not saved to your account yet.',
} as const;

export const CHANGE_PASSWORD_COPY = {
  pageTitle: 'Change Password',
  pageSubtitle:
    'Enter your current password, then a new one. This page never shows your email address.',
  cardTitle: 'Password',
  currentPasswordLabel: 'Current password',
  newPasswordLabel: 'New password',
  confirmPasswordLabel: 'Confirm new password',
  submitLabel: 'Save new password',
} as const;

/** Extracts up to 2 uppercase initials from a display name (matches website `initialsFromName`). */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}
