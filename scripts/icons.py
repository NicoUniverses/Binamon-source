"""Generate Binamon-style game icons (CSS data-URI) and tag buttons/indicators with data-ic.
Usage: python3 -I icons.py <site_dir>"""
import re, sys, urllib.parse, os

SITE = sys.argv[1]
INK = '#2b1a0a'
DEFS = ("<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>"
        "<stop offset='0' stop-color='#ffe27a'/><stop offset='.55' stop-color='#ebab00'/><stop offset='1' stop-color='#d0650a'/></linearGradient></defs>")
S = f"stroke='{INK}' stroke-linejoin='round' stroke-linecap='round'"
F = f"fill='url(#g)' {S} stroke-width='1.6'"
D = f"fill='{INK}'"
ICONS = {
 # Binamon logo diamond
 'gem': f"<path {F} d='M12 2.5l8.5 8.5L12 21.5 3.5 11z'/><path fill='#fff7d1' opacity='.7' d='M12 5l-5 5h10z'/>",
 'play': f"<circle cx='12' cy='12' r='9.5' {F}/><path {D} d='M10 8.2v7.6L16.2 12z'/>",
 'search': f"<path stroke='{INK}' stroke-width='5' stroke-linecap='round' d='M15.5 15.5l5 5'/><path stroke='#ebab00' stroke-width='2.6' stroke-linecap='round' d='M15.5 15.5l5 5'/><circle cx='10.5' cy='10.5' r='6.5' {F}/><circle cx='10.5' cy='10.5' r='3.4' fill='#fff7d1'/>",
 'dice': f"<rect x='3.5' y='3.5' width='17' height='17' rx='4' {F}/><g {D}><circle cx='8.5' cy='8.5' r='1.5'/><circle cx='15.5' cy='15.5' r='1.5'/><circle cx='12' cy='12' r='1.5'/><circle cx='15.5' cy='8.5' r='1.5'/><circle cx='8.5' cy='15.5' r='1.5'/></g>",
 'cards': f"<rect x='3' y='5.5' width='11' height='15' rx='2' {F} transform='rotate(-12 8.5 13)'/><rect x='9' y='3.5' width='11' height='15' rx='2' {F}/><path {D} d='M14.5 8l2.3 2.6-2.3 2.6-2.3-2.6z'/>",
 'card': f"<rect x='5' y='2.5' width='14' height='19' rx='2.4' {F}/><path {D} d='M12 7.5l3 3.2-3 3.2-3-3.2z'/><path {S} stroke-width='1.6' d='M8.5 17.5h7'/>",
 'scroll': f"<path {F} d='M6 3.5h11a2.5 2.5 0 0 1 0 5H16v10a2.5 2.5 0 0 1-2.5 2.5H5a2.5 2.5 0 0 1 0-5h1z'/><path {S} stroke-width='1.6' d='M9 9h4M9 12.5h4'/>",
 'crown': f"<path {F} d='M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z'/><path {S} stroke-width='1.6' d='M5.5 16h13'/>",
 'book': f"<path {F} d='M3.5 5.5c3-1 6-1 8.5 1v14c-2.5-2-5.5-2-8.5-1zM20.5 5.5c-3-1-6-1-8.5 1v14c2.5-2 5.5-2 8.5-1z'/>",
 'link': f"<rect x='3.5' y='6.5' width='14' height='14' rx='3' {F}/><path {S} stroke-width='2.4' d='M11 13L20 4M14 4h6v6'/>",
 'download': f"<path {F} d='M9 3h6v7h4l-7 7-7-7h4z'/><path {S} stroke-width='2.4' d='M4 20.5h16'/>",
 'code': f"<rect x='2.5' y='4' width='19' height='16' rx='3' {F}/><path {S} stroke-width='2' fill='none' d='M9.5 9l-3 3 3 3M14.5 9l3 3-3 3'/>",
 'film': f"<rect x='3' y='8' width='18' height='12' rx='2' {F}/><path {F} d='M3 4.5l17-2 .6 4L3.6 8.5z'/><path {D} d='M10 11.5v5l4.3-2.5z'/>",
 'gamepad': f"<path {F} d='M7 7h10a5 5 0 0 1 4.9 6l-.6 3.4a2.6 2.6 0 0 1-4.5 1.2L14.6 15H9.4l-2.2 2.6a2.6 2.6 0 0 1-4.5-1.2L2.1 13A5 5 0 0 1 7 7z'/><path {S} stroke-width='2' d='M7.5 10v3.5M5.75 11.75h3.5'/><g {D}><circle cx='15.5' cy='10.5' r='1.2'/><circle cx='17.8' cy='12.8' r='1.2'/></g>",
 'image': f"<rect x='3' y='4' width='18' height='16' rx='3' {F}/><circle cx='9' cy='9.5' r='2' fill='#fff7d1' {S} stroke-width='1.6'/><path {D} d='M4.5 18l5-5 3 3 3-4 4 6z'/>",
 'bolt': f"<path {F} d='M13.5 2L4.5 13.5h6L9.5 22l10-12h-6.2z'/>",
 'crystal': f"<path {F} d='M12 2l6.5 5.5-2 11L12 22l-4.5-3.5-2-11z'/><path {S} stroke-width='1.6' fill='none' d='M12 2v20M5.5 7.5h13'/>",
 'clock': f"<circle cx='12' cy='12' r='9.5' {F}/><path {S} stroke-width='2.2' fill='none' d='M12 6.5V12l3.8 2.2'/>",
 'phone': f"<rect x='6' y='2.5' width='12' height='19' rx='2.6' {F}/><rect x='8.2' y='5' width='7.6' height='11.5' rx='1' fill='#fff7d1' {S} stroke-width='1'/><circle cx='12' cy='18.8' r='1' {D}/>",
 'shield': f"<path {F} d='M12 2.5l8 3v6c0 5-3.4 9-8 10.5C7.4 20.5 4 16.5 4 11.5v-6z'/><path fill='#fff7d1' opacity='.7' d='M12 5.5l5 2v4c0 3.2-2 6-5 7.3z'/>",
 'sword': f"<path {F} d='M19.5 2.5l2 2-10 10-3-.1-.1-3z'/><path {F} d='M5 13.5l5.5 5.5-1.8 1.8-1.6-1.6-2.6 2.6L3 20.3l2.6-2.6L4 16.1z'/>",
 'filter': f"<path {F} d='M3 4h18l-7 8.5v6.5l-4 2v-8.5z'/>",
 'sort': f"<path {F} d='M7 3l4.5 5h-3v12h-3V8h-3zM17 21l-4.5-5h3V4h3v12h3z'/>",
 'refresh': f"<path {F} d='M12 3.5a8.5 8.5 0 1 1-7.9 5.4L2 8l4.4-3.4L7 10l-1.9-.6A6.2 6.2 0 1 0 12 5.8z'/>",
 'plus': f"<circle cx='12' cy='12' r='9.5' {F}/><path {S} stroke-width='2.6' d='M12 7.5v9M7.5 12h9'/>",
 'home': f"<path {F} d='M3 11.5L12 3l9 8.5h-2.5V20h-5v-5h-3v5h-5v-8.5z'/>",
 'trophy': f"<path {F} d='M7 3h10v5a5 5 0 0 1-10 0zM5 4.5H2.5v1.5A4 4 0 0 0 7 10M19 4.5h2.5v1.5A4 4 0 0 1 17 10M10.5 13h3v4h-3zM7.5 17h9v3.5h-9z'/>",
 'archive': f"<rect x='2.5' y='4' width='19' height='5' rx='1.5' {F}/><path {F} d='M4 9h16v10.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z'/><path {S} stroke-width='2' d='M9.5 13h5'/>",
 'chart': f"<rect x='3' y='3' width='18' height='18' rx='3' {F}/><path {D} d='M7 17v-4h2.5v4zM10.8 17V8h2.5v9zM14.6 17v-6h2.5v6z'/>",
 'chat': f"<path {F} d='M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17h-9l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4z'/>",
 'back': f"<circle cx='12' cy='12' r='9.5' {F}/><path {S} stroke-width='2.4' fill='none' d='M13.5 7.5L9 12l4.5 4.5'/>",
}

