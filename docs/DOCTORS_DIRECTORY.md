# Doctors Directory, Details & API Integration Guide

This guide explains how the **Find Doctors** listing screen ([`src/app/(tabs)/doctors.tsx`](../src/app/(tabs)/doctors.tsx)) and the **Doctor Details** profile screen ([`src/app/doctors/[id].tsx`](../src/app/doctors/[id].tsx)) work end-to-end — from responsive UI breakpoints to live **Redux Toolkit (`slice`, `thunks`, `selectors`)** and **Axios (`apiCall`)** integration matching the DrPlus website (`doctorplus-aarif`).

---

## 1. End-to-End Data Flow (Simple Overview)

```text
Screen UI (`doctors.tsx` / `[id].tsx`)
   │
   ├─ 1. Builds query params via `buildDoctorsQuery(...)` (or passes `doctorId`)
   ├─ 2. Dispatches Redux Thunk: `fetchDoctors(apiQuery)` or `fetchDoctorById(doctorId)`
   │        │
   │        ▼
   ├─ 3. Service (`src/services/doctors/doctors.api.ts`)
   │        │  Calls `apiCall('GET', '/v1/doctors', ...)` or `/v1/doctors/:doctorId`
   │        │  Validates & parses backend JSON into strict TypeScript models
   │        ▼
   ├─ 4. Redux Slice (`src/store/slices/doctors/doctors.slice.ts`)
   │        │  Updates `status` / `detailStatus` ('loading' -> 'succeeded' | 'failed')
   │        │  Stores `items`, `nextCursor`, `selectedDoctor`, or error messages
   │        ▼
   └─ 5. Selectors (`selectDoctors`, `selectSelectedDoctor`, etc.)
            Renders Skeleton -> Error + Retry -> Empty State -> Live Doctor Cards / Profile
```

---

## 2. File Structure (Where Everything Lives)

| Layer | File | Purpose |
| --- | --- | --- |
| **Types** | [`src/types/doctors.ts`](../src/types/doctors.ts) | `Doctor`, `DoctorProfileDetail`, `DoctorListResult`, `FetchDoctorsParams`, filter & sort types |
| **Query & Filter Helpers** | [`src/constants/doctors-filters.ts`](../src/constants/doctors-filters.ts) | Filter/sort options, `buildDoctorsQuery()` (server query params), `filterDoctorsClientSide()` (availability, rating, multi-band fee, experience sort), `buildActiveFilterChips()` |
| **API Service** | [`src/services/doctors/doctors.api.ts`](../src/services/doctors/doctors.api.ts) | `getDoctors(params)` (`GET /v1/doctors`) & `getDoctorById(doctorId)` (`GET /v1/doctors/:doctorId`) with runtime response parsers |
| **Redux Types** | [`src/store/slices/doctors/doctors.types.ts`](../src/store/slices/doctors/doctors.types.ts) | `DoctorsSliceState` & `DoctorsStatus` (`'idle' \| 'loading' \| 'succeeded' \| 'failed'`) |
| **Redux Thunks** | [`src/store/slices/doctors/doctors.thunks.ts`](../src/store/slices/doctors/doctors.thunks.ts) | `fetchDoctors` & `fetchDoctorById` (`createAsyncThunk` with `AbortSignal` & `describeApiError`) |
| **Redux Slice** | [`src/store/slices/doctors/doctors.slice.ts`](../src/store/slices/doctors/doctors.slice.ts) | `doctorsReducer` & `clearSelectedDoctor` action |
| **Redux Selectors** | [`src/store/slices/doctors/doctors.selectors.ts`](../src/store/slices/doctors/doctors.selectors.ts) | `selectDoctors`, `selectDoctorsStatus`, `selectDoctorsError`, `selectSelectedDoctor`, `selectDoctorDetailStatus`, `selectDoctorDetailError` |
| **UI Components** | [`src/components/doctors/`](../src/components/doctors/) | `DoctorCard`, `FilterSidebar`, `MobileFilterSheet`, `ResultsToolbar`, `DoctorStates` (skeletons + error retry card), and `detail/*` profile sections |
| **Screens** | [`src/app/(tabs)/doctors.tsx`](../src/app/(tabs)/doctors.tsx), [`src/app/doctors/[id].tsx`](../src/app/doctors/[id].tsx) | Live Expo Router screens for listing & specialist profile |

---

