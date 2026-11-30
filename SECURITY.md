# Security rulebook (all KianFloppa websites)

**Read this before changing anything in this repo.** It applies to all four sites:
floppaland.com (`floppaland-site`), kianfloppa.pages.dev (`kianfloppa-site`), felony.floppaland.com
(`floppaheist-site`) and floppamining.com (`floppatreasure-site`), plus the shared
`kianfloppa-live` worker (in `kianfloppa-site/worker/`).
The public summary is https://floppaland.com/security/: keep it true. If a change here makes a claim on
that page wrong, update the page in the same change (it lives in `floppaland-site/security/index.html`).

This file is internal. It must never be deployed: the deploy jobs exclude it (and `CLAUDE.md`), and the
Felony site's middleware answers 404 for it. Keep those exclusions when editing deploy files.

## The ten rules

1. **Escape everything you show.** Text that came from a user, a URL, an API, a JSON file or a WebSocket
   goes in with `textContent` or through `esc()`, never raw into `innerHTML` or a template string.
   Attributes too (`data-*`, `title`, `alt`, `href`). URLs from data must be checked (`/^\/assets\//`,
   `https://` plus an allow-listed host) before they become `src`/`href`.
2. **Validate everything you receive.** Server code checks type, length and format against an
   allow-list (`/^[a-z0-9-]{3,24}$/`, known hosts, known modes) and rejects the rest *before* it touches
   storage. Cap JSON bodies and WebSocket messages. Never trust anything the browser sends (names,
   scores, "I am 18+", "I am the host").
3. **Limit everything public.** Every endpoint that writes, counts, sends or opens a connection has a
   per-person limit (hashed IP, never the raw IP), a global cap, and size limits. Think about the cheap
   bypass: new room names, new IDs, many connections that never finish. Timers must really fire
   (Durable Object alarms), not only when the next request happens to arrive.
4. **Mind the free quotas.** KV writes (1000/day free) are a resource attackers can burn: don't write KV
   per request. Use the data-center cache (`caches.default`) or Durable Objects for counters.
5. **No secrets in the code.** Keys and tokens live in Cloudflare secrets / GitHub Actions secrets. If a
   secret ever lands in a commit, rotate it; deleting the line is not enough. `.example` files only.
6. **Keep the browser policy strict.** `_headers` sends a default-deny CSP (`default-src 'self'`) and the
   other headers below. Adding anything that loads from another address (script, font, image, frame,
   fetch, WebSocket) needs: (a) a real reason, (b) the narrowest origin in the matching directive only,
   (c) `python3 tools/csp_check.py <site-folder>` passing, (d) the security page updated. Never add
   `'unsafe-eval'`, wildcards (`https:`, `*`) or third-party analytics/ads.
7. **Store as little as possible.** No cookies, no tracking, no analytics tools, no ads (the privacy
   policy promises this). Counters keep totals only; daily one-way hashes are deleted at midnight UTC.
   Game progress stays in the visitor's localStorage. Nothing personal in public files, logs or commits.
8. **Admin/one-off endpoints are closed by default.** OAuth helpers, notify triggers, debug routes:
   require a secret, or close themselves once their job is done. Never leave an endpoint that shows a
   token to whoever opens it.
9. **Live features assume an attacker in the room.** Passwords salted + hashed, wrong guesses limited per
   person, message rate limits, profanity filter, plain-text rendering, auto-cleanup of empty rooms.
10. **Prove it, then ship it.** Run the checks below. Log every website change in the site's history
    source (`tools/site_history.py` / `tools/site_history.json`). Review AI security reports against the
    real code before acting: some claims are wrong or outdated.

## Required headers (all sites, `_headers` → `/*`)

