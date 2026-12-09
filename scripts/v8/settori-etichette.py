#!/usr/bin/env python3
"""Etichette dei finti schermi (TimeTracker `.tt` e Flow `.fw`) nelle pagine di settore:
si prendono dalle stringhe VERE delle app (Flow: lib/l10n/app_<lingua>.arb; TimeTracker Android:
res/values-<lingua>/strings*.xml), per lingua, invece di restare in attesa di traduzione.
Un nodo di testo si riempie solo se il suo italiano coincide per intero con una voce dell'app."""
import json, re, glob, html as H, collections, pathlib, sys
from bs4 import BeautifulSoup
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parents[2]
ECO = ROOT.parent
LANGS = ['en', 'de', 'fr', 'es', 'pt', 'nl', 'da', 'sv', 'nb', 'el']

def norm(s): return re.sub(r'\s+', ' ', H.unescape(s)).strip()

def load_arb(l):
    return json.load(open(ECO / f'geotapp-flow/lib/l10n/app_{l}.arb'))

def load_xml(l):
    out = {}
    for f in glob.glob(str(ECO / f'geotapp-timetracker-android/app/src/main/res/values-{l}/strings*.xml')):
        try:
            for e in ET.parse(f).getroot().iter('string'):
                out[e.get('name')] = (e.text or '')
        except Exception:
            pass
    return out

def build():
    it_arb, it_xml = load_arb('it'), load_xml('it')
    maps = {l: collections.defaultdict(collections.Counter) for l in LANGS}
    for l in LANGS:
        la, lx = load_arb(l), load_xml(l)
        for k, v in it_arb.items():
            if isinstance(v, str) and '{' not in v and k in la and isinstance(la[k], str) and '{' not in la[k]:
                w = 3 if k.startswith(('shell', 'tt', 'home')) else 1
                maps[l][norm(v)][norm(la[k])] += w
        for k, v in it_xml.items():
            if k in lx and v and lx[k] and '%' not in v and '%' not in lx[k] and '{' not in v:
                maps[l][norm(v.replace("\\'", "'"))][norm(lx[k].replace("\\'", "'"))] += 2
    return maps

def main():
    maps = build()
    tot = 0
    for f in sorted(glob.glob(str(ROOT / 'src/content/v8/settori-*.json'))):
        d = json.load(open(f))
        html = ''.join(s.get('html', '') for s in d['segments'] if 'html' in s)
        soup = BeautifulSoup(html, 'lxml')
        keys = set()
        for el in soup.select('.tt, .fw'):
            keys.update(re.findall(r'\{\{[ta]:(\w+)\}\}', str(el)))
        filled = 0
        for k in sorted(keys):
            it = d['strings']['it'].get(k)
            if not it: continue
            parts = re.split(r'(<[^>]+>)', it)
            texts = [(i, p) for i, p in enumerate(parts) if p and not p.startswith('<') and re.search(r'[A-Za-zÀ-ÿ]', p)]
            if not texts: continue
            for l in LANGS:
                new = list(parts); ok = True
                for i, p in texts:
                    n = norm(p)
                    if n not in maps[l]:
                        ok = False; break
                    t = maps[l][n].most_common(1)[0][0]
                    new[i] = H.escape(t, quote=False)
                if ok:
                    d['strings'].setdefault(l, {})[k] = ''.join(new)
                    if k in d.get('missing', {}).get(l, []):
                        d['missing'][l].remove(k)
                    filled += 1
        tot += filled
        json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
        print(pathlib.Path(f).name, 'chiavi UI', len(keys), 'riempite (chiave x lingua)', filled, 'su', len(keys) * len(LANGS))
    print('totale', tot)
main()
