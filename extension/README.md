# Kody Academy Jarvis V7 HUD — v0.4.0

Rebuilt on the layout/animation engine from the user-supplied **Jarvis V7.3** Chrome extension. Distinct Kody styling, original Kody mascot, same balanced side-rail instrument geometry.

## Install

1. Unzip and use **Load unpacked** on the `kody-lab-companion` directory in `chrome://extensions`.
2. Disable the original Jarvis extension and remove the old Kody extension to prevent duplicate themes.
3. Open your Kody ChatGPT Project page; click the extension → **Use this ChatGPT Project**.
4. Refresh. Theme follows the Project and its existing chats. It doesn't run on other Projects.

## Scope and privacy

Cards are **aesthetic instruments**, not actual progress measurements. Their moving patterns are illustrative only. The right clock uses local system time. The extension does not read, copy, or edit ChatGPT message contents. The optional lab prompt is copied to the clipboard only when you click its button.

The styling and positioning reuse Jarvis V7.3's UI-aware mounting logic. It responds to ChatGPT layout changes but may need maintenance if the website's DOM changes. The central conversation remains native. The JARVIS voice-overlay/fullscreen control layer is intentionally not installed.
