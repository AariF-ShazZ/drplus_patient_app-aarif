# Google Maps, Live GPS & Clinic Route Guide (`src/components/maps`)

This guide explains how the **Ola / Uber style Patient GPS + Clinic Google Maps** feature is built in the **DrPlus Patient Mobile App** — from requesting patient location permission to passing coordinates to the backend and rendering dual markers, street route polylines, and live distances.

---

## 1. Installed Libraries

Installed via `npx expo install` (both pre-bundled in **Expo Go** and compatible with **EAS Build**):
- **`expo-location`** — Requests foreground GPS permission (`requestForegroundPermissionsAsync`), fetches `{ latitude, longitude }` (`getCurrentPositionAsync`), and converts coordinates into a readable area label (`reverseGeocodeAsync`).
- **`react-native-maps`** — Renders native **Google Maps** (`<MapView>`), custom Patient & Clinic markers (`<Marker>`), search radius (`<Circle>`), and Ola/Uber-style connecting routes (`<Polyline>`).

---

## 2. Step-by-Step End-to-End Flow

```text
1. Patient Permission (`expo-location`)
   └─ `detectCurrentLocation` thunk asks permission -> stores `{ latitude, longitude, label }` in Redux `location` slice.
      (If denied or GPS off, falls back gracefully to manual city area coordinates.)

2. Backend Geo Query (`GET /v1/doctors?lat=...&lng=...&radiusKm=...`)
   └─ `buildDoctorsQuery()` sends `lat`, `lng`, `radiusKm`, and optional `sort=distance` ("Nearest to Me").
   └─ Backend MongoDB `$geoNear` (`2dsphere` index) filters/ranks nearby clinics and returns `latitude`, `longitude`, & `distanceKm`.
   └─ Smart Emulator Fallback: If testing from an emulator/city >50km away with no strict distance filter, `getDoctors()` automatically falls back so clinics still appear on the map.

3. Ola / Uber Style Map Rendering (`src/components/maps/`)
   ├─ Origin Marker: Patient's GPS dot ("Your Location")
   ├─ Destination Marker(s): Doctor Clinic hospital / fee pins (`₹800`)
   ├─ Route Polyline: Street driving geometry (OSRM) with smooth Bezier curved-arc fallback
   ├─ Floating Distance + ETA Badge: e.g. `2.8 km · ~9 min` + `Recenter` & `Live GPS` buttons
   └─ Turn-by-Turn Action: `Navigate` button launches native Google Maps driving directions
```

---

## 3. File Structure & Responsibilities

| File | Responsibility |
| --- | --- |
| [`src/services/location/location.service.ts`](../src/services/location/location.service.ts) | `requestAndGetPatientLocation()` — foreground GPS permission, coordinate read, and reverse geocoding. |
| [`src/store/slices/location/*`](../src/store/slices/location/) | Redux `location` slice (`coords`, `label`, `source: 'gps' \| 'manual'`, `permissionStatus`), `detectCurrentLocation` thunk, and `setManualLocation` action. |
| [`src/components/doctors/LocationPickerModal.tsx`](../src/components/doctors/LocationPickerModal.tsx) | Modal combining **"Use My Current Location (GPS)"** button + popular city area fallback list. |
| [`src/components/maps/route-utils.ts`](../src/components/maps/route-utils.ts) | Pure math & routing helpers: `haversineDistanceKm`, `estimateDriveMinutes`, `buildCurvedRouteArc`, `fetchDrivingRoute`, `computeBoundingRegion`, and `buildGoogleDirectionsUrl`. |
| [`src/components/maps/ClinicRouteMap.native.tsx`](../src/components/maps/ClinicRouteMap.native.tsx) | Native iOS/Android 1-to-1 **Patient ➔ Clinic** Google Map (`MapView`, `Marker`, `Polyline`, auto-zoom `fitToCoordinates`, `Navigate` CTA). |
| [`src/components/maps/ClinicRouteMap.tsx`](../src/components/maps/ClinicRouteMap.tsx) | Safe Web & TypeScript fallback visual route card (keeps `expo start --web` and `tsc` error-free). |
| [`src/components/maps/NearbyDoctorsMap.native.tsx`](../src/components/maps/NearbyDoctorsMap.native.tsx) | Multi-pin discovery map for **Find Doctors (`Map` tab)** with clickable `₹Fee` markers, active route line, and floating bottom Doctor Card. |
| [`src/components/maps/NearbyDoctorsMap.tsx`](../src/components/maps/NearbyDoctorsMap.tsx) | Web & TypeScript fallback for multi-doctor map view. |

---

## 4. Where Maps Appear in the App

1. **Find Doctors Screen (`List ⇄ Map` Toggle in [`doctors.tsx`](../src/app/(tabs)/doctors.tsx)):**
   - Switch from **List** to **Map** in the toolbar to view all nearby doctors as interactive clinic fee pins around your GPS dot.
   - Tap any doctor pin to draw the route line (`You ➔ Clinic`), see distance + drive time, and tap **Navigate**, **Profile**, or **Book Appointment** from the floating bottom card.
2. **Doctor Details Screen — Clinics & Schedule ([`DoctorClinicsScheduleSection.tsx`](../src/components/doctors/detail/DoctorClinicsScheduleSection.tsx)):**
   - Each clinic card embeds a live `<ClinicRouteMap />` showing your position, the clinic marker, connecting route line, distance/ETA, and **Navigate** button.
3. **Book Appointment Modal — In-Clinic Queue Token ([`InClinicTokenForm.tsx`](../src/components/doctors/booking/InClinicTokenForm.tsx)):**
   - Selecting **In-Clinic Consultation** displays the route map for the chosen clinic right alongside the live queue token preview (`#T-XX`).

---

## 5. Production APK Google Maps API Key Setup (`eas build`)

- **Expo Go Testing:** Works immediately out of the box without any extra configuration.
- **Standalone Android / iOS APK (`eas build`):** Before shipping a standalone production/preview APK with Google Maps tiles, add your Google Maps SDK key inside [`app.json`](../app.json):

```json
"android": {
  "config": {
    "googleMaps": {
      "apiKey": "YOUR_ANDROID_GOOGLE_MAPS_API_KEY"
    }
  }
},
"ios": {
  "config": {
    "googleMapsApiKey": "YOUR_IOS_GOOGLE_MAPS_API_KEY"
  }
}
```
