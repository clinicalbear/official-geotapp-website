#!/usr/bin/env python3
"""Dopo estrai.py sui settori: la striscia 'Citati su' statica del prototipo diventa lo slot `press`
(componente V8PressBar, che legge l'elenco vero delle testate)."""
import json, re, sys, glob, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
for f in sorted(glob.glob(str(ROOT / 'src/content/v8/settori-*.json'))):
    d = json.load(open(f))
    out = []
    changed = False
    for s in d['segments']:
        if 'html' in s:
            m = re.search(r'<section[^>]*class="press"[^>]*>.*?</section>', s['html'], re.S)
            if m:
                pre, post = s['html'][:m.start()], s['html'][m.end():]
                if pre.strip(): out.append({'html': pre})
                out.append({'slot': 'press'})
                if post.strip(): out.append({'html': post})
                changed = True
                continue
        out.append(s)
    if changed:
        d['segments'] = out
        json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
        print('press slot', pathlib.Path(f).name)

# Slot `corpo`: i blocchi tradotti della pagina vecchia (pain, workflow, prova, prima/dopo, tabelle) entrano
# prima della sezione "contestazione".
for f in sorted(glob.glob(str(ROOT / 'src/content/v8/settori-*.json'))):
    d = json.load(open(f))
    if any(s.get('slot') == 'corpo' for s in d['segments']): continue
    out = []; done = False
    for s in d['segments']:
        if 'html' in s and not done:
            m = re.search(r'<section[^>]*id="contestazione"', s['html'])
            if m:
                pre, post = s['html'][:m.start()], s['html'][m.start():]
                if pre.strip(): out.append({'html': pre})
                out.append({'slot': 'corpo'}); out.append({'html': post}); done = True
                continue
        out.append(s)
    if done:
        d['segments'] = out
        json.dump(d, open(f, 'w'), ensure_ascii=False, indent=1)
        print('corpo slot', pathlib.Path(f).name)
    else:
        print('ATTENZIONE: contestazione non trovata in', pathlib.Path(f).name)
