// floppaaim.pages.dev/play/: the browser version of Floppa Aim (same game, same Floppa account, same servers
// as the launcher version). Copied from floppamining.com's play.js. Nothing loads until the visitor presses PLAY. The game files sit in /play/g/<version>/ as gzip
// parts (Cloudflare Pages allows 25 MiB per file); the fetch hook below joins and unzips them in the browser
// (DecompressionStream) when Godot asks for index.wasm / index.pck. Since 0.2.3 the parts are Brotli in /play/b/<version>/
// (_headers: Content-Encoding br, the browser unpacks them itself); older gzip builds still load. Everything shown goes in with textContent.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var conf = null, origFetch = window.fetch.bind(window);

  function say(t, bad) { var m = $("p-msg"); m.textContent = t || ""; m.className = "msg" + (t ? (bad ? " bad" : " good") : ""); }
  function loading(t) { $("p-load-text").textContent = t; }

  // logged in on this site (account page, or synced from floppamining.com): the game uses that login by itself
  var siteLogin = null;
  try { siteLogin = JSON.parse(localStorage.getItem("fm_login") || "null"); if (siteLogin && !(siteLogin.exp > Date.now())) siteLogin = null; } catch (e) { siteLogin = null; }
  $("p-login").textContent = siteLogin && siteLogin.id ? "Logged in as " + String(siteLogin.name || "your account") + (siteLogin.vip ? " ★ VIP" : "") + ": the game uses that login, nothing to type." :
    "Log in below with your Floppa account (the same as in Floppa Mining), or inside the game.";

  // Kian 2026-11-16: the login inside the game is drawn by the game, so the browser can't fill in a saved password
  // there. A real form here can: log in, the login goes where the account page keeps it, the game picks it up.
  var API = "https://api.floppamining.com";
  function showLogin() {
    var g = null;
    try { g = sessionStorage.getItem("fm_game_login"); } catch (e) { g = null; }
    $("p-lf").hidden = !!g || !!(siteLogin && siteLogin.id);
  }
  showLogin();
  $("p-lf").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("p-ln").value.trim(), pw = $("p-lp").value;
    if (!/^[A-Za-z0-9_]{3,16}$/.test(name) || !pw) { say("Type your name (letters, numbers or _) and your password.", true); return; }
    say("Logging in...");
    origFetch(API + "/v1/login", { method: "POST", headers: { "content-type": "application/json" }, cache: "no-store", credentials: "omit",
      body: JSON.stringify({ name: name, password: pw }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { code: r.status, data: d || {} }; }); })
      .then(function (r) {
        $("p-lp").value = "";
        if (r.code !== 200) { say(r.code === 403 && r.data.error === "banned" ? "This account is banned: " + String(r.data.reason || "") : String(r.data.error || ("Server problem (" + r.code + ")")), true); return; }
        var d = r.data, l = { id: String(d.id || ""), token: String(d.token || ""), exp: d.exp || Date.now() + 23.5 * 3600 * 1000, name: String(d.name || name).slice(0, 16), vip: !!d.vip };
        // a normal game login (it lasts like on a PC): handed to the game once, never kept by the website
        window.fmGameLogin = JSON.stringify({ id: l.id, token: l.token, name: l.name });
        try { sessionStorage.setItem("fm_game_login", window.fmGameLogin); } catch (x) { /* private mode */ }
        $("p-login").textContent = "Logged in as " + l.name + (l.vip ? " ★ VIP" : "") + ": the game uses that login, nothing to type.";
        say("Logged in. Press PLAY.");
        showLogin();
      })
      .catch(function () { say("Can't reach the game server, try again.", true); });
  });

  function joined(name) {
    var c = conf.chunks[name], br = c.enc === "br", base = br ? conf.packed_base : conf.base;
    var body = new ReadableStream({
      start: function (ctrl) {
        var i = 0;
        function next() {
          if (i >= c.parts) { ctrl.close(); return; }
          origFetch(base + name + (br ? ".br." : ".gz.") + i++, { cache: "default" }).then(function (r) {
            if (!r.ok) throw new Error("download failed (" + r.status + ")");
            var rd = r.body.getReader();
            function pump() {
              return rd.read().then(function (x) {
                if (x.done) return next();
                ctrl.enqueue(x.value);
                return pump();
              });
            }
            return pump();
          }).catch(function (e) { ctrl.error(e); });
        }
        next();
      },
    });
    return Promise.resolve(new Response(br ? body : body.pipeThrough(new DecompressionStream("gzip")), {
      status: 200,
      headers: { "Content-Type": name.slice(-5) === ".wasm" ? "application/wasm" : "application/octet-stream", "Content-Length": String(c.size) },
    }));
  }

  function hook() {
    window.fetch = function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      var path = "";
      try { path = new URL(url, location.href).pathname; } catch (e) { path = ""; }
      for (var name in conf.chunks) {
        if (path === conf.base + name) return joined(name);
      }
      return origFetch(input, init);
    };
  }

  function loadScript(src) {
    return new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = ok;
      s.onerror = function () { fail(new Error("couldn't load the game")); };
      document.head.appendChild(s);
    });
  }

  function fail(e) {
    document.body.classList.remove("playing");
    $("stage").hidden = true;
    $("p-go").disabled = false;
    say("The game couldn't start: " + (e && e.message ? e.message : String(e)) + ". Reload and try again, or use the launcher version.", true);
  }

  function start() {
    if (!window.WebAssembly || !("DecompressionStream" in window)) {
      say("Your browser is too old for the game. Use a current Chrome, Edge, Firefox or Safari, or the launcher version.", true);
      return;
    }
    $("p-go").disabled = true;
    say("Loading the game...");
    origFetch("/play/g/latest.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("no browser build yet"); return r.json(); })
      .then(function (l) {
        if (!/^\/play\/g\/[0-9A-Za-z._-]+\/config\.json$/.test(String(l.config))) throw new Error("bad build info");
        return origFetch(l.config, { cache: "no-cache" }).then(function (r) { return r.json(); });
      })
      .then(function (c) {
        if (!/^\/play\/g\/[0-9A-Za-z._-]+\/$/.test(String(c.base))) throw new Error("bad build info");
        if (c.packed_base !== undefined && !/^\/play\/b\/[0-9A-Za-z._-]+\/$/.test(String(c.packed_base))) throw new Error("bad build info");
        conf = c;
        hook();
        return loadScript(c.base + "index.js");
      })
      .then(function () {
        var missing = window.Engine.getMissingFeatures({ threads: false });
        if (missing.length) throw new Error("your browser is missing: " + missing.join(", "));
        say("");
        document.body.classList.add("playing");
        try { sessionStorage.setItem("fm_playing", "1"); } catch (e) { /* ignore */ }
        $("p-lf").hidden = true;
        $("stage").hidden = false;
        loading("Loading Floppa Aim " + conf.version + "...");
        $("p-ver").textContent = "TEST " + conf.version;
        var engine = new window.Engine(conf.godot);
        return engine.startGame({
          onProgress: function (cur, total) {
            if (cur > 0 && total > 0) {
              $("p-bar").style.width = Math.min(100, Math.round(cur / total * 100)) + "%";
              loading("Loading Floppa Aim " + conf.version + "... " + Math.round(cur / 1e6) + " / " + Math.round(total / 1e6) + " MB");
            }
          },
        });
      })
      .then(function () { $("p-load").hidden = true; $("canvas").focus(); }, fail);
  }

  $("p-go").addEventListener("click", start);

  // The game's "Update now" comes back with ?go=1: start the new version right away (no second PLAY click)
  try {
    // older game versions just reload the page: if the game was running in this tab, start it again too
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    var reloadedWhilePlaying = nav && nav.type === "reload" && sessionStorage.getItem("fm_playing") === "1";
    // like floppamining.com (Kian 1.6.3): /play/ starts the game right away, no second click. ?info=1 shows the page
    // (with the login form, so the browser can fill in a saved password).
    // a friend's room link (.../play/?room=1v1-1234abcdp): the game reads it from here and joins that room

    if (new URLSearchParams(location.search).get("info") !== "1" || reloadedWhilePlaying) {
      if (location.search) history.replaceState(null, "", location.pathname);
      start();
    }
  } catch (e) { /* ignore */ }

  // The login over the running game is assets/floppa-login.js (window.FloppaLogin, from the floppa-account repo):
  // log in, sign up and forgot password, the same in every Floppa game. The game's account window opens it.
})();
