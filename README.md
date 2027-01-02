# Kody Academy v1.2.6

Expanded questions and deeper technical lessons. See CHANGELOG.md.

# Kody Academy v1.1.9 · One-repository release

**One repository hosts three modules:** root PWA, `android/` native widget + launcher APK, and `extension/` desktop Chrome hands-on lab companion.

## Install on Android (one APK)

Use GitHub Actions → **Build Kody Widgets Android APK** → download artifact `KodyWidgets-v0.4.0-debug-APK` → install APK. This single APK includes the native calendar, focus-minute, lesson-streak and motivation widgets **and** a Kody Academy launcher shortcut. Tapping the icon opens the live hosted PWA in your browser profile; it does not embed the curriculum offline into the APK. The existing PWA remains usable directly in Chrome. Never clear browser site data when updating. The Android Share target remains named **Kody Widgets**.

## One-tap widget update

Finish a lesson, tap **Update widgets** in the prompt, then choose **Kody Widgets** from Android Share. Alternatively use Profile → Sync my widgets. Sharing is explicit; Android Share completion cannot guarantee receiver import succeeded. Use the Widget Centre/your home-screen display to verify.

## Focus Studio

Use the new Focus tab or Home daily-focus CTA. Start a 30-minute or one-hour session. Sessions persist an end timestamp, so they can be resumed after reopening. The full-screen celebration appears after the app returns while the timer has expired. Browser suspension limits exact on-time display; the PWA does not register an Android alarm. Focus history is saved in your standard progress backup. An early-ended session is not credited. Time is the primary daily goal; lesson streak remains a different historical measure.

## Desktop Chrome Lab Companion

Load `extension/` unpacked from `chrome://extensions` with Developer Mode. Open Kody Academy in the same desktop Chrome window, click **Read my progress**, choose a chapter, optionally enter your own ChatGPT Project URL, and click **Copy lab & open ChatGPT**. Paste the prompt into the conversation. The extension doesn't automatically execute code or assert completion. Google Chrome for Android does not support desktop extensions.

## Releasing

Update your local clone with the contents of this ZIP while preserving `.git/`, then use `git status`, `git add -A`, `git commit -m "Release Kody Academy v1.1.9 and widgets v0.4.0"`, and `git push origin main`. GitHub Pages serves root PWA; workflow builds `android/` only when it changes.

---

# Kody Academy — single repository

This repository contains both **Kody Academy v1.1.7** (the installable web PWA) and **Kody Widgets Android Companion v0.1.0** (native Android home-screen widgets).

## Repository layout

- `index.html`, `manifest.webmanifest`, `service-worker.js`: PWA, published from the repository root on GitHub Pages.
- `icons/`, `skins/`: PWA artwork and installed app icons.
- `version.json`, `build_version.py`, `CHANGELOG.md`: PWA release metadata.
- `android/`: standalone Android Studio project (not linked as an asset by the PWA).
- `.github/workflows/build-kody-widgets.yml`: APK build when Android code changes, or on manual dispatch.

## Update the GitHub repository

1. Back up your PWA progress using Profile → Export JSON. Replacing repository source files should not clear browser storage, but a backup is recommended.
2. Copy all files/folders from this package into your existing `kody_academy` clone, replacing matching root PWA files and adding `android/` and `.github/`.
3. Run `git status` to inspect changes; then `git add -A`, `git commit -m "Add Kody Android widgets companion alongside PWA"`, `git push origin main`.
4. Your existing GitHub Pages configuration can remain **Deploy from branch → main / (root)**. The PWA stays at the same URL; the Android source is in a subdirectory and does not affect PWA routes. Note: branch-based GitHub Pages may make source files from `android/` available via site paths. To publish *only* the web assets, configure a dedicated Pages build workflow with a staged public directory in a future deployment change.
5. In GitHub, open **Actions → Build Kody Widgets Android APK → Run workflow** and download the APK artifact after the build passes.

## Important

- The Android APK has not been compiled or tested here; the workflow runs a real Android build in GitHub Actions. If the workflow reports a compiler error, fix that before installing.
- PWA progress remains in Chrome local storage. Sharing a snapshot from Profile refreshes widget data on the device. This initial implementation does not continuously sync.
- Web version and Android companion version are independent: `1.1.7` and `0.1.0`.
- Keep the `icons/` and `skins/` folder names lowercase on GitHub Pages.
