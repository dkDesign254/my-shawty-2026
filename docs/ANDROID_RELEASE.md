# Android production release

## Release workflow

The repository has two distinct Android pipelines:

- **Android APK test build** creates a debug-signed APK for device testing.
- **Android production release** creates a release-signed APK and AAB. It runs manually with a semantic version or on a tag named `android-vX.Y.Z`.

The production workflow fails closed when any signing secret is missing. It does not silently fall back to a debug key.

## Required protected GitHub secrets

| Secret | Purpose |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded release keystore file |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Signing key alias |
| `ANDROID_KEY_PASSWORD` | Signing key password |

Use a dedicated production keystore and retain a secure offline backup. Never commit the keystore or its passwords. Losing the signing key can prevent future updates to the same Android application identity.

## Release procedure

1. Generate a dedicated Android release key and back it up securely.
2. Add the four values above as protected GitHub secrets. Prefer a GitHub Environment named `production` with required reviewers; attach it to the workflow job before release.
3. Run **Android production release** manually with a version such as `1.0.0`, or push a tag such as `android-v1.0.0`.
4. Confirm the workflow verifies the APK signature and uploads both APK and AAB artifacts.
5. Install the signed APK on a physical Android device and test navigation, media access, authentication, offline startup, archive access and notifications.
6. Keep the same keystore for every subsequent update and increase the version code.

The workflow uses the GitHub Actions run number as Android version code and the supplied semantic version as version name.

## Current release boundary

A signed production pipeline is prepared, but a production APK/AAB is not yet available until the owner configures the protected signing secrets. No release key has been generated or stored by this project work. Physical-device QA and public distribution are separate release gates.
