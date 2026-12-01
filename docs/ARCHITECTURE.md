# Architecture Guide

This document explains how the **DrPlus Patient Mobile App** is structured and how new screens, components, and API modules must be added so the codebase stays clean as it grows.

---

## 1. Core Architectural Principles

1. **Routes stay thin (`src/app/`):** Every file inside `src/app/` becomes a URL/route in Expo Router. Keep non-route code (reusable UI components, API clients, hooks, types, helpers) **outside** `src/app/`.
2. **Single Design Source of Truth (`src/theme/`):** All colors, font styles, spacing, corner radii, shadows, and layout dimensions come from `@/theme`. Never hardcode visual tokens inside screens or components.
3. **Continuous Native Generation (CNG):** Native `ios/` and `android/` folders are generated on demand and ignored by Git. Configure permissions, splash screens, icons, and native plugins exclusively via `app.json`.
4. **Strict TypeScript:** `strict: true` is enabled in `tsconfig.json`. Avoid `any`; define explicit request/response and prop interfaces.

---

## 2. Directory Layout (Current & Target)

As features (Home, Auth, Doctor Search/Listing, Doctor Details, Patient Profile) are built, follow this folder layout inside `src/`:

```text
src/
├── app/                    # Expo Router routes & navigators ONLY
│   ├── _layout.tsx         # Root navigator, providers, StatusBar
│   ├── index.tsx           # Home / entry route
│   ├── (auth)/             # Auth route group (login, register, change-password) [planned]
│   ├── (tabs)/             # Main bottom-tab routes (home, doctors, profile) [planned]
│   └── doctors/
│       └── [id].tsx        # Doctor details dynamic route [planned]
│
├── components/             # Reusable UI components
│   ├── ui/                 # Primitives: Button, Input, Card, Badge, Avatar, Loader
│   └── shared/             # Domain-shared widgets: DoctorCard, SearchBar, SectionHeader
│
├── services/               # API layer (HTTP client, endpoints: auth, /me, doctors)
├── store/ or context/      # Auth session & global state management
├── hooks/                  # Custom React hooks
├── types/                  # Shared TypeScript interfaces & API models
├── utils/                  # Pure helper functions (formatters, validators)
└── theme/                  # Global Design System (@/theme)
    ├── colors.ts
    ├── typography.ts
    ├── spacing.ts
    ├── radius.ts
    ├── shadows.ts
    ├── layout.ts
    ├── theme.ts
    └── index.ts
```

> **Note:** Only create folders (`components/`, `services/`, `hooks/`, etc.) when the first real file needs them — avoid empty placeholder directories.

---

## 3. Path Aliases

Configured in `tsconfig.json`:

| Alias | Maps To | Example |
| --- | --- | --- |
| `@/*` | `./src/*` | `import { theme } from '@/theme';` |
| `@/assets/*` | `./assets/*` | `import logo from '@/assets/images/icon.png';` |

Always prefer `@/...` imports over deep relative paths like `../../../theme`.

---

## 4. Navigation Rules (Expo Router)

- **Homepage First (Public Landing Rule):** Just like the DrPlus patient website, the mobile app **always opens on the Homepage (`src/app/(tabs)/index.tsx`) first** — even when the patient is not signed in. Never gate app startup behind a mandatory Login redirect. `src/app/_layout.tsx` enforces `unstable_settings = { anchor: '(tabs)' }`, and `src/app/(tabs)/_layout.tsx` enforces `unstable_settings = { anchor: 'index' }` + `backBehavior="initialRoute"`.
- Use `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- `typedRoutes: true` is enabled in `app.json`, giving compile-time safety on route names and params.
- Screen transitions, safe-area defaults, and background colors are configured centrally in `src/app/_layout.tsx` using `theme.colors.background`.
- Always wrap top-level screen layouts properly with `SafeAreaView` from `react-native-safe-area-context` (never the deprecated `SafeAreaView` from `react-native`).

---

## 5. Planned Domain Modules (Parity with DrPlus Patient Website)

The mobile app adapts the existing DrPlus web platform capabilities:

1. **Global Theme & Design System** — Completed (`src/theme/`)
2. **Homepage** — Featured sections, search entry, specializations, top doctors
3. **Doctor Listing, Search & Filters** — Specialty/location/availability filtering & pagination
4. **Doctor Details** — Full profile, qualifications, clinic details, fees, availability
5. **Authentication** — Login, Registration, Logout, Change Password, secure token storage (`expo-secure-store`)
6. **Patient Profile (`/me`)** — Authenticated user profile view & account management
