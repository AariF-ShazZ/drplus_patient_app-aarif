# Home Screen & Bottom Navigation Guide

This document explains how the **DrPlus Patient Mobile Home Screen** and persistent **Bottom Navigation** are structured, where website-synced copy/assets live, and how future developers can extend or connect real navigation/APIs.

---

## 1. Website Parity & Source of Truth

All Home Screen copy, service items, and upcoming roadmap items mirror the existing DrPlus patient website (`doctorplus-aarif/src/features/home/`) rather than generic healthcare filler text:

- **Centralized Copy File:** [`src/constants/home-content.ts`](../src/constants/home-content.ts)
  - `HOME_HERO_CONTENT` — *"Your Health, Our Priority"*, *"Better Healthcare for a Healthier Tomorrow"*, *"DrPlus connects you with trusted healthcare services, expert doctors and innovative solutions."*, *"Explore Services"*
  - `HERO_FEATURES` — `Expert Doctors`, `Online Appointment`, `Secure & Private`, `24/7 Health`, `Comprehensive`
  - `HOME_SEARCH_CONTENT` — `"Search doctors, specialties, clinics..."`
  - `HOME_SERVICES_CONTENT` & `SERVICES` — `General Consultation`, `Diagnostics & Tests`, `Telemedicine`, `Preventive Care`
  - `HOME_UPCOMING_CONTENT` & `UPCOMING_SERVICES` — `Innovative Healthcare Solutions Coming Soon` + `AI Health Assistant`, `Smart Health Monitoring`, `Personalized Health Plans`, `And More…`
  - `HOME_CTA_CONTENT` — `"Your Health Matters to Us"`, `"Join DrPlus today and take the first step towards better health."`, `"Get Started"`
- **Official Website Images:**
  - `assets/images/home/hero-doctor.png` (Hero doctor portrait)
  - `assets/images/home/pediatric-dental.jpg` (Upcoming Services clinic banner)

> **Maintenance tip:** Whenever homepage text or services change on the DrPlus website, update [`src/constants/home-content.ts`](../src/constants/home-content.ts) — no layout restructuring needed.

---

## 2. Component Architecture

```text
src/
├── app/
│   ├── _layout.tsx                       # Root Stack navigator
│   └── (tabs)/
│       ├── _layout.tsx                   # Bottom Tabs navigator wired to BottomNavigation
│       ├── index.tsx                     # Home Screen (default '/' route)
│       ├── doctors.tsx                   # Find Doctors tab placeholder
│       ├── appointments.tsx              # Appointments tab placeholder
│       └── profile.tsx                   # Profile tab placeholder
├── components/
│   ├── ui/
│   │   ├── Icon.tsx                      # Shared 24x24 SVG vector icons (react-native-svg)
│   │   └── BrandMark.tsx                 # Official DrPlus cross mark + wordmark
│   ├── navigation/
│   │   ├── BottomNavigation.tsx          # Custom safe-area-aware bottom tab bar
│   │   └── TabPlaceholderScreen.tsx      # Temporary placeholder for upcoming tabs
│   └── home/
│       ├── HomeHeader.tsx                # Compact sticky top bar (logo, bell, profile avatar)
│       ├── HomeHero.tsx                  # Mobile hero banner + HeroHighlightsStrip
│       ├── DoctorSearchBar.tsx           # Elevated pill search input + action button
│       ├── HomeServicesSection.tsx       # Responsive 2-column grid of DrPlus services
│       ├── ServiceCard.tsx               # Individual service card with icon & arrow affordance
│       ├── UpcomingServicesSection.tsx   # Coming Soon clinic card + 4 upcoming roadmap items
│       ├── HomeCTA.tsx                   # Primary teal CTA banner + stethoscope/heart artwork
│       └── index.ts                      # Barrel exports for Home components
└── constants/
    └── home-content.ts                   # Typed website-synced copy & items
```

---

## 3. Connecting Real Features in Upcoming Stages

1. **Doctor Search (`DoctorSearchBar`):**
   - Currently routes to `/doctors` on submit. When the Doctor Listing screen is built in `src/app/(tabs)/doctors.tsx`, pass `{ q: searchQuery }` via `router.push({ pathname: '/doctors', params: { q: query } })`.
2. **Services Navigation (`HomeServicesSection`):**
   - `onServicePress(service)` passes the clicked `ServiceItem` (`service.id`, `service.title`) so each card can deep-link into filtered doctor search or service details.
3. **Header Avatar & Main CTA (`HomeHeader` / `HomeCTA`):**
   - Once Auth & `/me` state are added, `HomeHeader` can display the patient's initials/avatar when authenticated, and `HomeCTA` ("Get Started") can route unauthenticated users to Registration or authenticated users to Find Doctors.
