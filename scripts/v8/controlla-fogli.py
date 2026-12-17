# Pagine v8 che usano classi di un foglio non collegato (17/12/2026: i prezzi sono rimasti senza stile dal 09/12).
# Uso, dalla radice del sito: python3 scripts/v8/controlla-fogli.py [http://localhost:3000]
import re,glob,os,urllib.request,sys,collections
from concurrent.futures import ThreadPoolExecutor
base=sys.argv[1] if len(sys.argv)>1 else 'https://geotapp.com'; D=collections.defaultdict(set)
for f in glob.glob('public/v8/*.css'):
    for c in re.findall(r'\.([a-zA-Z][\w-]*)',re.sub(r'\{[^}]*\}','{}',open(f).read())): D[c].add(os.path.basename(f))
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 Chrome/153'}),timeout=60).read().decode('utf8','replace')
sm=get('https://geotapp.com/sitemap.xml')
if '<sitemapindex' in sm: sm=''.join(get(x) for x in re.findall(r'<loc>([^<]+)',sm) if 'blog' not in x)
U=[u for u in re.findall(r'<loc>(https://geotapp\.com/(?:it|de|en-gb)/[^<]*)',sm) if '/blog/' not in u]+['https://geotapp.com/it/blog/','https://geotapp.com/it/settori/pulizie/risorse/']
U=sorted(set(U)); print('pagine',len(U))
def f(u):
    try: s=get(u.replace('https://geotapp.com',base))
    except Exception as e: return u,str(e)
    L=set(re.findall(r'href="/v8/([\w-]+\.css)',s)); m=collections.Counter()
    for c in set(x for a in re.findall(r'class="([^"]*)"',s) for x in a.split()):
        if c in D and not (D[c]&L): m[tuple(sorted(D[c]))]+=1
    return u,dict(m)
for u,m in ThreadPoolExecutor(4).map(f,U):
    if isinstance(m,str) or sum(m.values())>=4: print(u[19:],m)
