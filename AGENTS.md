# geotapp-site

Sito marketing GeoTapp — Next.js 16 + Tailwind, deploy Cloudflare Workers via OpenNext.

## Stack & Deploy

- **Runtime**: Cloudflare Workers (NON Firebase). `firebase.json` non esiste.
- **Build**: `opennextjs-cloudflare build` → `node scripts/inject-scheduled-handler.mjs` → `wrangler deploy -c wrangler.jsonc`
- **Comandi utili**:
  - `npm run dev` — sviluppo locale
  - `npm run build` — build produzione (opennextjs-cloudflare)
  - `npm run deploy` — build + inject scheduled handler + deploy + ping motori di ricerca
  - `npm run ping` — solo ping post-deploy (Google sitemap, Bing, IndexNow)

### 🔴🔴 Su QUALE remote pushare: `official`, non `origin`

Questo clone ha **due** remote e solo uno deploya:

| Remote | Repo GitHub | Cosa fa |
|---|---|---|
| **`official`** | `clinicalbear/official-geotapp-website` | **è quello che deploya**: ha i secret `CLOUDFLARE_API_TOKEN` + `CF_ACCOUNT_ID` |
| `origin` | `clinicalbear/geotapp-site` | mirror del codice: il workflow parte ma **fallisce sempre**, il token non c'è |

Quindi: **`git push official main`**. Pushare solo su `origin` fa credere di aver deployato
mentre il sito resta fermo, e lascia un run rosso (successo apparente, 27/07/2026: il build passa,
`wrangler deploy` muore con "necessary to set a CLOUDFLARE_API_TOKEN"). Verifica sempre su
`gh run list --repo clinicalbear/official-geotapp-website`.

### 🔴 Come si deploya DAVVERO: basta il push su `main`

**Il deploy è automatico**: `.github/workflows/deploy.yml` gira **a ogni push su `main`**
(build OpenNext → wrangler deploy → healthcheck → rollback) usando i secret di repo
`CLOUDFLARE_API_TOKEN` + `CF_ACCOUNT_ID`. Un push = un deploy, ~3 minuti.
Verifica con `gh run list --repo clinicalbear/official-geotapp-website`.

⚠️ **`npm run deploy` da locale FALLISCE** se `CLOUDFLARE_API_TOKEN` non è nell'ambiente
(il token vive nei GitHub Secrets, non in locale): wrangler esce con
`In a non-interactive environment, it's necessary to set a CLOUDFLARE_API_TOKEN` →
`Failed to fetch auth token: 400`. **E la pipeline npm maschera l'errore restituendo
exit code 0**: chi si fida del codice di uscita crede di aver deployato con il sito fermo
(successo apparente, 16/07/2026). Se devi deployare da locale, esporta prima il token e
**leggi il log**, non l'exit code. Altrimenti: pusha e basta.
- **Compatibilità Cloudflare Workers**: `nodejs_compat` flag attivo. NON usare `readFileSync`/`fs` a runtime — le chiavi PEM e qualsiasi asset devono essere inline come stringhe letterali.
- **Middleware locale-aware**: rileva locale da pathname → cookie → `cf-ipcountry` → `x-vercel-ip-country` → `geo.country` → Accept-Language. NON usare `x-country` (rimosso: era spoofable pubblicamente).

## Struttura i18n

- **Locali supportati**: `it` (default), `en`, `de`, `fr`, `es`, `pt`, `nl`, `ru`, `da`, `sv`, `nb`
- **Config**: `src/lib/i18n/config.ts` — `SUPPORTED_LOCALES`, `LOCALE_LABELS`, `COUNTRY_TO_LOCALE`
- **Routing**: `src/app/[locale]/` — ogni route ha `generateStaticParams` via `@/lib/i18n/static-params`
- **Dizionari**: `src/dictionaries/{locale}.json` — chiavi usate via `getDictionary(locale)`

## Security Headers (middleware.ts)

Aggiunti in `applySecurityHeaders()`, applicati a tutti i path non-blog (`NextResponse.next()`):

```
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=(), microphone=()
Cross-Origin-Embedder-Policy: credentialless
```

**NON** usare `require-corp` per COEP: Google Maps embed su `/contact` non emette `Cross-Origin-Resource-Policy` headers e verrebbe bloccato. `credentialless` è la scelta corretta per siti con embed cross-origin.

