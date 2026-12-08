KODY ACADEMY — EVERY-OPENING RECALL UPDATE

WHAT CHANGED
- On every app launch, unresolved mistakes from CTFL, SDET and field labs appear before the learning path.
- Up to five previously failed questions are asked per opening. There is no gate if the mistake bank is empty.
- An interrupted opening recall resumes on the next launch. Another launch after completing it starts a fresh recall if mistakes remain.
- Returning to an installed app after 30 seconds in the background also triggers the gate, if mistakes remain.
- The home header's music note now correctly toggles background music on/off.
- Background music is mixed lower than sound effects; music ducks during interactions and celebrations.
- All interactive clicks play UI sounds when sound effects are enabled.
- Enhanced success feedback and lesson/field lab completion animations.
- Tutorial replay remains available in Profile / Settings and backup.

HOW TO DEPLOY
1. Export your progress backup from Profile before updating.
2. Extract this ZIP, then upload index.html, manifest.webmanifest, service-worker.js and the lowercase icons/ folder to the ROOT of the GitHub Pages repository.
3. Commit changes; confirm GitHub Pages publishes the new version.
4. Close and reopen the installed PWA. You may need one additional reload to activate the updated service worker.
5. Do NOT clear site storage if you want to retain progress.

IMPORTANT
- Browsers may require a first tap before audible music starts.
- The app does not bypass device media-volume settings or silent-mode restrictions.
- Your progress still uses the existing 'ctfl_quest_offline_v1' localStorage key.
