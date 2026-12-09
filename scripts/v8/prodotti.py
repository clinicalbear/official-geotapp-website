#!/usr/bin/env python3
"""Gruppo prodotti: lancia estrai.py sulle pagine editoriali e aggiunge gli slot dei componenti veri.

  venv/bin/python scripts/v8/prodotti.py

Slot aggiunti: 'extras' in fondo (FAQ, nota regionale, data di aggiornamento) per tutte,
'verify' al posto del riquadro di caricamento dello ZIP di Verifier (widget vero).
"""
import json, pathlib, re, subprocess, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
PAGES = [('prodotto-flow.html', 'flow'), ('prodotto-timetracker.html', 'timetracker'), ('prodotto-verifier.html', 'verifier'),
         ('cos-e-geotapp.html', 'cos-e'), ('funzionalita.html', 'features')]
for src, pid in PAGES:
    subprocess.run([sys.executable, str(ROOT / 'scripts/v8/estrai.py'), src, pid], check=True, stdout=subprocess.DEVNULL)
    p = ROOT / f'src/content/v8/{pid}.json'
    m = json.loads(p.read_text())
    m['js'] = []  # pagine-prodotti.js e' il calcolatore finto del prototipo: qui i componenti sono quelli veri
    for k, v in m['strings']['it'].items():
        m['strings']['it'][k] = v.replace('https://geotapp.com/downloads/', '/downloads/')
    segs = []
    for s in m['segments']:
        if 'html' in s and pid == 'verifier':
            h = s['html']
            # intera sezione del riquadro di caricamento (testi ver060-ver066): la rende la pagina con il widget vero
            m2 = re.search(r'<section class="sec pp-sec"><div class="wrap"><div class="folio">\{\{t:ver060\}\}</div>.*?</section>', h, re.S)
            if m2:
                segs.append({'html': h[:m2.start()]})
                segs.append({'slot': 'verify'})
                segs.append({'html': h[m2.end():]})
                continue
        segs.append(s)
    # coda: dall'ultima <section> in poi (blog/FAQ, "Ideale per", data di aggiornamento) la rende un componente
    # server con i dati veri (articoli del blog della lingua, domande della pagina, data dell'ultimo commit).
    last = segs[-1]
    assert 'html' in last
    cut = last['html'].rfind('<section')
    m['tail'] = last['html'][cut:]
    segs[-1] = {'html': last['html'][:cut]}
    if pid in ('flow', 'timetracker', 'verifier'):
        segs.append({'slot': 'faq'})
    segs.append({'slot': 'tail'})
    m['segments'] = segs
    p.write_text(json.dumps(m, ensure_ascii=False, indent=1))
    print(pid, 'ok', len(m['segments']))