def uri(body):
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'>{DEFS}{body}</svg>"
    return "url(\"data:image/svg+xml," + urllib.parse.quote(svg, safe="/:=' ,.-()") + "\")"

css = ["/* Binamon game icons — generated by icons.py */",
       "[data-ic]::before{content:'';display:inline-block;flex:none;width:1.2em;height:1.2em;margin-right:.5em;vertical-align:-.24em;background:center/contain no-repeat;filter:drop-shadow(0 1px 0 rgba(0,0,0,.35))}",
       ".btn[data-ic]::before{width:1.35em;height:1.35em;margin-right:.55em}",
       ".eyebrow::before{content:'';display:inline-block;width:1.05em;height:1.05em;margin-right:.55em;vertical-align:-.2em;background:center/contain no-repeat;background-image:" + uri(ICONS['gem']) + "}",
       ".stat[data-ic]::before{display:block;width:40px;height:40px;margin:0 0 12px}",
       "h4[data-ic]::before{width:1.4em;height:1.4em;margin-right:.45em}",
       "nav ul a[data-ic]::before{width:1.25em;height:1.25em;margin-right:.35em}",
       ".tl li:before{border-radius:3px!important;transform:rotate(45deg);background:linear-gradient(#ffe27a,#ebab00 55%,#d0650a)!important;border:2px solid #2b1a0a!important;width:14px!important;height:14px!important}",
       ]
