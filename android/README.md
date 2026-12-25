## Widget companion 0.3.0

Share receiver silently imports study snapshots. Manual launch opens a branded status centre. Four compact widgets remain unchanged.

# Kody Widgets companion — v0.1.0

Android Studio project. Open this `android/` folder as a project, not the repository root.

The root of this repository is the Kody Academy PWA; this folder contains the independent native Android home-screen companion.

### Build APK using GitHub Actions

Go to **Actions → Build Kody Widgets Android APK → Run workflow**. After it succeeds, download `KodyWidgets-v0.1.0-debug-APK` and extract `app-debug.apk`. Install on your Android phone, then add widgets through the home-screen widget picker.

### Study-data sharing

From **Kody Academy → Profile → Sync Android widgets** use the Android share sheet and select Kody Widgets. This is manual synchronization; Chrome storage is not automatically available to native Android apps. The imported snapshot does not change your study progress.

This companion is a source project. It has not been compiled or device-tested in this environment.
