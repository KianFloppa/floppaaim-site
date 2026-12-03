// Floppa Account page form 1.5: the page's own account form for the browser version of every Floppa game (source: the
// floppa-account repo, web/floppa-login.js; never edit a site's copy). The game's account window
// (godot/floppa_account/account_window.gd) opens it for its log in / sign up / reset pages, because only real page
// fields work with the browser's password manager (fill in, save, suggest a strong password). It looks like the
// game's window and says the same words.
//
//   <script src="/assets/floppa-login.js" defer></script>            before the script that starts the game
//   optional: data-api="https://api.floppamining.com"  data-font="Sniglet"  data-canvas="canvas"
//
//   window.FloppaLogin.ask(page, game, note)   page: "login" | "signup" | "reset"; game: "Floppa Mystery"
//   window.FloppaLogin.result                  "" | "closed" (Back) | JSON {id, token, name, recovery}: a game login
//   window.FloppaLogin.say(text)               the game couldn't use the login: show why, the form stays up
//   window.FloppaLogin.hide()
//   window.FloppaLogin.legacy("fm" | "ff", {game, code})   games made before Floppa Account 1.0 (Floppa Mining's
//       window.fmAskLogin / fmLoginDone, Floppa Felony's ffAskLogin / ffLoginDone / ffHideLogin) use this form too;
//       code: true = the form shows the recovery code of a new account itself (that game can't)
//
// Every login made here is also this site's login for the login sync (window.FloppaSession, floppa-sso.js).
//
// While the form is up the game's canvas is `inert`, so the game can't pull the keyboard focus back (Godot focuses
// its canvas or its hidden typing helper again and again while one of its own text fields is active).
// Everything goes in with textContent, nothing with innerHTML. No eval. The password is only ever sent to the
// account server's /v1/login, /v1/signup or /v1/recover over HTTPS, and the fields are emptied right after.
(function () {
  "use strict";
  var me = document.currentScript || {}, ds = me.dataset || {};
  var API = ds.api || "https://api.floppamining.com";
  var FONT = '"' + (ds.font || "Sniglet") + '",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var CANVAS = ds.canvas || "canvas";
  var netFetch = window.fetch.bind(window);          // before a game page hooks fetch for its own files
  var NAME_RE = /^[A-Za-z0-9_]{3,16}$/;
  var NAME_RULE = "Name: 3-16 letters (A-Z), numbers or _ (no spaces or other signs)";
  var PW_RULE = "Password: 8-64 characters, any signs allowed (not your name, nothing easy like 12345678)";

  var CSS = [
    "#fl-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);overflow:auto;padding:12px;box-sizing:border-box}",
    "#fl-ov[hidden]{display:none}",
    "#fl-box{box-sizing:border-box;width:min(720px,100%);max-height:100%;overflow:auto;background:rgba(13,15,23,.98);border:2px solid rgba(255,214,92,.55);border-radius:20px;padding:28px;color:#fff;font:17px/1.4 " + FONT + ";display:flex;flex-direction:column;gap:12px;text-align:left}",
    "#fl-box *{box-sizing:border-box}",
    "#fl-box form{display:flex;flex-direction:column;gap:12px;margin:0}",
    "#fl-box form[hidden]{display:none}",
    "#fl-code{display:flex;flex-direction:column;gap:12px}",
    "#fl-code[hidden]{display:none}",            // 1.5: an inline display:flex used to beat [hidden]: always shown
    ".fl-k{font-size:18px;color:rgba(255,255,255,.55);margin:0;letter-spacing:.02em}",
    ".fl-t{font-size:34px;line-height:1.15;color:#ffd65c;margin:0;font-weight:400}",
    ".fl-p{margin:0;font-size:17px;color:rgba(255,255,255,.7)}",
    ".fl-d{margin:0;font-size:16px;color:rgba(255,255,255,.55)}",
    ".fl-r{margin:0;font-size:16px;color:rgba(255,255,255,.75);white-space:pre-line}",
    ".fl-n{margin:0;font-size:18px;color:#ffb366}",
    ".fl-n:empty{display:none}",
    "#fl-box input{width:100%;height:52px;padding:0 16px;font:21px " + FONT + ";color:#fff;background:#1c1f29;border:2px solid rgba(255,255,255,.18);border-radius:8px;outline:none}",
    "#fl-box input::placeholder{color:rgba(255,255,255,.45)}",
    "#fl-box input:focus{border-color:#59e0ff}",
    ".fl-b{min-height:52px;padding:6px 18px;font:22px " + FONT + ";color:#fff;background:rgba(31,38,56,.96);border:2px solid rgba(255,255,255,.65);border-radius:20px;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer;transition:transform .08s,background .12s}",
    ".fl-b:hover{background:rgba(46,56,82,.98)}",
    ".fl-b:focus-visible{outline:none;border:3px solid #59e0ff}",
    ".fl-b:active{transform:scale(.96);background:rgba(64,102,179,.98);border-color:#fff}",
    ".fl-b:disabled{opacity:.6;cursor:default}",
    ".fl-b[hidden]{display:none}",
    ".fl-row{display:flex;gap:10px}",
    ".fl-row>*{flex:1 1 0}",
    "#fl-msg{margin:0;min-height:1.4em;font-size:18px;color:#ff8066}",
    "#fl-msg.fl-ok{color:rgba(255,255,255,.7)}",
    "@media (max-width:560px){#fl-box{padding:18px}.fl-t{font-size:28px}.fl-row{flex-direction:column}}"
  ].join("\n");

  var ov = null, forms = {}, msg = null, note = null, page = "login", busy = false, lastField = null, gameName = "this game";
  var codeHere = false, codeBox = null, codeText = null, codeReal = "", codeShown = false, pending = "";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function field(name, ac, type, hint, max) {
    var i = document.createElement("input");
    i.name = name; i.type = type; i.autocomplete = ac; i.placeholder = hint; i.maxLength = max;
    i.setAttribute("aria-label", hint);
    i.spellcheck = false; i.autocapitalize = "off";
    return i;
  }
  function button(text, type, on) {
    var b = el("button", "fl-b", text);
    b.type = type;
    if (on) b.addEventListener("click", on);
    return b;
  }
  function row() {
    var r = el("div", "fl-row");
    for (var i = 0; i < arguments.length; i++) r.appendChild(arguments[i]);
    return r;
  }
  function say(t, ok) {
    if (!msg) return;
    msg.textContent = t ? t.charAt(0).toUpperCase() + t.slice(1) + (/[.!?]$/.test(t) ? "" : ".") : "";
    msg.className = ok ? "fl-ok" : "";
  }
  function setBusy(on) {
    busy = on;
    if (!ov) return;
    var bs = ov.querySelectorAll("button[type=submit]");
    for (var i = 0; i < bs.length; i++) bs[i].disabled = on;
  }
  function canvas() { return document.getElementById(CANVAS); }
  function stage() { var c = canvas(); return c ? (c.parentElement && c.parentElement !== document.body ? c.parentElement : c) : null; }

  // one call for the three forms: {id, token, name, recovery?} from the account server
  function send(path, body, wait) {
    if (busy) return;
    setBusy(true);
    say(wait, true);
    netFetch(API + path, { method: "POST", headers: { "content-type": "application/json" }, cache: "no-store", credentials: "omit", body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { code: r.status, data: d || {} }; }); })
      .then(function (r) {
        var d = r.data;
        if (r.code !== 200) {
          setBusy(false);
          clearPasswords(path !== "/v1/login");
          if (path === "/v1/signup" && forms.signup) { var q = forms.signup.querySelectorAll("input"); if (!q[2].value) q[2].focus(); }
          say(r.code === 403 && d.error === "banned" ? "This account is banned: " + String(d.reason || "") : String(d.error || ("server problem (" + r.code + ")")));
          return;
        }
        if (!/^[0-9a-f]{32}$/.test(String(d.id || "")) || !/^[0-9a-f]{64}$/.test(String(d.token || ""))) { setBusy(false); say("the server sent no login, try again"); return; }
        clearPasswords(false);
        var out = { id: d.id, token: d.token, name: String(d.name || body.name).slice(0, 16), vip: !!d.vip, recovery: String(d.recovery || "") };
        // this site's login now (the login sync takes it to the other Floppa sites)
        try { if (window.FloppaSession) window.FloppaSession.set(out, "game"); } catch (x) { /* private mode */ }
        if (codeHere && out.recovery) { showCode(out); return; }
        say("One moment...", true);
        // the game takes it from here (it calls hide() or say()); the busy state stays until then
        api.result = JSON.stringify(out);
      })
      .catch(function () { setBusy(false); say("can't reach the account server, try again"); });
  }
  function clearPasswords(keepTyped) {
    if (!ov || keepTyped) return;
    var ps = ov.querySelectorAll("input[type=password]");
    for (var i = 0; i < ps.length; i++) ps[i].value = "";
  }
  function pwProblem(pw, again) {
    if (pw.length < 8) return "the password needs at least 8 characters";
    if (pw !== again) return "the two passwords are not the same";
    return "";
  }

  function build() {
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    ov = el("div");
    ov.id = "fl-ov";
    ov.hidden = true;
    var box = el("div");
    box.id = "fl-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Floppa account");

    // log in
    var f = el("form"), n, p, p2, c;
    f.autocomplete = "on";
    f.appendChild(el("p", "fl-k", "LOG IN"));
    f.appendChild(el("h2", "fl-t", "Floppa account"));
    f.appendChild(el("p", "fl-p", "One account for every Floppa game: the same name and password as in Floppa Mining and the Floppa Launcher."));
    note = el("p", "fl-n");
    f.appendChild(note);
    n = field("username", "username", "text", "Name (letters, numbers or _)", 16);
    p = field("password", "current-password", "password", "Password", 64);
    var p0 = p;
    f.appendChild(n); f.appendChild(p);
    f.appendChild(button("Log in", "submit"));
    f.appendChild(row(button("Sign up", "button", function () {
      // what you typed here comes along: only the password again is left to type
      var su = forms.signup.querySelectorAll("input");
      if (p0.value && !su[1].value) su[1].value = p0.value;
      show("signup");
    }), button("Forgot password?", "button", function () { show("reset"); })));
    f.appendChild(el("p", "fl-d", "New here? Type a name and a password and press Sign up. No email needed. Your browser can fill in and save your password here. Several accounts and switching between them are allowed, as long as you don't abuse them (cheating, getting around a ban, farming)."));
    f.appendChild(button("Back to the game", "button", function () { close(); }));
    f.addEventListener("submit", (function (n, p) { return function (e) {
      e.preventDefault();
      var name = n.value.trim();
      if (!name || !p.value) { say("type your name and password"); return; }
      if (!NAME_RE.test(name)) { say("names only have letters (A-Z), numbers and _ (no spaces or other signs)"); return; }
      send("/v1/login", { name: name, password: p.value }, "Logging in...");
    }; })(n, p));
    forms.login = f;

    // sign up
    f = el("form");
    f.autocomplete = "on";
    f.appendChild(el("p", "fl-k", "SIGN UP"));
    f.appendChild(el("h2", "fl-t", "New account"));
    n = field("username", "username", "text", "Name", 16);
    p = field("new-password", "new-password", "password", "Password (at least 8 characters)", 64);
    p2 = field("new-password-again", "new-password", "password", "Password again", 64);
    f.appendChild(n); f.appendChild(p); f.appendChild(p2);
    f.appendChild(el("p", "fl-r", NAME_RULE + "\n" + PW_RULE));
    f.appendChild(button("Create account", "submit"));
    f.appendChild(el("p", "fl-d", "No email needed. You get a recovery code: write it down. You can also add an email later (optional) to reset your password by email."));
    f.appendChild(button("Back", "button", function () { show("login"); }));
    f.addEventListener("submit", (function (n, p, p2) { return function (e) {
      e.preventDefault();
      var name = n.value.trim();
      if (!NAME_RE.test(name)) { say(NAME_RULE); return; }
      var bad = pwProblem(p.value, p2.value);
      if (bad) { say(bad); return; }
      send("/v1/signup", { name: name, password: p.value }, "Making your account...");
    }; })(n, p, p2));
    forms.signup = f;

    // reset with the recovery code
    f = el("form");
    f.autocomplete = "on";
    f.appendChild(el("p", "fl-k", "RESET PASSWORD"));
    f.appendChild(el("h2", "fl-t", "Forgot your password?"));
    f.appendChild(el("p", "fl-p", "Use the recovery code you got when you made the account (or the newest one, if you reset before). If your account has a confirmed email, you can get a 6-digit code by email instead."));
    n = field("username", "username", "text", "Name", 16);
    c = field("recovery-code", "off", "text", "Recovery code, or the 6-digit code from your email", 24);
    var mail = button("Email me a code", "button", (function (n, c) { return function () {
      var name = n.value.trim();
      if (!NAME_RE.test(name) || busy) { say("type your name first"); return; }
      say("Sending...", true);
      netFetch(API + "/v1/recover/email", { method: "POST", headers: { "content-type": "application/json" }, cache: "no-store", credentials: "omit", body: JSON.stringify({ name: name }) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { code: r.status, data: d || {} }; }); })
        .then(function (r) {
          if (r.code === 200) { say("If this account has a confirmed email, a 6-digit code is on its way. Type it below with your new password", true); c.focus(); }
          else say(String(r.data.error || "that didn't work, try again"));
        }).catch(function () { say("can't reach the account server, try again"); });
    }; })(n, c));
    mail.hidden = true;
    netFetch(API + "/v1/health", { cache: "no-store", credentials: "omit" }).then(function (r) { return r.json(); }).then(function (h) { mail.hidden = !(h && h.email_on); }).catch(function () {});
    p = field("new-password", "new-password", "password", "New password", 64);
    p2 = field("new-password-again", "new-password", "password", "New password again", 64);
    f.appendChild(n); f.appendChild(mail); f.appendChild(c); f.appendChild(p); f.appendChild(p2);
    f.appendChild(el("p", "fl-r", PW_RULE));
    f.appendChild(button("Reset password", "submit"));
    f.appendChild(el("p", "fl-d", "This logs the account out everywhere else and gives you a new recovery code."));
    f.appendChild(button("Back", "button", function () { show("login"); }));
    f.addEventListener("submit", (function (n, c, p, p2) { return function (e) {
      e.preventDefault();
      var name = n.value.trim(), code = c.value.trim();
      if (!name || !code) { say("type your name and your code"); return; }
      var bad = pwProblem(p.value, p2.value);
      if (bad) { say(bad); return; }
      send(/^[0-9]{6}$/.test(code) ? "/v1/recover/email" : "/v1/recover", { name: name, code: code, password: p.value }, "Resetting...");
    }; })(n, c, p, p2));
    forms.reset = f;

    // the recovery code, for games that can't show it themselves (legacy code: true)
    codeBox = el("div");
    codeBox.id = "fl-code";
    codeBox.hidden = true;
    codeBox.appendChild(el("p", "fl-k", "YOUR RECOVERY CODE"));
    codeText = el("p", "fl-t");
    codeText.setAttribute("style", "font-size:40px;text-align:center;letter-spacing:.04em");
    codeBox.appendChild(codeText);
    codeBox.appendChild(el("p", "fl-p", "Write it down or keep it somewhere safe. Without it (or a confirmed email on your account) a forgotten password can't be reset. You won't see it again."));
    var eye = button("SHOW", "button", function () { codeShown = !codeShown; paintCode(); eye.textContent = codeShown ? "HIDE" : "SHOW"; });
    var copy = button("Copy code", "button", function () { if (navigator.clipboard) navigator.clipboard.writeText(codeReal).then(function () { say("Copied.", true); }, function () {}); });
    codeBox.appendChild(row(eye, copy, button("I saved it", "button", function () {
      codeReal = ""; codeBox.hidden = true; say("One moment...", true); api.result = pending; pending = "";
    })));
    box.appendChild(forms.login); box.appendChild(forms.signup); box.appendChild(forms.reset); box.appendChild(codeBox);
    msg = el("p");
    msg.id = "fl-msg";
    msg.setAttribute("role", "status");
    box.appendChild(msg);
    ov.appendChild(box);
    document.body.appendChild(ov);

    // the keyboard stays in the form: whatever else takes the focus while it is up gives it straight back
    box.addEventListener("focusin", function (e) { if (e.target && e.target.tagName === "INPUT") lastField = e.target; });
    document.addEventListener("focusin", function (e) {
      if (!ov || ov.hidden || ov.contains(e.target)) return;
      setTimeout(refocus, 0);
    }, true);
    ov.addEventListener("keydown", function (e) {
      e.stopPropagation();                             // the game never sees keys typed here
      if (e.key === "Escape") { e.preventDefault(); if (page === "login") close(); else show("login"); }
    });
    ["keyup", "keypress", "mousedown", "mouseup", "wheel", "contextmenu", "pointerdown", "pointerup", "touchstart", "touchend"].forEach(function (ev) {
      ov.addEventListener(ev, function (e) { e.stopPropagation(); });
    });
  }
  function paintCode() {
    codeText.textContent = codeShown ? codeReal : codeReal.replace(/[^-]/g, "•");
  }
  function showCode(out) {
    codeReal = out.recovery;
    codeShown = false;
    out.recovery = "";
    pending = JSON.stringify(out);
    for (var k in forms) forms[k].hidden = true;
    codeBox.hidden = false;
    paintCode();
    say("");
    setBusy(false);
    codeBox.querySelector("button").focus({ preventScroll: true });
  }
  function refocus() {
    if (!ov || ov.hidden || ov.contains(document.activeElement)) return;
    if (!codeBox.hidden) { codeBox.querySelector("button").focus({ preventScroll: true }); return; }
    var t = lastField && !lastField.closest("form").hidden ? lastField : forms[page].querySelector("input");
    if (t) t.focus({ preventScroll: true });
  }

  function show(p) {
    if (codeBox) codeBox.hidden = true;
    // the name typed on one page is there on the next
    var was = forms[page] && !forms[page].hidden ? forms[page].querySelector("input[name=username]") : null;
    var from = was ? was.value : "";
    page = forms[p] ? p : "login";
    for (var k in forms) forms[k].hidden = k !== page;
    say("");
    var first = forms[page].querySelector("input[name=username]");
    if (from && first && !first.value) first.value = from;
    var empty = forms[page].querySelector("input");
    var ins = forms[page].querySelectorAll("input");
    for (var i = 0; i < ins.length; i++) if (!ins[i].value) { empty = ins[i]; break; }
    lastField = empty;
    if (empty) empty.focus({ preventScroll: true });
  }
  function freeze(on) {
    var s = stage();
    if (s) { if (on) s.setAttribute("inert", ""); else s.removeAttribute("inert"); }
  }
  function close() {
    if (busy || (codeBox && !codeBox.hidden)) return;   // the recovery code first: "I saved it"
    api.result = "closed";
    hide();
  }
  function hide() {
    if (!ov) return;
    setBusy(false);
    clearPasswords(false);
    say("");
    ov.hidden = true;                                  // the form going away after a login is the browser's cue to offer saving the password
    freeze(false);
    var c = canvas();
    if (c) c.focus({ preventScroll: true });
  }

  var api = {
    version: "1.5",
    result: "",
    ask: function (p, game, why, o) {
      if (!ov) build();
      codeHere = !!(o && o.code);
      gameName = String(game || gameName);
      api.result = "";
      setBusy(false);
      note.textContent = String(why || "");
      try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* ignore */ }
      try { if (document.fullscreenElement && !document.fullscreenElement.contains(ov)) document.exitFullscreen(); } catch (e) { /* ignore */ }
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      freeze(true);
      ov.hidden = false;
      show(p);
      setTimeout(refocus, 60);
    },
    say: function (t) { setBusy(false); if (ov && ov.hidden) { freeze(true); ov.hidden = false; } say(String(t || "that login didn't work, try again")); refocus(); },
    hide: hide,
    isOpen: function () { return !!ov && !ov.hidden; },
    legacy: function (pre, o) {
      o = o || {};
      window[pre + "AskLogin"] = function (mode) {
        window[pre + "LoginDone"] = "";
        api.ask(mode === "signup" ? "signup" : "login", o.game || "", "", { code: !!o.code });
        var t = setInterval(function () {
          var r = api.result;
          if (!r) return;
          api.result = "";
          clearInterval(t);
          if (r === "closed") return;
          window[pre + "LoginDone"] = r;     // the game polls this and logs in with it
          try { sessionStorage.removeItem(pre + "_game_login"); } catch (e) { /* ignore */ }
          hide();
        }, 150);
      };
      window[pre + "HideLogin"] = function () { if (!codeBox || codeBox.hidden) hide(); };
    }
  };
  window.FloppaLogin = api;
})();