for k, v in ICONS.items():
    css.append(f"[data-ic='{k}']::before{{background-image:{uri(v)}}}")
open(os.path.join(SITE, 'css/icons.css'), 'w').write("\n".join(css) + "\n")

# ---- tagging ----
BY_I = {'toDao': 'crown', 'toCards': 'cards', 'csGo': 'search', 'show': 'search', 'csRnd': 'dice', 'rnd': 'dice',
        'csFull': 'search', 'cxB': 'search', 'cxM': 'cards', 'cpAll': 'cards', 'getApk': 'download', 'apkB': 'download',
        'slO': 'link', 'slB': 'download', 'daB': 'scroll', 'daG': 'code', 'ytAll': 'play', 'blAll': 'book', 'more': 'plus',
        'reset': 'refresh', 'lGp': 'play', 'lTr': 'play', 'lFg': 'play', 'lTe': 'play', 'g2b': 'play',
        'nav1': 'film', 'nav2': 'scroll', 'nav3': 'gamepad', 'nav4': 'image', 'navC': 'card', 'navM': 'cards',
        'back': 'back', 'coll': 'cards', 'home': 'home', 'explorer': 'search',
        'fEl': 'bolt', 'fSp': 'card', 'fCl': 'shield', 'fMin': 'sword', 'fSort': 'sort', 'fDist': 'chart',
        'ftW': 'archive', 'c0': 'scroll'}
BY_HREF = [(r'^#dao$', 'crown'), (r'^#blog$', 'book'), (r'youtube\.com', 'play'), (r'bscscan\.com', 'link'),
           (r'github\.com', 'code'), (r'medium\.com', 'book'), (r'twitter\.com|x\.com', 'chat'), (r'web\.archive\.org', 'archive')]
BY_C = {'genesis': 'gem', 'z1': 'crystal', 'energy': 'bolt'}

def tag(html):
    def fix(m):
        t = m.group(0)
        if 'data-ic=' in t: return t
        cls = re.search(r'class="([^"]*)"', t); cls = cls.group(1) if cls else ''
        if 'lang' in cls: return t
        ic = None
        di = re.search(r'data-i="([^"]+)"', t)
        if di and di.group(1) in BY_I: ic = BY_I[di.group(1)]
        dc = re.search(r'data-c="([^"]+)"', t)
        if not ic and dc and dc.group(1) in BY_C: ic = BY_C[dc.group(1)]
        h = re.search(r'href="([^"]+)"', t)
        if not ic and h:
            for pat, name in BY_HREF:
                if re.search(pat, h.group(1)): ic = name; break
        if not ic and 'class="post"' in t: ic = 'book'
        if not ic: return t
        return t[:-1] + f' data-ic="{ic}">'
    return re.sub(r'<(?:a|button|h4|span)\b[^>]*>', fix, html)

for name in ['index.html', 'cards.html', 'market.html']:
    p = os.path.join(SITE, name); s = open(p, encoding='utf-8').read()
    s = tag(s)
    # remove emojis that icons replace
    for a, b in [('▶ <span data-i="watch">', '<span data-i="watch">'), ('🃏 ', ''), ('🎲 ', ''), ('🔎 ', '')]:
        s = s.replace(a, b)
    if 'css/icons.css' not in s:
        s = s.replace('</head>', '<link rel="stylesheet" href="/css/icons.css">\n</head>', 1)
    open(p, 'w', encoding='utf-8').write(s)

# stats on home: icons per stat (order: Genesis, Z1, Energy, games, hours, downloads)
p = os.path.join(SITE, 'index.html'); s = open(p, encoding='utf-8').read()
order = ['gem', 'crystal', 'bolt', 'gamepad', 'clock', 'phone']
a = s.index('<section id="numbers">'); b = s.index('</section>', a)
blk = s[a:b]; k = iter(order)
blk = re.sub(r'<div class="stat">', lambda m: f'<div class="stat" data-ic="{next(k)}">', blk)
s = s[:a] + blk + s[b:]
# watch button: icon goes on the <a>
s = s.replace('<a class="btn primary" href="#film"><span data-i="watch">', '<a class="btn primary" href="#film" data-ic="play"><span data-i="watch">')
open(p, 'w', encoding='utf-8').write(s)
print('ok')
