# floppaaim-site
floppaaim.pages.dev: the site of Floppa Aim, the free aim trainer (game repo KianFloppa/floppaaim-game).
- Pages come from `tools/build.py` (header and footer in `tools/head.py`, play page body in `tools/play_template.html`).
  Edit those, run `python3 tools/build.py`, commit the generated pages.
- `/play/` is the browser build: `python3 tools/web_release.py <this folder>` in the game repo writes `play/g/<version>-<hash>/`
  and `play/g/latest.json`; `assets/play.js` loads it. Login and cloud save: the shared Floppa account (api.floppamining.com,
  this origin is in its OTHER_WEB_ORIGINS).
- Deploy: Cloudflare Pages project `floppaaim`, connected to this repo, no build step (every push to main goes live).
- Security headers: `_headers`; rules: SECURITY.md.
