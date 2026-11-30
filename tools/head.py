def head(title, desc, path, img="/assets/shots/hero.jpg"):
    url = "https://floppaaim.pages.dev" + path
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="{url}">
<link rel="icon" href="/favicon.png" type="image/png">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Floppa Aim">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://floppaaim.pages.dev{img}">
<meta name="theme-color" content="#06080c">
<meta name="msvalidate.01" content="9A0A752A0233CA00ADC194C65C154B3F">
<link rel="stylesheet" href="/assets/site.css?v=5">
</head>
<body>
<nav class="bar"><div class="wrap"><a class="logo" href="/">Floppa Aim</a><a class="l" href="/#modes">Modes</a><a class="l" href="/download/">Download</a><a class="l" href="/updates/">Updates</a><span class="sp"></span><a class="btn main small" href="/play/">Play now</a></div></nav>
'''
FOOT = '''<footer><div class="wrap"><div class="links"><a href="/">Home</a><a href="/download/">Download</a><a href="/play/">Play in browser</a><a href="/updates/">Updates</a><a href="https://floppamining.com/account/">Your Floppa account</a><a href="https://floppaland.com/privacy/">Privacy</a><a href="https://floppaland.com/contact/">Contact</a><a href="https://mein.online-impressum.de/kianfloppa/">Impressum</a></div>
<p>Floppa Aim by KianFloppa. More Floppa games: <a href="https://floppabedwars.pages.dev">Floppa Bedwars</a> · <a href="https://floppamining.com">Floppa Mining</a> · <a href="https://floppamystery.pages.dev">Floppa Mystery</a> · <a href="https://felony.floppaland.com">Floppa Felony</a> · <a href="https://floppaland.com">Floppaland</a></p></div></footer>
</body>
</html>
'''
