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
