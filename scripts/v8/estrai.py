#!/usr/bin/env python3
"""
Porta una pagina del prototipo v8 nel sito Next come MODELLO + TESTI.

  venv/bin/python scripts/v8/estrai.py <pagina.html> <id> [--main-only]

Scrive src/content/v8/<id>.json con:
  segments: [{"html": "..."}]          il <main> della pagina, testi sostituiti da {{t:k}} (testo con markup in linea)
                                       e {{a:k}} (attributi: alt, aria-label, title, placeholder)
  strings:  {"it": {k: testo}, "<lingua>": {k: testo}}   le altre lingue SOLO dove la frase italiana
                                       coincide con una voce dei dizionari (stessa chiave nelle altre lingue)
  missing:  {"<lingua>": [k, ...]}     le chiavi ancora da tradurre
  css, js:  fogli e script della pagina (oltre a style.css e main.js)

I link fra pagine restano "xxx.html": li traduce in indirizzi localizzati il renderer
(src/lib/v8/render.ts) a ogni richiesta. Le immagini passano qui a /v8/...
Bisogna avere bs4 + lxml (venv dello scratchpad).
"""
import json, re, sys, pathlib, html as H
from bs4 import BeautifulSoup, NavigableString, Comment, Tag

ROOT = pathlib.Path(__file__).resolve().parents[2]
PROTO = pathlib.Path('/mnt/disco_secondario/GeoTapp-EcoSystem/geotapp-site-prototipi-2026-12-08/v8-rivista-quadrante')
LANGS = ['en', 'de', 'fr', 'es', 'pt', 'nl', 'da', 'sv', 'nb', 'el']
INLINE = {'a', 'em', 'strong', 'b', 'i', 'span', 'br', 'small', 'sup', 'sub', 'code', 'abbr', 'mark', 's', 'u', 'time', 'kbd', 'q', 'cite', 'wbr'}
ATTRS = ['alt', 'aria-label', 'title', 'placeholder', 'data-label', 'data-cap']
LETTER = re.compile(r'[A-Za-zÀ-ÿ]')