Il blog proxy (`/blog/*`) NON riceve questi header — le risposte WordPress vengono passate as-is.

## SEO — Architettura completa

### `<html lang>` — attributo locale-aware

`src/app/layout.tsx` è un pass-through puro (solo `metadata` export, no html/body). Tutto il rendering html/body è in `src/app/[locale]/layout.tsx` che usa `<html lang={locale}>`.

- Ogni locale page ottiene il corretto `lang` attribute (`lang="es"` per `/es/`, `lang="da"` per `/da/`, ecc.)
- `src/app/en/` è stato eliminato — tutte le route `/en/*` ora passano da `app/[locale]/` con `locale="en"`
- Pagine root-level (`chi-siamo/`, `contact/`, ecc.) sono sempre redirect da middleware e non vengono servite direttamente

### Titoli e metadati per-locale

- `src/app/layout.tsx`: `title.template: '%s | GeoTapp'` (fallback per pagine senza titolo proprio).
- `src/app/[locale]/page.tsx` (home): usa `title: { absolute: meta.title }` — il titolo include già "GeoTapp" all'inizio, `absolute` bypassa il template per evitare "GeoTapp | ... | GeoTapp".
- Settori pages (`pulizie`, `installatori`, `sicurezza`): stessa logica `title: { absolute: content.meta.title }` — i titoli nei content file terminano con `| GeoTapp`.
- `src/app/[locale]/pricing/page.tsx`: ha `generateMetadata` con `title: { absolute: ... }` e `description` per tutti i 11 locali via `PRICING_META`.
- `src/app/[locale]/settori/page.tsx`: ha `generateMetadata` con `title: { absolute: ... }` e `description` per tutti i 11 locali via `SETTORI_META`.
- **Regola generale**: se il titolo include già il brand name, usare `title: { absolute: '...' }`. Se è solo il nome della pagina (es. "Pricing"), usare stringa plain e il template aggiunge `| GeoTapp`.

### Root strategy (`/`)

`/` NON è una pagina indicizzabile — il middleware fa sempre 308 redirect verso `/{geo-locale}/` (es. `/it/` per utenti italiani). Questo significa:

- `x-default` NON può mai essere `/` — è un redirect URL
- `x-default` corretto: `https://geotapp.com/en/` o `https://geotapp.com/en/{path}/`
- La homepage locale è gestita da `app/[locale]/page.tsx` con locale="en" per il default

### x-default hreflang

**IMPORTANTE**: `x-default` deve sempre puntare a una pagina reale, NON a un URL che fa redirect.

- ✅ Corretto: `https://geotapp.com/en/settori/pulizie/` (pagina reale)
- ✅ Corretto: `https://geotapp.com/en/` (homepage inglese — pagina reale)
- ❌ Sbagliato: `https://geotapp.com/settori/pulizie/` (308 redirect a `/it/`)
- ❌ Sbagliato: `https://geotapp.com/` (308 redirect al locale geo-risolto)

Usare sempre `buildLocaleAlternates(locale, path)` da `src/lib/i18n/locale-metadata.ts` — gestisce automaticamente `x-default → /en/{path}`.

### Trailing slash

`next.config.mjs` ha `trailingSlash: true`. La regola è:

**`localizePath(path, locale)` in `src/lib/i18n/locale-routing.ts`** emette sempre trailing slash (`/it/contact/`, non `/it/contact`). Questo elimina il 2-hop chain: middleware 308 → URL-senza-slash → Next.js 308 → URL-con-slash. Con il fix, il redirect è sempre 1 hop.

**`buildLocaleAlternates(locale, path)`** riceve il path CON trailing slash: `'/contact/'` non `'/contact'`. Senza trailing slash i canonical e gli hreflang puntano a URL che causano 308 redirect → crawl budget sprecato.

Eccezione: `app/[locale]/page.tsx` (homepage) usa URL assolute costruite manualmente con trailing slash — `BASE_URL + '/' + locale + '/'`.

Le settori pages (`pulizie`, `installatori`, `sicurezza`) usano `buildLocaleAlternates`. NON reimplementare la mappa `languages` manualmente.

### Canonical delle varianti EN regionali (`en-us`, `en-gb`, `en-au`, `en-ie`, `en-ca`)

Le varianti EN regionali **non sono duplicati**: esistono perché **cambia la legge**, non solo la valuta
(`config.ts`: FLSA/Davis-Bacon, UK GDPR/Working Time Regulations, Fair Work Act 2009, Organisation of
Working Time Act 1997, labour codes canadesi). La strategia canonical in `locale-metadata.ts` è **ibrida**:

