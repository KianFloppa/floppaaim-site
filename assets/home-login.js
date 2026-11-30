// floppaaim.pages.dev home page: the optional Floppa account login (Kian 2026-11-30). Nothing needs it: it only
// lets the browser game save scores and settings in the account. Uses floppa-login.js (the shared form) and
// floppa-sso.js (window.FloppaSession keeps the login). Everything goes in with textContent.
(function () {
  "use strict";
  var box = document.getElementById("acc"), t = document.getElementById("acc-text"),
      inB = document.getElementById("acc-in"), outB = document.getElementById("acc-out");
  if (!box) return;
  function cur() { try { return window.FloppaSession ? window.FloppaSession.get() : null; } catch (e) { return null; } }
  function show() {
    var l = cur();
    t.textContent = l ? "Logged in as " + String(l.name || "your account") + ". Your scores and settings save to your account." :
      "Optional: log in with your Floppa account to save your scores and settings. You can play without it.";
    inB.hidden = !!l; outB.hidden = !l;
  }
  inB.addEventListener("click", function () {
    if (!window.FloppaLogin) return;
    window.FloppaLogin.result = "";
    window.FloppaLogin.ask("login", "Floppa Aim", "");
    var iv = setInterval(function () {
      var r = window.FloppaLogin.result;
      if (!r) return;
      clearInterval(iv);
      window.FloppaLogin.hide();
      show();
    }, 200);
  });
  outB.addEventListener("click", function () { try { window.FloppaSession.clear(); } catch (e) { /* ignore */ } show(); });
  try { window.FloppaSession.onchange(show); } catch (e) { /* ignore */ }
  show();
})();
