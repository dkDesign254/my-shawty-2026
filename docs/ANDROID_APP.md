# Android app build

## Current build output

This repository now includes a Capacitor Android wrapper configuration and a GitHub Actions workflow that creates an installable **debug APK**.

- Application ID: `com.thelucrebag.myshawty`
- Display name: `My Shawty`
- Runtime: the existing web experience bundled locally inside the Android WebView
- Build command: `npm run build:android:web`
- Workflow: `.github/workflows/android-test-build.yml`
- Trigger: manual workflow dispatch or a tag matching `android-test-v*`
- Artifact: `my-shawty-android-debug-apk` (30-day retention)

The workflow generates the Android project during CI, syncs the current site files, builds `assembleDebug`, and uploads the APK as a workflow artifact.

## Release boundary

The debug APK is suitable for installation and device testing. It is **not** a production-signed release. It uses Android's debug signing configuration and must not be presented as a verified Play Store or public production build.

A production release still requires:
- a protected release keystore and passwords stored as repository or environment secrets;
- a signed release build and signing verification;
- a versioning and upgrade strategy;
- an Android device QA pass, including navigation, media access, offline behavior and screen sizing;
- a public release artifact and documented installation instructions.

Do not commit a keystore, passwords, access tokens or other signing secrets.