| Tipo di pagina | Canonical | Perché |
|---|---|---|
| Brand/entity (`/`, `/what-is-geotapp/`, `/about-us/`) | → `/en/` | Protegge la query "geotapp": l'incidente 13-25/05/2026 (pos 4 → 12) fu causato da home inglesi quasi-duplicate in competizione fra loro |
| Commerciali (`/pricing`, `/products/`, `/settori`, `/roi-calculator`) | self | La variante in valuta locale deve rankare nel suo mercato (un inglese trova £, un americano $) |
| `en-ie` su `/settori` | self | Ha la FAQ legale irlandese propria (`regional-faq.ts`) |
| `en-ie` altrove | → `/en/` | Condivide EUR con `/en/`: lì è davvero identica |

**🔴 La regola chiave (regressione corretta il 16/07/2026):** il criterio è il **CONTENUTO**, non la valuta.
La versione precedente consolidava `en-ie` su `/en/` per *ogni* path, motivandolo con "en-ie rende EUR →
byte-identica a `/en/`". Vero per pricing/products/roi-calculator, **falso per le pagine settore**:
`content/settori/*/regional-faq.ts` dà a `en-ie` **3 Q&A legali irlandesi su tutti e 10 i settori**
(Construction SEO SI 234/2019, CWPS, WRC audit pack, OWTA s.18C, Sick Leave Act 2022, HSA) che su `/en/`
**non esistono**. Consolidarle diceva a Google "duplicato di `/en/`" indicando una pagina priva di quel
contenuto → l'unica pagina che risponde al mercato irlandese veniva soppressa, mentre l'Irlanda ci cerca
proprio per il Sectoral Employment Order (247 imp/GSC).

⚠️ **Attenzione all'acronimo `SEO` in `content/settori/`**: quasi sempre è **Sectoral Employment Order**
(diritto del lavoro irlandese), *non* search-engine-optimization. Non trattarlo come rumore e non
cercare "Sectoral Employment" (il codice scrive `SEO`).

Se aggiungi una variante regionale o cambi `regionalSelfCanonical()`, aggiorna
`src/lib/i18n/locale-metadata.test.ts` — copre brand→`/en/`, commerciali→self e i due casi `en-ie`.

### JSON-LD (Schema.org)

| File | Schema | Note |
|---|---|---|
| `src/app/layout.tsx` | `Organization` (`@id: /#organization`) | Entità canonica brand |
| `src/app/layout.tsx` | `SoftwareApplication` (`@id: /#software`) | Entità canonica prodotto (root, IT) |
| `src/app/[locale]/layout.tsx` | `SoftwareApplication` (`@id: /{locale}/`, `sameAs: /#software`) | Entità locale, collega alla canonica |
| `src/app/[locale]/settori/pulizie/page.tsx` | `FAQPage` (solo `it`) | 3 domande con `@id` univoci |

**Regole KG**:
- Ogni entità SoftwareApplication/Organization DEVE avere `@id` — senza `@id` Google crea un'entità anonima nel Knowledge Graph.
- Le entità locale-specifiche DEVONO avere `sameAs` che punta all'entità canonica root.
- NON aggiungere `aggregateRating` ne' `Review` nello schema: le nostre recensioni vengono da Capterra e simili, e Google vieta di marcare sul proprio sito recensioni raccolte su altri siti (tolto il 01/12/2026).

### Sitemap (sharded)

`src/app/sitemap.ts` usa `generateSitemaps()` — genera 12 shard:
- Shard 0-10: un locale ciascuno (19 URL × locale), con hreflang alternates
- Shard 11: post WordPress (blog.geotapp.com REST API), deduplicati per URL

URL generate da Next.js:
- `/sitemap.xml` — sitemap index (auto-generato)
- `/sitemap/0.xml` … `/sitemap/11.xml` — shard individuali

**Trailing slash**: tutti i path in `ROUTES[]` terminano con `/` — obbligatorio con `trailingSlash: true` in `next.config.mjs`. URL senza trailing slash causano redirect 308 in sitemap = spreco crawl budget.

**Cache sitemap** (`next.config.mjs`):
```
/sitemap.xml        → Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400
/sitemap/:id        → stessa policy (shards)
/robots.txt         → stessa policy
```
Regole posizionate DOPO la regola HTML generale — last match wins in Next.js headers().

