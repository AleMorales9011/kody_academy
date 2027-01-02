## v1.2.6 — Lesson UI Restoration and Content Audit (2027-01-01)
- Removed visual mental-model panel and Home link; chapters remain accessible.
- Removed the Keep improving card from Exams.
- Removed large REVISIT labels from completed step cards.
- Fixed completed-lesson question and answer layouts, action buttons and feedback styles.
- Added 15 applied OOP questions for weaker parts of the learning bank (359 total SDET questions).
- Kept completion history, focus-minute streaks and exams unchanged.

# Kody Academy v1.2.5 — Expanded Knowledge Bank and Technical Deep Dives

- +54 original CTFL questions (81 → 135), including applied reasoning, boundary/decision/state/risk scenarios.
- +32 SDET practice questions (312 → 344), across automation, HTTP, SQL, Java and security.
- 43 command-level guides with WHAT/WHY/WHEN/HOW/VERIFY and formatted code.
- Expanded applied reasoning in all 27 core CTFL lessons, including completed-lesson replay.
- Old IDs, app progress, daily Focus goals, streaks, exams, widgets, and Chrome companion kept compatible.

## v1.2.4 — Full exams and completed-lesson replay

- Removed the separate 10-question diagnostic test.
- Full-length CTFL and SDET tests rotate questions and answer positions from the available banks, subject to bank limits.
- Completed CTFL, SDET and field-lab steps can be replayed, including knowledge-check questions. Replay leaves progression, original completion timestamps and XP unchanged.
- Retained Focus Studio, progress storage, offline assets, and companions.

## v1.2.3 — Unified Exams and fresh practice tests (2027-01-01)
- Remove redundant Repeatable Knowledge Check card from Exams.
- Add a single Start 10-question test action inside the main Exams hero.
- Select a different set of CTFL questions on each attempt where possible, with order variation otherwise.
- Preserve locked final mock exams, missed-answer tracking, and existing learning data.

## v1.2.2 — Time-led study goals (2027-01-01)

- Focus is the single daily goal and streak dashboard.
- Choose daily target and countdown duration in increments of 15 minutes (15–240).
- Multiple completed sessions contribute to the same day; stopped sessions earn no time.
- Time-based streaks replace lesson-count streaks; saved lesson progress is retained.
- Remove redundant Home goal and Profile goal planner/session journal screens.
- Keep private saved completion metadata and exported progress backups to avoid data loss.

## v1.2.1 — 2027-01-01
- Separate Kody Widgets launcher from Kody PWA; one launcher icon in widget APK.
- Four tabs: Home, Focus, Exams, Profile.
- Repeatable CTFL diagnostic question mixes in Exams, with recorded weak areas; final mock still gated.
- Light-theme Focus Studio with an actual remaining-time circular progress indicator.

## v1.2.0 — Neon Focus and Widget Refresh (2026-12-30)

- Focus Studio redesigned with Kody mascot, neon lime progress ring, focus minute goal, motivational quote, 30/60-minute selector, and session-history control.
- Main tabs standardized: Home, Focus, Exams, Practice, Profile.
- Android calendar has circular study days and prev/next month navigation; quote widget has clean two-line study motivation layout.
- Android Widget Centre gains a separate gear icon and launcher entry, while Academy retains its own icon.
- Existing study progress, widget sync format and timer history preserved.

# Kody Academy Changelog

## v1.1.9 — 2026-12-30 — Focus Studio, Concept Maps & Lab Companion

- Added a **Focus Studio** with 30-/60-minute wall-clock countdowns, completion celebration and per-day session log. A session only counts if the timer expires; ending early does not credit minutes. Focus history included in full progress JSON backup.
- Reframed daily targets: **focus minutes primary (30 or 60)** and **new lessons secondary (1/3/5)**; preserved existing lesson-streak history rather than rewriting it.
- Added an optional **Update Android widgets** prompt after newly completed lessons, using Android Share. The PWA cannot verify the receiver successfully saved the snapshot.
- Updated native daily-goal widget to use focus minutes; included focus session days in the study calendar; fixed saved last-sync timestamp; smaller calendar, motivational quote rotation and matching mascot app icon.
- Added an **Android launcher** to the same companion APK. It launches the hosted PWA on its original origin, so it uses existing browser progress. Not a fully offline embedded native app.
- Added **desktop Chrome Lab Companion v0.1.0**, a separate unpacked extension: reads only chapter/progress/missed-question summaries on explicit click, copies a tailored lab prompt and opens the user-configured ChatGPT project URL. Requires desktop Chrome; no mobile extension support.
- Added **Concept Map** in the learning path, with 8 general-to-specific conceptual branches and practical lab targets.
- Added code formatting for explicit fenced and inline code; syntax boxes for SQL/API examples and expanded WHAT/WHY/HOW for HTTP methods and common status codes. Prevented common English words from being introduced as SQL clauses.
- Limited background music to the Home page, and matched Profile hero mascot to the active unlocked skin.

### Validation status

- JavaScript syntax and browser simulation: Home, Concept Map, Profile, Focus timer, celebration, back-navigation and mobile widths checked.
- XML resources and ZIP structure: validated.
- Android APK: **not compiled here**. Build via GitHub Actions and device-test before uninstalling/replacing a working version.
- Desktop Chrome extension: static validation; live installation and ChatGPT handoff need a browser test.

## v1.1.8 · 2026-12-24 — Silent widget sync and recall celebration

- Android companion v0.3.0 uses a transparent share receiver; normal sync does not open its dashboard.
- Companion launcher is a small branded Widget Centre, with no Open Academy button or automatic recall redirect.
- Kody Profile offers a compact widget sync button and in-app branded confirmation after Android Share completes.
- Rebuilt Opening Recall Complete as a full-viewport Kody celebration with the active skin.
- Study records, XP, streak, and recall selection remain unchanged.
- Note: Android Share completion is not a delivery receipt; confirmation says the snapshot was sent, not that installation was verified.

# Kody Academy — Change Log

## v1.1.7 — Android Widgets Companion Sync (2026-12-24)

- **Android home-screen widgets:** Profile now offers a one-tap share action to sync dated study activity, streak, daily goal and XP with the native Kody Widgets companion (installed separately).
- **Private, user-controlled sync:** The widget snapshot uses Android Share; no cloud account required. Tap Sync after studying to refresh widget data.
- **Stable chapter history interstitials:** A dedicated full-screen story prevents invisible overlays from trapping controls and adds replay per chapter.
- **Larger current Kody skin card:** Home now displays a large active skin, a personalized mastery description, the next evolution and chapter progress.
- **Restored app startup:** Restored missing curriculum, lesson navigation, and feedback functions so the app launches normally.
- **Complete PWA assets:** Restored icons, skins, manifest, and offline service worker into the release package.
- **Unified finish experiences:** The old mission-complete and daily-goal screens now use the same joyful full-screen visual language as the newer celebration flows.
- **Concepts Connected refresh:** Lesson completion now uses a larger mascot, brighter styling, and clearer earned-progress summaries.
- **Desktop home polish:** The Kody Academy brand area on desktop has more room, so the logo and label no longer clip.
- **Skin names and levels:** Home and wardrobe now show Kody's current mastery skin name and level, making progression easier to follow.
- **Joyful milestones preserved:** Module-complete celebrations, combo celebrations, chapter level-ups, and answer feedback improvements remain in place.
