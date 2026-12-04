# Redux Toolkit, Axios & API Integration Guide

This document explains how API networking, token refresh, encrypted storage, and Redux Toolkit state management (`auth` and `doctors` slices) work in the **DrPlus Patient Mobile App** — mirroring the exact architecture of the DrPlus patient website (`doctorplus-aarif`).

---

## 1. Environment Configuration (`.env`)

```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api
VITE_API_BASE_URL=http://localhost:5000/api
```

### Smart Mobile `localhost` Resolution ([`src/services/api/env.ts`](../src/services/api/env.ts))
On mobile devices, `localhost` points to the phone/emulator rather than your development computer. `env.ts` automatically resolves `http://localhost:5000/api` at runtime:
- **Web:** Keeps `http://localhost:5000/api` unchanged.
- **Physical Phone on Expo Go (Wi-Fi) / Simulator:** Extracts your PC's LAN IP from Metro (`Constants.expoConfig?.hostUri`) -> `http://192.168.x.x:5000/api`.
- **Android Emulator Fallback:** Rewrites `localhost` -> `http://10.0.2.2:5000/api`.

> For staging/production URLs (`https://api.drplus.com/api`), `env.ts` uses the URL as-is without rewriting.

---

## 2. Axios Architecture (`src/services/api/`)

> **Golden Rule:** Never import `axios` directly inside screens, components, or slices. Always call `apiCall` inside a feature service (`src/services/auth/` or `src/services/doctors/`).

| File | Responsibility |
| --- | --- |
| [`api.ts`](../src/services/api/api.ts) | Single Axios instance (`withCredentials: true`, `15s` timeout). Attaches `Authorization: Bearer <accessToken>` and handles `401` token refresh with a shared promise queue so concurrent 401s trigger only **one** `/v1/auth/refresh` call. |
| [`apiCall.ts`](../src/services/api/apiCall.ts) | Universal caller `apiCall<T>(method, url, body, options)`. Automatically unwraps Express `{ success: true, data }` envelopes and normalizes errors. |
| [`errors.ts`](../src/services/api/errors.ts) | Privacy-safe `ApiError` class (`kind`, `status`, `code`, `fieldErrors`, `requestId`) — never leaks raw response bodies, passwords, or tokens. |
| [`error-messages.ts`](../src/services/api/error-messages.ts) | Maps `ApiError` kinds and business `code`s into user-friendly strings (`describeApiError`). |
| [`parse.ts`](../src/services/api/parse.ts) | Runtime response guards (`expectRecord`, `expectString`, `parsePage`). |
| [`token-storage.ts`](../src/services/api/token-storage.ts) | Hardware-encrypted token storage on iOS/Android via `expo-secure-store`. Intentionally a no-op on Web (tokens remain in Redux memory + HttpOnly cookie). |

---

## 3. Redux Toolkit Store (`src/store/`)

| File | Responsibility |
| --- | --- |
| [`store.ts`](../src/store/store.ts) | Combines feature reducers (`auth: authReducer`, `doctors: doctorsReducer`). Handles `sessionEnded` global state reset on logout. |
| [`setupApi.ts`](../src/store/setupApi.ts) | Binds live `store.getState().auth.accessToken`, `refreshAccessToken()`, and `logoutUser()` to `api.ts` without circular imports. |
| [`hooks.ts`](../src/store/hooks.ts) | Typed `useAppDispatch` and `useAppSelector` hooks. |
| [`slices/auth/*`](../src/store/slices/auth/) | Patient session, tokens, permissions, and `/v1/auth/me` profile state + thunks + selectors. |
| [`slices/doctors/*`](../src/store/slices/doctors/) | Doctor discovery list (`items`, `status`, `errorMessage`, `nextCursor`) and selected doctor profile (`selectedDoctor`, `selectedDoctorId`, `detailStatus`, `detailErrorMessage`) + thunks + selectors. |

---

## 4. Integrated Auth Endpoints (`/v1/auth/*`)

Defined in [`src/services/auth/auth.api.ts`](../src/services/auth/auth.api.ts):

| Endpoint | Method | Redux Thunk | Connected UI |
| --- | --- | --- | --- |
| `/v1/auth/me` | `GET` | `fetchSession` / `fetchPatientProfile` | Startup session bootstrap (`_layout.tsx`) & Profile tab (`(tabs)/profile.tsx`) |
| `/v1/auth/login` | `POST` | `loginUser` | Sign In screen (`(auth)/sign-in.tsx`) |
| `/v1/auth/register` | `POST` | `registerUser` | Create Account screen (`(auth)/register.tsx`) |
| `/v1/auth/logout` | `POST` | `logoutUser` | Profile header **Sign Out** button (`(tabs)/profile.tsx`) |
| `/v1/auth/refresh` | `POST` | `refreshAccessToken` | Automatic Axios `401` response interceptor (`api.ts`) |
| `/v1/auth/forgot-password` | `POST` | `forgotPasswordThunk` | Forgot Password screen (`(auth)/forgot-password.tsx`) |
| `/v1/auth/reset-password` | `POST` | `resetPasswordThunk` | Reset Password screen (`(auth)/reset-password.tsx`) |
| `/v1/auth/change-password` | `POST` | `changePasswordThunk` | Profile -> Change Password tab (`ChangePasswordSection.tsx`) |

---

## 5. Integrated Doctors Endpoints (`/v1/doctors/*`)

Defined in [`src/services/doctors/doctors.api.ts`](../src/services/doctors/doctors.api.ts) (see [DOCTORS_DIRECTORY.md](./DOCTORS_DIRECTORY.md) for full details):

| Endpoint | Method | Redux Thunk | Connected UI |
| --- | --- | --- | --- |
| `/v1/doctors` | `GET` | `fetchDoctors(params)` | Find Doctors screen (`src/app/(tabs)/doctors.tsx`) — search, location, filters, sort & pagination |
| `/v1/doctors/:doctorId` | `GET` | `fetchDoctorById(doctorId)` | Doctor Details screen (`src/app/doctors/[id].tsx`) — full specialist profile, schedule & booking card |

---

## 6. How to Add a New API Feature (Step-by-Step Pattern)

Whenever you integrate a new backend module (for example, `appointments`), follow the same 4-step pattern used by `doctors`:
1. **Types (`src/types/<feature>.ts`):** Define strict TypeScript interfaces for API models and query params.
2. **Service (`src/services/<feature>/<feature>.api.ts`):** Call `apiCall(...)` and validate fields with `expectRecord` / `expectString` from `src/services/api/parse.ts`.
3. **Redux Slice (`src/store/slices/<feature>/`):**
   - `<feature>.types.ts` — Slice state shape (`status`, `items`, `errorMessage`).
   - `<feature>.thunks.ts` — `createAsyncThunk` wrapping the service function and `rejectWithValue(describeApiError(error))`.
   - `<feature>.slice.ts` — `createSlice` handling `.pending`, `.fulfilled`, and `.rejected`.
   - `<feature>.selectors.ts` — Simple selector functions (`select...`).
4. **Register & Export (`src/store/store.ts` & `src/store/index.ts`):** Add the reducer to `combineReducers` and re-export thunks + selectors from `@/store`.