## 3. Backend Endpoints & Query Parameters

### `GET /v1/doctors` (`fetchDoctors`)
Built automatically by `buildDoctorsQuery()` in [`src/constants/doctors-filters.ts`](../src/constants/doctors-filters.ts):
- `q` — Trimmed search text (debounced by `300ms` while typing so the server isn't spammed on every keystroke).
- `spec` — Optional lowercase specialty slug (`?spec=cardiology`).
- `mode` — `'all'`, `'IN_CLINIC'`, or `'VIDEO'`.
- `lat`, `lng`, `radiusKm` — Sent automatically when a **Distance** filter (`5`, `10`, `20`, `50` km) is selected, using coordinates for the chosen area (`Banjara Hills`, `Jubilee Hills`, `Madhapur`, `Kondapur`, `Gachibowli`).
- `feeMin`, `feeMax` — Computed from selected consultation fee bands.
- `sort` — `'relevance'`, `'rating'`, or `'fee'` (`EXPERIENCE` sort is applied client-side via `filterDoctorsClientSide` just like the website).
- `limit` — Frontend-selectable page size (`5`, `10`, `15`, `20`, or `50`, defaulting to `5`) managed via `LimitSelectDropdown` in both `ResultsToolbar` and `DoctorPagination`.
- `cursor` — Opaque backend pagination cursor (`nextCursor`) tracked per page (`cursorsByPage`, `knownMaxPage`, `exactTotalItems`) inside `doctors.slice.ts` so `Previous`, `Next`, and page number buttons work seamlessly across Mobile, Tablet, and Desktop.

### `GET /v1/doctors/:doctorId` (`fetchDoctorById`)
- Triggered when navigating to `/doctors/[id]` using the doctor's opaque `doctorId` (`params: { id: doc.doctorId }`).
- Parses profile summary, qualifications, experience, sub-specializations, languages, clinics, weekly timings, consultation options, hospital affiliations, awards, memberships, and ratings into `DoctorProfileDetail`.

---

## 4. Navigation & Redirects

- **Home Search Bar (`src/app/(tabs)/index.tsx`):** Submitting a typed or **Voice-to-Text** (`<VoiceSearchButton />`) search navigates directly to `/doctors?q=<query>`.
- **Find Doctors Search Input (`DiscoveryHero.tsx`):** Includes inline **Voice-to-Text** mic button (`en-IN` live transcript via `useVoiceSearch`) that populates `q` and triggers live `GET /v1/doctors` results.
- **Doctor Card (`DoctorCard.tsx`):**
  - Tapping the doctor's photo/name or **`Profile` / `View Profile`** pushes `/doctors/[id]` (`id = doctor.doctorId`).
  - Tapping **`Book Appointment`** opens `<BookAppointmentModal />` directly with 2 consultation options (**In-Clinic Queue Token** & **Video Consultation**). See [BOOKING_FLOW.md](./BOOKING_FLOW.md).
- **Breadcrumb & `‹ Back to doctors`:** Uses `router.back()` when history exists, or falls back to `router.navigate('/doctors')` on direct deep links.

---

## 5. Responsive Breakpoints (`useBreakpoint`)

Configured via [`src/hooks/use-breakpoint.ts`](../src/hooks/use-breakpoint.ts) (`mobile < 768dp`, `tablet 768–1023dp`, `desktop >= 1024dp`):

| Screen | Mobile (`< 768dp`) | Tablet (`768–1023dp`) | Desktop / Wide (`>= 1024dp`) |
| --- | --- | --- | --- |
| **Find Doctors** | Location pill in top header; `[Filters]` bottom sheet (`MobileFilterSheet`) with draft + Apply/Reset; vertical `DoctorCard`; compact `Prev / Next` pagination. | Location inside search bar; collapsible 2-column `FilterPillGroups` panel; 2-tier `DoctorCard`; numbered pagination. | Permanent `276px` left `FilterSidebar` + 3-zone horizontal `DoctorCard` + numbered pagination & page-size selector. |
| **Doctor Details** | Stacked overview, jump-tabs, bio/services, credentials, clinics/timings, inline `ProfileBookingCard`, ratings + **sticky bottom `Book Consultation` bar**. | 2-column internal grids (Specializations/Languages, Qualifications/Affiliations, Services) + inline booking card + sticky bottom bar. | 2-column page layout: flexible left details column + `368px` right `ProfileBookingCard` column. |
