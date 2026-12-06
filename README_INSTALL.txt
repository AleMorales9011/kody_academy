KODY ACADEMY — INSTALLABLE PWA (GITHUB PAGES)

WHAT IS INCLUDED
- index.html              Full current Kody Academy app; CTFL + SDET + daily first-opening review
- manifest.webmanifest    Name, standalone mode, theme, Android icons
- service-worker.js       Pre-caches the app for offline study; network-first updates
- icons/                  Kody standard, maskable Android, Apple and favicon PNGs

HOW TO DEPLOY ON GITHUB PAGES
1. Unzip the package. Do not upload the ZIP as a file; upload its contents.
2. In the GitHub repository used for Kody Academy, upload index.html,
   manifest.webmanifest, service-worker.js, and the entire icons/ folder
   to the same published branch/folder (commonly main / root).
3. Settings > Pages > Build and deployment > Deploy from a branch;
   choose the branch and / (root), and Save.
4. Visit https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
   (or your custom GitHub Pages domain).
5. Wait for the actual website to show the new app and confirm the icon URLs load.

INSTALL ON ANDROID (CHROME)
1. Open that HTTPS address in Chrome, not via content://Downloads.
2. Chrome menu (three dots) > Install app / Add to Home screen.
3. Launch Kody Academy from its new green Kody icon.
4. Open the app once while connected so the offline app shell gets cached.
5. Test with Wi-Fi/mobile data off; lessons should still open.

INSTALL ON IPHONE (SAFARI)
1. Open the GitHub Pages address in Safari.
2. Share > Add to Home Screen > Add.

PROGRESS AND DAILY REVIEW
- This package keeps the same browser storage keys and existing study logic.
- Updating the files on the SAME GitHub Pages URL should not erase progress.
- Changing the domain, running the file directly from Downloads, switching browsers,
  or clearing site data can make the old local progress inaccessible.
- Export JSON from the old app's Profile BEFORE switching origins; import after.
- Review opens automatically only on the first daily app opening when eligible.
  Reopening an interrupted review that day resumes it; regular self-directed
  practice remains disabled in the unified learning path.

UPDATES
- When you modify the website in future, bump CACHE_VERSION in service-worker.js
  so installed PWAs refresh their cached files.
- Do not change the localStorage key without deliberate data migration.
- The site needs HTTPS (GitHub Pages provides it); file:// or content:// cannot install a PWA.
