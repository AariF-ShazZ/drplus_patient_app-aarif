# DrPlus Patient Mobile App

Official React Native (Expo) mobile application for **DrPlus** patients — bringing the existing DrPlus patient web platform experience (authentication, profile, homepage, doctor search, listing, and details) to iOS and Android with a unified brand and design system.

---

## Quick Start

### Prerequisites
- **Node.js** LTS (v20+ recommended)
- **Expo Go** app on a physical device, or Android Studio / Xcode simulator

### Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the Metro development server
npx expo start
```

Press `a` for Android emulator, `i` for iOS simulator, `w` for Web, or scan the QR code in **Expo Go**.

### Useful Commands

| Command | Purpose |
| --- | --- |
| `npx expo start` | Start development server |
| `npx expo start -c` | Start dev server with cleared Metro cache |
| `npx tsc --noEmit` | Run strict TypeScript type-checking |
| `npx expo-doctor` | Check Expo SDK & dependency health |
| `npx expo install <pkg>` | Install an Expo SDK-compatible package (**always prefer over `npm install <pkg>`**) |
| `npx expo lint` | Run project linter |

---

## Tech Stack

- **Framework:** Expo SDK 58 / React Native 0.88 / React 19
- **Language:** TypeScript (Strict Mode)
- **Navigation:** [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing in `src/app/`)
- **Styling:** React Native `StyleSheet` powered by the centralized DrPlus Design System (`@/theme`)

---

## Project Structure

```text
drplus_patient_app/
├── assets/                 # App icons, splash assets, static images & fonts
├── docs/                   # Developer & architecture documentation
│   ├── ARCHITECTURE.md     # Folder conventions, routing, and scalability rules
│   ├── DESIGN_SYSTEM.md    # Complete @/theme token reference & UI rules
│   ├── DEVELOPER_GUIDE.md  # Onboarding, workflow, package rules & feature log
│   ├── HOME_SCREEN.md      # Home Screen sections, components & website parity guide
│   ├── AUTH_SCREENS.md     # Sign In, Register, Forgot & Reset Password guide
│   ├── PROFILE_ACCOUNT.md  # My Profile, Settings & Change Password responsive UI guide
│   └── STATE_AND_API.md    # Redux Toolkit store, Axios 401 refresh & /v1/auth/* guide
├── src/
│   ├── app/                # Expo Router screens & layouts ONLY
│   │   ├── _layout.tsx     # Root Provider, SessionBootstrap & Stack navigator
│   │   ├── (tabs)/         # Bottom Tabs (Home, Find Doctors, Appointments, Profile)
│   │   └── (auth)/         # Auth screens (Sign In, Register, Forgot/Reset Password)
│   ├── components/         # Reusable UI, Auth, Profile, Navigation, and Home components
│   ├── constants/          # Website-synced static content (home, auth, profile)
│   ├── services/           # Axios client (`api/`), Auth (`auth/`), and Doctors (`doctors/`) APIs
│   ├── store/              # Redux Toolkit store, typed hooks, `auth` & `doctors` slices/thunks
│   └── theme/              # Centralized DrPlus Design System (@/theme)
├── app.json                # Expo app & native configuration (CNG)
├── tsconfig.json           # TypeScript config & path aliases (@/* -> ./src/*)
└── package.json
```

---

## Documentation Index

New to the project? Read these guides in order:

1. **[Architecture Guide](./docs/ARCHITECTURE.md)** — How the codebase is organized, Expo Router rules, and where to put components, hooks, APIs, and state.
2. **[Design System & Theme Guide](./docs/DESIGN_SYSTEM.md)** — Brand colors, typography scale, spacing/radius/shadow tokens, and strict styling rules.
3. **[Developer Workflow & Maintenance Guide](./docs/DEVELOPER_GUIDE.md)** — Adding packages safely, coding conventions, validation checklist, and feature progress log.
4. **[Home Screen & Bottom Navigation Guide](./docs/HOME_SCREEN.md)** — Breakdown of Home sections, components, website content sync, and tab navigation.
5. **[Authentication Screens Guide](./docs/AUTH_SCREENS.md)** — Breakdown of Sign In & Create Account screens, reusable form components, and future API hooks.
6. **[Patient Profile & My Account Guide](./docs/PROFILE_ACCOUNT.md)** — Breakdown of Profile, Settings, and Change Password sections, responsive breakpoints, and `/me` integration points.
7. **[Redux Toolkit, Axios & Auth API Guide](./docs/STATE_AND_API.md)** — Complete reference for `.env`, Axios 401 token refresh, `expo-secure-store`, Redux slices/thunks, and all 8 `/v1/auth/*` endpoints.
8. **[Android APK Build & Team Sharing Guide](./docs/ANDROID_APK_GUIDE.md)** — Step-by-step guide to building and sharing downloadable `.apk` builds via EAS Cloud.
9. **[Doctors Directory & Doctor Details Guide](./docs/DOCTORS_DIRECTORY.md)** — Responsive Find Doctors search/filters/cards, cursor pagination, and dynamic `/doctors/[id]` specialist profile architecture.
10. **[Consultation Booking Modal Guide](./docs/BOOKING_FLOW.md)** — Responsive Book Appointment modal UI for In-Clinic Queue Token booking and 1-on-1 Video Consultation slots.
11. **[Google Maps, Live GPS & Clinic Route Guide](./docs/GOOGLE_MAPS_GUIDE.md)** — Patient GPS permission (`expo-location`), backend `$geoNear` coordinate sync, and Ola/Uber-style dual-marker + polyline maps (`react-native-maps`).