**x-default in sitemap**: `buildAlternates()` in `sitemap.ts` usa `${BASE_URL}/en${path}` (coerente con `locale-metadata.ts`).

### Worker Pre-warming (Cron Trigger)

**wrangler.jsonc**: `"triggers": { "crons": ["*/15 * * * *"] }`

**scripts/inject-scheduled-handler.mjs**: script post-build che inietta il `scheduled` handler in `.open-next/worker.js`. Necessario perché opennextjs/cloudflare 1.x non espone hook nativi per eventi `scheduled`.

Il deploy script chiama lo script in sequenza: `build → inject → wrangler deploy`. Lo script è idempotente (skip se già iniettato). Se il pattern del worker.js cambia dopo un upgrade opennextjs, lo script fallisce con exit 1 bloccando il deploy.

Money pages warmup (9 URL): `/`, `/it/`, `/it/products/geotapp-flow/`, `/it/products/geotapp-app/`, `/it/pricing/`, `/it/settori/`, `/it/settori/pulizie/`, `/it/settori/installatori/`, `/it/settori/sicurezza/`.

### Cache-Control (next.config.mjs)

```
/_next/static/(*) → max-age=31536000, immutable
/*.{png,jpg,...}   → max-age=86400, stale-while-revalidate=604800
/(tutto il resto)  → max-age=3600, s-maxage=86400, stale-while-revalidate=86400
/sitemap.xml       → s-maxage=3600, stale-while-revalidate=86400
/sitemap/:id       → s-maxage=3600, stale-while-revalidate=86400
/robots.txt        → s-maxage=3600, stale-while-revalidate=86400
```

### Performance (layout.tsx `<head>`)

- `preconnect`: `fonts.googleapis.com`, `fonts.gstatic.com` (crossOrigin), `js.stripe.com`
- `dns-prefetch`: `api.stripe.com`, `googletagmanager.com`, `google-analytics.com`, `pagead2.googlesyndication.com`, `app.geotapp.com`, `blog.geotapp.com`

### Ping automation post-deploy

- `scripts/ping-search-engines.mjs` — chiamato automaticamente da `npm run deploy`
- Invia URL prioritari a **IndexNow API** (Google e Bing sitemap ping deprecati dal 2023)

## Blog WordPress (proxy)

- Servito su `geotapp.com/blog/` tramite middleware proxy verso `blog.geotapp.com`
- Plugin SEO: **Yoast SEO** (attivo). ⚠️ **Zenith SEO è DISATTIVATO** (verificato 2026-06-18 via REST `/wp/v2/plugins`: Yoast `active`, Zenith `inactive`). La meta description di un post va scritta nel campo **Yoast `_yoast_wpseo_metadesc`** (non più `_zenith_*`). NB: il blog è headless — il `<meta description>` renderizzato da Next.js usa l'**excerpt** del post, non l'output Yoast; quindi un post con excerpt buono ha già una meta description live anche se il campo Yoast è vuoto (ma la dashboard SEO conta come "vuota" se Yoast è vuoto). Plugin attivi: Yoast SEO + GeoTapp Multilingual SEO Automation.
- SFTP accesso: `su325938@access-5018990701.webspace-host.com` porta 22

### Fetch WP REST dal Worker — contratto obbligatorio

Ogni fetch verso il WP REST API dal codice Next.js (pagine, route handler) DEVE:

