# Developer Workflow & Maintenance Guide

Practical rules and workflows for anyone developing or maintaining the **DrPlus Patient Mobile App**.

---

## 1. Installing Packages Safely

**CRITICAL:** Never install React Native or Expo libraries with plain `npm install <pkg>` when an Expo-compatible version exists — mismatched native versions break Expo Go and builds.

Always run:

```bash
npx expo install <package-name>
```

After changing dependencies, verify compatibility:

```bash
npx expo install --fix
npx expo-doctor
```

> **Expo Go vs Development Build:** Expo Go only includes Expo's bundled native modules. If you add a third-party library containing custom native iOS/Android code, you will need a development build (`npx expo run:android` / `npx expo run:ios` or `npx eas-cli@latest build --profile development`).

---

## 2. Coding & UI Standards

1. **Theme Compliance:** Zero hardcoded hex colors, magic spacing numbers, or inline typography definitions. Import `theme` from `@/theme` (see [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)).
2. **Mobile-First Ergonomics:**
   - Interactive controls must meet at least `theme.layout.minTouchTarget` (`44pt`).
   - Use `Pressable` instead of legacy `TouchableOpacity`.
   - Use `FlatList` (not `ScrollView` + `.map()`) for dynamic lists like Doctor Listings.
   - Use `expo-image` for remote images (doctor avatars, banners) for caching and smooth transitions.
3. **Safe Areas & Keyboard:**
   - Respect notch/home-indicator insets with `SafeAreaView` from `react-native-safe-area-context`.
   - Wrap forms (Login, Register, Change Password) in `KeyboardAvoidingView` with platform-appropriate behavior.
4. **File & Symbol Naming:**
   - Route files in `src/app/`: lowercase / kebab-case matching URL segments (e.g., `doctor-details.tsx` or `doctors/[id].tsx`).
   - Component files in `src/components/`: `kebab-case.tsx` or `PascalCase.tsx` (keep consistent per folder), exporting PascalCase React components.
   - Hooks: `use-*.ts` exporting `useSomething`.

---

## 3. Pre-Commit / Pre-PR Verification Checklist

Before finishing any feature or opening a pull request, run:

```bash
# 1. TypeScript check (must exit with 0 errors)
npx tsc --noEmit

# 2. Expo project health check
npx expo-doctor
```

Also verify manually:
- [ ] Screen tested on mobile viewport (no clipped text, safe areas respected).
- [ ] Loading, empty, and error states handled cleanly for any API screen.
- [ ] No unused imports, dead files, or `console.log` debugging left behind.
- [ ] Relevant documentation in `docs/` updated if new architecture patterns, env vars, or tokens were introduced.

---

## 4. Living Documentation Rule

Whenever a major module is added or changed:
- **New theme token or UI primitive?** Update [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md).
- **New folder, state library, or navigation group?** Update [ARCHITECTURE.md](./ARCHITECTURE.md).
- **New environment variable (`.env`) or API setup?** Document required keys in `.env.example` and below.
- **Completed milestone?** Log it in Section 5 below so incoming developers immediately see project status.

---

## 5. Project Implementation Log

