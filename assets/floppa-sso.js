// Floppa Account 1.4: login sync between all official Floppa websites (source: the floppa-account repo,
// web/floppa-sso.js; never edit a site's copy). Rules: RULES.md. Load it first in the <head> of every page:
//
//   <script src="/assets/floppa-sso.js"></script>        (the same line on every site; it knows the site by its address)
//
// Every site keeps the browser's one Floppa login in its own localStorage "fm_login" ({id, token, exp, name, vip}).
// Browsers keep each site's storage apart, so the sites compare notes through floppamining.com/sso/ (the hub):
// - this script notices every change of "fm_login" on its site (log in, log out, another account) and notes when it
//   happened ("fm_sync" {k, at}: k = which login, at = when it changed);
// - once per browser tab session, and right after a change, a site hops to the hub and back (two quick redirects
//   before the page shows). It brings its login and the time of its last change; the hub keeps whichever change is
//   newer (a log in, a log out or another account) and sends that back, so both end up the same.
// Safety: the login travels only in the #fragment (browsers never send it to a server) and is removed at once. A site
// only takes an answer it asked for (a one-time number in its tab), and the hub only takes a login from a page of a
// listed Floppa site (document.referrer), so no other page can push a login into your browser.
// window.FloppaSession: get() -> the login or null · set({id, token, name, vip} or that as JSON text, kind) (kind
// "game": 30 days, "web": 24 h like the account server's website logins) · clear() · onchange(fn) ·
// loggedOutAt() -> when this browser last logged out (0 = never, or logged in since).
// 1.2: while a tab of a Floppa site is visible and logged in, it tells the account server about once a minute (POST
// https://api.floppamining.com/v1/here {app: "web"}, the login's own token, nothing else), so friends see ON WEBSITE in
// FloppaNet. A page that is not a website for the player turns it off: <script src="..." data-here="off">.
(function () {
  "use strict";
  var HUB = "https://floppamining.com";
  var SITES = { mystery: "https://floppamystery.pages.dev", felony: "https://felony.floppaland.com", chat: "https://chat.floppaland.com",
    bedwars: "https://floppabedwars.pages.dev", aim: "https://floppaaim.pages.dev", rivals: "https://flopparivals.pages.dev" };   // a new site: here + RULES.md
  var KEY = "fm_login", SYNC = "fm_sync", DAY = 24 * 3600 * 1000;
  var isHub = location.origin === HUB, isSso = isHub && location.pathname === "/sso/", site = "";
  for (var s0 in SITES) if (SITES[s0] === location.origin) site = s0;
  var ls = null;
  try { ls = window.localStorage; } catch (e) { return; }   // private mode: no sync, log in on each site
  var rawSet = Storage.prototype.setItem, rawDel = Storage.prototype.removeItem;

  function valid(l) {
    return !!l && l.exp > Date.now() && /^[0-9a-f]{32}$/.test(l.id) && /^[0-9a-f]{64}$/.test(l.token);
  }
  function read() { try { var l = JSON.parse(ls.getItem(KEY) || "null"); return valid(l) ? l : null; } catch (e) { return null; } }
  function keyOf(l) { return l ? l.id + "." + l.token.slice(0, 12) : ""; }
  function clean(l) {
    return { id: String(l.id), token: String(l.token), exp: Number(l.exp), name: String(l.name || "").slice(0, 16), vip: !!l.vip };
  }
  // no note yet (the first time with this script): a login counts as older than any real change, but newer than
  // knowing nothing, so the first sync never throws a login away
  function sync() {
    var s = null;
    try { s = JSON.parse(ls.getItem(SYNC) || "null"); } catch (e) { s = null; }
    if (!s || typeof s.at !== "number") { var l0 = read(); s = { k: keyOf(l0), at: l0 ? 2 : 1 }; setSync(s); }
    return s;
  }
  function setSync(s) { rawSet.call(ls, SYNC, JSON.stringify(s)); }
  function write(l) { if (l) rawSet.call(ls, KEY, JSON.stringify(clean(l))); else rawDel.call(ls, KEY); }
  // what this site knows: its login and when it last changed (a change nobody noted yet happened just now)
  function state() {
    var l = read(), s = sync(), k = keyOf(l);
    if (k !== s.k) { s = { k: k, at: Date.now(), dirty: 1 }; setSync(s); }
    return { l: l, at: s.at, dirty: !!s.dirty };
  }

  // every write of the login on this site is noted the moment it happens (the account page, the play page, the game)
  var listeners = [];
  function noted() {
    var l = read();
    setSync({ k: keyOf(l), at: Date.now(), dirty: 1 });
    for (var i = 0; i < listeners.length; i++) { try { listeners[i](l); } catch (e) { /* ignore */ } }
  }
  Storage.prototype.setItem = function (k, v) { rawSet.call(this, k, v); if (this === ls && k === KEY) noted(); };
  Storage.prototype.removeItem = function (k) { var had = this === ls && k === KEY && this.getItem(KEY) !== null; rawDel.call(this, k); if (had) noted(); };
  window.addEventListener("storage", function (e) { if (e.key === KEY) for (var i = 0; i < listeners.length; i++) { try { listeners[i](read()); } catch (x) { /* ignore */ } } });

  window.FloppaSession = {
    version: "1.4",
    get: read,
    set: function (d, kind) {
      if (typeof d === "string") { try { d = JSON.parse(d); } catch (e) { return false; } }   // games pass JSON text
      if (!d || !/^[0-9a-f]{32}$/.test(String(d.id || "")) || !/^[0-9a-f]{64}$/.test(String(d.token || ""))) return false;
      ls.setItem(KEY, JSON.stringify(clean({ id: d.id, token: d.token, name: d.name, vip: d.vip,
        exp: d.exp || Date.now() + (kind === "web" ? DAY - 30 * 60 * 1000 : 30 * DAY) })));
      return true;
    },
    clear: function () { ls.removeItem(KEY); },
    current: read,                                    // the same as get / set under names a Godot game can call
    keep: function (d, kind) { return window.FloppaSession.set(d, kind); },
    loggedOutAt: function () { var s = sync(); return !read() && s.k === "" && s.at > 2 ? s.at : 0; },
    onchange: function (fn) { listeners.push(fn); }
  };

  var bot = /bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent) || navigator.webdriver;
  var frag = location.hash;

  // ---------------------------------------------------------------- 1.2: "on a Floppa website" for friends
  var API = "https://api.floppamining.com", HERE_MS = 60000;
  var hereOff = !!(document.currentScript && document.currentScript.getAttribute("data-here") === "off");
  function beat() {
    if (document.visibilityState !== "visible") return;
    var l = read();
    if (!l) return;
    try {
      fetch(API + "/v1/here", { method: "POST", credentials: "omit", keepalive: true, body: '{"app":"web"}',
        headers: { "content-type": "application/json", authorization: "Bearer " + l.id + "." + l.token } })
        .catch(function () { /* offline: the next beat */ });
    } catch (e) { /* old browser */ }
  }
  if (!bot && !hereOff && ((isHub && !isSso) || SITES[site])) {
    setTimeout(beat, 2000);
    setInterval(beat, HERE_MS);
    document.addEventListener("visibilitychange", beat);   // the server writes at most every 45 s, so this costs nothing
  }
  function dropFragment() { history.replaceState(null, "", location.pathname + location.search); }
  function pack(st) { return encodeURIComponent(JSON.stringify(st.l ? { l: clean(st.l), at: st.at } : { at: st.at })); }
  function unpack(s) {
    try {
      var d = JSON.parse(decodeURIComponent(s));
      if (!d || typeof d.at !== "number" || !(d.at > 0) || d.at > Date.now() + 60 * 1000) return null;
      if (d.l && !valid(d.l)) d.l = null;
      return d;
    } catch (e) { return null; }
  }

  // ---------------------------------------------------------------- the hub's /sso/ page
  if (isHub && isSso) {
    var q = new URLSearchParams(location.search), to = q.get("to") || "", base = SITES[to];
    if (!base) { location.replace("/"); return; }
    var r = q.get("r") || "/", n = q.get("n") || "";
    if (!/^\/[A-Za-z0-9_\-\/.?=&%]*$/.test(r) || r.indexOf("//") === 0) r = "/";
    if (!/^[0-9a-f]{16,32}$/.test(n)) n = "";
    var mine = state();
    var from = "";
    try { from = new URL(document.referrer).origin; } catch (e) { from = ""; }
    // a login (or log out) from that site, only if it really came from there; the newer change wins
    if (frag.indexOf("#fm_push=") === 0 && from === base) {
      var p = unpack(frag.slice(9));
      if (p && p.at > mine.at) {
        write(p.l || null);
        setSync({ k: keyOf(p.l || null), at: p.at });
        mine = { l: p.l || null, at: p.at };
      }
    }
    var out = mine.l ? { l: clean(mine.l), at: mine.at } : { at: mine.at };
    if (n) out.n = n;
    // old sites (before 1.0) read #fm_sso=<login or "none">: they get that shape when they send no number
    var answer = n ? encodeURIComponent(JSON.stringify(out)) : (mine.l ? encodeURIComponent(JSON.stringify(clean(mine.l))) : "none");
    location.replace(base + r + "#fm_sso=" + answer);
    return;
  }
  if (isHub) { state(); return; }   // any other hub page: only notes changes made on this site
  if (!SITES[site]) return;

  // ---------------------------------------------------------------- a Floppa site
  try {
    if (frag.indexOf("#fm_sso=") === 0) {
      var wait = sessionStorage.getItem("fm_sso_n") || "";
      sessionStorage.removeItem("fm_sso_n");
      var a = unpack(frag.slice(8));
      dropFragment();
      if (a && wait && a.n === wait) {
        var cur = state();
        if (a.at >= cur.at) {
          write(a.l || null);
          setSync({ k: keyOf(a.l || null), at: a.at });
        } else {
          setSync({ k: keyOf(cur.l), at: cur.at, dirty: 1 });   // changed here meanwhile: next time
        }
        sessionStorage.setItem("fm_sso_done", "1");
      }
      return;
    }
    if (bot) return;
    var st = state();
    if (sessionStorage.getItem("fm_sso_done") && !st.dirty) return;
    var asked = Number(sessionStorage.getItem("fm_sso_at") || 0);
    if (sessionStorage.getItem("fm_sso_n") && Date.now() - asked < 60000) return;   // asked a moment ago and no answer came: not again this minute
    sessionStorage.setItem("fm_sso_at", String(Date.now()));
    var nonce = "";
    var b = new Uint8Array(12);
    crypto.getRandomValues(b);
    for (var i = 0; i < b.length; i++) nonce += ("0" + b[i].toString(16)).slice(-2);
    sessionStorage.setItem("fm_sso_n", nonce);
    location.replace(HUB + "/sso/?to=" + site + "&n=" + nonce + "&r=" + encodeURIComponent(location.pathname + location.search) + "#fm_push=" + pack(st));
  } catch (e) { /* private mode: no sync, log in on this site */ }
})();