1. **Trailing slash sull'endpoint**: `/wp-json/wp/v2/posts/?...`, MAI `/posts?...` — senza slash la subrequest del Worker riceve 404 (fuori dal Worker funziona: per questo i bug emergono solo live).
2. **`cache: 'no-store'`** + cache in-memory module-level (TTL + stale-on-error, vedi `POST_CACHE` nell'hub blog) — `next: { revalidate }` nel Worker deduplica il fetch, il signal non si propaga e la fetch fallisce.
3. **`export const dynamic = 'force-dynamic'`** sulla pagina — con ISR la pagina viene pre-renderizzata in build e un render vuoto resta in cache fino al revalidate.
4. **Header** `{ host: 'blog.geotapp.com', 'x-geotapp-proxy': '1' }` — l'header proxy bypassa il redirect Cloudflare di blog.geotapp.com.
5. **`console.error` nei catch** delle fetch — senza, i fallimenti sono invisibili; con, si diagnosticano in 1 minuto con `npx wrangler tail official-geotapp-website --format json`.

### Lingua dei post (Polylang) — storia e guardrail

I post tradotti pubblicati via REST in due fasi (crea post → imposta lingua dopo) sono nati con lingua `it` e permalink SENZA prefisso lingua (43 NL + 2 DE), o con la lingua di un altro batch (8 post IT marcati `nb`). Guardrail attivi:

- **Mai dedurre la lingua di un post dal prefisso del permalink**: usare `detectPostLocale` (`src/lib/blog-locale.ts`, basato su `class_list`) e richiedere `class_list` nei `_fields`.
- **GTMSA autofix**: il plugin assegna la lingua dalla categoria suffissata (`-de`, `-nl`, ...) se il post sta sulla default — `gtmsa_autofix_post_language` in `wordpress-plugins/geotapp-multilingual-seo-automation/`.
- **Campo REST `gtmsa_lang`**: i publisher devono passarlo alla creazione del post (atomico); leggibile nei monitor.
- **Monitor**: `scripts/check-blog-hubs.mjs` (cron VPS) include lo scan categoria-suffisso vs prefisso URL e alza alert.
- Canonical blog index: usa `get_pagenum_link(1)` in `class-head-renderer.php` — NON `get_permalink()` (bug: restituisce l'URL del primo post del loop)
- La homepage WordPress ha `body.home.blog` (is_front_page() AND is_home() entrambi true) — il fix canonical usa `if (is_home())` senza la condizione `!is_front_page()`

## Verifier (`/api/verify-report`)

- Usa `@geotapp/report-verifier` (package locale `.tgz`)
- NON usare `readFileSync` — CF Workers non supporta `node:fs` a runtime nemmeno con `nodejs_compat`
- Se si aggiorna il package: bumpa sempre la versione e aggiorna `package.json`

## Footer

- Link Blog → `/blog` (interno, NON `https://blog.geotapp.com`)
- Locale switcher: link hard-coded `/it/`, `/en/`... per Googlebot crawlability
- Importa `SUPPORTED_LOCALES` e `LOCALE_LABELS` da `@/lib/i18n/config`

## Homepage Hero (src/app/page.tsx)

- H1 BOFU: "Riduci contestazioni e ore non fatturate del personale sul campo" (IT) — in `dict.landing.hero_title`
- CTA primaria → `/demo/` (via `getLink('/demo')`), testo `dict.landing.hero_cta_primary`
- CTA secondaria → `/settori/` (via `getLink('/settori')`), testo `dict.landing.hero_cta_secondary`
- TrustBlock: 3 icone (ShieldCheck GDPR / MapPin GPS / WifiOff Offline) con chiavi `trust_gdpr*`, `trust_gps*`, `trust_offline*` — presenti in tutti i 11 dizionari

## Pagina Demo (src/app/demo/page.tsx + src/app/[locale]/demo/page.tsx)

- Form 4 campi: Nome, Azienda, Settore (dropdown), Email + Telefono (opzionale)
- Sezione "Cosa vedrai" con 3 card
- FAQ accordion (4 domande)
- Post-submit: banner success con messaggio di follow-up
- Submit via `submitContact()` — stesso endpoint del form di contatto
- Metadati per tutti i 11 locali in `DEMO_META` in `[locale]/demo/page.tsx`
- Sitemap: `/demo/` priority 0.9 aggiunta a `ROUTES[]` in `sitemap.ts`

## Aggiornamenti da eseguire manualmente

- `sameAs` in Organization JSON-LD (`src/app/layout.tsx`): aggiungere URL LinkedIn verificato quando disponibile
- `aggregateRating`: NON si aggiunge con recensioni prese da G2, Capterra o simili (linee guida Google sulle recensioni); solo con recensioni raccolte sul nostro sito
- Blog shard resilienza WP outage: considerare `throw` su `fetchWpPostsForLocale()` che ritorna array vuoto — evita che CF sovrascriva cache con sitemap blog vuota durante downtime WP
- Set-Cookie condizionale: impostare `geotapp_locale` cookie solo quando cambia locale (non ad ogni request) — sblocca Cloudflare CDN cache sulle pagine HTML
- Immagini: `images: { unoptimized: true }` disabilita WebP/AVIF — configurare Cloudflare Images come loader esterno per ottimizzazione formato
