(() => {
  'use strict';

  // All operations are local. No requests, storage of conversation text, or audio capture.
  let settings = {}, tabId=null;
  const displayMode=()=> 'standard';
  const IN_SCOPE = () => settings.enabled !== false && JarvisCore.inBoundProject(location.href,settings);
  const ROOT_ID = 'kody-v040-jarvis-hud';
  if (document.documentElement.dataset.kodyHudV040Loaded === 'true') return;
  document.documentElement.dataset.kodyHudV040Loaded = 'true';
  const STYLE_ID = 'kody-v040-jarvis-theme';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  const DESIGN_W = 220, DESIGN_H = 760;
  const COLORS = {cyan:'#b2ff51', dim:'#4a9973', blue:'#76df85', amber:'#d7fd8b', purple:'#a9f572', text:'#e4ffe6'};
  const FONT = 'Consolas, "Courier New", monospace';
  // Local UI activity states. Paths are original, simple 24-unit line icons.
  const STATES = [
    {id:'standby',name:'STANDBY',color:'#b2ff51',svg:'<path d="M12 3v8M7 5.8a8 8 0 1 0 10 0"/>'},
    {id:'processing',name:'PROCESSING',color:'#dbfb81',svg:'<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3m-12-5h4v4h-4z"/>'},
    {id:'responding',name:'RESPONDING',color:'#8bf34b',svg:'<path d="m3 12 3 0 3-7 4 14 4-10 2 3h2"/>'},
    {id:'typing',name:'TYPING',color:'#b3f58a',svg:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h1m4 0h1m4 0h1M6 13h1m4 0h1m4 0h1M7 16h10"/>'},
    {id:'speech',name:'AUDIO',color:'#9dff5c',svg:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>'}
  ];
  const stateMap = Object.fromEntries(STATES.map(s=>[s.id,s]));
  let cleanup = null;
  let hidden = false;
  // The V5 stylesheet and original brain frames (sprite sheet) are embedded at build time.
  const V5_CSS = "/* Keep the existing JARVIS URL regexp in Stylus. */\n\n  /* Edit the palette here. */\n  :root {\n    --j-base: #040f0c;\n    --j-panel: #0b231a;\n    --j-cyan: #adff52;\n    --j-amber: #d7fd8b;\n    --j-text: #e8ffe5;\n    --j-muted: #92bc9a;\n    --j-line: rgba(89,215,255,.26);\n    --j-glow: rgba(0,206,255,.14);\n  }\n  :root, body, html body .dark, html body .light {\n    color-scheme: dark !important;\n    --main-surface-primary: var(--j-base) !important;\n    --main-surface-secondary: var(--j-panel) !important;\n    --main-surface-tertiary: #123147 !important;\n    --sidebar-surface-primary: #071b13 !important;\n    --sidebar-surface-secondary: #0c2537 !important;\n    --sidebar-surface-tertiary: #12374c !important;\n    --bg-primary: var(--j-base) !important;\n    --bg-secondary: var(--j-panel) !important;\n    --bg-tertiary: #103248 !important;\n    --bg-elevated-primary: #0a2032 !important;\n    --bg-elevated-secondary: #102d42 !important;\n    --text-primary: var(--j-text) !important;\n    --text-secondary: var(--j-muted) !important;\n    --text-tertiary: #93b1c5 !important;\n    --text-link: var(--j-cyan) !important;\n    --icon-primary: #c5efff !important;\n    --icon-secondary: #a2c5d9 !important;\n    --border-light: var(--j-line) !important;\n    --border-default: var(--j-line) !important;\n    --message-surface: #0d2b40 !important;\n    --composer-surface: var(--j-panel) !important;\n    scrollbar-color: #27718a var(--j-base);\n  }\n  body, main {\n    color: var(--j-text) !important;\n    background: radial-gradient(ellipse at 50% 0%, #153b23a6, transparent 65%),\n      linear-gradient(#7bec4008 1px,transparent 1px) 0 0/44px 44px,\n      linear-gradient(90deg,#7bec4008 1px,transparent 1px) 0 0/44px 44px,\n      var(--j-base) !important;\n  }\n  #thread, #thread-bottom-container, main [data-testid^=\"conversation-turn-\"] {\n    background-color: transparent !important;\n  }\n  #page-header, #sidebar-header, #stage-slideover-sidebar, #sidebar, [data-testid=\"sidebar\"] {\n    background: #081a14f5 !important;\n    color: var(--j-text) !important;\n    box-shadow: inset 0 -1px var(--j-line), inset -1px 0 var(--j-line) !important;\n  }\n  nav a:is(:hover,[aria-current=\"page\"]), main button:not(:disabled):hover {\n    background-color: #143b50 !important;\n    color: var(--j-cyan) !important;\n  }\n  main [data-message-author-role=\"user\"] :is(.user-message-bubble-color,.bg-token-message-surface) {\n    background: linear-gradient(120deg,#12394e,#0c2236) !important;\n    border: 1px solid var(--j-line);\n    color: var(--j-text) !important;\n  }\n  main .markdown {\n    color: var(--j-text) !important;\n    --tw-prose-body: var(--j-text);\n    --tw-prose-bold: #f2fbff;\n    --tw-prose-headings: var(--j-cyan);\n    --tw-prose-code: var(--j-amber);\n  }\n  main .markdown :is(h1,h2,h3,h4,a) { color: var(--j-cyan) !important; }\n  main .markdown a:hover, main .markdown :not(pre) > code:not(pre *) { color: var(--j-amber) !important; }\n  main .markdown pre {\n    background: #020b13 !important;\n    border: 1px solid var(--j-line);\n    border-radius: 12px;\n    overflow-x: auto;\n    max-width: 100%;\n  }\n  main .markdown :is(th,td,blockquote) { border-color: var(--j-line) !important; }\n  main .markdown th { background: #103044 !important; color: var(--j-cyan) !important; }\n  main form:has(#prompt-textarea) {\n    background: var(--j-panel) !important;\n    border-radius: 28px;\n    box-shadow: 0 0 0 1px #397994, 0 0 28px var(--j-glow) !important;\n  }\n  main form:has(#prompt-textarea):focus-within {\n    box-shadow: 0 0 0 1px var(--j-cyan), 0 0 28px #82f53738 !important;\n  }\n  #prompt-textarea { color: var(--j-text) !important; caret-color: var(--j-cyan); }\n  #prompt-textarea [data-placeholder]::before { color: var(--j-muted) !important; }\n  main form button[data-testid=\"send-button\"]:enabled {\n    background: var(--j-cyan) !important;\n    color: #032034 !important;\n    box-shadow: 0 0 16px #b0ff4d55;\n  }\n  ::selection { background: #175577; color: white; }\n\n\n  /* Work Mode and standard chat surfaces. */\n  :root, body, .dark, .light {\n    --bg-surface-primary: #081a14 !important;\n    --bg-surface-secondary: #0b2636 !important;\n    --bg-elevated-primary: #081f30 !important;\n    --bg-elevated-secondary: #0f2e40 !important;\n    --bg-token-main-surface-primary: #081a14 !important;\n    --border-default: #235467 !important;\n  }\n  body :is(aside, [role=\"complementary\"], [data-testid=\"right-sidebar\"], [data-testid=\"project-sidebar\"], [data-testid=\"workspace-sidebar\"], #page-header, main > header, nav[aria-label]) {\n    background-color: #071a13 !important;\n    color: #d6f4ff !important;\n    border-color: #205064 !important;\n  }\n  body :is([data-testid=\"composer\"], [data-testid=\"composer-container\"], form:has([contenteditable=\"true\"]), form:has(textarea), [class*=\"rounded-\"]:has(> [class*=\"overflow-\"] [contenteditable=\"true\"])) {\n    background: #071e2d !important;\n    border-radius: 22px !important;\n    box-shadow: 0 0 0 1px #267689, 0 0 22px #73d8721c !important;\n  }\n  body :is(form, [data-testid=\"composer\"]):has(:is(textarea,[contenteditable=\"true\"])):focus-within {\n    box-shadow: 0 0 0 1px #62f8e3, 0 0 26px #19fff526 !important;\n  }\n  body :is(#prompt-textarea, .ProseMirror, [role=\"textbox\"][contenteditable=\"true\"]) {\n    color: #dcf6ff !important;\n    caret-color: #65fff1 !important;\n  }\n  main pre, main [data-testid=\"code-block\"] {\n    background-color: #020e18 !important;\n    border-color: #205164 !important;\n  }\n\n  /* Work Mode composer and side-panel surfaces */\n  body form:has(:is(textarea,[contenteditable=\"true\"])) :is([class*=\"bg-token-\"],[class*=\"rounded-\"]):has(:is(textarea,[contenteditable=\"true\"])),\n  body :is(aside,[role=\"complementary\"]) > [class*=\"rounded-\"],\n  body :is(aside,[role=\"complementary\"]) [class*=\"rounded-\"][class*=\"bg-\"]:has(a,button) {\n    background-color: #071e2d !important;\n    border-color: #215369 !important;\n  }\n  /* Circuit board. Keep the centre quiet for reading. */\n  body, main {\n    background-color: #030d18 !important;\n    background-image: var(--j-circuit),\n      radial-gradient(ellipse at 50% 15%, #09304699, transparent 69%),\n      linear-gradient(#3ac9ee0c 1px, transparent 1px),\n      linear-gradient(90deg, #3ac9ee0c 1px, transparent 1px) !important;\n    background-position: center top, center top, center top, center top !important;\n    background-size: 100vw 100vh, 100vw 100vh, 48px 48px, 48px 48px !important;\n    background-attachment: fixed !important;\n    background-repeat: no-repeat, no-repeat, repeat, repeat !important;\n  }\n  :root { --j-circuit: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAwIiBoZWlnaHQ9IjkwMCIgdmlld0JveD0iMCAwIDE2MDAgOTAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIj4KIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0icyIgeDI9IjAiIHkyPSIxIj48c3RvcCBzdG9wLWNvbG9yPSIjMTllYWZmIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxOWVhZmYiIHN0b3Atb3BhY2l0eT0iLjAzOCIvPjwvbGluZWFyR3JhZGllbnQ+CiA8bGluZWFyR3JhZGllbnQgaWQ9ImZhZGUiPjxzdG9wIHN0b3AtY29sb3I9IndoaXRlIi8+PHN0b3Agb2Zmc2V0PSIuMjUiIHN0b3AtY29sb3I9IiMyMjIiLz48c3RvcCBvZmZzZXQ9Ii43NSIgc3RvcC1jb2xvcj0iIzIyMiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0id2hpdGUiLz48L2xpbmVhckdyYWRpZW50PgogPG1hc2sgaWQ9InNpZGUiPjxyZWN0IHdpZHRoPSIxNjAwIiBoZWlnaHQ9IjkwMCIgZmlsbD0idXJsKCNmYWRlKSIvPjwvbWFzaz48L2RlZnM+CiA8ZyBtYXNrPSJ1cmwoI3NpZGUpIj48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIDApIj48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0wIDExNiBIMTE4IEwxNjQgMTYyIEgyNzggTDMyMSAyMDUgSDQ1NiIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48L2c+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMCAxMzUgSDEwOCBMMTU0IDE4MSBIMjI2IEwyNzMgMjI4IFYzMzggTDMxOSAzODQgSDQyNSIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48L2c+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNODAgOTAwIFY3NjYgTDEzOSA3MDcgVjU5MiBMMjIzIDUwOCBWMzcxIiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0wIDg0MCBINjMgTDE3MyA3MzAgVjY0MCBMMjY2IDU0NyBINDE0IiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0wIDQ0OCBIODQgTDE0MyAzODkgVjI5MiBMMTgyIDI1MyBIMjMyIiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0yMDYgOTAwIFY4MjAgTDI2NSA3NjEgSDQ1MyBMNTE1IDY5OSBINjYyIiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0yMzggMCBWODcgTDI4MCAxMjkgSDQ1MyBMNTE4IDE5NCBINjg4IiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48Y2lyY2xlIGN4PSIyMjYiIGN5PSIxODEiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjI2IiBjeT0iMTgxIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIxMzkiIGN5PSI1OTIiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMTM5IiBjeT0iNTkyIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIxNzMiIGN5PSI2NDAiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMTczIiBjeT0iNjQwIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSI4NCIgY3k9IjQ0OCIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSI4NCIgY3k9IjQ0OCIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMjY1IiBjeT0iNzYxIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjI2NSIgY3k9Ijc2MSIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMjgwIiBjeT0iMTI5IiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjI4MCIgY3k9IjEyOSIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMjIzIiBjeT0iMzcxIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjIyMyIgY3k9IjM3MSIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMjMyIiBjeT0iMjUzIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjIzMiIgY3k9IjI1MyIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMTQzIiBjeT0iMjkyIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjE0MyIgY3k9IjI5MiIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE2MDAgOTAwKSBzY2FsZSgtMSAtMSkiPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgMTE2IEgxMTggTDE2NCAxNjIgSDI3OCBMMzIxIDIwNSBINDU2IiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0wIDEzNSBIMTA4IEwxNTQgMTgxIEgyMjYgTDI3MyAyMjggVjMzOCBMMzE5IDM4NCBINDI1IiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik04MCA5MDAgVjc2NiBMMTM5IDcwNyBWNTkyIEwyMjMgNTA4IFYzNzEiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgODQwIEg2MyBMMTczIDczMCBWNjQwIEwyNjYgNTQ3IEg0MTQiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgNDQ4IEg4NCBMMTQzIDM4OSBWMjkyIEwxODIgMjUzIEgyMzIiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTIwNiA5MDAgVjgyMCBMMjY1IDc2MSBINDUzIEw1MTUgNjk5IEg2NjIiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTIzOCAwIFY4NyBMMjgwIDEyOSBINDUzIEw1MTggMTk0IEg2ODgiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PC9nPjxjaXJjbGUgY3g9IjIyNiIgY3k9IjE4MSIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIyMjYiIGN5PSIxODEiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjEzOSIgY3k9IjU5MiIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIxMzkiIGN5PSI1OTIiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjE3MyIgY3k9IjY0MCIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIxNzMiIGN5PSI2NDAiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9Ijg0IiBjeT0iNDQ4IiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9Ijg0IiBjeT0iNDQ4IiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyNjUiIGN5PSI3NjEiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjY1IiBjeT0iNzYxIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyODAiIGN5PSIxMjkiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjgwIiBjeT0iMTI5IiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyMjMiIGN5PSIzNzEiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjIzIiBjeT0iMzcxIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyMzIiIGN5PSIyNTMiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjMyIiBjeT0iMjUzIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIxNDMiIGN5PSIyOTIiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMTQzIiBjeT0iMjkyIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48L2c+PC9nPjwvc3ZnPg==\"); }\n  @media screen and (prefers-reduced-motion: no-preference) {\n    :root { --j-circuit: url(\"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAwIiBoZWlnaHQ9IjkwMCIgdmlld0JveD0iMCAwIDE2MDAgOTAwIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPSJub25lIj4KIDxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0icyIgeDI9IjAiIHkyPSIxIj48c3RvcCBzdG9wLWNvbG9yPSIjMTllYWZmIiBzdG9wLW9wYWNpdHk9IjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxOWVhZmYiIHN0b3Atb3BhY2l0eT0iLjAzOCIvPjwvbGluZWFyR3JhZGllbnQ+CiA8bGluZWFyR3JhZGllbnQgaWQ9ImZhZGUiPjxzdG9wIHN0b3AtY29sb3I9IndoaXRlIi8+PHN0b3Agb2Zmc2V0PSIuMjUiIHN0b3AtY29sb3I9IiMyMjIiLz48c3RvcCBvZmZzZXQ9Ii43NSIgc3RvcC1jb2xvcj0iIzIyMiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0id2hpdGUiLz48L2xpbmVhckdyYWRpZW50PgogPG1hc2sgaWQ9InNpZGUiPjxyZWN0IHdpZHRoPSIxNjAwIiBoZWlnaHQ9IjkwMCIgZmlsbD0idXJsKCNmYWRlKSIvPjwvbWFzaz48L2RlZnM+CiA8ZyBtYXNrPSJ1cmwoI3NpZGUpIj48Zz48YW5pbWF0ZVRyYW5zZm9ybSBhdHRyaWJ1dGVOYW1lPSJ0cmFuc2Zvcm0iIHR5cGU9InRyYW5zbGF0ZSIgZnJvbT0iMCAtMTI1IiB0bz0iMCA5MjAiIGR1cj0iMTZzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjxyZWN0IHdpZHRoPSIxNjAwIiBoZWlnaHQ9IjExNiIgZmlsbD0idXJsKCNzKSIvPjxwYXRoIGQ9Ik0wIDExNkgxNjAwIiBzdHJva2U9IiM1MWY1ZmYiIG9wYWNpdHk9Ii4yIi8+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAgMCkiPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgMTE2IEgxMTggTDE2NCAxNjIgSDI3OCBMMzIxIDIwNSBINDU2IiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjxwYXRoIGQ9Ik0wIDExNiBIMTE4IEwxNjQgMTYyIEgyNzggTDMyMSAyMDUgSDQ1NiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjA4Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iN3MiIGJlZ2luPSItMHMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik0wIDExNiBIMTE4IEwxNjQgMTYyIEgyNzggTDMyMSAyMDUgSDQ1NiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI3cyIgYmVnaW49Ii0wcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTAgMTE2IEgxMTggTDE2NCAxNjIgSDI3OCBMMzIxIDIwNSBINDU2IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWRhc2hhcnJheT0iMyA2OTciIG9wYWNpdHk9Ii45Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iN3MiIGJlZ2luPSItMHMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0wIDEzNSBIMTA4IEwxNTQgMTgxIEgyMjYgTDI3MyAyMjggVjMzOCBMMzE5IDM4NCBINDI1IiBzdHJva2U9IiM0OGM0ZGMiIG9wYWNpdHk9Ii4yMSIvPjxwYXRoIGQ9Ik0wIDEzNSBIMTA4IEwxNTQgMTgxIEgyMjYgTDI3MyAyMjggVjMzOCBMMzE5IDM4NCBINDI1IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuMDgiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI4cyIgYmVnaW49Ii0zcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTAgMTM1IEgxMDggTDE1NCAxODEgSDIyNiBMMjczIDIyOCBWMzM4IEwzMTkgMzg0IEg0MjUiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIxLjgiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjcyIj48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iOHMiIGJlZ2luPSItM3MiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik0wIDEzNSBIMTA4IEwxNTQgMTgxIEgyMjYgTDI3MyAyMjggVjMzOCBMMzE5IDM4NCBINDI1IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWRhc2hhcnJheT0iMyA2OTciIG9wYWNpdHk9Ii45Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iOHMiIGJlZ2luPSItM3MiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjwvZz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik04MCA5MDAgVjc2NiBMMTM5IDcwNyBWNTkyIEwyMjMgNTA4IFYzNzEiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTgwIDkwMCBWNzY2IEwxMzkgNzA3IFY1OTIgTDIyMyA1MDggVjM3MSIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjA4Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iOXMiIGJlZ2luPSItNnMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik04MCA5MDAgVjc2NiBMMTM5IDcwNyBWNTkyIEwyMjMgNTA4IFYzNzEiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIxLjgiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjcyIj48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iOXMiIGJlZ2luPSItNnMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik04MCA5MDAgVjc2NiBMMTM5IDcwNyBWNTkyIEwyMjMgNTA4IFYzNzEiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtZGFzaGFycmF5PSIzIDY5NyIgb3BhY2l0eT0iLjkiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI5cyIgYmVnaW49Ii02cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgODQwIEg2MyBMMTczIDczMCBWNjQwIEwyNjYgNTQ3IEg0MTQiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTAgODQwIEg2MyBMMTczIDczMCBWNjQwIEwyNjYgNTQ3IEg0MTQiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii4wOCI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjEwcyIgYmVnaW49Ii0ycyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTAgODQwIEg2MyBMMTczIDczMCBWNjQwIEwyNjYgNTQ3IEg0MTQiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIxLjgiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjcyIj48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTBzIiBiZWdpbj0iLTJzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMCA4NDAgSDYzIEwxNzMgNzMwIFY2NDAgTDI2NiA1NDcgSDQxNCIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1kYXNoYXJyYXk9IjMgNjk3IiBvcGFjaXR5PSIuOSI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjEwcyIgYmVnaW49Ii0ycyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgNDQ4IEg4NCBMMTQzIDM4OSBWMjkyIEwxODIgMjUzIEgyMzIiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTAgNDQ4IEg4NCBMMTQzIDM4OSBWMjkyIEwxODIgMjUzIEgyMzIiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii4wOCI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjdzIiBiZWdpbj0iLTVzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMCA0NDggSDg0IEwxNDMgMzg5IFYyOTIgTDE4MiAyNTMgSDIzMiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI3cyIgYmVnaW49Ii01cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTAgNDQ4IEg4NCBMMTQzIDM4OSBWMjkyIEwxODIgMjUzIEgyMzIiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtZGFzaGFycmF5PSIzIDY5NyIgb3BhY2l0eT0iLjkiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI3cyIgYmVnaW49Ii01cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTIwNiA5MDAgVjgyMCBMMjY1IDc2MSBINDUzIEw1MTUgNjk5IEg2NjIiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTIwNiA5MDAgVjgyMCBMMjY1IDc2MSBINDUzIEw1MTUgNjk5IEg2NjIiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii4wOCI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjhzIiBiZWdpbj0iLTFzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMjA2IDkwMCBWODIwIEwyNjUgNzYxIEg0NTMgTDUxNSA2OTkgSDY2MiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI4cyIgYmVnaW49Ii0xcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTIwNiA5MDAgVjgyMCBMMjY1IDc2MSBINDUzIEw1MTUgNjk5IEg2NjIiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtZGFzaGFycmF5PSIzIDY5NyIgb3BhY2l0eT0iLjkiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI4cyIgYmVnaW49Ii0xcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTIzOCAwIFY4NyBMMjgwIDEyOSBINDUzIEw1MTggMTk0IEg2ODgiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTIzOCAwIFY4NyBMMjgwIDEyOSBINDUzIEw1MTggMTk0IEg2ODgiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii4wOCI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjlzIiBiZWdpbj0iLTRzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMjM4IDAgVjg3IEwyODAgMTI5IEg0NTMgTDUxOCAxOTQgSDY4OCIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI5cyIgYmVnaW49Ii00cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTIzOCAwIFY4NyBMMjgwIDEyOSBINDUzIEw1MTggMTk0IEg2ODgiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtZGFzaGFycmF5PSIzIDY5NyIgb3BhY2l0eT0iLjkiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI5cyIgYmVnaW49Ii00cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxjaXJjbGUgY3g9IjIyNiIgY3k9IjE4MSIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIyMjYiIGN5PSIxODEiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjEzOSIgY3k9IjU5MiIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIxMzkiIGN5PSI1OTIiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjE3MyIgY3k9IjY0MCIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIxNzMiIGN5PSI2NDAiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9Ijg0IiBjeT0iNDQ4IiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9Ijg0IiBjeT0iNDQ4IiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyNjUiIGN5PSI3NjEiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjY1IiBjeT0iNzYxIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyODAiIGN5PSIxMjkiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjgwIiBjeT0iMTI5IiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyMjMiIGN5PSIzNzEiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjIzIiBjeT0iMzcxIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIyMzIiIGN5PSIyNTMiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMjMyIiBjeT0iMjUzIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48Y2lyY2xlIGN4PSIxNDMiIGN5PSIyOTIiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iMTQzIiBjeT0iMjkyIiByPSIxLjUiIGZpbGw9IiM2YmY0ZjQiLz48L2c+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTYwMCA5MDApIHNjYWxlKC0xIC0xKSI+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMCAxMTYgSDExOCBMMTY0IDE2MiBIMjc4IEwzMjEgMjA1IEg0NTYiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTAgMTE2IEgxMTggTDE2NCAxNjIgSDI3OCBMMzIxIDIwNSBINDU2IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuMDgiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI4cyIgYmVnaW49Ii0xcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTAgMTE2IEgxMTggTDE2NCAxNjIgSDI3OCBMMzIxIDIwNSBINDU2IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMS44IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii43MiI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjhzIiBiZWdpbj0iLTFzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMCAxMTYgSDExOCBMMTY0IDE2MiBIMjc4IEwzMjEgMjA1IEg0NTYiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtZGFzaGFycmF5PSIzIDY5NyIgb3BhY2l0eT0iLjkiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI4cyIgYmVnaW49Ii0xcyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTAgMTM1IEgxMDggTDE1NCAxODEgSDIyNiBMMjczIDIyOCBWMzM4IEwzMTkgMzg0IEg0MjUiIHN0cm9rZT0iIzQ4YzRkYyIgb3BhY2l0eT0iLjIxIi8+PHBhdGggZD0iTTAgMTM1IEgxMDggTDE1NCAxODEgSDIyNiBMMjczIDIyOCBWMzM4IEwzMTkgMzg0IEg0MjUiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii4wOCI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjlzIiBiZWdpbj0iLTRzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMCAxMzUgSDEwOCBMMTU0IDE4MSBIMjI2IEwyNzMgMjI4IFYzMzggTDMxOSAzODQgSDQyNSIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI5cyIgYmVnaW49Ii00cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PHBhdGggZD0iTTAgMTM1IEgxMDggTDE1NCAxODEgSDIyNiBMMjczIDIyOCBWMzM4IEwzMTkgMzg0IEg0MjUiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtZGFzaGFycmF5PSIzIDY5NyIgb3BhY2l0eT0iLjkiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSI5cyIgYmVnaW49Ii00cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L3BhdGg+PC9nPjxnIGZpbGw9Im5vbmUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTgwIDkwMCBWNzY2IEwxMzkgNzA3IFY1OTIgTDIyMyA1MDggVjM3MSIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48cGF0aCBkPSJNODAgOTAwIFY3NjYgTDEzOSA3MDcgVjU5MiBMMjIzIDUwOCBWMzcxIiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuMDgiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSIxMHMiIGJlZ2luPSItMHMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik04MCA5MDAgVjc2NiBMMTM5IDcwNyBWNTkyIEwyMjMgNTA4IFYzNzEiIHN0cm9rZT0iIzY1ZmZmMSIgc3Ryb2tlLXdpZHRoPSIxLjgiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjcyIj48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTBzIiBiZWdpbj0iLTBzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNODAgOTAwIFY3NjYgTDEzOSA3MDcgVjU5MiBMMjIzIDUwOCBWMzcxIiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWRhc2hhcnJheT0iMyA2OTciIG9wYWNpdHk9Ii45Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTBzIiBiZWdpbj0iLTBzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48L2c+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMCA4NDAgSDYzIEwxNzMgNzMwIFY2NDAgTDI2NiA1NDcgSDQxNCIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48cGF0aCBkPSJNMCA4NDAgSDYzIEwxNzMgNzMwIFY2NDAgTDI2NiA1NDcgSDQxNCIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjA4Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTFzIiBiZWdpbj0iLTNzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMCA4NDAgSDYzIEwxNzMgNzMwIFY2NDAgTDI2NiA1NDcgSDQxNCIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSIxMXMiIGJlZ2luPSItM3MiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik0wIDg0MCBINjMgTDE3MyA3MzAgVjY0MCBMMjY2IDU0NyBINDE0IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWRhc2hhcnJheT0iMyA2OTciIG9wYWNpdHk9Ii45Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTFzIiBiZWdpbj0iLTNzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48L2c+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMCA0NDggSDg0IEwxNDMgMzg5IFYyOTIgTDE4MiAyNTMgSDIzMiIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48cGF0aCBkPSJNMCA0NDggSDg0IEwxNDMgMzg5IFYyOTIgTDE4MiAyNTMgSDIzMiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjA4Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iOHMiIGJlZ2luPSItNnMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik0wIDQ0OCBIODQgTDE0MyAzODkgVjI5MiBMMTgyIDI1MyBIMjMyIiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMS44IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii43MiI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjhzIiBiZWdpbj0iLTZzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMCA0NDggSDg0IEwxNDMgMzg5IFYyOTIgTDE4MiAyNTMgSDIzMiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1kYXNoYXJyYXk9IjMgNjk3IiBvcGFjaXR5PSIuOSI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjhzIiBiZWdpbj0iLTZzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48L2c+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMjA2IDkwMCBWODIwIEwyNjUgNzYxIEg0NTMgTDUxNSA2OTkgSDY2MiIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48cGF0aCBkPSJNMjA2IDkwMCBWODIwIEwyNjUgNzYxIEg0NTMgTDUxNSA2OTkgSDY2MiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjA4Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iOXMiIGJlZ2luPSItMnMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik0yMDYgOTAwIFY4MjAgTDI2NSA3NjEgSDQ1MyBMNTE1IDY5OSBINjYyIiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMS44IiBzdHJva2UtZGFzaGFycmF5PSIyOSA2NzEiIG9wYWNpdHk9Ii43MiI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjlzIiBiZWdpbj0iLTJzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMjA2IDkwMCBWODIwIEwyNjUgNzYxIEg0NTMgTDUxNSA2OTkgSDY2MiIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1kYXNoYXJyYXk9IjMgNjk3IiBvcGFjaXR5PSIuOSI+PGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ic3Ryb2tlLWRhc2hvZmZzZXQiIGZyb209IjAiIHRvPSItNzAwIiBkdXI9IjlzIiBiZWdpbj0iLTJzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48L2c+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNMjM4IDAgVjg3IEwyODAgMTI5IEg0NTMgTDUxOCAxOTQgSDY4OCIgc3Ryb2tlPSIjNDhjNGRjIiBvcGFjaXR5PSIuMjEiLz48cGF0aCBkPSJNMjM4IDAgVjg3IEwyODAgMTI5IEg0NTMgTDUxOCAxOTQgSDY4OCIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1kYXNoYXJyYXk9IjI5IDY3MSIgb3BhY2l0eT0iLjA4Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTBzIiBiZWdpbj0iLTVzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48cGF0aCBkPSJNMjM4IDAgVjg3IEwyODAgMTI5IEg0NTMgTDUxOCAxOTQgSDY4OCIgc3Ryb2tlPSIjNjVmZmYxIiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWRhc2hhcnJheT0iMjkgNjcxIiBvcGFjaXR5PSIuNzIiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9InN0cm9rZS1kYXNob2Zmc2V0IiBmcm9tPSIwIiB0bz0iLTcwMCIgZHVyPSIxMHMiIGJlZ2luPSItNXMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9wYXRoPjxwYXRoIGQ9Ik0yMzggMCBWODcgTDI4MCAxMjkgSDQ1MyBMNTE4IDE5NCBINjg4IiBzdHJva2U9IiM2NWZmZjEiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWRhc2hhcnJheT0iMyA2OTciIG9wYWNpdHk9Ii45Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89Ii03MDAiIGR1cj0iMTBzIiBiZWdpbj0iLTVzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48L2c+PGNpcmNsZSBjeD0iMjI2IiBjeT0iMTgxIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjIyNiIgY3k9IjE4MSIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMTM5IiBjeT0iNTkyIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjEzOSIgY3k9IjU5MiIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iMTczIiBjeT0iNjQwIiByPSI0IiBmaWxsPSIjMDQxNTIxIiBzdHJva2U9IiM0NGU1ZWQiIG9wYWNpdHk9Ii41MyIvPjxjaXJjbGUgY3g9IjE3MyIgY3k9IjY0MCIgcj0iMS41IiBmaWxsPSIjNmJmNGY0Ii8+PGNpcmNsZSBjeD0iODQiIGN5PSI0NDgiIHI9IjQiIGZpbGw9IiMwNDE1MjEiIHN0cm9rZT0iIzQ0ZTVlZCIgb3BhY2l0eT0iLjUzIi8+PGNpcmNsZSBjeD0iODQiIGN5PSI0NDgiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjI2NSIgY3k9Ijc2MSIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIyNjUiIGN5PSI3NjEiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjI4MCIgY3k9IjEyOSIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIyODAiIGN5PSIxMjkiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjIyMyIgY3k9IjM3MSIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIyMjMiIGN5PSIzNzEiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjIzMiIgY3k9IjI1MyIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIyMzIiIGN5PSIyNTMiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjxjaXJjbGUgY3g9IjE0MyIgY3k9IjI5MiIgcj0iNCIgZmlsbD0iIzA0MTUyMSIgc3Ryb2tlPSIjNDRlNWVkIiBvcGFjaXR5PSIuNTMiLz48Y2lyY2xlIGN4PSIxNDMiIGN5PSIyOTIiIHI9IjEuNSIgZmlsbD0iIzZiZjRmNCIvPjwvZz48L2c+PC9zdmc+\"); }\n  }\n  @media (max-width: 800px) {\n    body, main { background-attachment: scroll !important; }\n  }\n  /* Terminal frame. Target both fenced code and Work Mode wrappers. */\n  body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)) {\n    --j-terminal: #04131f;\n    --j-edge: #286477;\n    color: #daf5ff;\n    background:\n      linear-gradient(90deg,#5ff9e7 0 60%, transparent 60% 68%, #45bfc8 68% 81%, transparent 81% 89%,#f25370 89%) 16px top/88px 2px no-repeat,\n      linear-gradient(#4ce5e1,#4ce5e1) right 15px bottom/42px 2px no-repeat,\n      linear-gradient(110deg,#09253788,transparent 45%),\n      var(--j-terminal) !important;\n    border: 1px solid var(--j-edge) !important;\n    border-radius: 12px !important;\n    box-shadow: inset 3px 0 #268898, 0 8px 22px #0003, 0 0 15px #16ddff0a !important;\n    max-width: 100%;\n    min-width: 0;\n    box-sizing: border-box;\n    scrollbar-color: #368797 #04131f;\n  }\n  body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)):is(:hover,:focus-within) {\n    --j-edge: #53dad8;\n    box-shadow: inset 3px 0 #59fff2, 0 0 20px #14d6fc21 !important;\n  }\n  body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)) :is(pre,code,.hljs,[class*=\"bg-token-\"]:has(code),div:has(> code),[class*=\"overflow-x\"]:has(code)) {\n    background: transparent !important;\n    border: 0 !important;\n    box-shadow: none !important;\n  }\n  body main pre {\n    max-width: 100%;\n    overflow-x: auto;\n    tab-size: 4;\n  }\n  body main pre:has(> code) { padding: 16px 20px !important; }\n  body main pre code, body main [data-testid=\"code-block\"] code {\n    font-family: \"Cascadia Code\", \"JetBrains Mono\", Consolas, monospace !important;\n    line-height: 1.65 !important;\n    text-shadow: none !important;\n  }\n  /* Retain native toolbar layout, focus outlines, labels and copying. */\n  body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)) :is(div,header):has(> button, > div > button):not(:has(code,pre,textarea,[contenteditable])) {\n    color: #8bece9 !important;\n    background-color: #092433 !important;\n    font-family: Consolas, monospace;\n    letter-spacing: .045em;\n  }\n  body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)) button {\n    color: #a1eaf0 !important;\n    border-radius: 6px !important;\n  }\n  body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)) button:is(:hover,:focus-visible) {\n    background: #104456 !important;\n    color: #aaffef !important;\n  }\n  main pre :is(.hljs-keyword,.token.keyword) { color: #72e7ff !important; }\n  main pre :is(.hljs-string,.token.string) { color: #92f7cb !important; }\n  main pre :is(.hljs-number,.token.number) { color: #ffc885 !important; }\n  main pre :is(.hljs-comment,.token.comment) { color: #93afc0 !important; }\n  main :not(pre) > code:not(pre *,[data-testid=\"code-block\"] *) {\n    color: #88f7ee !important;\n    background: #0b2c3b !important;\n    border: 1px solid #24505f;\n    border-radius: 5px;\n    padding: .08em .32em;\n    overflow-wrap: anywhere;\n  }\n  @media (prefers-reduced-motion: no-preference) {\n    body main :is(pre, [data-testid=\"code-block\"], .code-block, .cm-editor:not(:has([contenteditable=\"true\"])), div[class*=\"rounded\"]:has(> pre, > div > pre, > div > div > pre):has(button)) { transition: border-color .22s, box-shadow .22s; }\n  }\n\n\n@media (max-width:600px){main .markdown pre{white-space:pre-wrap;overflow-wrap:anywhere;}}\n";
  const BRAIN_ANIM = "";
  const BRAIN_STILL = chrome.runtime.getURL("icon.png");

  const EXTRA_CSS = `
    html[data-jarvis-state="processing"] { --j-glow: #ffba7930; }
    html[data-jarvis-state="responding"] { --j-glow: #8bf34b33; }
    html[data-jarvis-state="typing"] { --j-glow: #b3f58a40; }
    html[data-jarvis-state="typing"] body :is(form,[data-testid="composer"]):has(:is(#prompt-textarea,textarea,[contenteditable="true"])):focus-within {
      box-shadow: 0 0 0 1px #b3f58a, 0 0 34px #b3f58a52 !important;
      background-image: repeating-linear-gradient(90deg,#a9f5720e 0 1px,transparent 1px 19px) !important;
    }
    html[data-jarvis-state="processing"] body :is(form,[data-testid="composer"]):has(#prompt-textarea) {
      box-shadow: 0 0 0 1px #d7fd8b,0 0 24px #ffb95b28 !important;
    }
  `;

  function elVisible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight &&
      r.right > 0 && r.left < innerWidth && s.display !== 'none' && s.visibility !== 'hidden' && !el.closest('[aria-hidden="true"]');
  }
  function matchesVisible(selector) {
    return Array.from(document.querySelectorAll(selector)).some(elVisible);
  }
  const STOP = 'button[data-testid="stop-button"], button[data-testid="stop-generating-button"], button[aria-label^="Stop generating" i], button[aria-label^="Stop streaming" i], button[aria-label^="Parar de gerar" i],button[aria-label^="Parar geração" i],button[aria-label^="Interromper geração" i],button[aria-label^="Stop response" i]';
  const AUDIO_STOP = 'button[data-testid="stop-read-aloud-button"], button[aria-label^="Stop reading aloud" i], button[aria-label^="Stop read aloud" i],button[aria-label^="Pause reading aloud" i],button[aria-label^="Pause read aloud" i],button[aria-label^="Stop speaking" i],button[aria-label^="Parar leitura em voz alta" i],button[aria-label^="Pausar leitura" i],button[aria-label^="Interromper leitura" i]';
  const STREAM = '[data-is-streaming="true"],[data-streaming="true"]';
  const INPUT = '#prompt-textarea,form textarea,form [contenteditable="true"],[data-testid="composer"] [contenteditable="true"]';

  // Simplified geographic outlines and major-city coordinates, purely decorative.
  const lands = [
    [[-168,66],[-144,70],[-128,55],[-125,48],[-124,35],[-108,25],[-98,18],[-83,10],[-81,25],[-63,45],[-58,53],[-81,61],[-100,74],[-145,73]],
    [[-82,10],[-66,12],[-49,4],[-35,-8],[-40,-23],[-57,-40],[-69,-55],[-75,-40],[-78,-17]],
    [[-53,82],[-22,76],[-40,60],[-58,63]],
    [[-11,36],[-9,44],[4,51],[15,60],[30,71],[55,72],[77,76],[110,75],[145,68],[178,65],[160,54],[143,44],[127,32],[118,23],[105,8],[95,17],[80,8],[68,23],[49,29],[36,37],[25,35],[15,44],[4,43]],
    [[-17,35],[10,37],[34,30],[51,12],[43,-13],[30,-34],[17,-35],[10,-20],[-1,2],[-14,15]],
    [[112,-12],[132,-10],[153,-18],[151,-34],[133,-39],[115,-32]], [[130,32],[141,44],[145,40],[137,34]], [[47,-13],[50,-25],[44,-26]]
  ];
  const cities = [
    ['NYC',-74,40.7],['LON',-.1,51.5],['SAO',-46.6,-23.5],
    ['TYO',139.7,35.7],['DXB',55.3,25.2],['SYD',151.2,-33.9],
    ['CPT',18.4,-33.9],['SIN',103.8,1.3],['SFO',-122.4,37.8]
  ];
  const rand = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const TAU = Math.PI * 2, RAD = Math.PI / 180;

  function mount() {
    if (!document.body || document.getElementById(ROOT_ID)) return null;
    const theme = document.createElement('style');
    theme.id = STYLE_ID;
    const fontCSS=`
      body,main,.markdown,#prompt-textarea{font-family:system-ui,Segoe UI,Arial,sans-serif!important}
      main .markdown{line-height:1.65}
      main .markdown :is(h1,h2,h3,h4){font-family:Arial Narrow,Segoe UI,Arial,sans-serif!important;letter-spacing:.035em}
      :is(pre,code,kbd,samp,[data-testid="code-block"],.font-mono),:is(pre,code) *{font-family:Consolas,monospace!important}
      html[data-jarvis-state="processing"]{--j-glow:#b7f06230}
      html[data-jarvis-state="responding"]{--j-glow:#77e74b33}
      `;
    theme.textContent = V5_CSS + EXTRA_CSS + fontCSS + `
:root{--j-base:#050f0e!important;--j-panel:#0a2019!important;--j-cyan:#b2ff51!important;--j-text:#e8ffe8!important;--j-muted:#a5bea8!important;--j-line:rgba(142,250,92,.27)!important;--j-glow:rgba(130,245,56,.12)!important} body,main{background:radial-gradient(ellipse at 50% 0%,#17362277,transparent 68%),linear-gradient(#75ef4010 1px,transparent 1px) 0 0/45px 45px,linear-gradient(90deg,#75ef4010 1px,transparent 1px) 0 0/45px 45px,#050e0e!important} main .markdown{color:var(--j-text)!important} html:not([data-kody-hud-active]) #jarvis-mk6-theme{display:none}
`;
    (document.head || document.documentElement).append(theme);document.documentElement.dataset.kodyHudActive='true';

    const host = document.createElement('div');
    host.id = ROOT_ID;
    host.setAttribute('aria-label','Kody display controls');
    host.style.cssText = 'position:fixed;inset:0;z-index:45;pointer-events:none;overflow:hidden;contain:strict;';
    const shadow = host.attachShadow({mode:'open'});
    shadow.innerHTML = `
      <style>
        :host { all:initial; }
        .rail { position:fixed; pointer-events:none; overflow:hidden; display:none; }
        canvas { width:100%; height:100%; display:block; }
        #status { display:none; position:fixed; box-sizing:border-box; align-items:stretch; gap:3px;
          padding:3px; border:1px solid #285365; border-radius:5px; background:#071712f2; color:#a1c9a5;
          font:600 10px/1 Consolas,monospace; letter-spacing:.03em; white-space:nowrap;
          pointer-events:none; box-shadow:0 0 16px #20cce018; }
        .state-cell { display:flex; align-items:center; justify-content:center; gap:5px; flex:1; min-width:0;
          padding:3px 5px; border:1px solid #1e4353; border-radius:3px; color:#6d96a6; opacity:.66;
          background:#0b2219; box-sizing:border-box; }
        .state-cell svg { width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;
          stroke-linecap:round;stroke-linejoin:round; }
        .state-cell[data-active="true"] { color:var(--accent); opacity:1; background:color-mix(in srgb,var(--accent) 12%,#071b29);
          border-color:var(--accent); box-shadow:inset 0 0 10px color-mix(in srgb,var(--accent) 20%,transparent),
          0 0 9px color-mix(in srgb,var(--accent) 22%,transparent); }
        #status[data-compact="true"] .state-cell:not([data-active="true"]) { display:none; }
        #status[data-compact="true"] .state-cell { font-size:11px; }
        @media(prefers-reduced-motion:no-preference) {
          .state-cell { transition:background-color .2s,border-color .2s,color .2s,opacity .2s; }
          .state-cell[data-active="true"] svg { filter:drop-shadow(0 0 3px currentColor); }
        }
        #voice-console {display:none;position:fixed;box-sizing:border-box;overflow:hidden;pointer-events:none;color:#d7eff7;border:1px solid #285d70;background:radial-gradient(ellipse at center,#133b4d 0%,#061622f5 57%,#040d17f7);box-shadow:0 0 42px #0a8ca723,inset 0 0 25px #092331; border-radius:12px;grid-template-rows:auto minmax(0,1fr) auto;gap:7px;padding:14px;font:12px Consolas,monospace}
        #voice-console .vc-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
        #voice-console .vc-brand{font:700 clamp(20px,2.5vw,36px)/1 Consolas,monospace;letter-spacing:.2em;color:#b2ff51}
        #voice-console .vc-sub{font-size:10px;letter-spacing:.1em;color:#9fc7a4;margin-top:6px}
        #voice-console .vc-state{color:var(--vc-tone,#b2ff51);border:1px solid currentColor;padding:6px 9px;border-radius:4px;white-space:nowrap}
        #voice-console .vc-grid{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.2fr) minmax(0,1fr);gap:12px}
        #voice-console canvas{min-width:0;min-height:0;width:100%;height:100%;object-fit:contain}
        #voice-console .vc-foot{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
        #voice-console button{pointer-events:auto;cursor:pointer;color:#b6f3ef;background:#102b3b;border:1px solid #376a7d;padding:7px 11px;font:12px JarvisMono,monospace;border-radius:5px}
        #voice-console button:hover{border-color:#b2ff51}
        #voice-console .vc-local{font-size:10px;color:#91bac8;flex:1;min-width:150px}
        #voice-console[data-compact="true"] .vc-grid{grid-template-columns:minmax(0,1fr)}
        #voice-console[data-compact="true"] .vc-side{display:none}
        #voice-console[data-minimized="true"] .vc-grid,#voice-console[data-minimized="true"] .vc-head,#voice-console[data-minimized="true"] .vc-local,#voice-console[data-minimized="true"] #vc-start{display:none}
        #voice-console[data-minimized="true"]{grid-template-rows:auto;padding:4px;justify-content:center;background:#071827}
        #voice-console[data-minimized="true"] .vc-brand{font-size:19px}
      </style>
      <section id="voice-console" aria-label="Kody Voice Focus"><div class="vc-head"><div><div class="vc-brand">KODY ACADEMY</div><div class="vc-sub">VOICE COMMAND CENTRE / 7.3</div></div><span class="vc-state" id="vc-state">STANDBY</span></div><div class="vc-grid"><canvas class="vc-side" id="vc-left"></canvas><canvas id="vc-core"></canvas><canvas class="vc-side" id="vc-right"></canvas></div><div class="vc-foot"><span class="vc-local" id="vc-feedback">Native voice controls remain available.</span><button id="vc-start" type="button">Start voice</button><button id="vc-transcript" type="button" aria-pressed="false">Show transcript</button></div></section>
      <div class="rail" id="left"><canvas></canvas></div>
      <div class="rail" id="right"><canvas></canvas></div>
      <div id="status" data-compact="false" role="status" aria-live="off">${STATES.map(s=>`<div class="state-cell" data-state="${s.id}" data-active="${s.id==='standby'}" style="--accent:${s.color}"><svg viewBox="0 0 24 24" aria-hidden="true">${s.svg}</svg><span>${s.name}</span></div>`).join('')}</div>`;
    document.body.append(host);
    const voiceConsole=shadow.getElementById('voice-console'), vcState=shadow.getElementById('vc-state'), vcFeedback=shadow.getElementById('vc-feedback'), vcStart=shadow.getElementById('vc-start'), vcTranscript=shadow.getElementById('vc-transcript');
    const voiceCanvases=['vc-left','vc-core','vc-right'].map(id=>shadow.getElementById(id));
    let transcriptShown=false,voiceShown=false,voiceSession=false,voiceWasActive=false,suppressAutoVoice=false,previousMode='standard';
    const labels=el=>[el.getAttribute('aria-label'),el.getAttribute('title'),el.getAttribute('data-testid'),el.textContent?.trim().slice(0,85)].filter(Boolean).join(' ').toLowerCase();
    const findButton=regex=>Array.from(document.querySelectorAll('button,[role="button"]')).find(el=>elVisible(el)&&!el.disabled&&regex.test(labels(el)));
    const voiceStartButton=()=>Array.from(document.querySelectorAll('button,[role="button"]')).find(el=>elVisible(el)&&!el.disabled&&/start (?:a )?voice|voice mode|voice-mode-button|voice-button|open voice|iniciar (?:modo de )?voz|modo de voz|iniciar voz/i.test(labels(el))&&!/end|exit|stop|close|mute|unmute|encerrar|sair|silenciar/i.test(labels(el)));
    const voiceStopButton=()=>findButton(/end (?:voice|call|session|conversation)|exit voice|stop voice|close voice|voice-mode-(?:exit|end|close|stop)|end-call|leave voice|end voice chat|encerrar (?:voz|chamada|conversa)|sair (?:do modo de voz|da voz)/i)||Array.from(document.querySelectorAll('[data-testid*="voice"] button,[role="dialog"] button')).find(el=>elVisible(el)&&/^(end|exit|leave|encerrar|sair)$/i.test(el.getAttribute('aria-label')||'')&&el.closest('[data-testid*="voice"]'));
    function startVoice(){
      const native=voiceStartButton();
      if(voiceStopButton()){vcFeedback.textContent='Voice session active. Use native controls.';return;}
      if(native){native.click();vcFeedback.textContent='Opening native voice session…';}
      else vcFeedback.textContent='Use ChatGPT’s native voice button below.';
    }
    vcStart.onclick=startVoice;
    const onVoiceCommand=(msg,sender,respond)=>{if(!IN_SCOPE())return;if(msg.type==='JARVIS_START_VOICE'){suppressAutoVoice=false;startVoice();respond({ok:true});}else if(msg.type==='JARVIS_STANDARD'){suppressAutoVoice=true;respond({ok:true});}};
    chrome.runtime.onMessage.addListener(onVoiceCommand);
    vcTranscript.onclick=()=>{transcriptShown=!transcriptShown;updateLayout();};
    const statusBar = shadow.getElementById('status');
    const statusCells = Array.from(statusBar.querySelectorAll('.state-cell'));
    let statusVisible = false;
    function refreshStatus() {
      statusCells.forEach(cell=>cell.dataset.active=String(cell.dataset.state===state));
      statusBar.setAttribute('aria-label','Detected UI activity: '+stateMap[state].name);
      vcState.textContent=stateMap[state].name;voiceConsole.style.setProperty('--vc-tone',stateMap[state].color);
    }
    function hideStatus() { statusVisible=false;statusBar.style.display='none'; }

    // Find only truly unoccupied header space. Never cover native controls or title text.
    function placeStatus(header,left,right) {
      hideStatus();
      if(!elVisible(header))return;
      const hr=header.getBoundingClientRect();
      const L=Math.max(left+12,hr.left+12), R=Math.min(right-12,hr.right-12);
      if(R-L<136||hr.height<32)return;
      const occupied=[];
      function block(r) {
        if(r.width<=0||r.height<=0||r.bottom<hr.top||r.top>hr.bottom)return;
        const a=Math.max(L,r.left-10),b=Math.min(R,r.right+10);
        if(b>a)occupied.push([a,b]);
      }
      // Actual interactive controls, images and visible text only, not full-width flex wrappers.
      for(const item of header.querySelectorAll('button,a,input,select,[role="button"],[role="menuitem"],[role="tab"],img,svg,[contenteditable="true"]')) {
        if(elVisible(item))block(item.getBoundingClientRect());
      }
      if(document.createTreeWalker&&document.createRange) {
        const walker=document.createTreeWalker(header,NodeFilter.SHOW_TEXT);
        let node,count=0;
        while((node=walker.nextNode())&&count++<180){
          if(!node.textContent.trim()||!elVisible(node.parentElement))continue;
          const range=document.createRange();range.selectNodeContents(node);
          for(const r of range.getClientRects())block(r);
        }
      }
      occupied.sort((a,b)=>a[0]-b[0]);
      const gaps=[];let cursor=L;
      for(const [a,b] of occupied){if(a>cursor)gaps.push([cursor,a]);cursor=Math.max(cursor,b);}
      if(cursor<R)gaps.push([cursor,R]);
      const center=(left+right)/2, full=530, compact=140;
      const choose=w=>gaps.filter(([a,b])=>b-a>=w).map(([a,b])=>{
        const x=Math.max(a,Math.min(center-w/2,b-w));return{x,d:Math.abs(x+w/2-center)};
      }).sort((a,b)=>a.d-b.d)[0];
      const slot=choose(full)||choose(compact);
      if(!slot)return;
      const useCompact=!choose(full);
      const w=useCompact?compact:full,h=Math.min(36,hr.height-6);
      statusBar.dataset.compact=String(useCompact);
      Object.assign(statusBar.style,{display:'flex',left:Math.round(slot.x)+'px',top:Math.round(hr.top+(hr.height-h)/2)+'px',width:w+'px',height:h+'px'});
      statusVisible=true;
    }

    const rails = ['left','right'].map(id => {
      const box = shadow.getElementById(id), canvas = box.querySelector('canvas');
      return {box, canvas, ctx:canvas.getContext('2d'), visible:false, width:0, height:0};
    });
    const animated = new Image(), still = new Image();
    // Static image only for reduced motion; animated asset is initialized on demand.
    still.src = BRAIN_STILL;
    let running = true, raf = 0, lastFrame = 0, lastClock = 0, lastLayout = 0, lastStatePoll = 0;
    let state = 'standby', lastInput = -Infinity;
    const activity=JarvisActivity.createActivity();
    let tabAudible=false,audioRequest=false,lastAudioPoll=-Infinity;
    let lastLog = 0, bootStarted = null, bootCompleted = REDUCED.matches, logIndex = 0;
    let activeSpeech = false, generating = false, userTyping = false;
    let bootSkip = false;
    const logs = ['HUD initialized','Project scope verified','Local clock synced','Visual modules ready'];
    const simLogs = ['VIS / study atlas','VIS / learning nodes','VIS / orbit trace','VIS / animated signal','VIS / local cycle'];
    const label = {standby:'STANDBY',processing:'PROCESSING',responding:'RESPONDING',typing:'COMMAND INPUT',speech:'AUDIO ACTIVE'};
    const tone = () => stateMap[state].color;

    function log(msg) { logs.push(msg); if(logs.length>7) logs.shift(); }
    function setState(next) {
      if(next===state) return;
      state=next;
      document.documentElement.dataset.jarvisState=state;
      refreshStatus();
      log('UI / '+label[state].toLowerCase());
    }
    document.documentElement.dataset.jarvisState=state;
    refreshStatus();

    const SEND='button[data-testid="send-button"],button[aria-label="Send message" i],button[aria-label="Enviar mensagem" i],button[id="composer-submit-button"]';
    function hasDraft(){
      const el=document.querySelector(INPUT);
      return Boolean(el&&(el.value||el.textContent||'').trim());
    }
    function markSubmit(){activity.submit(performance.now());lastInput=-Infinity;setState('processing');}
    function onInput(event) {
      if(event.target instanceof Element && event.target.closest(INPUT)) lastInput=performance.now();
    }
    function onClick(event){
      if(!(event.target instanceof Element))return;
      const b=event.target.closest(SEND);
      if(b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&hasDraft()&&!/stop|parar/i.test(labels(b)))markSubmit();
    }
    function onSubmit(event){if(event.target instanceof Element&&event.target.querySelector(INPUT)&&hasDraft())markSubmit();}
    function onKey(event) {
      if(event.altKey && !event.ctrlKey && !event.shiftKey && event.code==='KeyJ') {
        if(event.repeat) return;
        event.preventDefault(); hidden=!hidden; bootSkip=true;updateLayout();
      }
      if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing&&!event.defaultPrevented&&event.target instanceof Element&&event.target.closest(INPUT)&&hasDraft()){
        const send=document.querySelector(SEND);
        if(send&&!send.disabled&&send.getAttribute('aria-disabled')!=='true'&&!/stop|parar/i.test(labels(send)))markSubmit();
      }
      if(event.key==='Escape') bootSkip=true;
    }
    document.addEventListener('input',onInput,true);
    document.addEventListener('keydown',onKey,true);
    document.addEventListener('click',onClick,true);
    document.addEventListener('submit',onSubmit,true);

    function updateState(now) {
      if(!audioRequest&&now-lastAudioPoll>600){
        audioRequest=true;lastAudioPoll=now;
        chrome.runtime.sendMessage({type:'JARVIS_AUDIO'}).then(r=>{tabAudible=r?.ok&&r.audible===true;}).catch(()=>{tabAudible=false;}).finally(()=>{audioRequest=false;});
      }
      const voiceEnd=voiceStopButton();
      voiceSession=Boolean(voiceEnd);if(!voiceSession)suppressAutoVoice=false;
      const stop=matchesVisible(STOP)||Boolean(findButton(/stop (?:generating|streaming|response)|cancel generation|parar (?:de gerar|geração)|stop-button|stop-generating-button/i));
      const stream=Boolean(document.querySelector(STREAM+', [data-message-author-role="assistant"][aria-busy="true"]'));
      const assistants=document.querySelectorAll('[data-message-author-role="assistant"]');
      const users=document.querySelectorAll('[data-message-author-role="user"]');
      const reply=assistants[assistants.length-1],user=users[users.length-1];
      const replyId=reply?.getAttribute('data-message-id')||reply||null;
      const userId=user?.getAttribute('data-message-id')||user||null;
      // Only identity and length are kept in memory; no message text is persisted or transmitted.
      const size=(reply?.querySelector('.markdown')||reply)?.textContent?.length||0;
      const voiceSpeaking=voiceSession&&Boolean(document.querySelector('[data-voice-state="speaking"],[data-voice-state="responding"],[data-testid="voice-speaking"]'));
      const voiceThinking=voiceSession&&Boolean(document.querySelector('[data-voice-state="thinking"],[data-voice-state="processing"],[data-testid="voice-thinking"]'));
      activeSpeech=tabAudible||Boolean(window.speechSynthesis?.speaking&&!window.speechSynthesis.paused)||
        Array.from(document.querySelectorAll('audio,video')).some(m=>!m.paused&&!m.ended&&!m.muted&&m.volume>0&&m.readyState>=2)||matchesVisible(AUDIO_STOP)||voiceSpeaking;
      userTyping=now-lastInput<1350;
      const next=activity.update({now,user:userId,reply:replyId,size,busy:stop,stream,audio:activeSpeech,typing:userTyping,voiceSpeaking,voiceThinking});
      generating=next==='processing'||next==='responding';
      setState(next);
      vcStart.hidden=voiceSession;
      if(voiceSession!==voiceWasActive){vcFeedback.textContent=voiceSession?'Native voice session active · audio is tab-level detection.':'Native voice controls remain available.';voiceWasActive=voiceSession;}
    }

    function dimensions(rail,x,y,w,h) {
      rail.visible=w>=116 && h>=300 && !hidden;
      rail.box.style.display=rail.visible?'block':'none';
      if(!rail.visible) return;
      Object.assign(rail.box.style,{left:Math.round(x)+'px',top:Math.round(y)+'px',width:Math.floor(w)+'px',height:Math.floor(h)+'px'});
      const dpr=Math.min(devicePixelRatio||1,1.75);
      const cw=Math.max(1,Math.floor(w*dpr)), ch=Math.max(1,Math.floor(h*dpr));
      if(rail.canvas.width!==cw || rail.canvas.height!==ch) {rail.canvas.width=cw;rail.canvas.height=ch;}
      rail.width=w;rail.height=h;
    }
    let collapsedByJarvis=false;
    function syncSidebar(immersive){
      const find=(labels)=>Array.from(document.querySelectorAll("button")).find(b=>elVisible(b)&&labels.includes((b.getAttribute("aria-label")||b.getAttribute("title")||"").toLowerCase()));
      if(immersive&&!collapsedByJarvis){const b=find(["close sidebar","collapse sidebar","fechar barra lateral","recolher barra lateral"]);if(b){b.click();collapsedByJarvis=true;}}
      if(!immersive&&collapsedByJarvis){const b=find(["open sidebar","expand sidebar","abrir barra lateral","expandir barra lateral"]);if(b){b.click();collapsedByJarvis=false;}}
    }
    function hideVoice(){
      voiceConsole.style.display='none';voiceShown=false;document.documentElement.removeAttribute('data-jarvis-voice');document.documentElement.removeAttribute('data-jarvis-transcript');host.style.zIndex='45';
    }
    function layoutVoice(){
      if(hidden||(displayMode()!=='voice'&&(!voiceSession||suppressAutoVoice))){if(!hidden)transcriptShown=false;hideVoice();return false;}
      const main=Array.from(document.querySelectorAll('main,[role="main"]')).find(elVisible);
      const end=voiceStopButton(), nativeDialog=end?.closest('[role="dialog"],[aria-modal="true"]');
      const root=nativeDialog||main;
      if(!root){hideVoice();return false;}
      const r=root.getBoundingClientRect();
      let L=Math.max(10,r.left+10),R=Math.min(innerWidth-10,r.right-10),T=Math.max(12,r.top+12),B=Math.min(innerHeight-12,r.bottom-12);
      // Preserve native sidebar, header, composer, controls and modal overlays.
      const header=document.querySelector('#page-header,main > header,[data-testid="conversation-header"]');
      if(!nativeDialog&&elVisible(header))T=Math.max(T,header.getBoundingClientRect().bottom+12);
      if(!nativeDialog){
        for(const n of document.querySelectorAll('#sidebar,#stage-slideover-sidebar,[data-testid="sidebar"],[data-testid="right-sidebar"],aside,[role="complementary"]')){
          if(!elVisible(n)||n.contains(root))continue;const x=n.getBoundingClientRect();
          if(x.height<180||x.width<50)continue;
          if(x.left<=L+25&&x.right>L) L=Math.max(L,x.right+12);
          else if(x.right>=R-25&&x.left<R)R=Math.min(R,x.left-12);
        }
      }
      const controls=[...root.querySelectorAll('button,[role="button"],#prompt-textarea,[data-testid="composer"],[data-testid="composer-container"],form:has(#prompt-textarea)')].filter(elVisible);
      for(const n of controls){
        if(n.closest('[data-message-author-role],[data-testid^="conversation-turn-"]')&&!nativeDialog)continue;
        const x=n.getBoundingClientRect();
        if(x.top>innerHeight*.58&&x.top<B&&x.right>L&&x.left<R)B=Math.min(B,x.top-12);
        else if(x.bottom<innerHeight*.25&&x.bottom>T&&x.right>L&&x.left<R)T=Math.max(T,x.bottom+10);
        else if((nativeDialog||voiceSession)&&x.right>L&&x.left<R&&x.top>T&&x.bottom<B){if(x.top-T>B-x.bottom)B=x.top-10;else T=x.bottom+10;}
      }
      // Never attach to arbitrary dialogs, and skip when native controls consume the entire view.
      if(!nativeDialog&&matchesVisible('[role="dialog"][aria-modal="true"]')){hideVoice();return false;}
      const available=B-T,minimized=transcriptShown;
      let w=Math.min(1340,R-L),h=Math.min(690,available),x=(L+R-w)/2,y=T+Math.max(0,(available-h)/2);
      if(minimized){
        // A small toggle lives in a side gutter; no large overlay over the transcript.
        w=148;h=42;x=L;y=T;
        if(R-L<1100){x=R-w;y=T;}
      }
      if(w<148||(!minimized&&w<320)||available<(minimized?48:230)){hideVoice();return false;}
      Object.assign(voiceConsole.style,{display:'grid',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
      voiceConsole.dataset.compact=String(w<800||h<340);voiceConsole.dataset.minimized=String(minimized);
      vcTranscript.textContent=minimized?'Hide transcript':'Show transcript';vcTranscript.setAttribute('aria-pressed',String(minimized));
      document.documentElement.dataset.jarvisVoice='true';
      if(!minimized&&!nativeDialog)document.documentElement.dataset.jarvisTranscript='collapsed';else document.documentElement.removeAttribute('data-jarvis-transcript');
      host.style.zIndex=nativeDialog?'2147483000':'45';
      voiceShown=true;return true;
    }
    function updateLayout() {
      const mode=displayMode();
      if(mode==='standard'&&previousMode!=='standard'&&voiceSession)suppressAutoVoice=true;
      if(mode==='voice')suppressAutoVoice=false;
      previousMode=mode;
      const immersive=mode==='immersive'||mode==='voice';
      syncSidebar(immersive);
      hideVoice();
      const main = Array.from(document.querySelectorAll('main,[role="main"]')).find(elVisible);
      if(!main || hidden) {hideStatus();rails.forEach(r=>dimensions(r,0,0,0,0));return;}
      const mr=main.getBoundingClientRect();
      let left=Math.max(0,mr.left), right=Math.min(innerWidth,mr.right);
      let top=Math.max(62,mr.top+12), bottom=Math.min(innerHeight-16,mr.bottom-12);
      // Docked sidebars or right-hand panels may overlay the main rect. Reserve their width.
      for(const p of document.querySelectorAll('#sidebar,#stage-slideover-sidebar,[data-testid="sidebar"],[data-testid="right-sidebar"],[data-testid="project-sidebar"],[data-testid="workspace-sidebar"],aside,[role="complementary"]')) {
        if(!elVisible(p) || p.contains(main)) continue;
        const r=p.getBoundingClientRect();
        if(r.height<Math.min(220,(bottom-top)*.35) || r.width<60) continue;
        if(r.right<=left || r.left>=right) continue;
        if(r.left<=left+55 && r.right<right-220) left=Math.max(left,r.right);
        else if(r.right>=right-55 && r.left>left+220) right=Math.min(right,r.left);
        else if(r.left<right && r.right>left && r.width>100) {
          // A floating/central panel: err on the side of no HUD.
          hideStatus();rails.forEach(r=>dimensions(r,0,0,0,0));return;
        }
      }
      const header=Array.from(document.querySelectorAll('#page-header,main > header,[role="main"] > header,[data-testid="conversation-header"]')).find(elVisible);
      if(elVisible(header)) top=Math.max(top,header.getBoundingClientRect().bottom+10);
      const modal=matchesVisible('[role="dialog"][aria-modal="true"]');
      if(modal) hideStatus(); else placeStatus(header,left,right);
      const center=(left+right)/2;
      // Keep at least 840 px (or 52.5rem) clear for the conversation.
      const room=Math.max(840,52.5*parseFloat(getComputedStyle(document.documentElement).fontSize||'16'));
      let contentL=center-room/2, contentR=center+room/2;
      const candidates=main.querySelectorAll('#prompt-textarea,[data-testid="composer"],[data-testid="composer-container"],article .markdown,[data-message-author-role="assistant"] .markdown,[data-message-author-role="user"] .user-message-bubble-color');
      for(const node of Array.from(candidates).slice(-50)) {
        if(!elVisible(node))continue;
        const r=node.getBoundingClientRect();
        if(r.width>50) {contentL=Math.min(contentL,r.left-16);contentR=Math.max(contentR,r.right+16);}
      }
      // Explicitly hide on narrow/short screens, and leave 14 px between panels/text.
      if(right-left<1080 || bottom-top<340 || modal) {
        rails.forEach(r=>dimensions(r,0,0,0,0));return;
      }
      const gap=14, availL=contentL-left-gap*2, availR=right-contentR-gap*2;
      const maxWidth=Math.min(displayMode()==='voice'?260:220,(bottom-top)*DESIGN_W/DESIGN_H);
      const wl=Math.min(maxWidth,availL), wr=Math.min(maxWidth,availR);
      const height=(w)=>w*DESIGN_H/DESIGN_W;
      dimensions(rails[0],left+gap,top,wl,height(wl));
      dimensions(rails[1],right-gap-wr,top,wr,height(wr));

    }

    // Canvas primitives. Use one shared, throttled animation loop.
    function text(c,s,x,y,size=10,color=COLORS.dim,align='left',bold=false) {
      c.fillStyle=color;c.textAlign=align;c.font=(bold?'bold ':'')+size+'px '+FONT;c.fillText(s,x,y);
    }
    function line(c,x,y,x2,y2,col=COLORS.dim,width=1) {
      c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
    }
    function circle(c,x,y,r,col,width=1,fill=false) {
      c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=col;c.fill();}else{c.strokeStyle=col;c.lineWidth=width;c.stroke();}
    }
    function arc(c,x,y,r,from,to,col,width=1) {
      c.beginPath();c.arc(x,y,r,from,to);c.strokeStyle=col;c.lineWidth=width;c.stroke();
    }
    function frame(c,y,h,title,meta='SIM',accent=COLORS.dim) {
      c.fillStyle='#081b15e6';c.fillRect(3,y,214,h-5);
      c.strokeStyle='#34664a';c.lineWidth=1;c.strokeRect(3.5,y+.5,213,h-6);
      c.strokeStyle=accent;c.lineWidth=1.5;
      for(const [x,d] of [[4,1],[216,-1]]) {c.beginPath();c.moveTo(x,y+12);c.lineTo(x,y+1);c.lineTo(x+d*14,y+1);c.stroke();}
      text(c,title,12,y+18,11,'#bbff9a','left',true);
      text(c,meta,208,y+18,9,accent,'right');
      line(c,12,y+26,208,y+26,'#1a3d2a');
    }
    function ticks(c,x,y,r,count=48) {
      for(let j=0;j<count;j++) {const a=j*TAU/count;const len=j%6===0?5:2;line(c,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a)*(r-len),y+Math.sin(a)*(r-len),'#326478',1);}
    }
    function brain(c,y,t) {
      const accent=tone(), power=generating ? 1.2 : .55;
      frame(c,y,208,'KODY CORE','UI',accent);
      const x=110,cy=y+(statusVisible?105:92);
      const grad=c.createRadialGradient(x,cy,12,x,cy,statusVisible?84:74);grad.addColorStop(0,accent+'24');grad.addColorStop(1,'#081b1500');
      c.fillStyle=grad;c.fillRect(25,cy-85,170,170);
      const dialRadius=statusVisible?74:62;
      ticks(c,x,cy,dialRadius,60);
      circle(c,x,cy,dialRadius-3,'#326344');
      const angle=t*(generating?2.2:.55);
      for(let j=0;j<4;j++)arc(c,x,cy,dialRadius-6,angle+j*TAU/4,angle+j*TAU/4+.62,accent,2.4);
      
      const image=still;
      c.save();c.beginPath();c.arc(x,cy,59,0,TAU);c.clip();c.globalCompositeOperation='screen';
      c.globalAlpha=.83+Math.min(.15,power*.08*(1+Math.sin(t*4)));
      if(image.complete && image.naturalWidth) {
        c.drawImage(image,x-59,cy-59,118,118);
      }
      else {circle(c,x,cy,52,accent,1);text(c,'CORE',x,cy,12,accent,'center');}
      c.restore();
      if(statusVisible) {
        text(c,label[state],110,y+185,12,accent,'center',true);
        text(c,'UI STATE / LOCAL',110,y+198,8,COLORS.dim,'center');
      } else {
        text(c,label[state],110,y+168,11,accent,'center',true);
        STATES.forEach((item,i)=>{
          const px=30+i*40, py=y+186, active=item.id===state;
          const col=active?item.color:'#557c89';
          c.fillStyle=active?'#163b49':'#0a202c';c.fillRect(px-15,py-11,30,22);
          c.strokeStyle=col;c.lineWidth=active?1.5:.7;c.strokeRect(px-15,py-11,30,22);
          c.save();c.translate(px,py);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.4;c.lineCap='round';
          if(i===0) {arc(c,0,0,6,-.7,Math.PI*1.72,col,1.4);line(c,0,-8,0,-2,col,1.4);}
          if(i===1) {c.strokeRect(-5,-5,10,10);for(const k of [-3,3]){line(c,k,-8,k,-5,col);line(c,k,5,k,8,col);line(c,-8,k,-5,k,col);line(c,5,k,8,k,col);}}
          if(i===2) {c.beginPath();c.moveTo(-8,0);c.lineTo(-4,0);c.lineTo(-2,-5);c.lineTo(2,5);c.lineTo(5,0);c.lineTo(8,0);c.stroke();}
          if(i===3) {c.strokeRect(-8,-5,16,10);for(const a of [-4,0,4])for(const b of [-2,1]){c.fillRect(a,b,1.4,1.4);}line(c,-4,3,4,3,col);}
          if(i===4) {c.beginPath();c.moveTo(-7,-3);c.lineTo(-3,-3);c.lineTo(1,-6);c.lineTo(1,6);c.lineTo(-3,3);c.lineTo(-7,3);c.closePath();c.stroke();arc(c,0,0,6,-.6,.6,col);arc(c,0,0,9,-.6,.6,col);}
          c.restore();
        });
      }
    }
    function reactor(c,y,t) {
      frame(c,y,163,'ARC REACTOR','SIM');
      const x=110,cy=y+91;
      ticks(c,x,cy,59);
      for(const [r,count,rate,width] of [[54,8,.42,3],[43,10,-.68,5],[32,6,1.1,2],[24,12,-.35,3]]) {
        circle(c,x,cy,r,'#365c3c',1);
        for(let i=0;i<count;i++){const a=i*TAU/count+t*rate;arc(c,x,cy,r,a,a+TAU/count*.67,i%3===0?COLORS.cyan:'#62b585',width);}
      }
      for(let i=0;i<6;i++){const a=i*TAU/6+t*.28;line(c,x+Math.cos(a)*10,cy+Math.sin(a)*10,x+Math.cos(a)*21,cy+Math.sin(a)*21,'#80fff0',2);}
      const g=c.createRadialGradient(x,cy,1,x,cy,16);g.addColorStop(0,'#e9ffff');g.addColorStop(.35,'#afff6a');g.addColorStop(1,'#6bbf6300');circle(c,x,cy,16,g,1,true);
    }
    function neural(c,y,t) {
      frame(c,y,135,'NEURAL NETWORK','SIM');
      const nodes=Array.from({length:25},(_,i)=>({x:18+rand(i+3)*184+Math.sin(t*.66+i)*6,y:y+35+rand(i+76)*77+Math.cos(t*.55+i)*6}));
      for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
        const a=nodes[i],b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<48)line(c,a.x,a.y,b.x,b.y,'rgba(87,220,228,'+((1-d/48)*.6)+')');
      }
      nodes.forEach((p,i)=>circle(c,p.x,p.y,1.4+Math.sin(t*1.6+i)*.6,i%6===0?COLORS.cyan:'#338ea0',1,true));
    }
    function hexRain(c,y,t) {
      frame(c,y,116,'HEX STREAM','SIM');
      for(let column=0;column<12;column++) {
        const speed=.42+rand(column+10)*.7;
        const offset=Math.floor(t*speed*5+rand(column+14)*16);
        for(let row=0;row<6;row++){
          const i=(row+offset)%12;const z=Math.floor(rand(column*1000+i*13+offset)*16).toString(16).toUpperCase();
          const a=.17+.6*(1-((row+offset)%6)/6);
          text(c,z,17+column*16,y+39+row*12,11,'rgba(111,255,228,'+a+')');
        }
      }
    }
    function diagnostics(c,y) {
      frame(c,y,138,'SYSTEM LOGS','LOCAL');
      logs.slice(-6).forEach((message,i)=>text(c,'› '+message,12,y+40+i*14,9,message.startsWith('SIM')?'#52899a':'#94d9d5'));
      text(c,'ALT+J / HUD TOGGLE',12,y+130,8,'#6f9ca9');
    }
    function globe(c,y,t) {
      frame(c,y,205,'GLOBAL NETWORK','SIM');
      const x=110,cy=y+106,r=66,turn=t*.18,tilt=.23;
      const project=(lon,lat) => {
        const a=lon*RAD+turn,b=lat*RAD;
        const X=Math.cos(b)*Math.sin(a), Y=Math.sin(b), Z=Math.cos(b)*Math.cos(a);
        return {x:x+r*X,y:cy-r*(Y*Math.cos(tilt)-Z*Math.sin(tilt)),z:Y*Math.sin(tilt)+Z*Math.cos(tilt)};
      };
      const trace=(coords,col,width=1)=> {
        let prev=null;for(const a of coords){const p=project(...a);if(prev&&p.z>=0&&prev.z>=0)line(c,prev.x,prev.y,p.x,p.y,col,width);prev=p;}
      };
      const g=c.createRadialGradient(x-20,cy-20,5,x,cy,r);g.addColorStop(0,'#124353');g.addColorStop(1,'#071712');circle(c,x,cy,r,g,1,true);
      for(let lat=-75;lat<=75;lat+=15)trace(Array.from({length:73},(_,i)=>[-180+i*5,lat]),'#236175',.75);
      for(let lon=-180;lon<180;lon+=20)trace(Array.from({length:37},(_,i)=>[lon,-90+i*5]),'#235367',.75);
      for(const land of lands) {
        const points=[];for(let i=0;i<land.length;i++){const a=land[i],b=land[(i+1)%land.length];for(let k=0;k<6;k++)points.push([a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6]);}points.push(points[0]);
        trace(points,'#4ad4b6',1.4);
      }
      const nodes=cities.map(([name,lon,lat])=>({name,...project(lon,lat)})).filter(p=>p.z>.12);
      for(let i=0;i<nodes.length;i++){
        const a=nodes[i],b=nodes[(i+1)%nodes.length];if(a===b)continue;
        c.strokeStyle='#64eeda77';c.lineWidth=.8;c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2,Math.min(a.y,b.y)-14,b.x,b.y);c.stroke();
      }
      for(const p of nodes){circle(c,p.x,p.y,2.4,COLORS.cyan,1,true);circle(c,p.x,p.y,4.5,'#a3ff695e');text(c,p.name,p.x+4,p.y-5,7,'#b2fff4');}
      circle(c,x,cy,r,'#52b7c9',1.3);
      ticks(c,x,cy,r+8,48);
      arc(c,x,cy,r+11,t*.45,t*.45+1.3,COLORS.cyan,2);
      text(c,'GEOGRAPHIC SCHEMATIC',110,y+190,9,'#77b8c4','center');
    }
    function satellites(c,y,t) {
      frame(c,y,156,'ORBITAL TRACKING','SIM');
      const x=110,cy=y+85;
      circle(c,x,cy,20,'#185169',1,true);circle(c,x,cy,20,'#4cb5c8');
      for(const [i,rot] of [-.65,.62,1.56].entries()) {
        c.save();c.translate(x,cy);c.rotate(rot);
        c.beginPath();c.ellipse(0,0,53,24+i*2,0,0,TAU);c.strokeStyle=['#36798c','#438bb2','#2c5e7c'][i];c.lineWidth=1;c.stroke();
        const a=t*(.8+i*.18)+i*1.5,px=53*Math.cos(a),py=(24+i*2)*Math.sin(a);
        circle(c,px,py,2.7,COLORS.cyan,1,true);line(c,px-5,py,px+5,py,'#b8fff4');line(c,px,py-4,px,py+4,'#b8fff4');
        c.restore();
      }
      text(c,'3 VIRTUAL ORBITS',110,y+145,9,'#78bbc8','center');
    }
    function dna(c,y,t) {
      frame(c,y,150,'GENETIC MATRIX','SIM');
      const a=y+35,b=y+138;
      for(let i=0;i<18;i++) {
        const yy=a+i*(b-a)/17,f=(yy-a)*.105+t*.8,s=Math.sin(f),depth=Math.cos(f);
        line(c,110+s*44,yy,110-s*44,yy,'rgba(94,207,231,'+(.35+Math.abs(depth)*.35)+')',1);
        circle(c,110+s*44,yy,2.4,'#5affdc',1,true);circle(c,110-s*44,yy,2.4,'#4cbaff',1,true);
      }
      for(const [sign,col] of [[1,COLORS.cyan],[-1,COLORS.blue]]) {
        c.beginPath();for(let yy=a;yy<=b;yy+=2){const xx=110+sign*Math.sin((yy-a)*.105+t*.8)*44;if(yy===a)c.moveTo(xx,yy);else c.lineTo(xx,yy);}c.strokeStyle=col;c.lineWidth=2;c.stroke();
      }
      for(let i=0;i<3;i++)line(c,28+i*8,a,28+i*8,b,'#133a4b',.7);
    }
    function waveform(c,y,t) {
      frame(c,y,127,'VOICE SIGNAL',activeSpeech?'UI':'IDLE',activeSpeech?stateMap.speech.color:COLORS.dim);
      for(let j=0;j<3;j++)line(c,12,y+44+j*19,208,y+44+j*19,'#1c495e',.7);
      const cy=y+63;
      for(let i=0;i<39;i++) {
        const env=Math.sin(Math.PI*(i+1)/40)**.45;
        const h=activeSpeech ? 3+env*(8+31*Math.abs(Math.sin(i*.5+t*9)*Math.sin(i*.91-t*6))) : 2+Math.sin(i*.7+t)*1.25;
        line(c,15+i*5,cy-h,15+i*5,cy+h,activeSpeech?stateMap.speech.color:'#316f82',2.5);
      }
      text(c,activeSpeech?'TAB AUDIO DETECTED':'NO AUDIO DETECTED',110,y+107,9,activeSpeech?stateMap.speech.color:COLORS.dim,'center');
      text(c,'ANIMATION / NOT AUDIO LEVEL',110,y+118,8,'#6a9eac','center');
    }
    function clock(c,y,times) {
      frame(c,y,122,'WORLD CLOCK','LIVE',COLORS.cyan);
      const {loc,utc,date}=times;
      text(c,'LOCAL',13,y+43,10,'#78bdcc');text(c,loc,207,y+47,22,COLORS.text,'right',true);
      line(c,12,y+57,208,y+57,'#205164');
      text(c,'UTC',13,y+76,10,'#78bdcc');text(c,utc,207,y+80,22,COLORS.text,'right',true);
      text(c,date,110,y+106,10,'#78bdcc','center');
    }

    function render(rail,index,t,now,date) {
      if(!rail.visible||!rail.ctx) return;
      const c=rail.ctx;
      c.setTransform(rail.canvas.width/DESIGN_W,0,0,rail.canvas.height/DESIGN_H,0,0);
      c.clearRect(0,0,DESIGN_W,DESIGN_H);
      if(index===0){
        if(displayMode()==='voice') { brain(c,0,t);waveform(c,208,t);reactor(c,348,t);neural(c,511,t);diagnostics(c,622); } else { brain(c,0,t);reactor(c,208,t);neural(c,371,t);hexRain(c,506,t);diagnostics(c,622); }
      }else{
        globe(c,0,t);satellites(c,205,t);dna(c,361,t);waveform(c,511,t);clock(c,638,date);
      }
      if(!bootCompleted&&!bootSkip) {
        const elapsed=now-bootStarted,duration=1900;
        const progress=Math.min(1,elapsed/duration);
        if(progress<1) {
          c.fillStyle='rgba(2,12,21,'+(1-progress*.37)+')';c.fillRect(0,0,220,760);
          const y=380;
          text(c,'KODY ACADEMY / HUD',110,y-37,13,COLORS.cyan,'center',true);
          text(c,index?'SYNCING MODULES':'INITIALIZING CORE',110,y-15,10,COLORS.dim,'center');
          c.fillStyle='#183b2b';c.fillRect(18,y,184,7);c.fillStyle=COLORS.cyan;c.fillRect(18,y,184*progress,7);
          text(c,Math.round(progress*100)+'%',110,y+29,12,COLORS.cyan,'center');
          line(c,0,progress*760,220,progress*760,COLORS.cyan,1);
        } else bootCompleted=true;
      }
    }
    function renderVoice(t,date){
      if(!voiceShown||transcriptShown)return;
      function draw(canvas,W,H,fn){
        const r=canvas.getBoundingClientRect();if(r.width<1||r.height<1)return;
        const dpr=Math.min(devicePixelRatio||1,1.75),cw=Math.round(r.width*dpr),ch=Math.round(r.height*dpr);
        if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
        const c=canvas.getContext('2d');if(!c)return;
        const scale=Math.min(cw/W,ch/H);
        c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cw,ch);
        c.setTransform(scale,0,0,scale,(cw-W*scale)/2,(ch-H*scale)/2);fn(c);
      }
      draw(voiceCanvases[0],220,552,c=>{reactor(c,0,t);neural(c,163,t);hexRain(c,298,t);diagnostics(c,414);});
      draw(voiceCanvases[1],360,360,c=>{
        const accent=tone(),x=180,y=133;
        const g=c.createRadialGradient(x,y,12,x,y,135);g.addColorStop(0,accent+'40');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,360,270);
        ticks(c,x,y,125,90);circle(c,x,y,119,accent,1);circle(c,x,y,102,'#285468',1);
        for(let j=0;j<4;j++)arc(c,x,y,114,t*(generating?1.9:.55)+j*TAU/4,t*(generating?1.9:.55)+j*TAU/4+.7,accent,3);
        
        const img=still;
        c.save();c.beginPath();c.arc(x,y,99,0,TAU);c.clip();c.globalCompositeOperation='screen';
        if(img.complete&&img.naturalWidth){c.drawImage(img,x-99,y-99,198,198);}
        c.restore();
        text(c,label[state],180,275,15,accent,'center',true);
        for(let i=0;i<65;i++){const e=Math.sin(Math.PI*(i+1)/66)**.6;const amp=activeSpeech?3+e*23*Math.abs(Math.sin(i*.55+t*9)*Math.sin(i*.77-t*5)):2+e*(Math.sin(i*.4+t)*1.3);line(c,20+i*5,311-amp,20+i*5,311+amp,accent,2);}
        text(c,activeSpeech?'TAB / PLAYBACK ACTIVITY':'NO AUDIO ACTIVITY DETECTED',180,344,10,accent,'center');
        text(c,'ANIMATED SIGNAL · NOT AUDIO AMPLITUDE',180,357,8,COLORS.dim,'center');
      });
      draw(voiceCanvases[2],220,633,c=>{globe(c,0,t);satellites(c,205,t);dna(c,361,t);clock(c,511,date);});
    }
    const localFmt=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
    const utcFmt=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZone:'UTC'});
    function currentClock() {
      const now=new Date();
      return {loc:localFmt.format(now),utc:utcFmt.format(now),date:now.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).toUpperCase()};
    }
    let clockDate = currentClock();
    function loop(now) {
      if(!running)return;
      raf=requestAnimationFrame(loop);
      if(document.hidden)return;
      if(now-lastLayout>180){updateLayout();lastLayout=now;}
      if(now-lastStatePoll>200){updateState(now);lastStatePoll=now;}
      if(now-lastLog>3200){log(simLogs[logIndex++%simLogs.length]);lastLog=now;}
      if(now-lastClock>1000){clockDate=currentClock();lastClock=now;}
      if(!voiceShown&&!rails.some(r=>r.visible))return;
      if(bootStarted===null)bootStarted=now;
      if(REDUCED.matches)bootCompleted=true;
      if(now-lastFrame < (REDUCED.matches?250:1000/24))return;
      lastFrame=now;
      const t=REDUCED.matches?0:now/1000;
      for(let i=0;i<rails.length;i++)render(rails[i],i,t,now,clockDate);
      renderVoice(t,clockDate);
    }
    function onResize(){updateLayout();}
    window.addEventListener('resize',onResize);
    document.addEventListener('visibilitychange',onResize);
    REDUCED.addEventListener?.('change',onResize);
    updateLayout();raf=requestAnimationFrame(loop);

    return () => {
      syncSidebar(false);hideVoice();
      running=false;cancelAnimationFrame(raf);
      document.removeEventListener('input',onInput,true);
      document.removeEventListener('keydown',onKey,true);
      chrome.runtime.onMessage.removeListener(onVoiceCommand);
      document.removeEventListener('click',onClick,true);document.removeEventListener('submit',onSubmit,true);
      window.removeEventListener('resize',onResize);
      document.removeEventListener('visibilitychange',onResize);
      REDUCED.removeEventListener?.('change',onResize);
      host.remove();theme.remove();delete document.documentElement.dataset.kodyHudActive;
      delete document.documentElement.dataset.jarvisState;
      animated.removeAttribute('src');still.removeAttribute('src');
    };
  }

  // ChatGPT is a single-page app. Check route changes even without a page reload.
  let resolvingTab=false;
  function resolveTab(){if(tabId!==null||resolvingTab||!IN_SCOPE())return;resolvingTab=true;chrome.runtime.sendMessage({type:"JARVIS_TAB"}).then(r=>{if(r?.ok)tabId=r.tabId;}).catch(()=>{}).finally(()=>{resolvingTab=false;});}
  function reconcile() {
    resolveTab();
    if(IN_SCOPE() && document.body) {if(!cleanup) cleanup=mount();}
    else if(cleanup){cleanup();cleanup=null;}
  }
  chrome.storage.local.get(["projectId","enabled","displayMode","displayTab"]).then(data => {settings=data;reconcile();if(IN_SCOPE())resolveTab();}).catch(console.warn);
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"){for(const key of ["projectId","enabled","displayMode","displayTab"])if(changes[key])settings[key]=changes[key].newValue;reconcile();}});
  chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
    if(msg.type==="JARVIS_ROUTE")respond({url:JarvisCore.inBoundProject(location.href,settings)?location.href:null});
  });
  reconcile();
  setInterval(reconcile,250);
  window.addEventListener('popstate',reconcile);
})();
