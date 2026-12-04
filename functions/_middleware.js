// Internal files are never served (SECURITY.md rule): the repo's notes and build tools answer 404.
// Added 2026-12-04: until then this site served CLAUDE.md, SECURITY.md, README.md and tools/ publicly.
const HIDDEN = /^\/(SECURITY\.md|CLAUDE\.md|README\.md|INDEXING\.md|\.gitignore|tools\/|functions\/|\.git)/i;
export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  if (HIDDEN.test(url.pathname)) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain", "x-robots-tag": "noindex" } });
  return nextWithNonce(ctx, url);
}
// ---- Strict script policy (SECURITY.md rule 6; copied unchanged from floppaland-site, keep them equal) ----
// _headers sends the CSP without 'unsafe-inline'. Every HTML page gets a new random nonce here: HTMLRewriter
// puts it on each inline <script> that is part of our own page, and the CSP allows only scripts with that
// nonce plus files from the addresses in _headers. Code that gets into a page any other way (an onclick=
// attribute, a <script> slipped in through innerHTML or a link) is refused by the browser.
// Pages are fetched without If-None-Match / If-Modified-Since and sent without ETag: a 304 would keep the old
// page (old nonce) but give it the new header, and its scripts would stop running.
function isPageRequest(req, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  const dest = req.headers.get("sec-fetch-dest");
  if (dest === "document" || dest === "iframe" || dest === "frame") return true;
  return /(^|\/)[^./]*$|\.html?$/i.test(url.pathname);
}
function pageRequest(req) {
  if (!req.headers.has("if-none-match") && !req.headers.has("if-modified-since")) return req;
  const h = new Headers(req.headers);
  h.delete("if-none-match");
  h.delete("if-modified-since");
  return new Request(req, { headers: h });
}
function cspWithNonce(csp, nonce) {
  return csp.split(";").map((d) => {
    const t = d.trim();
    if (!/^script-src(-elem)?\s/i.test(t)) return d;
    return " " + t.replace(/\s+'unsafe-inline'/gi, "") + " 'nonce-" + nonce + "'";
  }).join(";").trim();
}
function withNonce(res) {
  const type = res.headers.get("content-type") || "";
  const csp = res.headers.get("content-security-policy");
  if (!type.includes("text/html") || !csp || !/script-src/i.test(csp)) return res;
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const headers = new Headers(res.headers);
  headers.set("content-security-policy", cspWithNonce(csp, nonce));
  headers.delete("etag");
  headers.delete("last-modified");
  const out = new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  return new HTMLRewriter().on("script", {
    element(e) { if (!e.hasAttribute("src")) e.setAttribute("nonce", nonce); },
  }).transform(out);
}
async function nextWithNonce(ctx, url) {
  const page = isPageRequest(ctx.request, url);
  const res = await (page ? ctx.next(pageRequest(ctx.request)) : ctx.next());
  return page ? withNonce(res) : res;
}
// ---- end of the strict script policy block ----
