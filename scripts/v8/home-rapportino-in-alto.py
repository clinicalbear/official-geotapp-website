"""Home con il rapportino in alto (17/12/2026, prova). Riordina il modello src/content/v8/home.json:
usa solo testi gia' presenti e rivisti nelle 11 lingue, non ne aggiunge."""
import json, re
P = 'src/content/v8/home.json'
raw = open(P, encoding='utf8').read(); d = json.loads(raw)
h = d['segments'][0]['html']

def sez(inizio):
    i = h.index(inizio); i = h.rfind('<section', 0, i + 1 + len('<section')) if not inizio.startswith('<section') else i
    return h[i:h.index('</section>', i) + len('</section>')]
hero = sez('<section class="hero hero--dial"'); press = sez('<section aria-label="{{a:hom004}}"')
come = sez('<section aria-label="{{a:hom002}}" class="night qd"')
rap, inf, app, storia, prezzi = (sez(f'<section class="sec {c}"') for c in ('rap', 'inf', 'ap2', 'story', 'price'))
via = lambda s: re.sub(r'<div class="(folio|edge)">.*?</div>\n?', '', s, count=1, flags=re.S)

# 1. rapportino: a sinistra il turno, a destra il documento che riceve il cliente
doc = re.search(r'<div class="doc">.*</div>\s*</div>\s*</div>\s*</div>\s*</div>\s*</section>', rap, re.S).group(0)
doc = re.sub(r'(\s*</div>){3}\s*</section>$', '', doc)
assert doc.count('<div') == doc.count('</div>'), (doc.count('<div'), doc.count('</div>'))
righe = ''.join(f'<li>{{{{t:{k}}}}}</li>' for k in ('hom125', 'hom126', 'hom127', 'hom128', 'hom129'))
rap2 = f'''<section class="sec rap rap--su" id="rapportino">
<div class="wrap">
<h2 class="h2" data-rv="">{{{{t:hom139}}}}</h2>
<div class="rs">
<div class="rs__turno" data-rv=""><h3>{{{{t:hom123}}}}</h3><ol>{righe}</ol></div>
<div aria-hidden="true" class="rs__fr"><svg viewBox="0 0 64 24"><path d="M0 12h60M50 3l10 9-10 9" fill="none" stroke="currentColor" stroke-width="1.6"></path></svg></div>
<div class="rs__doc" data-rv="">{doc}</div>
</div>
<div class="rs__txt" data-rv=""><p>{{{{t:hom140}}}}</p><p class="verif">{{{{t:hom141}}}}</p></div>
</div>
</section>'''

# 2. il problema in una schermata: una foto e il racconto di seguito (erano cinque foto a schermo bloccato)
perchi = re.search(r'<h3>\{\{t:hom060\}\}</h3><ul>.*?</ul>', h, re.S).group(0)
prob = f'''<section class="pb1" id="problema">
<div class="pb1__f"><img alt="{{{{a:hom021}}}}" height="1280" loading="lazy" src="/v8/shared/img/07-tavolo-sera.webp" width="1920"/></div>
<div class="pb1__t">
<h2 class="h2" data-rv="">{{{{t:hom049}}}}</h2>
<p class="pb1__p" data-rv="">{{{{t:hom051}}}} {{{{t:hom053}}}} {{{{t:hom055}}}}</p>
<p class="pb1__p" data-rv="">{{{{t:hom057}}}} {{{{t:hom059}}}}</p>
<div class="pb1__c" data-rv="">{perchi}</div>
</div>
</section>'''

# 3. come funziona: stesso orologio, scorrimento bloccato piu' corto
assert come.count('"len":2.3') == 1
come2 = via(come).replace('"len":2.3', '"len":1.5')
hero2 = re.sub(r'<div class="hero__mast hero__fade">.*?</div>\n?', '', hero, count=1, flags=re.S)
assert hero2 != hero

d['segments'][0]['html'] = '\n'.join(['', hero2, press, rap2, prob, come2, via(inf), via(app), via(prezzi), via(storia).replace('<p class="dc" data-scrub', '<p data-scrub'), ''])
for seg in d['segments']:
    if 'html' in seg: assert seg['html'].count('<section') == seg['html'].count('</section>')
assert 'Pag.' not in seg.get('html', '') and 'folio' not in d['segments'][0]['html']
open(P, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))
print('ok', len(h), '->', len(d['segments'][0]['html']))
