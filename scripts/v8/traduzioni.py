#!/usr/bin/env python3
"""
Traduzioni dei modelli v8 (src/content/v8/*.json).

  python3 scripts/v8/traduzioni.py stato                 quante chiavi mancano, per modello e lingua
  python3 scripts/v8/traduzioni.py dafare <lingua> <out> scrive {modello: {chiave: italiano}} da tradurre
  python3 scripts/v8/traduzioni.py unisci <lingua> <file> inserisce le traduzioni {modello: {chiave: testo}}
                                                          dopo i controlli (segnaposto {{v:..}}, tag, link)

Un testo che non passa i controlli non entra e viene stampato.
"""
import json, re, sys, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parents[2]
DIR = ROOT / 'src/content/v8'
LANGS = ['en', 'de', 'fr', 'es', 'pt', 'nl', 'da', 'sv', 'nb', 'el']


def models():
    for p in sorted(DIR.glob('*.json')):
        d = json.loads(p.read_text())
        if 'strings' in d and 'it' in d['strings']:
            yield p, d


def firma(s):
    """Cio' che deve restare uguale fra italiano e traduzione."""
    vars_ = sorted(re.findall(r'\{\{v:[a-zA-Z0-9_]+\}\}', s))
    tags = collections.Counter(re.findall(r'<\s*([a-zA-Z0-9]+)', s))
    hrefs = sorted(re.findall(r'href="([^"]*)"', s))
    return vars_, dict(tags), hrefs


def mancanti(d, l):
    return [k for k in d['strings']['it'] if not d['strings'].get(l, {}).get(k)]


def main():
    cmd = sys.argv[1]
    if cmd == 'stato':
        tot = collections.Counter()
        for p, d in models():
            row = {l: len(mancanti(d, l)) for l in LANGS}
            tot.update(row)
            print(f'{p.stem:40s} it {len(d["strings"]["it"]):4d}  ' + ' '.join(f'{l}:{row[l]}' for l in LANGS))
        print('TOTALE mancanti', dict(tot))
    elif cmd == 'dafare':
        l, out = sys.argv[2], sys.argv[3]
        todo = {}
        for p, d in models():
            m = {k: d['strings']['it'][k] for k in mancanti(d, l)}
            if m:
                todo[p.stem] = m
        pathlib.Path(out).write_text(json.dumps(todo, ensure_ascii=False, indent=1))
        print(l, sum(len(v) for v in todo.values()), 'testi in', len(todo), 'modelli ->', out)
    elif cmd == 'unici':
        # Come dafare, ma ogni testo italiano una volta sola: {"u0001": "italiano", ...}
        l, out = sys.argv[2], sys.argv[3]
        uniq = {}
        for p, d in models():
            for k in mancanti(d, l):
                s = d['strings']['it'][k]
                if s not in uniq.values():
                    uniq[f'u{len(uniq) + 1:04d}'] = s
        pathlib.Path(out).write_text(json.dumps(uniq, ensure_ascii=False, indent=1))
        print(l, len(uniq), 'testi unici ->', out)
    elif cmd in ('unisci', 'unisci-unici'):
        l, src = sys.argv[2], sys.argv[3]
        tr = json.loads(pathlib.Path(src).read_text())
        if cmd == 'unisci-unici':
            # argv[3] = file prodotto da "unici" (id -> italiano), argv[4] = traduzioni (id -> testo)
            orig = tr
            tradotti = json.loads(pathlib.Path(sys.argv[4]).read_text())
            per_it = {orig[i]: v for i, v in tradotti.items() if i in orig}
            tr = {}
            for p, d in models():
                m = {k: per_it[d['strings']['it'][k]] for k in mancanti(d, l) if d['strings']['it'][k] in per_it}
                if m:
                    tr[p.stem] = m
        ok = bad = 0
        for p, d in models():
            got = tr.get(p.stem)
            if not got:
                continue
            d['strings'].setdefault(l, {})
            for k, v in got.items():
                it = d['strings']['it'].get(k)
                if it is None or not isinstance(v, str) or not v.strip():
                    bad += 1; print('SCARTATO (chiave o testo vuoto)', p.stem, k); continue
                if firma(it) != firma(v):
                    bad += 1; print('SCARTATO (segnaposto/tag/link diversi)', p.stem, k, '|', it[:80], '|', v[:80]); continue
                d['strings'][l][k] = v
                ok += 1
            if not isinstance(d.get('missing'), dict):
                d['missing'] = {}
            d['missing'][l] = mancanti(d, l)
            p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
        print(l, 'inseriti', ok, 'scartati', bad)


if __name__ == '__main__':
    main()