| Stage | Status | Summary & Key Files |
| --- | --- | --- |
| **1. Global Theme & Cleanup** | Done | Centralized DrPlus tokens in `src/theme/`, cleaned starter boilerplate, added root `Stack` layout (`src/app/_layout.tsx`). |
| **2. Home Screen & Bottom Tabs** | Done | Built full DrPlus Home Screen (`src/app/(tabs)/index.tsx`), modular components (`src/components/home/*`), shared SVG `Icon` & `BrandMark` (`src/components/ui/*`), website-synced copy (`src/constants/home-content.ts`), and 4-tab `BottomNavigation` (`Home`, `Find Doctors`, `Appointments`, `Profile`). See [HOME_SCREEN.md](./HOME_SCREEN.md). |
| **3. Auth Screens UI (Sign In & Register)** | Done | Built responsive `Sign In` (`src/app/(auth)/sign-in.tsx`) & `Create Account` (`src/app/(auth)/register.tsx`) UI screens, reusable form components (`src/components/auth/*`), keyboard focus chaining, and password visibility toggles. See [AUTH_SCREENS.md](./AUTH_SCREENS.md). |
| **4. Patient Profile, Settings & Change Password UI** | Done | Built full responsive My Account suite (`src/app/(tabs)/profile.tsx` + `src/components/profile/*`) matching the DrPlus website: `My Profile`, `Settings`, and `Change Password`. See [PROFILE_ACCOUNT.md](./PROFILE_ACCOUNT.md). |
| **5. Auth & `/me` API Integration (Redux Toolkit + Axios)** | Done | Integrated all 8 `/v1/auth/*` endpoints (`me`, `login`, `register`, `logout`, `refresh`, `forgot-password`, `reset-password`, `change-password`) using Axios (`src/services/api/*`), 401 refresh queue, `expo-secure-store`, and Redux Toolkit slices/thunks (`src/store/*`). Added Forgot & Reset Password screens. See [STATE_AND_API.md](./STATE_AND_API.md). |
| **6. App Icons, Splash Assets & EAS Prebuild Config** | Done | Generated production Doctor Plus brand assets (`icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`, `splash-icon.png`, `favicon.png`) in `assets/images/` and updated `app.json` (`#0E7C74` brand colors, verified paths, prebuild-ready Android/iOS config). |
| **7. Reusable Form Library (React Final Form + Yup)** | Done | Centralized form validation & themed inputs in `src/components/forms/` and migrated all 5 Auth forms. |
| **8. Doctor Listing, Search, Filters & Doctor Details UI** | Done | Built full responsive Find Doctors directory (`src/app/(tabs)/doctors.tsx`) with search, location picker, mobile bottom-sheet / tablet panel / desktop sidebar filters, sort & pagination, plus dynamic Doctor Details profile screen (`src/app/doctors/[id].tsx`) with section jump-tabs, clinic timings, booking card & sticky mobile CTA. See [DOCTORS_DIRECTORY.md](./DOCTORS_DIRECTORY.md). |
| **9. Doctors Backend API Integration (`GET /v1/doctors`, `GET /v1/doctors/:doctorId`)** | Done | Created `src/services/doctors/doctors.api.ts`, query/filter helpers (`buildDoctorsQuery`, `filterDoctorsClientSide`), Redux Toolkit `doctors` slice/thunks/selectors (`src/store/slices/doctors/*`), cursor + `limit` pagination (`LimitSelectDropdown`), loading skeletons & error retry states (`DoctorStates.tsx`), and connected both Find Doctors & Doctor Details screens to live backend data. See [DOCTORS_DIRECTORY.md](./DOCTORS_DIRECTORY.md) and [STATE_AND_API.md](./STATE_AND_API.md). |
| **10. Consultation Booking Modal UI (In-Clinic Token & Video Call)** | Done | Built responsive `<BookAppointmentModal />` (`src/components/doctors/booking/*`) opening on every **Book Appointment** button with 2 consultation modes: **In-Clinic Queue Token** (live queue preview + token `#T-XX` + people-ahead count) and **Video Consultation** (1-on-1 HD video slot booking + pass preview). Ready for Booking API integration next. See [BOOKING_FLOW.md](./BOOKING_FLOW.md). |
| **11. Live Patient GPS & Ola/Uber Style Google Maps** | Done | Installed `expo-location` & `react-native-maps`, added Redux `location` slice (`detectCurrentLocation`, `setManualLocation`), passed live `lat`/`lng`/`radiusKm` + `"Nearest to Me"` sort to `GET /v1/doctors`, and built dual-marker + street-polyline `<ClinicRouteMap />` & `<NearbyDoctorsMap />` (`List ⇄ Map` toggle on Find Doctors, Doctor Details clinic cards, and In-Clinic Booking Modal). See [GOOGLE_MAPS_GUIDE.md](./GOOGLE_MAPS_GUIDE.md). |
| **12. Voice-to-Text Doctor Search** | Done | Installed `expo-speech-recognition`, created safe cross-platform `useVoiceSearch` hook (`src/hooks/use-voice-search.ts` — native STT in APK/Dev Builds, Web Speech API on Web, and crash-free Expo Go fallback) + reusable `<VoiceSearchButton />` (`src/components/ui/VoiceSearchButton.tsx`), and connected it to both Home Page (`DoctorSearchBar.tsx`) and Find Doctors (`DiscoveryHero.tsx`) search inputs. |
