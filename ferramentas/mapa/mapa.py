"""Mapa desenhado da loja (celular e tablet), feito com dados do OpenStreetMap (ODbL, exige o credito).
Grava images/mapa-loja.svg (ruas) e dados/partes/mapa-nomes.html (nomes, com as fontes do site).
Uso, na raiz do site: python ferramentas/mapa/mapa.py [arquivo.json ja baixado]"""
import json, math, sys, urllib.parse, urllib.request

LOJA = (-8.1208224, -34.9059711)
L, A, M = 960, 640, 2.05                      # largura, altura e metros por pixel
S, O, N, E = -8.1280, -34.9160, -8.1136, -34.8950
CAIXA = f'({S},{O},{N},{E})'
RUAS = 'trunk|primary|secondary|tertiary|residential|unclassified|living_street|primary_link|secondary_link|tertiary_link|trunk_link'
if len(sys.argv) > 1:
    dados = json.load(open(sys.argv[1], encoding='utf-8'))
else:
    q = f'[out:json][timeout:50];(way["highway"~"^({RUAS})$"]{CAIXA};way["natural"~"water|coastline|beach"]{CAIXA};relation["natural"="water"]{CAIXA};way["waterway"~"river|canal"]{CAIXA};way["leisure"="park"]{CAIXA};way["shop"="mall"]{CAIXA};);out geom;'
    r = urllib.request.Request('https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode(), {'User-Agent': 'mapa-estatico/1.0'})
    dados = json.load(urllib.request.urlopen(r, timeout=60))

def xy(p):
    return ((p['lon'] - LOJA[1]) * 111320 * math.cos(math.radians(LOJA[0])) / M + L / 2, -(p['lat'] - LOJA[0]) * 110574 / M + A / 2)
def tira(pts, tol=0.7):                         # Douglas-Peucker: menos pontos, mesmo desenho
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]; c = math.hypot(x2 - x1, y2 - y1)
    d = [abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / c if c else math.hypot(x - x1, y - y1) for x, y in pts]
    i = max(range(len(d)), key=d.__getitem__)
    return tira(pts[:i + 1], tol)[:-1] + tira(pts[i:], tol) if d[i] > tol else [pts[0], pts[-1]]
def linha(g):
    p = [xy(q) for q in g]
    if all(x < -20 for x, _ in p) or all(x > L + 20 for x, _ in p) or all(y < -20 for _, y in p) or all(y > A + 20 for _, y in p): return ''
    return 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in tira(p))

g = {k: [] for k in ('agua', 'rio', 'parque', 'mall', 'praia', 'costa', 'rua', 'media', 'grande')}
for e in dados['elements']:
    t = e.get('tags', {}); h = t.get('highway', '')
    partes = [m['geometry'] for m in e.get('members', []) if m.get('geometry')] or [e.get('geometry', [])]
    if t.get('tunnel') == 'yes' and h: continue
    k = ('grande' if h.split('_')[0] in ('primary', 'trunk') else 'media' if h.split('_')[0] in ('secondary', 'tertiary') else 'rua') if h else \
        {'water': 'agua', 'coastline': 'costa', 'beach': 'praia'}.get(t.get('natural')) or ('rio' if t.get('waterway') in ('river', 'canal') else 'parque' if t.get('leisure') else 'mall' if t.get('shop') else None)
    if k:
        g[k] += [x for x in (linha(p) for p in partes if p) if x]
j = lambda k, z='': ''.join(x + z for x in g[k])
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {A}" width="{L}" height="{A}"><rect width="{L}" height="{A}" fill="#f4ebd9"/>
<path fill="#d3dcc0" d="{j('parque', 'z')}"/><path fill="#ecd9ad" d="{j('mall', 'z')}"/><path fill="#9fbfb6" d="{j('agua', 'z')}"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#9fbfb6" stroke-width="5" d="{j('rio')}"/>
<path stroke="#ddd0b6" stroke-width="5" d="{j('rua')}"/><path stroke="#d3c3a2" stroke-width="8" d="{j('media')}"/><path stroke="#cdb06a" stroke-width="11" d="{j('grande')}"/>
<path stroke="#fffdf7" stroke-width="3.4" d="{j('rua')}"/><path stroke="#fffdf7" stroke-width="6" d="{j('media')}"/><path stroke="#f3dc9b" stroke-width="8.400" d="{j('grande')}"/></g></svg>'''
open('images/mapa-loja.svg', 'w', encoding='utf-8', newline='\n').write(svg)
print({k: len(v) for k, v in g.items()}, len(svg), 'bytes')
# apoio para posicionar os nomes: meio e angulo dos trechos com nome perto da loja
if '--nomes' in sys.argv:
    for e in dados['elements']:
        n = e.get('tags', {}).get('name'); G = e.get('geometry')
        if n and G and len(G) > 1:
            a, b = xy(G[0]), xy(G[-1]); c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if 200 < c[0] < 760 and 100 < c[1] < 540 and math.dist(a, b) > 60:
                print(f'{n} | meio {c[0]:.0f},{c[1]:.0f} | de {a[0]:.0f},{a[1]:.0f} a {b[0]:.0f},{b[1]:.0f} | ang {math.degrees(math.atan2(b[1]-a[1], b[0]-a[0])):.0f}')
