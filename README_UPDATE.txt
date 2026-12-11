KODY ACADEMY — WHAT’S NEW RELEASE

Changes
- Adds a three-page “What’s New” walkthrough after this update.
- Shows once per browser installation when the user next opens the updated site.
- Existing first-install onboarding remains unchanged and appears first for brand-new users.
- After the release walkthrough, any mandatory recall of previously missed questions continues normally.
- Preserves the course, streak modes, sound, feedback, centered three-tab navigation, and saved progress.

Install on GitHub Pages
1. Back up your progress from Profile before deploying.
2. Extract this ZIP. Upload the contents of this directory to the root of your existing kody_academy repository (not a surrounding folder).
3. Keep the icons folder spelled lowercase: icons/.
4. Ensure index.html, manifest.webmanifest, and service-worker.js are at repository root.
5. Commit and allow GitHub Pages to publish. Open the installed PWA again.
6. View the three update slides, or use Skip. The walkthrough will not repeat on subsequent opens of this release.

Do not clear Chrome's site data; that could erase progress.
Note: The tour is tracked in localStorage per browser/site origin. It is distinct from the saved course progress.
