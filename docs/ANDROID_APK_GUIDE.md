# Android APK Build & Team Sharing Guide (EAS Build)

This guide explains **how** a shareable Android `.apk` is built for the **Doctor Plus** mobile app using **Expo Application Services (EAS)** — without needing Android Studio or a local Gradle setup — and how any team member can rebuild or share new versions.

---

## 1. Key Concepts (Quick Understanding)

| Term | What It Means |
| --- | --- |
| **APK vs AAB** | **`.apk`** is a direct-install Android file you can download and share on WhatsApp/Slack/Drive to install on any Android phone. **`.aab`** (Android App Bundle) is only for uploading to Google Play Store. |
| **EAS Build (Cloud)** | Expo's cloud servers run `expo prebuild` (generating `android/` from `app.json`), compile native Android code with Gradle, sign it with your Android Keystore, and give you a downloadable `.apk` link + QR code. |
| **`eas.json` Profiles** | `development` = dev client build for debugging; **`preview`** = standalone **`.apk`** for internal testing & team sharing; `production` = **`.aab`** for Google Play Store release. |
| **CNG (Continuous Native Generation)** | We never edit `android/` by hand. Everything native (App Name, Package ID, Adaptive Icons, Splash Screen, SecureStore plugin) comes automatically from `app.json`. |

---

## 2. Files That Control the Android APK

1. **[`app.json`](../app.json)**
   - `expo.name`: `"Doctor Plus"` — App name shown under the icon on Android phones.
   - `expo.android.package`: `"com.doctorplusdev.drplus_patient_appaarif"` — Unique Android package identifier.
   - `expo.icon` & `expo.android.adaptiveIcon`: Points to the `1024×1024` Doctor Plus icons inside `assets/images/`.
   - `expo.plugins`: `expo-router`, `expo-splash-screen` (`#0E7C74` + `splash-icon.png`), and `expo-secure-store`.
   - `expo.extra.eas.projectId`: Links this repo to your Expo EAS cloud project.

2. **[`eas.json`](../eas.json)**
   ```json
   "preview": {
     "distribution": "internal",
     "android": {
       "buildType": "apk"
     }
   }
   ```
   Setting `"buildType": "apk"` inside the `preview` profile is what tells EAS to produce a directly installable **`.apk`** instead of a Play Store `.aab`.

---

## 3. Step-by-Step: How to Build a New Shareable APK

### Step 1 — Pre-Build Health Checks (Always Run First)
Before starting a cloud build, verify there are no TypeScript or missing-asset errors:
```bash
npx tsc --noEmit
npx expo-doctor
```

### Step 2 — Check Expo Login
```bash
npx eas-cli@latest whoami
```
If not signed in, run `npx eas-cli@latest login` and log in with the `doctorplus-dev` Expo account.

### Step 3 — Run the Android APK Cloud Build
```bash
npx eas-cli@latest build --platform android --profile preview
```
What happens during this command:
1. EAS zips your project (respecting `.gitignore`, excluding `node_modules`) and uploads it to Expo Cloud.
2. EAS automatically signs the APK using the managed **Android Keystore** stored safely on Expo's servers.
3. Expo Cloud runs `npm install`, `expo prebuild`, bundles JavaScript via Metro/Hermes, and compiles the native `.apk` via Gradle (usually 5–10 minutes).
4. When finished, EAS prints a **direct `.apk` download link** and **QR code** (also available anytime at [expo.dev](https://expo.dev) under your project's **Builds** tab).

---

## 4. How to Install & Share the APK with Your Team

1. **Download / Share:** Copy the build's `.apk` download link (or download the `.apk` file and share it on WhatsApp/Slack/Drive).
2. **Install on Android Phone:**
   - Open the `.apk` file on the Android device.
   - If Android prompts *"For your security, your phone is not allowed to install unknown apps from this source"*, tap **Settings → Allow from this source**, then tap **Install**.
   - If Google Play Protect shows a scan prompt (normal for internal non-Play-Store APKs), tap **Install anyway** (or **Scan app → Install**).

---

## 5. Important Note About Backend API URL in Shared APKs

Right now `.env` uses `EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api`.
- When you share an APK with teammates on different networks, `localhost` on their phone cannot reach your local PC.
- **UI screens** (Home, Sign In, Register, Profile, Settings, Navigation) work offline on any phone immediately.
- For **live Login / Register / `/me` APIs** to work on teammates' phones, deploy your Express backend to a public URL (e.g., Render / Railway / EC2 / ngrok) and add it under `eas.json` → `build.preview.env`:
  ```json
  "preview": {
    "distribution": "internal",
    "android": {
      "buildType": "apk"
    },
    "env": {
      "EXPO_PUBLIC_API_BASE_URL": "https://your-backend-domain.com/api"
    }
  }
  ```
  Then re-run `npx eas-cli@latest build --platform android --profile preview`.
