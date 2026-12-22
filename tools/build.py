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
idx = head("Floppa Aim – free aim trainer in your browser", D, "/").replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script src="/assets/floppa-sso.js?v=4"></script>', 1) + f'''
<header class="hero">
<figure class="herobg"><img src="/assets/shots/hero.jpg" alt="Three Gridshot targets on the training wall"></figure>
<div class="wrap">
<span class="pill"><i></i>NEW · FREE</span>
<h1>Floppa<span>Aim</span></h1>
<p class="lead">A free aim trainer that starts in a second. Twelve modes for flicks, tracking and reactions, your best scores and history saved on your Floppa account.</p>
<div class="btns"><a class="btn main" href="/play/">Play in browser</a><a class="btn" href="/download/">Download for Windows and Linux</a></div>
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
<script src="/assets/floppa-login.js?v=2" defer></script>
<script src="/assets/home-login.js?v=1" defer></script>
''' + FOOT
open("index.html", "w").write(idx)
pl = open("tools/play_template.html").read()
open("play/index.html", "w").write(head("Play Floppa Aim in your browser", "Play Floppa Aim, the free aim trainer, in your browser. Same Floppa account as every Floppa game.", "/play/").replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script src="/assets/floppa-sso.js?v=4"></script>', 1) + pl + FOOT)
up = head("Floppa Aim updates", "What's new in Floppa Aim, the free browser aim trainer: every version with its new modes, settings and fixes.", "/updates/") + '''
<section class="top"><div class="wrap"><p class="kicker">Updates</p><h1>What's new</h1></div></section>
<main><section><div class="wrap">
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.2.4 · 2 Dec 2026</p><h3>Settings in your account</h3><ul style="color:var(--muted)"><li>Upload settings and Load settings work, and your scores reach your Floppa account</li></ul></div>
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.2.3 · 2 Dec 2026</p><h3>A sensitivity converter that works</h3><ul style="color:var(--muted)"><li>Your turn speed no longer depends on the window size, so a converted sensitivity feels like the other game</li><li>The converter shows the result while you type, with cm per 360 for your mouse DPI and more games</li><li>The browser version downloads about 3 MB less</li></ul></div>
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.2.2 · 2 Dec 2026</p><h3>Max FPS as a number you type</h3><ul style="color:var(--muted)"><li>Max FPS is a box for any number up to 1000 (0 = 1000) instead of a list</li><li>If you never changed it: 500 in the PC version, 250 in the browser; a value you picked yourself stays</li></ul></div>
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.2.1 · 30 Nov 2026</p><h3>A new look</h3><ul style="color:var(--muted)"><li>The modes are grouped into Clicking, Tracking and Your own; every card says what it trains and shows your best for the chosen round length</li><li>The PLAY button names the mode you picked</li><li>In a round, a clean bar at the top: score, time and accuracy, with a line that shows the time left</li><li>A wider results panel: your score and progress on the left, the numbers on the right, your last rounds below</li></ul></div>
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.2.0 · 30 Nov 2026</p><h3>Scores per round length, countdown option, hit marker</h3><ul style="color:var(--muted)"><li>Best scores and the last-rounds graph are kept separately for 30, 60 and 120 second rounds</li><li>Countdown in Aim Options: off (your first shot starts the round), 1 second or 3 seconds</li><li>Hit marker on the crosshair when a shot lands (can be turned off)</li><li>Results show how close you were to your best and how you did against your recent average; the graph marks your best</li><li>Music removed: the game is quiet apart from the hit sound</li></ul></div>
<div class="card" style="margin-bottom:18px"><p class="kicker">Version 0.1.1 · 30 Nov 2026</p><h3>Sensitivity converter, cleaner settings</h3><ul style="color:var(--muted)"><li>Type your sensitivity from CS2, VALORANT or THE FINALS and get the same turn speed (Settings, Controls)</li><li>Settings only show what an aim trainer needs; the account part is optional</li><li>Optional Floppa account login on the home page</li></ul></div>
<div class="card"><p class="kicker">Version 0.1.0 · 30 Nov 2026</p><h3>Floppa Aim is here</h3><ul style="color:var(--muted)">
<li>Twelve modes: Gridshot, Flick, Spidershot, Microshot, Reflex, Sixshot, Shrinking, Moving Targets, Tracking, Strafe Tracking, Air Tracking and Custom</li>
<li>Rounds of 30, 60 or 120 seconds with score, accuracy, hits per second, time to hit, best streak and a graph</li>
<li>Best scores and history saved on your Floppa account; settings shared with the other Floppa games</li>
<li>Sensitivity converter from CS2, VALORANT and THE FINALS; mouse DPI with cm per 360, target colours, the full Floppa settings and FloppaNet (F2)</li></ul></div>
</div></section></main>
''' + FOOT
open("updates/index.html", "w").write(up)
# Download page (Kian 2026-11-30: same layout as floppamining.com/download, own text). Launcher numbers: floppamining.com
# tools/launcher.json; update LAUNCHER after every launcher release.
LAUNCHER = {"v": "3.6.4", "win": "https://raw.githubusercontent.com/KianFloppa/floppamining-launcher/main/builds/FloppaLauncher-3.6.4.zip",
            "win_size": 3129643, "lin": "https://raw.githubusercontent.com/KianFloppa/floppamining-launcher/main/builds/FloppaLauncher-3.6.4-linux.zip",
            "lin_size": 4252361, "game_size": 38830360}
DLCSS = """<style>.dlhero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(24px,4vw,56px);align-items:center;padding-top:clamp(18px,4vh,48px);padding-bottom:clamp(14px,3vh,30px)}
.dlhero h1{font-size:clamp(34px,4.4vw,64px);line-height:1.02;margin:6px 0 12px}
.dlhero .lead{font-size:clamp(16px,1.25vw,19px);color:var(--muted);margin:0 0 20px;max-width:560px;text-shadow:none}
.dlbtns{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.dlbtns .btn{border-radius:999px;padding:11px 18px}.dlbtns .btn.main{font-size:20px;padding:15px 28px;box-shadow:0 8px 30px rgba(255,214,92,.25)}
.btn img.pi{width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:4px}.btn.main img.pi{filter:brightness(0)}
.facts{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:0;margin:22px 0 14px;max-width:600px}
.facts li{border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:#0a0a0a}
.facts b{display:block;font-size:clamp(20px,1.9vw,26px);color:var(--gold);line-height:1.1;font-family:inherit}
.facts b.rust{display:flex;align-items:center;gap:7px}.facts b.rust img{width:1.05em;height:1.05em;filter:invert(1)}
.facts span{color:var(--muted);font-size:13px}
.warn{font-size:14px;color:var(--muted);margin:0}.warn a,.dlhero .lead a{color:var(--gold)}
.lshot{margin:0}.lshot img{display:block;width:100%;height:auto;border-radius:16px;border:1px solid var(--line);box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(255,214,92,.08)}
.lshot figcaption{color:var(--muted);font-size:13px;margin-top:8px;text-align:center}
.steps{list-style:none;counter-reset:s;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:0;margin:0}
.steps li{counter-increment:s;border:1px solid var(--line);border-radius:14px;padding:14px 16px 14px 54px;position:relative;background:#070707;font-size:15px;line-height:1.45}
.steps li::before{content:counter(s);position:absolute;left:14px;top:13px;width:28px;height:28px;border-radius:50%;background:var(--gold);color:#1b1006;font-weight:800;display:grid;place-items:center;font-size:14px}
details.blocked{margin:14px 0 0;border:1px solid var(--line);border-radius:14px;padding:12px 16px;background:#070707;font-size:15px;line-height:1.5}
details.blocked summary{cursor:pointer;font-weight:700}details.blocked a{color:var(--gold)}
.dlmore{color:var(--muted);font-size:14px;margin:14px 0 28px}.dlmore a{color:var(--gold)}
code{background:#141414;padding:1px 5px;border-radius:6px;font-size:12px}
@media (max-width:900px){.dlhero{grid-template-columns:1fr}.steps{grid-template-columns:1fr}.facts{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>
"""
Lc = LAUNCHER
dlp = head("Download Floppa Aim for Windows and Linux", "Download Floppa Aim, the free aim trainer, for Windows or Linux. The small Floppa Launcher installs it, keeps it updated and shows what's new.", "/download/") + DLCSS + f"""<section class="top"><div class="wrap dlhero">
<div>
<p class="kicker">Download · free</p>
<h1>Get Floppa Aim</h1>
<p class="lead">One tiny launcher installs Floppa Aim, keeps it updated and shows what's new. It runs smoother than the browser version, and it has every free Floppa game with one Floppa account.</p>
<div class="dlbtns">
<a class="btn main" href="{Lc['win']}" download><img class="pi" src="/assets/icon-windows.svg" width="20" height="20" alt=""> Download for Windows</a>
<a class="btn" href="{Lc['lin']}" download><img class="pi" src="/assets/icon-linux.svg" width="20" height="20" alt=""> Linux</a>
<a class="btn" href="/play/">Play in browser</a>
</div>
<ul class="facts">
<li><b>{Lc['win_size'] / 1048576:.1f} MB</b><span>download</span></li>
<li><b class="rust"><img src="/assets/rust-logo.svg" width="26" height="26" alt="Rust logo">Rust</b><span>starts instantly</span></li>
<li><b>{Lc['game_size'] / 1048576:.0f} MB</b><span>the game itself</span></li>
</ul>
<p class="warn">Not signed yet, so your browser or Windows may warn or block it: <a href="#browser">browser blocked it</a> · <a href="#blocked">Windows blocked it</a>, or <a href="/play/">play in your browser</a> instead.</p>
</div>
<figure class="lshot"><img src="/assets/shots/launcher.png" width="1100" height="640" alt="The Floppa Launcher with Floppa Aim, its newest updates and the PLAY button" fetchpriority="high"><figcaption>Floppa Launcher {Lc['v']} · Windows and Linux</figcaption></figure>
</div></section>
<main><div class="wrap">
<ol class="steps">
<li><b>Unzip</b> the download (right-click, Extract All) and open <b>FloppaLauncher.exe</b>. No installer.</li>
<li><b>Pick Floppa Aim</b> with the arrow next to the game name at the top left and press <b>INSTALL</b>. The launcher checks the download and keeps it updated.</li>
<li>Press <b>PLAY</b>. Logging in is optional: it only saves your scores and settings to your Floppa account.</li>
</ol>
<details class="blocked" id="browser"><summary>Your browser blocked the download?</summary>
<p>New files that few people have downloaded yet get a warning. Only keep the file if you downloaded it from floppaaim.pages.dev or floppamining.com.</p>
<p><b>Chrome</b>: press <b>Ctrl+J</b> to open your downloads, open the menu next to the Floppa Launcher and choose <b>Keep</b> (it may say <b>Download suspicious file</b>).</p>
<p><b>Edge</b>: open the downloads (<b>Ctrl+J</b>), open the menu next to the file, then <b>Keep</b>, <b>Show more</b>, <b>Keep anyway</b>.</p>
<p><b>Firefox</b>: open the downloads at the top right, <b>right-click</b> the file and choose <b>Allow Download</b>.</p>
</details>
<details class="blocked" id="blocked"><summary>Windows blocked it?</summary>
<p><b>"Windows protected your PC":</b> click <b>More info</b>, then <b>Run anyway</b>. It shows because the launcher is new and not signed yet.</p>
<p><b>Smart App Control</b> doesn't let you start it at all yet: please <a href="/play/">play in your browser</a> instead. Don't turn Smart App Control off for this, Windows can't turn it back on.</p>
<p><b>Linux:</b> if it doesn't start, allow running it (right-click, Properties) or run <code>chmod +x FloppaLauncher.x86_64</code>.</p>
</details>
<p class="dlmore">Games go to <code>%APPDATA%\\FloppaMining</code> (Linux: <code>~/.local/share/FloppaMining</code>); remove them in the launcher's settings (the gear). Your scores are on your account if you log in. Every change is on the <a href="/updates/">updates page</a>.</p>
</div></main>
""" + FOOT
os.makedirs("download", exist_ok=True)
open("download/index.html", "w").write(dlp)
open("404.html", "w").write(head("Not found – Floppa Aim", "This page doesn't exist.", "/404") + '<section class="top"><div class="wrap"><h1>Missed</h1><p class="lead">This page doesn\'t exist. <a href="/" style="color:var(--gold)">Back to the start</a>.</p></div></section>' + FOOT)
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>https://floppaaim.pages.dev{p}</loc><lastmod>2026-12-02</lastmod></url>\n" for p in ["/", "/download/", "/play/", "/updates/"]) + "</urlset>\n")
