## Kody Widgets v0.5.1
Only the Kody Widgets launcher icon is shown. Kody Academy itself is the separately installable Chrome PWA; the companion retains background widget sync and refresh.

# Kody Academy Android Widgets v0.4.0

Native Android 26+ widgets, built with GitHub Actions. App icon shares the Kody Academy mascot.

## Compatibility

One APK now installs both a Kody Academy launcher and the native Android widgets. Tapping its launcher icon opens the hosted PWA using the existing Android browser profile, preserving the same website storage. No second PWA installation is needed. The web curriculum is still hosted on GitHub Pages and is not embedded inside the APK. A fullscreen Trusted Web Activity shell would be a future enhancement requiring Android Digital Asset Links/signing verification.

## Synchronization

Complete a lesson, tap Update widgets or visit Profile → Sync my widgets, choose Kody Widgets in Android Share. The share receiver updates widget data in the background. The manual Widget Centre is a fallback and shows the last saved snapshot.

The Focus Minutes widget displays coding time from the PWA (instead of lesson count), and the calendar includes logged focus days.
