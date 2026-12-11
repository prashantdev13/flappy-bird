# Play Store Release & Documentation Guide

## 1. App Identity
- **App Name:** Flappy Bird
- **Package Name / Application ID:** `com.prashantdev13.flappybird`
- **Source Icon Folder:** `.\icon`
- **Promo & Screenshots Folder:** `.\store-assets`

## 2. Build & Signing Checklist
- [ ] Generate a dedicated Release Keystore (`.jks`) and back it up safely (never commit passwords/secrets to public Git).
- [ ] Configure `signingConfigs` and `release` buildType in `.\android\app\build.gradle`.
- [ ] Increment `versionCode` (integer) and update `versionName` for every release.
- [ ] Generate signed Android App Bundle (`.aab`) via `.\gradlew bundleRelease` inside `.\android`.

## 3. Google Play Console Checklist
- [ ] Play Console Developer Account registered.
- [ ] Store Listing filled: App Title, Short Description, Full Description, App Icon (`512x512` PNG), Feature Graphic (`1024x500`), and Screenshots (`.\store-assets`).
- [ ] Privacy Policy URL added (if applicable).
- [ ] Content Rating & Data Safety declarations completed.
- [ ] Closed testing / release track requirements verified before Production rollout.