def norm(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    s = H.unescape(s)
    return re.sub(r'\s+', ' ', s).strip().lower()

def leaves(d, path=()):
    if isinstance(d, dict):
        for k, v in d.items():
            yield from leaves(v, path + (k,))
    elif isinstance(d, list):
        for i, v in enumerate(d):
            yield from leaves(v, path + (i,))
    elif isinstance(d, str):
        yield path, d

def get(d, path):
    for p in path:
        try:
            d = d[p]
        except (KeyError, IndexError, TypeError):
            return None
    return d if isinstance(d, str) else None

def load_dicts():
    dd = {l: json.load(open(ROOT / f'src/dictionaries/{l}.json')) for l in ['it'] + LANGS}
    idx = {}
    for path, v in leaves(dd['it']):
        n = norm(v)
        if len(n) >= 2 and n not in idx:
            idx[n] = path
    return dd, idx

def fix_src(v):
    v = v.replace('../shared/', '/v8/shared/')
    if not v.startswith(('/', 'http', 'data:', '#', 'mailto:', 'tel:')):
        v = '/v8/' + v
    return v

def is_unit(el):
    """Elemento con testo e solo figli in linea."""
    has_text = False
    for c in el.descendants:
        if isinstance(c, Tag) and c.name not in INLINE:
            return False
        if isinstance(c, NavigableString) and not isinstance(c, Comment) and LETTER.search(str(c)):
            has_text = True
    return has_text

def main():
    src, pid = sys.argv[1], sys.argv[2]
    # slot:nome=id -> l'elemento con quell'id diventa un segnaposto per un componente React
    slots = dict(a[5:].split('=', 1) for a in sys.argv[3:] if a.startswith('slot:'))
    p = pathlib.Path(src)
    if not p.is_absolute():
        p = PROTO / src
    raw = p.read_text()
    soup = BeautifulSoup(raw, 'html.parser')
    css = [l['href'] for l in soup.find_all('link', rel='stylesheet') if l['href'].split('?')[0] not in ('style.css',) and not l['href'].startswith('fonts/')]
    js = [s['src'] for s in soup.find_all('script', src=True) if s['src'].split('?')[0] not in ('main.js',) and not s['src'].startswith('vendor/')]
    main_el = soup.find('main')
    for name, sid in slots.items():
        el = main_el.find(id=sid)
        assert el is not None, f'id {sid} non trovato'
        el.replace_with(Comment(f'V8SLOT:{name}'))
    dd, idx = load_dicts()
    strings = {'it': {}}
    keys_by_text = {}
    n = [0]

    def key_for(text):
        if text in keys_by_text:
            return keys_by_text[text]
        n[0] += 1
        k = f'{pid[:3]}{n[0]:03d}'
        keys_by_text[text] = k
        strings['it'][k] = text
        return k

    for img in main_el.find_all(['img', 'source']):
        for a in ('src', 'srcset'):
            if img.get(a):
                img[a] = ', '.join(fix_src(x.strip()) for x in img[a].split(',')) if a == 'srcset' else fix_src(img[a])
    for el in main_el.find_all(style=True):
        el['style'] = re.sub(r"url\((['\"]?)(?!/|http|data:)", lambda m: f"url({m.group(1)}/v8/", el['style'].replace('../shared/', '/v8/shared/'))
    for el in main_el.find_all(True):
        for a in ATTRS:
            v = el.get(a)
            if isinstance(v, str) and LETTER.search(v):
                el[a] = '{{a:%s}}' % key_for(v)

    def walk(el):
        for c in list(el.children):
            if isinstance(c, Comment):
                continue
            if isinstance(c, NavigableString):
                t = str(c)
                if LETTER.search(t):
                    lead = t[:len(t) - len(t.lstrip())]
                    tail = t[len(t.rstrip()):]
                    c.replace_with(NavigableString(lead + '{{t:%s}}' % key_for(t.strip()) + tail))
                continue
            if c.name in ('script', 'style', 'svg', 'template'):
                if c.name == 'svg':
                    for tx in c.find_all(['text', 'tspan', 'title']):
                        if tx.string and LETTER.search(tx.string):
                            tx.string.replace_with('{{t:%s}}' % key_for(tx.string.strip()))
                continue
            if is_unit(c) and c.name not in INLINE | {'li'} or (c.name == 'li' and is_unit(c)):
                inner = c.decode_contents().strip()
                c.clear()
                c.append(NavigableString('{{t:%s}}' % key_for(inner)))
            else:
                walk(c)
    walk(main_el)

    # chiusura verde (fuori dal <main> nel prototipo): titolo, frase, pulsante
    closing = None
    top = soup.select_one('#chiusura .closing__top')
    if top:
        h2, pp, btn = top.find('h2'), top.find('p'), top.find('a')
        closing = {
            'title': key_for(h2.decode_contents().strip()),
            'text': key_for(pp.decode_contents().strip()),
            'cta': key_for(''.join(t for t in btn.strings).strip()),
            'href': btn.get('href', 'prova.html'),
        }

    body = main_el.decode_contents()
    body = re.sub(r'\n\s*\n', '\n', body)
    segments = []
    for i, part in enumerate(re.split(r'<!--V8SLOT:([a-zA-Z0-9_-]+)-->', body)):
        if i % 2:
            segments.append({'slot': part})
        elif part.strip():
            segments.append({'html': part})
    # valori che cambiano per lingua o nel tempo: li mette il renderer
    for k, v in strings['it'].items():
        v = v.replace('Dicembre 2026', '{{v:issue}}')
        v = re.sub(r'(?<![\d,])199[ \u00a0\u202f]€', '{{v:priceBusiness}}', v)
        v = re.sub(r'(?<![\d,])99[ \u00a0\u202f]€', '{{v:priceTeam}}', v)
        v = re.sub(r'(?<![\d,])39[ \u00a0\u202f]€', '{{v:priceSolo}}', v)
        v = re.sub(r'(?<![\d,])2,50[ \u00a0\u202f]€', '{{v:priceTT2}}', v)
        v = re.sub(r'(?<![\d,])3[ \u00a0\u202f]€', '{{v:priceTT1}}', v)
        strings['it'][k] = v
    dst = ROOT / f'src/content/v8/{pid}.json'
    old = json.loads(dst.read_text()) if dst.exists() else None
    # traduzioni gia' revisionate: dizionari con la stessa frase italiana
    missing = {}
    for l in LANGS:
        strings[l] = {}
        missing[l] = []
        for k, it in strings['it'].items():
            path = idx.get(norm(it))
            tr = get(dd[l], path) if path else None
            prev = old and old['strings'].get(l, {}).get(k)
            if prev and old['strings']['it'].get(k) == it:
                strings[l][k] = prev
            elif tr and ('<' not in it or '<' in tr) and '{{v:' not in it:
                strings[l][k] = tr
            else:
                missing[l].append(k)
    out = {'source': p.name, 'closing': closing, 'segments': segments, 'css': css, 'js': js, 'strings': strings, 'missing': missing}
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    tot = len(strings['it'])
    print(f'{pid}: {tot} testi, gia\' tradotti dai dizionari: ' + ', '.join(f'{l} {tot - len(missing[l])}' for l in LANGS))
    print('css', css, 'js', js)

if __name__ == '__main__':
    main()