| Header | Value / purpose |
|---|---|
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` |
| Content-Security-Policy | `default-src 'self'` base; `script-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `connect-src 'self'`; `frame-src` only what the site embeds; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'self'`; `upgrade-insecure-requests` |
| X-Frame-Options | `SAMEORIGIN` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | camera, microphone, geolocation, payment, usb, serial, bluetooth, interest-cohort, browsing-topics all `()` |
| Cross-Origin-Opener-Policy | `same-origin-allow-popups` |
| X-Permitted-Cross-Domain-Policies | `none` |

`/.well-known/security.txt` (RFC 9116) exists on every site; renew `Expires` before 2027-11-14.

Known gap, on purpose: `'unsafe-inline'` for scripts, because pages use inline scripts and JSON data
blocks. Next step when there is time: hash or nonce every inline script in the build tools, then drop it.

## Checklist before every push

- [ ] New output of outside data uses `textContent`/`esc()`; no raw `innerHTML` with outside data.
- [ ] New server input is validated (type, length, allow-list) and size-capped.
- [ ] New public endpoint/connection has a per-person limit, a global cap and a timeout that really fires.
- [ ] No secret, token, private address or personal detail in the diff.
- [ ] Nothing new loads from another address, or `_headers` + `tools/csp_check.py` + security page updated.
- [ ] Internal files (`SECURITY.md`, `CLAUDE.md`, `INDEXING.md`, `tools/`, `functions/` source, workflows) are still not deployed.
- [ ] `git pull` right before `git push` (several Claude sessions push to these repos; never commit merge markers).
- [ ] Website history line added.

## Standards this is based on

OWASP Top 10 (2021) · OWASP Secure Headers Project · W3C CSP Level 3 · Mozilla HTTP Observatory ·
RFC 6797 (HSTS) · RFC 8030 + RFC 8292 (Web Push, VAPID) · RFC 9116 (security.txt) · GDPR Art. 5(1)(c)
data minimisation and Art. 25 privacy by design. We follow them; we don't claim any certification.

| OWASP Top 10 | How we cover it |
|---|---|
| A01 Broken access control | No accounts; admin/notify/OAuth endpoints secret-gated or self-closing; rooms password-protected |
| A02 Cryptographic failures | HTTPS + HSTS; room passwords salted SHA-256; daily one-way hashes for counters |
| A03 Injection | Escaping on output, allow-list validation on input, strict CSP, no `eval` |
| A04 Insecure design | Rate limits, caps, timeouts and cleanup designed in from the start (rule 3) |
| A05 Security misconfiguration | Hardened `_headers`, internal files never deployed, `tools/csp_check.py` |
| A06 Vulnerable components | No outside scripts; vendored libraries only (e.g. three.js loaders), reviewed on update |
| A07 Authentication failures | Wrong-password limits per person with cooldown; constant-time token compare |
| A08 Software/data integrity | Everything self-hosted; deploys only from GitHub Actions with secrets |
| A09 Logging/monitoring | Deploy notices in GitHub Actions; website history log; live stats |
| A10 SSRF | Server fetches only go to fixed, known hosts (push services allow-list, our own JSON) |

## This site: floppamining.com (`floppatreasure-site`)

Deploy: Cloudflare Pages Git integration with the **repo root as the site folder** (`wrangler.toml`
`pages_build_output_dir = "."`). So every file in the repo is public unless blocked: `functions/_middleware.js`
answers 404 for `/tools/`, `/.github/`, `/functions/`, `/.git/`, `README.md`, `SECURITY.md`, `CLAUDE.md`,
`TRANSLATE_LATER.md`, `wrangler.toml`, `.gitignore`. **Add new internal files to that list.** Pages are generated by
`python3 tools/build.py` (data pages from `tools/updates.json` and `tools/media.json`, see README.md).

| Feature | Protection | Where |
|---|---|---|
| Browser policy | Strict CSP + headers, `security.txt` | `_headers`, `.well-known/security.txt` |
| Internal files | 404 + `X-Robots-Tag: noindex` | `functions/_middleware.js`, `_headers` |
| Live stats page | Same presence worker and rules as the other sites | `assets/live.js`, `functions/api/` |
| Media page lightbox | Only opens `/assets/shots/<name>.png`, captions via `textContent` | `tools/pages.py` |
| Patch notes / media data | Everything from the JSON files is HTML-escaped when the pages are built | `tools/pages.py` |
| Push notifications | Same code and limits as floppaland.com: only the browsers' own push services as endpoints, real subscription keys required, 5 subscribes per person per hour (edge cache, hashed IP), max 20,000 subscribers, notify sends each update once in locked batches, optional `PUSH_NOTIFY_TOKEN`; KV shared with floppaland.com under the `th:` prefix | `functions/api/push/[[path]].js`, `push-sw.js`, `assets/push.js`, `.github/workflows/notify.yml` |
