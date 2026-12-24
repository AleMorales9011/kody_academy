# Kody Widgets v0.2.0 — Compact home-screen layout

No changes to the existing PWA or its local study data.

## Default widget sizes
- Calendar: 4 columns × 3 rows (month overview, 42 cells).
- Daily goal: 2 × 1.
- Study streak: 2 × 1.
- Study motivation: 4 × 1 (rotates daily, replaces QA quotes).

This arrangement occupies 5 rows on a 4-column Android launcher (calendar 3, goal and streak side by side in 1, quote in 1). On devices with smaller 4 × 4 grids, a 5-row layout will not fit. Change the launcher grid to at least 4 × 5 in home-screen settings, or place widgets across screens. Actual launcher size mapping varies by device.

## Install
Run the GitHub Actions build from `.github/workflows/build-kody-widgets.yml`, download the resulting APK artifact, and install as an update over the existing companion (same application ID, increased versionCode). If widgets retain old cell sizes, remove and re-add them to the home screen.

Study data is synchronized by the existing Profile → Sync Android widgets action, not continuously.

## Validation
XML parsing and source checks passed. Real device layouts and Android APK compilation require the GitHub Actions build and a launcher test.
