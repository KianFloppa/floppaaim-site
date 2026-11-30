"""Builds the pages of floppaaim.pages.dev. Edit this, run python3 tools/build.py, commit the pages."""
import os, re, sys; sys.path.insert(0, os.path.dirname(__file__)); from head import head, FOOT
os.chdir(os.path.join(os.path.dirname(__file__), ".."))
MODES = [("Gridshot", "Three targets on a grid. Clear them as fast as you can."), ("Flick", "One target at a time, anywhere on the wall."),
 ("Spidershot", "Flick out to a target, then back to the middle."), ("Microshot", "Tiny targets close together, for precise aim."),
 ("Reflex", "Targets vanish fast. React before they go."), ("Sixshot", "Six targets on the wall at once."),
 ("Shrinking", "Targets shrink until you hit them."), ("Moving Targets", "Targets that slide around the wall."),
 ("Tracking", "Keep your crosshair on a moving ball."), ("Strafe Tracking", "Move left and right with A and D while you track."),
 ("Air Tracking", "Track a ball that jumps through the air."), ("Custom", "Your own mode: count, size, speed, life time.")]
D = "Floppa Aim: a free aim trainer in your browser. 12 modes like Gridshot, Flick and Tracking, your scores saved on your Floppa account."
cards = "".join(f'<div class="card"><h3>{n}</h3><p>{t}</p></div>' for n, t in MODES)
idx = head("Floppa Aim – free aim trainer in your browser", D, "/").replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script src="/assets/floppa-sso.js?v=1"></script>', 1) + f'''
<header class="hero">
<figure class="herobg"><img src="/assets/shots/hero.jpg" alt="The Floppa Aim main menu with twelve training modes"></figure>
<div class="wrap">
<span class="pill"><i></i>NEW · FREE</span>
<h1>Floppa<span>Aim</span></h1>
<p class="lead">A free aim trainer that starts in a second. Twelve modes for flicks, tracking and reactions, your best scores and history saved on your Floppa account.</p>
<div class="btns"><a class="btn main" href="/play/">Play in browser</a><a class="btn" href="/#modes">See the modes</a></div>
<div class="acc" id="acc"><p class="hint" id="acc-text"></p><button class="btn small" type="button" id="acc-in">Log in (optional)</button><button class="btn small" type="button" id="acc-out" hidden>Log out</button></div>
</div></header>
<main>
<section id="modes"><div class="wrap">
<p class="kicker">Modes</p><h2>Twelve ways to train</h2>
<p class="intro">Every mode runs for 30, 60 or 120 seconds. At the end you see your score, accuracy, hits per second, time to hit and a graph of the round.</p>
<div class="grid">{cards}</div></div></section>
<section style="padding-top:0"><div class="wrap">
<p class="kicker">Why Floppa Aim</p><h2>Light, fast, yours</h2>
<div class="grid">
<div class="card"><h3>Starts right away</h3><p>A small download, no install, no ads. Open the page and play.</p></div>
<div class="card"><h3>Your sensitivity</h3><p>Type in your sensitivity from CS2, VALORANT or THE FINALS and get the same turn speed. Mouse DPI, cm per 360, crosshair, target colour and FOV are yours to pick.</p></div>
<div class="card"><h3>Cloud save, if you want it</h3><p>No account needed to play. Log in with your Floppa account and your scores and settings follow you to every PC.</p></div>
<div class="card"><h3>FloppaNet</h3><p>Press F2 for friends, news and your profile, the same overlay as in every Floppa game.</p></div>
</div></div></section>
<section style="padding-top:0"><div class="wrap">
<p class="kicker">Pictures</p><h2>Floppa Aim</h2>
<div class="shots">
<figure><img src="/assets/shots/menu.jpg" alt="Main menu with the mode cards" loading="lazy"><figcaption>Pick a mode and a length</figcaption></figure>
<figure><img src="/assets/shots/play.jpg" alt="Sixshot mode with six targets on the wall" loading="lazy"><figcaption>Sixshot: six targets at once</figcaption></figure>
<figure><img src="/assets/shots/result.jpg" alt="The results of a round with a graph" loading="lazy"><figcaption>Your results after every round</figcaption></figure>
</div></div></section>
</main>
<script src="/assets/floppa-login.js?v=1" defer></script>
<script src="/assets/home-login.js?v=1" defer></script>
''' + FOOT
open("index.html", "w").write(idx)
pl = open("tools/play_template.html").read()
open("play/index.html", "w").write(head("Play Floppa Aim in your browser", "Play Floppa Aim, the free aim trainer, in your browser. Same Floppa account as every Floppa game.", "/play/").replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script src="/assets/floppa-sso.js?v=1"></script>', 1) + pl + FOOT)
up = head("Floppa Aim updates", "What's new in Floppa Aim, the free browser aim trainer: every version with its new modes, settings and fixes.", "/updates/") + '''
<section class="top"><div class="wrap"><p class="kicker">Updates</p><h1>What's new</h1></div></section>
<main><section><div class="wrap">
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.1.1 · 30 Nov 2026</p><h3>Sensitivity converter, cleaner settings</h3><ul style="color:var(--muted)"><li>Type your sensitivity from CS2, VALORANT or THE FINALS and get the same turn speed (Settings, Controls)</li><li>Settings only show what an aim trainer needs; the account part is optional</li><li>Optional Floppa account login on the home page</li></ul></div>
<div class="card"><p class="kicker">Version 0.1.0 · 30 Nov 2026</p><h3>Floppa Aim is here</h3><ul style="color:var(--muted)">
<li>Twelve modes: Gridshot, Flick, Spidershot, Microshot, Reflex, Sixshot, Shrinking, Moving Targets, Tracking, Strafe Tracking, Air Tracking and Custom</li>
<li>Rounds of 30, 60 or 120 seconds with score, accuracy, hits per second, time to hit, best streak and a graph</li>
<li>Best scores and history saved on your Floppa account; settings shared with the other Floppa games</li>
<li>Sensitivity converter from CS2, VALORANT and THE FINALS; mouse DPI with cm per 360, target colours, the full Floppa settings and FloppaNet (F2)</li></ul></div>
</div></section></main>
''' + FOOT
open("updates/index.html", "w").write(up)
open("404.html", "w").write(head("Not found – Floppa Aim", "This page doesn't exist.", "/404") + '<section class="top"><div class="wrap"><h1>Missed</h1><p class="lead">This page doesn\'t exist. <a href="/" style="color:var(--gold)">Back to the start</a>.</p></div></section>' + FOOT)
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>https://floppaaim.pages.dev{p}</loc><lastmod>2026-11-30</lastmod></url>\n" for p in ["/", "/play/", "/updates/"]) + "</urlset>\n")
