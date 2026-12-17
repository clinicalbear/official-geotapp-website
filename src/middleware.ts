

import { NextResponse } from 'next/server';
import { eReindirizzato } from '@/lib/blog-redirect';
import type { NextRequest } from 'next/server';
import { LOCALE_COOKIE_NAME, SUPPORTED_LOCALES, PUBLISHED_LOCALES, isSuspendedLocale, hasBlogArticles } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import {
  getLocaleFromPathname,
  localizePath,
  resolveLocale,
  stripLocaleFromPathname,
} from '@/lib/i18n/locale-routing';
import { translatePath, REVERSE_SLUG_MAP, SLUG_MAP } from '@/lib/i18n/slug-map';

const PUBLIC_FILE = /\.(.*)$/;

/**
 * Applies hardened security headers to any NextResponse that renders content.
 * Applied only to non-blog, non-proxy responses (Next.js pages + API).
 *
 * Notes:
 * - COEP is intentionally omitted: Firefox treats COEP:credentialless as
 *   require-corp for cross-origin iframe navigations, which blocks Google Maps
 *   and other third-party embeds. This site has no SharedArrayBuffer or
 *   high-precision timing needs, so COEP provides no benefit here.
 * - Permissions-Policy: geolocation blocked at document level, the GeoTapp
 *   marketing site doesn't need JS geolocation; the mobile app handles that.
 */
function applySecurityHeaders(response: NextResponse, req?: NextRequest): void {
  // Cookie geo per il Consent Mode client-side (vedi src/lib/consent-mode.ts):
  // l'HTML e' statico/cachato e identico per tutti, il paese viaggia nel cookie.
  // Non httpOnly: lo script inline del consent lo legge da document.cookie.
  if (req) {
    const country = (req.headers.get('cf-ipcountry') || '').toUpperCase();
    if (/^[A-Z]{2}$/.test(country)) {
      response.headers.append(
        'Set-Cookie',
        `gt_geo=${country}; Path=/; Max-Age=86400; SameSite=Lax; Secure`,
      );
    }
  }
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'geolocation=(), camera=(), microphone=()');
  // HSTS: force HTTPS for 1 year, include subdomains, allow preload list submission
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  // Clickjacking protection: deny framing from other origins
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  // COOP: isolate browsing context, prevents opener-based attacks
  // Use 'same-origin-allow-popups' to keep OAuth/Stripe popup flows working
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  // X-Content-Type-Options: prevent MIME sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');
}

const WP_ORIGIN = 'https://blog.geotapp.com';
const SITE_ORIGIN = 'https://geotapp.com';
const BLOG_BASE = '/blog';
const WP_NO_CACHE_PREFIXES = [
  '/wp-admin',
  '/wp-login.php',
  '/wp-json',
  '/xmlrpc.php',
];
const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function withBlogPrefix(path: string): string {
  if (path.startsWith(BLOG_BASE)) return path;
  return `${BLOG_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

function rewriteRedirectTarget(value: string): string {
  const wpPathPattern = /^(\/)?(wp-admin|wp-login\.php|wp-json|wp-content|wp-includes|xmlrpc\.php)(\/|$)/;
  if (wpPathPattern.test(value)) {
    const normalized = value.startsWith('/') ? value : `/${value}`;
    return `${SITE_ORIGIN}${withBlogPrefix(normalized)}`;
  }

  try {
    const parsed = new URL(value);
    if (parsed.origin === WP_ORIGIN || parsed.origin === SITE_ORIGIN) {
      if (wpPathPattern.test(parsed.pathname.replace(/^\//, ''))) {
        return `${SITE_ORIGIN}${withBlogPrefix(parsed.pathname)}${parsed.search}${parsed.hash}`;
      }
    }
  } catch {
    return value;
  }

  return value;
}

function rewriteWpUrl(url: string): string {
  try {
    const parsed = new URL(url, SITE_ORIGIN);

    if (
      parsed.origin !== WP_ORIGIN &&
      parsed.origin !== SITE_ORIGIN
    ) {
      return url;
    }

    const redirectTarget = parsed.searchParams.get('redirect_to');
    if (redirectTarget) {
      parsed.searchParams.set('redirect_to', rewriteRedirectTarget(redirectTarget));
    }

    const path = `${parsed.pathname}${parsed.search}${parsed.hash}` || '/';
    return `${SITE_ORIGIN}${withBlogPrefix(path)}`;
  } catch {
    if (!url.startsWith('/')) return url;
    return `${SITE_ORIGIN}${withBlogPrefix(url)}`;
  }
}

function rewriteWpContent(content: string): string {
  const absoluteWp = content.replace(
    /https?:\/\/blog\.geotapp\.com(\/[^"'\s<>]*)?/g,
    (_match, path = '/') => `${SITE_ORIGIN}${withBlogPrefix(path)}`,
  );

  const absoluteSiteWp = absoluteWp.replace(
    /https?:\/\/geotapp\.com\/(?!blog\/)(wp-content\/|wp-includes\/|wp-json\/|wp-admin\/|wp-login\.php|xmlrpc\.php)/g,
    `${SITE_ORIGIN}/blog/$1`,
  );

  return absoluteSiteWp.replace(
    /([("'=\s])\/(?!blog\/)(wp-content\/|wp-includes\/|wp-json\/|wp-admin\/|wp-login\.php|xmlrpc\.php)/g,
    '$1/blog/$2',
  );
}

function copyResponseHeaders(
  source: Headers,
  options: { rewrittenBody?: boolean; noCache?: boolean } = {},
): Headers {
  const headers = new Headers();
  const setCookieValues =
    typeof (source as Headers & { getSetCookie?: () => string[] }).getSetCookie === 'function'
      ? (source as Headers & { getSetCookie: () => string[] }).getSetCookie()
      : [];

  source.forEach((value, key) => {
    const normalizedKey = key.toLowerCase();
    if (HOP_BY_HOP_HEADERS.has(normalizedKey)) return;
    if (normalizedKey === 'set-cookie') return;
    if (options.rewrittenBody && (
      normalizedKey === 'content-length' ||
      normalizedKey === 'content-encoding' ||
      normalizedKey === 'etag'
    )) {
      return;
    }
    headers.set(key, value);
  });

  for (const cookie of setCookieValues) {
    headers.append('set-cookie', cookie);
  }

  if (!setCookieValues.length) {
    const setCookie = source.get('set-cookie');
    if (setCookie) {
      headers.append('set-cookie', setCookie);
    }
  }

  const location = headers.get('location');
  if (location) {
    headers.set('location', rewriteWpUrl(location));
  }

  if (options.noCache) {
    headers.set(
      'cache-control',
      'private, no-cache, no-store, max-age=0, must-revalidate',
    );
  }

  return headers;
}

// ─── Sitemap generation ──────────────────────────────────────────────────────
// Single /sitemap.xml, no shards, no sitemap index.
// OpenNext/Cloudflare Workers does not route the Next.js /sitemap.xml handler
// correctly (requests fall through to [locale] route, matching locale="sitemap.xml").
// We generate the complete sitemap directly in middleware.
// ⚠️ QUESTA è l'UNICA fonte del sitemap. NON esiste app/sitemap.xml/route.ts
// (era codice morto mai eseguito, rimosso il 16/06). Per aggiungere URL al
// sitemap si modifica SOLO questo file: SITEMAP_ROUTES (pagine) e
// GPS_SCHEDE_SLUGS (schede-paese). I post blog sono presi live da WordPress.

const SITEMAP_BASE_URL = 'https://geotapp.com';

type SitemapRouteEntry = { path: string; priority: number; changeFrequency: string };

// Slug canonici delle 39 schede-paese GPS (risorsa "GPS sui lavoratori in UE").
// Lista leggera (solo slug) per non importare i dossier completi nel bundle middleware.
// SYNC con src/lib/risorse/gps-lavoratori-ue/paesi/*.ts (campo slugCanonico).
const GPS_SCHEDE_SLUGS = [
  'albania', 'austria', 'belgio', 'bielorussia', 'bosnia-erzegovina', 'bulgaria',
  'cipro', 'croazia', 'danimarca', 'estonia', 'finlandia', 'francia', 'germania',
  'grecia', 'irlanda', 'islanda', 'italia', 'lettonia', 'lituania', 'lussemburgo',
  'macedonia-del-nord', 'malta', 'moldova', 'montenegro', 'norvegia', 'olanda',
  'polonia', 'portogallo', 'regno-unito', 'repubblica-ceca', 'romania', 'serbia',
  'slovacchia', 'slovenia', 'spagna', 'svezia', 'svizzera', 'ucraina', 'ungheria',
];

const SITEMAP_ROUTES: SitemapRouteEntry[] = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/products/geotapp-flow/', priority: 0.95, changeFrequency: 'weekly' },
  { path: '/products/geotapp-timetracker/', priority: 0.95, changeFrequency: 'weekly' },
  { path: '/products/geotapp-verifier/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/pricing/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/pulizie/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/installatori/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/sicurezza/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/elettricisti/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/idraulici/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/termoidraulici/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/edilizia/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/manutenzione/', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/settori/pulizie/risorse/', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/settori/installatori/risorse/', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/settori/sicurezza/risorse/', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/confronto/', priority: 0.75, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-connecteam/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-clockify/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-hubstaff/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-libemax/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-blink/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-nobadge/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-picaponto/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-zucchetti/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/geotapp-vs-factorial/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/confronto/dinamico/', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/blog/', priority: 0.85, changeFrequency: 'daily' },
  { path: '/trial/', priority: 0.9, changeFrequency: 'monthly' },
  // Il giro completo: ottanta secondi di turno vero. E' la pagina con il
  // VideoObject e i sette Clip, quindi e' quella che puo' prendersi il video
  // in SERP; lo slug resta 'video' in tutte le lingue.
  { path: '/video/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/guida/', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contact/', priority: 0.65, changeFrequency: 'monthly' },
  { path: '/chi-siamo/', priority: 0.55, changeFrequency: 'monthly' },
  { path: '/stampa/', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/cos-e-geotapp/', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/contestazioni/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/privacy/', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms/', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/cookies/', priority: 0.3, changeFrequency: 'yearly' },
  // Hub Risorse + strumenti (asset linkabili).
  { path: '/risorse/', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/risorse/gps-lavoratori-ue/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/risorse/sanzioni-gps/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/risorse/indice-sorveglianza/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/risorse/generatore-informativa-gps/', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/risorse/autovalutazione-dati-dipendenti/', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/risorse/politica-conservazione-dati/', priority: 0.85, changeFrequency: 'monthly' },
  { path: '/risorse/dossier-conformita/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/risorse/gps-presenze-senza-tracciamento/', priority: 0.85, changeFrequency: 'monthly' },
  // Manuale e checklist scaricabili dietro email: pagina in tutte le lingue (nelle altre dieci
  // dice che l'edizione tradotta e' in arrivo e intanto da' la copia italiana).
  { path: '/risorse/manuale-gdpr-lavoro-sul-campo/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/risorse/checklist-geolocalizzazione-squadre/', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/roi-calculator/', priority: 0.75, changeFrequency: 'monthly' },
  // Pagina di iscrizione alla newsletter: indicizzabile, a differenza di /survey/.
  { path: '/newsletter/', priority: 0.6, changeFrequency: 'monthly' },
  // /survey/ NON va in sitemap: le sue pagine sono noindex (una per lingua, 16 URL).
  // Chiedere a Google di indicizzare una pagina che gli dice di non indicizzarsi e'
  // un segnale contraddittorio, e Ahrefs lo contava come errore critico
  // ("Noindex page in sitemap", 16, crawl 13/08/2026). Il link alla survey resta
  // raggiungibile dalle mail e da /it/risorse/, che e' come viene distribuita.
  // 39 schede-paese GPS (× 11 lingue con hreflang, via il loop sotto).
  ...GPS_SCHEDE_SLUGS.map((slug) => ({
    path: `/risorse/gps-lavoratori-ue/${slug}/`,
    priority: 0.7,
    changeFrequency: 'monthly',
  })),
];

// Rimuovere quando i post di test saranno definitivamente eliminati.
const DEPUBLISHED_BLOG_TEST_PATHS = new Set([
  '/blog/da/2026/03/23/test/',
  '/blog/da/2026/03/23/test-2/',
]);

// Articoli olandesi la cui lingua Polylang e' stata corretta da IT a NL (31/05/2026).
// I vecchi URL senza prefisso /nl/ erano gia' indicizzati: 301 permanente verso il nuovo URL /nl/.
const NL_RELANG_REDIRECTS: Record<string, string> = {
  '/blog/2026/05/30/software-schoonmaakbedrijven-avg-gps-2026/': '/blog/nl/2026/05/30/software-schoonmaakbedrijven-avg-gps-2026/',
  '/blog/2026/05/25/software-voor-schoonmaakbedrijven-2026/': '/blog/nl/2026/04/21/app-voor-schoonmaakbedrijf-wat-controleren/',
  '/blog/2026/05/21/bewijsplicht-schoonmaakdienst-software/': '/blog/nl/2026/04/21/app-voor-schoonmaakbedrijf-wat-controleren/',
  '/blog/2026/05/18/gps-tracking-schoonmaakpersoneel/': '/blog/nl/2026/05/18/gps-tracking-schoonmaakpersoneel/',
  '/blog/2026/05/14/personeelsbeheer-software-schoonmaak/': '/blog/nl/2026/04/21/app-voor-schoonmaakbedrijf-wat-controleren/',
};

// Codici PAESE -> codice LINGUA del sito (308 permanente).
//
// Il sito e' organizzato per LINGUA, non per paese: la Norvegia e' /nb/ (bokmal),
// la Danimarca /da/, la Svezia /sv/. Ma /no/, /dk/ e /se/ sono quello che scrive
// istintivamente chiunque, noi compresi: un link cosi' in una media query o in
// una mail alla stampa moriva con un 404, e chi lo riceveva non riprovava.
// Meglio farlo atterrare che ricordarsi la regola.
//
// 308 e non 302: e' permanente e, a differenza del 301, garantisce che il metodo
// non venga cambiato. Solo mappature NON ambigue: niente /ch/ (tedesco, francese
// e italiano) ne' /be/ (neerlandese e francese), dove indovinare la lingua dal
// paese sarebbe una scommessa.
const COUNTRY_TO_LOCALE: Record<string, string> = {
  no: 'nb', // Norvegia -> bokmal
  dk: 'da', // Danimarca -> danese
  se: 'sv', // Svezia -> svedese
  at: 'de', // Austria -> tedesco
  gr: 'el', // Grecia -> greco
  cy: 'el', // Cipro -> greco (Cipro ha anche il turco, ma il sito non ce l'ha)
  uk: 'en-gb',
  us: 'en-us',
  au: 'en-au',
  ie: 'en-ie',
  ca: 'en-ca',
};

function normalizePathWithTrailingSlash(pathname: string): string {
  if (!pathname) return '/';
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

// All canonical and translated download slugs, must stay in sync with next.config.mjs
const DOWNLOAD_SLUGS = new Set([
  'download',
  'herunterladen', // de
  'telecharger',   // fr
  'descargar',     // es
  'downloaden',    // nl
  'hent',          // da
  'ladda-ned',     // sv
  'last-ned',      // nb
  'skachat',       // ru
]);

function isDepublishedDownloadPath(pathname: string): boolean {
  const normalized = normalizePathWithTrailingSlash(pathname);
  // Extract the first path segment after the optional locale prefix.
  const stripped = stripLocaleFromPathname(normalized); // e.g. '/download/' or '/herunterladen/'
  const slug = stripped.replace(/^\/+|\/+$/g, '');     // e.g. 'download' or 'herunterladen'
  return DOWNLOAD_SLUGS.has(slug);
}

function isDepublishedBlogTestPath(pathname: string): boolean {
  const normalized = normalizePathWithTrailingSlash(pathname);
  return DEPUBLISHED_BLOG_TEST_PATHS.has(normalized);
}

function isDepublishedBlogTestUrl(url: string): boolean {
  try {
    const parsed = new URL(url, SITE_ORIGIN);
    return isDepublishedBlogTestPath(parsed.pathname);
  } catch {
    return false;
  }
}

/** /blog/<lingua sospesa>/... (es. /blog/ru/2026/...). Accetta un URL assoluto o un percorso. */
function isSuspendedBlogPath(urlOrPath: string): boolean {
  let p = urlOrPath;
  try { p = new URL(urlOrPath, SITE_ORIGIN).pathname; } catch { /* percorso gia' relativo */ }
  const m = p.match(/^\/blog\/([a-z]{2}(?:-[a-z]{2})?)(?:\/|$)/);
  return !!m && isSuspendedLocale(m[1]);
}

async function buildFullSitemap(): Promise<string> {
  // Solo le lingue pubblicate: quelle sospese (SUSPENDED_LOCALES) restano fuori dalla sitemap.
  const locales = PUBLISHED_LOCALES as readonly string[];
  // Niente <lastmod> sulle pagine del sito (01/12/2026): era sempre la data del giorno,
  // e Google smette di fidarsi di un lastmod che non e' vero. Gli articoli del blog
  // tengono il loro, che e' la data di modifica di WordPress.

  // 1. Locale pages: all locales × all routes with hreflang alternates.
  // URLs use translated slugs per locale (e.g. /de/preise/ not /de/pricing/).
  const HREFLANG_MAP: Record<string, string> = {
    it: 'it-IT', en: 'en', de: 'de-DE', fr: 'fr-FR', es: 'es-ES',
    pt: 'pt-PT', nl: 'nl-NL', da: 'da-DK', nb: 'nb-NO', sv: 'sv-SE', el: 'el', ru: 'ru-RU',
  };
  const localeEntries: string[] = [];
  for (const locale of locales) {
    for (const { path, priority, changeFrequency } of SITEMAP_ROUTES) {
      // Hub del blog: le lingue senza articoli (greco) non hanno la loro riga ne' l'hreflang.
      const isBlogHub = path === '/blog/';
      if (isBlogHub && !hasBlogArticles(locale)) continue;
      const localePath = translatePath(path, locale as AppLocale);
      const url = `${SITEMAP_BASE_URL}/${locale}${localePath}`;
      const p = Math.round(priority * 0.85 * 100) / 100;
      const hreflangLines = [
        ...locales.filter((l) => !(isBlogHub && !hasBlogArticles(l))).map((l) => {
          const lPath = translatePath(path, l as AppLocale);
          return `    <xhtml:link rel="alternate" hreflang="${HREFLANG_MAP[l] ?? l}" href="${SITEMAP_BASE_URL}/${l}${lPath}"/>`;
        }),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITEMAP_BASE_URL}/en${translatePath(path, 'en')}"/>`,
      ].join('\n');
      localeEntries.push(
        `  <url>\n` +
        `    <loc>${url}</loc>\n` +
        `    <changefreq>${changeFrequency}</changefreq>\n` +
        `    <priority>${p}</priority>\n` +
        `${hreflangLines}\n` +
        `  </url>`,
      );
    }
  }

  // 2. Blog posts: un solo giro sull'indice WP, con le traduzioni raggruppate.
  //
  //    HREFLANG. Qui c'era scritto che ai post ci pensa WordPress/Polylang nell'HTML
  //    della pagina. Non e' vero: i post del blog li rende Next (src/app/blog/[...slug]
  //    /page.tsx) e l'HTML servito non contiene NESSUN <link rel="alternate">.
  //    Verificato in produzione l'11/09/2026 su
  //    /blog/es/2026/09/11/registro-horario-digital-estado-reforma/: zero "hreflang".
  //    Le undici versioni di uno stesso articolo non erano quindi mai state dichiarate
  //    come traduzioni, ne' qui ne' nell'HTML. Si dichiarano QUI, come per le pagine di
  //    sito, usando `gtmsa_tgroup` (gruppo di traduzione) e `gtmsa_lang`, che WP espone
  //    su ogni post. Il cluster esce solo se il gruppo ha davvero piu' di una lingua:
  //    un hreflang che punta solo a se stesso non dice niente a Google, e un cluster
  //    indovinato per data sarebbe peggio di nessun cluster.
  //
  //    UN SOLO GIRO, NON UNDICI. `?lang=` e' IGNORATO dalla REST di questo blog (stessa
  //    trappola gia' annotata in src/lib/wp-post-index.ts per `?categories=`): verificato
  //    l'11/09/2026, lang=it e lang=sv tornano gli stessi identici post. Le undici fetch
  //    per locale erano la stessa fetch ripetuta undici volte, e in sitemap finivano solo
  //    i 100 post piu' recenti su 1240. Ora si pagina sull'indice vero (x-wp-totalpages).
  const blogEntries: string[] = [];
  try {
    const WP_PAGE_CAP = 20;
    const WP_FIELDS = 'slug,modified,link,gtmsa_lang,gtmsa_tgroup,gt_translations';
    type WpRow = {
      slug?: string;
      modified?: string;
      link?: string;
      gtmsa_lang?: string;
      gtmsa_tgroup?: string | null;
      // Traduzioni Polylang {lingua: permalink} (mu-plugin gt-rest-translations.php).
      // E' la STESSA fonte da cui la pagina del post emette gli hreflang nell'HTML.
      gt_translations?: Record<string, string> | null;
    };

    // Use wp-json path (not ?rest_route) with proxy header to bypass the
    // Cloudflare CDN-level redirect that fires for blog.geotapp.com root path.
    // ?rest_route=/ triggers a 301 redirect before Apache/WordPress sees the request.
    const fetchPage = async (page: number): Promise<Response | null> => {
      const q = new URLSearchParams({
        per_page: '100',
        page: String(page),
        _fields: WP_FIELDS,
        status: 'publish',
        orderby: 'date',
        order: 'desc',
      });
      try {
        const res = await fetch(`${WP_ORIGIN}/wp-json/wp/v2/posts/?${q.toString()}`, {
          headers: {
            host: new URL(WP_ORIGIN).host,
            'x-geotapp-proxy': '1',
            'x-forwarded-proto': 'https',
          },
        });
        return res.ok ? res : null;
      } catch {
        return null;
      }
    };

    const readRows = async (res: Response | null): Promise<WpRow[]> => {
      if (!res) return [];
      try {
        const rows = await res.json() as WpRow[];
        return Array.isArray(rows) ? rows.filter((r) => r.slug && r.modified) : [];
      } catch {
        return [];
      }
    };

    const first = await fetchPage(1);
    const rows: WpRow[] = await readRows(first);
    if (first) {
      const totalPages = Math.min(
        Number(first.headers.get('x-wp-totalpages') ?? '1') || 1,
        WP_PAGE_CAP,
      );
      const rest = await Promise.all(
        Array.from({ length: Math.max(totalPages - 1, 0) }, (_, i) => fetchPage(i + 2)),
      );
      // Una pagina persa non deve far sparire le altre dalla sitemap.
      for (const res of rest) rows.push(...(await readRows(res)));
    }

    const toUrl = (row: WpRow): string => {
      let url = `${SITEMAP_BASE_URL}/blog/${row.slug as string}/`;
      if (row.link) {
        try {
          const parsed = new URL(row.link);
          if (parsed.hostname === 'geotapp.com') {
            url = `${parsed.origin}${parsed.pathname}`;
          } else if (parsed.hostname === 'blog.geotapp.com') {
            const p = parsed.pathname.startsWith('/blog') ? parsed.pathname : `/blog${parsed.pathname}`;
            url = `${SITEMAP_BASE_URL}${p}`;
          }
        } catch { /* keep default */ }
      }
      return url;
    };

    // Gruppi di traduzione: una sola URL per lingua, la prima incontrata
    // (l'indice arriva dal post piu' recente al piu' vecchio).
    const groups = new Map<string, Map<string, string>>();
    for (const row of rows) {
      const tgroup = row.gtmsa_tgroup;
      const lang = row.gtmsa_lang;
      if (!tgroup || !lang || !locales.includes(lang)) continue;
      const url = toUrl(row);
      if (isDepublishedBlogTestUrl(url)) continue;
      let g = groups.get(tgroup);
      if (!g) { g = new Map(); groups.set(tgroup, g); }
      if (!g.has(lang)) g.set(lang, url);
    }

    // Fonte principale dei cluster: le traduzioni Polylang (`gt_translations`), le
    // stesse che la pagina del post mette nell'HTML, cosi' sitemap e pagina dicono la
    // stessa cosa. Verificato il 25/09/2026: 639 post avevano Polylang collegato ma
    // `gtmsa_tgroup` vuoto, e uscivano dalla sitemap senza nessun hreflang. Riserva:
    // il gruppo `gtmsa_tgroup` quando Polylang ha solo il post stesso.
    const polylangGroup = (row: WpRow): Map<string, string> | undefined => {
      const tr = row.gt_translations;
      if (!tr || typeof tr !== 'object') return undefined;
      const m = new Map<string, string>();
      for (const [lang, link] of Object.entries(tr)) {
        if (!locales.includes(lang) || typeof link !== 'string') continue;
        const url = toUrl({ link, slug: 'x', modified: 'x' });
        if (isDepublishedBlogTestUrl(url)) continue;
        m.set(lang, url);
      }
      return m.size > 1 ? m : undefined;
    };
    // Un cluster Polylang vale solo se TUTTI i membri dichiarano lo stesso gruppo.
    // Caso reale (25/09/2026): due post inglesi sul fac-simile GPS, 22/04 e 03/07;
    // quello vecchio si dice traduzione dell'italiano, l'italiano indica il nuovo.
    // Senza questo controllo il vecchio avrebbe un hreflang senza ritorno.
    const polylangByUrl = new Map<string, Map<string, string> | undefined>();
    for (const row of rows) polylangByUrl.set(toUrl(row), polylangGroup(row));
    const sameGroup = (a: Map<string, string>, b?: Map<string, string>) =>
      !!b && a.size === b.size && [...a].every(([l, u]) => b.get(l) === u);
    const reciprocalPolylang = (row: WpRow): Map<string, string> | undefined => {
      const g = polylangGroup(row);
      if (!g) return undefined;
      for (const target of g.values()) if (!sameGroup(g, polylangByUrl.get(target))) return undefined;
      return g;
    };

    const seen = new Set<string>();
    for (const row of rows) {
      const url = toUrl(row);
      if (isDepublishedBlogTestUrl(url)) continue;
      // Articoli in una lingua sospesa: restano su WordPress, fuori dalla sitemap.
      if ((row.gtmsa_lang && isSuspendedLocale(row.gtmsa_lang)) || isSuspendedBlogPath(url)) continue;
      // Post gia' reindirizzati (pulizie 20/11, bonus 01/12): restano su WordPress, fuori dalla sitemap.
      if (eReindirizzato(url)) continue;
      if (seen.has(url)) continue;
      seen.add(url);
      const lastmod = (row.modified as string).split('T')[0];

      const g0 = reciprocalPolylang(row) ?? (row.gtmsa_tgroup ? groups.get(row.gtmsa_tgroup) : undefined);
      // Una traduzione che e' un redirect non e' un'alternativa (01/12/2026): l'inglese
      // delle pulizie puntava ancora all'italiano del 09/04, unito il 20/11.
      const g = g0 ? new Map([...g0].filter(([, href]) => !eReindirizzato(href))) : undefined;
      let hreflangBlock = '';
      // Il cluster si dichiara solo sul post che RAPPRESENTA la sua lingua nel gruppo.
      // Un gruppo puo' contenere due post nella stessa lingua (succede: due traduzioni
      // norvegesi della sentenza di Cosenza, agosto 2026); al secondo il cluster
      // punterebbe il fratello e non lui, e il link di ritorno non tornerebbe. Meglio
      // nessun hreflang che un hreflang che non chiude.
      const rappresenta = !!g && !!row.gtmsa_lang && g.get(row.gtmsa_lang) === url;
      if (g && g.size > 1 && rappresenta) {
        const lines = [...g.entries()].map(([l, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${HREFLANG_MAP[l] ?? l}" href="${href}"/>`);
        const enHref = g.get('en');
        if (enHref) {
          lines.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${enHref}"/>`);
        }
        hreflangBlock = `${lines.join('\n')}\n`;
      }

      blogEntries.push(
        `  <url>\n` +
        `    <loc>${url}</loc>\n` +
        `    <lastmod>${lastmod}</lastmod>\n` +
        `    <changefreq>weekly</changefreq>\n` +
        `    <priority>0.75</priority>\n` +
        hreflangBlock +
        `  </url>`,
      );
    }
  } catch { /* blog entries remain empty on error */ }

  const allEntries = [...localeEntries, ...blogEntries].join('\n');
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${allEntries}\n` +
    `</urlset>`
  );
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get('host');

  // Route /embed/: widget incorporabili in iframe da siti terzi. DEVONO essere
  // framabili (niente X-Frame-Options: SAMEORIGIN) e restano fuori dal routing
  // locale (gestiscono il locale come parametro di route). Cambio confinato a /embed/.
  if (pathname.startsWith('/embed/')) {
    // /embed/osservatorio/ SENZA lingua: la sceglie il visitatore, non chi ha incollato
    // il codice. Un registro europeo incorporato su un sito tedesco deve uscire in
    // tedesco anche se lo snippet l'ha copiato un italiano. Rewrite e non redirect,
    // cosi' l'indirizzo dentro l'attributo src resta uno solo, e Vary: Accept-Language
    // perche' la stessa URL ha undici risposte diverse.
    const senzaBarra = pathname.replace(/\/+$/, '');
    const pezzi = senzaBarra.split('/').filter(Boolean);        // ['embed', ...]
    // Il nome della risorsa nell'indirizzo del widget vale in tutte e undici le lingue:
    // /embed/beobachtungsstelle/ e /embed/observatoire/ sono la stessa cosa di
    // /embed/osservatorio/. Chi incorpora il registro sul proprio sito copia un
    // indirizzo che legge, non una parola italiana che non gli dice niente.
    const SLUG_OSSERVATORIO = new Set(Object.values(SLUG_MAP.osservatorio ?? {}));
    SLUG_OSSERVATORIO.add('osservatorio');

    // /embed/<lingua>/<nome tradotto> → la rotta unica, nella lingua chiesta
    if (pezzi.length === 3
        && (SUPPORTED_LOCALES as readonly string[]).includes(pezzi[1])
        && SLUG_OSSERVATORIO.has(pezzi[2])
        && pezzi[2] !== 'osservatorio') {
      const url = req.nextUrl.clone();
      url.pathname = `/embed/${pezzi[1]}/osservatorio/`;
      const res = NextResponse.rewrite(url);
      res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.headers.set('X-Content-Type-Options', 'nosniff');
      res.headers.set('Content-Security-Policy', 'frame-ancestors *');
      return res;
    }

    if (pezzi.length === 2 && SLUG_OSSERVATORIO.has(pezzi[1])) {
      const scelta = resolveLocale({
        // dentro l'iframe di un sito terzo il nostro cookie non viaggia: restano
        // la lingua del browser e il paese, che e' esattamente quello che serve.
        cookieLocale: undefined,
        countryCode:
          req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || null,
        acceptLanguage: req.headers.get('accept-language'),
      });
      const url = req.nextUrl.clone();
      url.pathname = `/embed/${scelta}/osservatorio/`;
      const tradotto = NextResponse.rewrite(url);
      tradotto.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      tradotto.headers.set('X-Content-Type-Options', 'nosniff');
      tradotto.headers.set('Content-Security-Policy', 'frame-ancestors *');
      tradotto.headers.set('Vary', 'Accept-Language');
      return tradotto;
    }
    const res = NextResponse.next();
    res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('Content-Security-Policy', 'frame-ancestors *');
    return res;
  }

  // 00. Lingue SOSPESE (SUSPENDED_LOCALES in lib/i18n/config.ts, dall'11/11/2026 il russo).
  // Le pagine e gli articoli restano (niente cancellato): chi li apre va alla versione
  // inglese con un 302 temporaneo, cosi' la riattivazione non lascia redirect permanenti
  // in cache nei browser e nei motori. noindex sul redirect per toglierle dall'indice.
  {
    const first = pathname.split('/')[1] ?? '';
    const isBlogSuspended = isSuspendedBlogPath(pathname);
    if (isSuspendedLocale(first) || isBlogSuspended) {
      const target = isBlogSuspended ? '/en/blog/' : '/en/';
      const sospeso = NextResponse.redirect(new URL(target, req.url), 302);
      sospeso.headers.set('X-Robots-Tag', 'noindex, follow');
      sospeso.headers.set('Cache-Control', 'no-store');
      return sospeso;
    }
  }

  // 0. /{paese}/... → /{lingua}/... (308). Vedi COUNTRY_TO_LOCALE.
  const countrySegment = pathname.split('/')[1]?.toLowerCase();
  if (countrySegment && COUNTRY_TO_LOCALE[countrySegment]) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(
      new RegExp(`^/${countrySegment}(?=/|$)`, 'i'),
      `/${COUNTRY_TO_LOCALE[countrySegment]}`,
    );
    return NextResponse.redirect(url, 308);
  }

  // 0a. www → non-www redirect (301 permanent)
  // Explicit allowlist to prevent host header injection / open redirect.
  if (host !== null && host.startsWith('www.')) {
    const bareHost = host.slice(4); // removes "www." prefix
    if (bareHost === 'geotapp.com') {
      const url = req.nextUrl.clone();
      url.host = bareHost;
      return NextResponse.redirect(url, { status: 301 });
    }
  }

  // 0a2. Articoli olandesi rilingua (IT→NL): 301 dai vecchi URL (senza /nl/)
  // ai nuovi URL /nl/. Deve precedere il rendering articolo (catch-all Next.js).
  {
    const normalizedRelang = pathname.endsWith('/') ? pathname : `${pathname}/`;
    const relangTarget = NL_RELANG_REDIRECTS[normalizedRelang];
    if (relangTarget) {
      return NextResponse.redirect(new URL(relangTarget, req.url), 301);
    }
  }

  // 0a2-bis. /blog/404/ è solo la pagina-errore del tema WP (noindex, mai indicizzata):
  // alcuni hit diretti/bookmark/bot ci finiscono sopra. 301 verso l'hub blog così
  // l'URL letterale non restituisce più un 404 ai pochi visitatori che lo richiedono.
  if (pathname === '/blog/404' || pathname === '/blog/404/') {
    return NextResponse.redirect(new URL('/blog/', req.url), 301);
  }

  // 0a3. Bundle ritirato dal sito: 301 da .../{prezzi}/bundle/ → .../{prezzi}/
  // (copre tutti i locale e gli slug localizzati: pricing/preise/tarifs/...).
  {
    const PRICING_SLUGS = new Set([
      'pricing', 'preise', 'tarieven', 'tarifs', 'precios', 'precos', 'priser', 'tseny',
    ]);
    const m = pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\/([a-z-]+)\/bundle\/?$/);
    if (m && PRICING_SLUGS.has(m[2])) {
      return NextResponse.redirect(new URL(`/${m[1]}/${m[2]}/`, req.url), 301);
    }
    if (pathname === '/pricing/bundle' || pathname === '/pricing/bundle/') {
      return NextResponse.redirect(new URL('/en/pricing/', req.url), 301);
    }
  }

  // 0a3-bis. "prezzi" e' la parola che la gente scrive, ma la pagina italiana si chiama
  // /it/pricing/: /prezzi e /it/prezzi/ rispondevano 404. Gli altri nomi (preise,
  // tarifs...) senza la lingua davanti finivano su /it/preise/, anche quello 404.
  // `priser` resta fuori: vale per tre lingue, la sceglie il paese di chi apre.
  {
    const LINGUA_DEL_LISTINO: Record<string, AppLocale> = {
      prezzi: 'it', preise: 'de', tarieven: 'nl', tarifs: 'fr', precios: 'es', precos: 'pt',
    };
    const m = pathname.match(/^\/(?:(it)\/)?([a-z]+)\/?$/);
    const lingua = m ? LINGUA_DEL_LISTINO[m[2]] : undefined;
    if (m && lingua && (!m[1] || m[2] === 'prezzi')) {
      const url = new URL(`/${lingua}${translatePath('/pricing/', lingua)}`, req.url);
      url.search = req.nextUrl.search;
      return NextResponse.redirect(url, 308);
    }
  }

  // 0a4. Doppioni settore ritirati, 301 sulla pagina che sopravvive, in tutti i locale
  // e con gli slug tradotti.
  // - impresa-di-pulizie → pulizie (12/08/2026): stessa chiave "app per impresa di pulizie",
  //   si cannibalizzavano. Sopravvive `pulizie`, collegata da navbar, footer, home e hub.
  // - impianti → installatori (04/11/2026): "Installatori e Impiantisti" contro "Installatori
  //   e Termoidraulici", stesse ricerche. 90 gg GSC: impianti 6 clic / 668 imp pos 35,
  //   installatori e' la pagina madre del gruppo. termoidraulici NON si unisce: rende da sola
  //   (10 clic, "app vvs" pos 8 in DK) e in tedesco Heizung-Sanitaer e' un mestiere diverso.
  {
    const RITIRATI: Array<[string, string]> = [
      ['impresa-di-pulizie', 'pulizie'],
      ['impianti', 'installatori'],
    ];
    const m = pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\/([a-z-]+)\/([a-z-]+)\/?$/);
    if (m) {
      const [, loc, parent, child] = m;
      // Il greco non ha slug tradotti (usa quelli italiani): senza questo ripiego i due
      // doppioni ritirati risponderebbero 404 invece del 301.
      const sectorsSlug = (SLUG_MAP['settori'] as Record<string, string>)?.[loc] ?? (loc === 'el' ? 'settori' : undefined);
      for (const [dead, live] of RITIRATI) {
        const deadSlug = (SLUG_MAP[dead] as Record<string, string>)?.[loc] ?? (loc === 'el' ? dead : undefined);
        const liveSlug = (SLUG_MAP[live] as Record<string, string>)?.[loc] ?? (loc === 'el' ? live : undefined);
        if (sectorsSlug && deadSlug && liveSlug && parent === sectorsSlug && child === deadSlug) {
          return NextResponse.redirect(new URL(`/${loc}/${sectorsSlug}/${liveSlug}/`, req.url), 301);
        }
      }
    }
    for (const [dead, live] of RITIRATI) {
      if (pathname === `/settori/${dead}` || pathname === `/settori/${dead}/`) {
        return NextResponse.redirect(new URL(`/it/settori/${live}/`, req.url), 301);
      }
    }
  }


  // 0a4. Slug "come funziona": pagina che su questo sito non e' MAI esistita.
  // 53 articoli del blog la linkavano in relativo (/come-funziona, /how-it-works,
  // /wie-es-funktioniert): ogni click o passaggio di crawler pagava 308 (slash finale)
  // + 302 (lingua) e finiva comunque su un 404. I link nel WordPress sono stati
  // corretti; questa resta la rete per le copie in cache, i feed e i link esterni.
  // Destinazione: la pagina equivalente che esiste davvero, "cos'e GeoTapp",
  // gia' localizzata dallo SLUG_MAP (was-ist-geotapp, wat-is-geotapp, ...).
  {
    const HOW_IT_WORKS_LEGACY = new Set(['come-funziona', 'how-it-works', 'wie-es-funktioniert', 'hoe-het-werkt', 'comment-ca-marche']);
    const bare = pathname.replace(/^\/|\/$/g, '');
    const withLocale = pathname.match(/^\/([a-z]{2}(?:-[a-z]{2})?)\/([a-z-]+)\/?$/);
    const supported = SUPPORTED_LOCALES as readonly string[];
    if (withLocale && HOW_IT_WORKS_LEGACY.has(withLocale[2]) && supported.includes(withLocale[1])) {
      // Con locale: equivalenza stabile per qualunque visitatore → 301.
      const target = translatePath('/cos-e-geotapp/', withLocale[1] as AppLocale);
      return NextResponse.redirect(new URL(`/${withLocale[1]}${target}`, req.url), 301);
    }
    if (HOW_IT_WORKS_LEGACY.has(bare)) {
      // Senza locale: la destinazione dipende dal visitatore → 302, come /blog e /survey.
      const detected = resolveLocale({
        cookieLocale: req.cookies.get(LOCALE_COOKIE_NAME)?.value,
        countryCode:
          req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || null,
        acceptLanguage: req.headers.get('accept-language'),
      });
      const target = translatePath('/cos-e-geotapp/', detected);
      const legacyRedirect = NextResponse.redirect(new URL(`/${detected}${target}`, req.url), 302);
      legacyRedirect.headers.set('X-Robots-Tag', 'noindex, follow');
      return legacyRedirect;
    }
  }

  // 0a5. Indirizzi vecchi che Google tiene in memoria e che finivano in 404.
  // Sorgente: GSC "Indicizzazione delle pagine" > Non trovata (404), letto il
  // 05/10/2026 (444 URL), ricontrollati uno per uno dal vivo. Ognuno va alla
  // pagina che esiste oggi, in un solo salto e gia' nello slug della sua lingua.
  {
    const supported = SUPPORTED_LOCALES as readonly string[];
    const values = (key: string) => Object.values((SLUG_MAP[key] ?? {}) as Record<string, string>);
    const SECTOR_KEYS = [
      'pulizie', 'installatori', 'sicurezza', 'edilizia', 'impianti', 'manutenzione',
      'impresa-di-pulizie', 'elettricisti', 'idraulici', 'termoidraulici',
    ];
    // Solo questi tre settori hanno la pagina "risorse"; per gli altri il link
    // .../risorse/ e' di una versione vecchia del sito e va alla pagina del settore.
    const WITH_RESOURCES = new Set(['pulizie', 'installatori', 'sicurezza']);
    const sectorOf = new Map<string, string>();
    for (const k of SECTOR_KEYS) for (const v of [k, ...values(k)]) sectorOf.set(v, k);
    // Slug di settore cambiati in svedese, danese e norvegese.
    sectorOf.set('installatorer', 'installatori');
    sectorOf.set('stadning', 'pulizie');
    sectorOf.set('rengoring', 'pulizie');
    const SECTORS_PARENT = new Set(['settori', 'otrasli', ...values('settori')]); // otrasli: vecchio slug russo
    const RESOURCES = new Set(['risorse', ...values('risorse')]);
    const PRODUCTS = new Set(['products', ...values('products')]);
    const PAGE_ALIAS: Record<string, string> = { contato: 'contact', 'quem-somos': 'chi-siamo', handleiding: 'guida' };

    // Articoli linkati senza data nel permalink (vecchio schema /blog/slug/):
    // GSC 09/11/2026 li dava in 404, l'articolo esiste con la data.
    const UNDATED_POSTS: Record<string, string> = {
      // Slug tedesco accorciato e poi rinominato (GSC 09/11/2026).
      '/blog/de/2026/04/01/unbezahlte-dienstleistungen-warum-die-klagen-2025-zunahmen/':
        '/blog/de/2026/04/01/unbezahlte-dienstleistungen-warum-die-zahl-der-rechtsstreitigkeiten-im-jahr-2025-zunimmt/',
      '/blog/geolocalizzazione-dipendenti-gdpr-guida-legale/': '/blog/2025/11/20/geolocalizzazione-dipendenti-gdpr-guida-legale/',
      '/blog/gps-privacy-notice-employees-automatic-geotapp-flow/': '/blog/en/2026/05/04/gps-privacy-notice-employees-automatic-geotapp-flow/',
      '/blog/tempo-sprecato-in-azienda-come-geotapp-timetracker-rivela-inefficienze-nascoste-da-migliaia-di-euro-al-mese/':
        '/blog/2026/03/11/tempo-sprecato-in-azienda-come-geotapp-timetracker-rivela-inefficienze-nascoste-da-migliaia-di-euro-al-mese/',
    };
    const undatedTarget = UNDATED_POSTS[pathname.endsWith('/') ? pathname : `${pathname}/`];
    if (undatedTarget) {
      return NextResponse.redirect(new URL(undatedTarget, req.url), 301);
    }

    const seg = pathname.split('/').filter(Boolean);
    const loc = seg[0];
    let target: string | null = null;
    if (loc && supported.includes(loc)) {
      const l = loc as AppLocale;
      if ((seg.length === 3 || seg.length === 4) && SECTORS_PARENT.has(seg[1]) && sectorOf.has(seg[2])) {
        const key = sectorOf.get(seg[2])!;
        const wantsResources = seg.length === 4 && RESOURCES.has(seg[3]);
        if (seg.length === 3 || wantsResources) {
          const base = wantsResources && WITH_RESOURCES.has(key) ? `/settori/${key}/risorse/` : `/settori/${key}/`;
          target = `/${l}${translatePath(base, l)}`;
        }
      } else if (seg.length === 3 && PRODUCTS.has(seg[1]) && (seg[2] === 'zenith-seo' || seg[2] === 'fortyx')) {
        // Prodotti ritirati il 10/03/2026: la decisione di allora era rimandarli al listino.
        target = `/${l}${translatePath('/pricing/', l)}`;
      } else if (seg.length === 3 && PRODUCTS.has(seg[1]) && seg[2] === 'geotapp-app') {
        // appRenames in next.config copre solo /products/ in chiaro, non /produkter/ & co.
        target = `/${l}${translatePath('/products/geotapp-timetracker/', l)}`;
      } else if (seg.length === 2 && PAGE_ALIAS[seg[1]]) {
        target = `/${l}${translatePath(`/${PAGE_ALIAS[seg[1]]}/`, l)}`;
      } else if (seg.length === 5 && /^20\d\d$/.test(seg[1]) && /^\d\d$/.test(seg[2]) && /^\d\d$/.test(seg[3])) {
        // Articolo linkato senza /blog davanti (/en/2026/06/17/slug/). Le varianti
        // inglesi (en-gb, en-us...) non hanno un blog loro: vanno su /blog/en/.
        const blogLang = loc.startsWith('en-') ? 'en' : loc;
        target = `/blog/${blogLang === 'it' ? '' : `${blogLang}/`}${seg.slice(1).join('/')}/`;
      }
    } else if (seg.length === 2 && seg[0] === 'products' && (seg[1] === 'zenith-seo' || seg[1] === 'fortyx')) {
      target = '/en/pricing/';
    } else if (seg.length === 4 && /^20\d\d$/.test(seg[0]) && /^\d\d$/.test(seg[1]) && /^\d\d$/.test(seg[2])) {
      // Articolo senza /blog e senza lingua (/2026/06/17/slug/): il permalink italiano.
      // Se il post e' in un'altra lingua, la pagina del blog lo porta al suo canonical.
      target = `/blog/${seg.join('/')}/`;
    }
    if (target && target !== (pathname.endsWith('/') ? pathname : `${pathname}/`)) {
      return NextResponse.redirect(new URL(target, req.url), 301);
    }
  }

  // 0. Sitemap, serve complete XML directly from middleware.
  //
  // Root cause: OpenNext/Cloudflare Workers does not map the virtual /sitemap.xml
  // route (auto-generated by Next.js) to the sitemap handler. The request falls
  // through to the [locale] dynamic route, which matches locale="sitemap.xml"
  // and renders the HTML homepage.
  //
  // Fix: intercept /sitemap.xml in middleware and return a complete <urlset>
  // with all locale pages + all blog posts in a single file.
  if (pathname === '/sitemap.xml' || pathname === '/sitemap.xml/') {
    const xml = await buildFullSitemap();
    return new NextResponse(xml, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  }

  // 0b. robots.txt, pass through.
  if (pathname === '/robots.txt' || pathname === '/robots.txt/') {
    return NextResponse.next();
  }

  // 0b-bis. llms.txt e llms-full.txt: file statici in public/, pass through.
  // Senza questo ramo il path finiva nel routing per locale e rispondeva la
  // home (soft-404). llms-full.txt e' la versione lunga per gli agenti: l'indice
  // corto da' i link, il full da' la sostanza in una fetch sola.
  if (
    pathname === '/llms.txt' ||
    pathname === '/llms.txt/' ||
    pathname === '/llms-full.txt' ||
    pathname === '/llms-full.txt/'
  ) {
    return NextResponse.next();
  }

  // security.txt (RFC 9116, audit SEO 01/12/2026). Servito da qui e non da public/:
  // OpenNext non copia negli asset le cartelle che iniziano col punto (.well-known),
  // e il file statico rispondeva 404. Contatto = quello dell'informativa privacy.
  if (pathname === '/.well-known/security.txt' || pathname === '/security.txt') {
    return new NextResponse(
      'Contact: mailto:security@geotapp.com\n' +
        'Expires: 2027-12-01T00:00:00.000Z\n' +
        'Preferred-Languages: it, en\n' +
        'Canonical: https://geotapp.com/.well-known/security.txt\n' +
        'Policy: https://geotapp.com/en/privacy/\n',
      { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } },
    );
  }

  // 0b2. Download pages are intentionally de-published:
  // return 410 Gone (root + all locale variants) and noindex to accelerate deindexing.
  if (isDepublishedDownloadPath(pathname)) {
    return new NextResponse('Gone', {
      status: 410,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      },
    });
  }

  // 0b3. Known test blog posts are permanently de-published.
  // Return 410 + noindex to stop crawl loops and remove them from Search quickly.
  if (isDepublishedBlogTestPath(pathname)) {
    return new NextResponse('Gone', {
      status: 410,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      },
    });
  }

  // 0b4. Survey neutral link: /survey or /survey/ → 302 → /{detected_lang}/survey/
  //
  // Un solo link universale che Mike condivide ovunque; la lingua segue browser +
  // geo (stesso meccanismo di /blog, resolveLocale: cookie → Accept-Language → paese).
  // 302 + noindex,follow: la destinazione varia per visitatore.
  if (pathname === '/survey' || pathname === '/survey/') {
    const countryCode =
      req.headers.get('cf-ipcountry') ||
      req.headers.get('x-vercel-ip-country') ||
      null;
    const detectedLocale = resolveLocale({
      cookieLocale: req.cookies.get(LOCALE_COOKIE_NAME)?.value,
      countryCode,
      acceptLanguage: req.headers.get('accept-language'),
    });
    const surveyRedirect = NextResponse.redirect(
      new URL(`/${detectedLocale}/survey/`, req.url),
      302,
    );
    surveyRedirect.headers.set('X-Robots-Tag', 'noindex, follow');
    surveyRedirect.cookies.set(LOCALE_COOKIE_NAME, detectedLocale, {
      path: '/',
      sameSite: 'lax',
    });
    return surveyRedirect;
  }

  // 0c. Blog listing redirects.
  //
  // /blog or /blog/                  → 302 → /{detected_lang}/blog/  (GEO-AWARE)
  // /blog/{locale} or /blog/{locale}/ → 301 → /{locale}/blog/         (stable equivalence)
  //
  // Article URLs (/blog/en/2026/...) and WP assets (/blog/wp-*) NOT redirected.
  // I consolidamenti fra post che si mangiano a vicenda NON stanno qui: vivono in
  // src/data/dead-blog-post-redirects.mjs, che next.config.mjs applica PRIMA del
  // middleware. Aggiungerne uno anche qui e' codice morto che non scatta mai.
  if (pathname.startsWith('/blog')) {
    // Skip WP admin/api/assets/login
    if (pathname.startsWith('/blog/wp-')) {
      // fall through to blog proxy below
    } else {
      // 'it' incluso: /blog/it/ -> 301 -> /it/blog/ (coerenza con gli altri locale; senza
      // questo /blog/it/ cadeva nel proxy e dava 404, unico hub-locale non redirezionato).
      const BLOG_LISTING_LOCALES = ['it','en','de','fr','es','pt','nl','da','sv','nb','el','ru'];

      // /blog or /blog/ exactly → /{detected_lang}/blog/ via 302 (geo-aware).
      //
      // 302 (not 301): destinazione varia per visitatore (geo + cookie + Accept-Language).
      // Un 301 farebbe cachare a Google la prima destinazione vista dal crawler
      // (probabilmente /it/blog/ dato che Googlebot crawla principalmente da USA con
      // header neutri), portando tutti gli utenti a /it/ a prescindere dalla loro lingua.
      //
      // X-Robots-Tag: noindex,follow, il path "nudo" /blog non compare in SERP perche'
      // il contenuto cambia per utente; Google segue il redirect verso /{lang}/blog/
      // che e' la pagina canonical e indicizzabile.
      //
      // LOCALE_COOKIE set, alla seconda visita la scelta dell'utente viene rispettata
      // anche se cambia paese/rete (laptop in hotel all'estero, VPN, ecc.).
      if (pathname === '/blog' || pathname === '/blog/') {
        const countryCode =
          req.headers.get('cf-ipcountry') ||
          req.headers.get('x-vercel-ip-country') ||
          (req as any).geo?.country ||
          null;
        const detectedLocale = resolveLocale({
          cookieLocale: req.cookies.get(LOCALE_COOKIE_NAME)?.value,
          countryCode,
          acceptLanguage: req.headers.get('accept-language'),
        });
        const blogRedirect = NextResponse.redirect(
          new URL(`/${detectedLocale}/blog/`, req.url),
          302,
        );
        blogRedirect.headers.set('X-Robots-Tag', 'noindex, follow');
        blogRedirect.cookies.set(LOCALE_COOKIE_NAME, detectedLocale, {
          path: '/',
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 365,
        });
        return blogRedirect;
      }

      // /blog/{locale} or /blog/{locale}/ exactly (no more segments) → /{locale}/blog/
      // Questo resta 301: l'equivalenza /blog/en/ ↔ /en/blog/ e' stabile per qualsiasi visitatore.
      for (const loc of BLOG_LISTING_LOCALES) {
        if (pathname === `/blog/${loc}` || pathname === `/blog/${loc}/`) {
          return NextResponse.redirect(new URL(`/${loc}/blog/`, req.url), 301);
        }
      }

      // Everything else under /blog/ (articles, assets) → pass through to proxy
    }
  }

  // 0d. Force trailing slash, prevent duplicate URLs in GSC
  // 308 (Permanent Redirect) preserves the HTTP method (unlike 301).
  // Exclusions: static files (have a file extension), API routes, blog proxy,
  // and paths that already end with '/'.
  const isStaticFile = /\/[^/]*\.[^/]+$/.test(pathname);
  const hasTrailingSlash = pathname.endsWith('/');
  const isApiRoute = pathname.startsWith('/api/');
  // Exclude deep blog paths (/blog/slug, /blog/wp-admin, etc.) from trailing slash redirect.
  // /blog and /blog/ are NOT excluded: /blog gets trailing slash → /blog/, then locale routing
  // handles it correctly. Excluding /blog (without slash) here caused a loop because it skipped
  // trailing-slash redirect but also skipped the proxy, falling into locale routing indefinitely.
  const isBlogProxy = pathname.startsWith('/blog/');

  if (!isStaticFile && !hasTrailingSlash && !isApiRoute && !isBlogProxy && pathname !== '') {
    const trailingSlashUrl = req.nextUrl.clone();
    trailingSlashUrl.pathname = pathname + '/';
    return NextResponse.redirect(trailingSlashUrl, { status: 308 });
  }

  // 1a. /blog/robots.txt, serve directly to break the proxy redirect loop.
  // blog.geotapp.com/robots.txt → 301 → geotapp.com/blog/robots.txt → proxy →
  // blog.geotapp.com/robots.txt → loop (500 in Cloudflare monitoring panel).
  // Serving inline avoids the round-trip entirely.
  if (pathname === '/blog/robots.txt') {
    return new NextResponse(
      'User-agent: *\nAllow: /\nDisallow: /blog/*/feed/\nDisallow: /blog/*/feed\n\nSitemap: https://geotapp.com/blog/sitemap_index.xml\n',
      {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=86400' },
      },
    );
  }

  // 1. Blog proxy, serve blog.geotapp.com WordPress content at geotapp.com/blog/
  // Exception: /blog and /blog/ (index) are served by Next.js, not proxied.
  // Exception: Article URLs (/blog/{locale?}/YYYY/MM/DD/slug/) are rendered by Next.js.
  // Exception: /blog/author/{slug}/ rendered by Next.js (dedicated author page
  // with localized bio, social links, Person schema). The WP default theme
  // serves a bare article archive at this URL; the Next.js route gives a
  // proper E-E-A-T author profile.
  // Proxying the WP root (/) causes a redirect loop: WP responds with a redirect
  // to geotapp.com/blog/ which the middleware re-intercepts indefinitely.
  // Exception: /blog/sindacazione/{...}/ rendered by Next.js. It is the same
  // article stripped of sidebar, CTA boxes and comments, for platforms like
  // Medium that import a whole page; it declares the real article as canonical
  // and is noindex, so it never competes with the original post.
  const isArticleUrl = /^\/blog\/(?:[a-z]{2}\/)?20\d{2}\//.test(pathname);
  const isAuthorUrl = /^\/blog\/author\/[^/]+\/?$/.test(pathname);
  const isSyndicationUrl = pathname.startsWith('/blog/sindacazione/');
  if (pathname.startsWith('/blog') && pathname !== '/blog' && pathname !== '/blog/' && !isArticleUrl && !isAuthorUrl && !isSyndicationUrl) {
    const wpPath = pathname.slice(BLOG_BASE.length) || '/';
    const normalizedWpPath =
      wpPath === '/wp-sitemap.xml' ? '/wp-sitemap.xml/' : wpPath;
    const isNoCachePath = WP_NO_CACHE_PREFIXES.some((p) => wpPath.startsWith(p));
    const wpUrl = `${WP_ORIGIN}${normalizedWpPath}${req.nextUrl.search}`;

    const upstreamHeaders = new Headers(req.headers);
    upstreamHeaders.set('host', new URL(WP_ORIGIN).host);
    upstreamHeaders.set('x-forwarded-proto', 'https');
    // Tell WordPress the public-facing hostname so noindex guards based on
    // HTTP_HOST correctly identify proxied requests as geotapp.com traffic.
    // Without this, gtmsa_get_effective_request_host() falls back to
    // HTTP_HOST='blog.geotapp.com' and adds X-Robots-Tag: noindex.
    upstreamHeaders.set('x-forwarded-host', new URL(SITE_ORIGIN).host);
    // Proxy identification header - Apache .htaccess uses this to bypass the
    // 301 redirect from blog.geotapp.com → geotapp.com/blog/ for direct-fetch
    // requests. Without this, the proxy would receive the 301 and forward it
    // to the already-at-geotapp.com/blog/ browser → redirect loop.
    upstreamHeaders.set('x-geotapp-proxy', '1');
    // Bypass Cloudflare CDN cache on blog.geotapp.com.
    // blog.geotapp.com is itself behind Cloudflare. Its CDN can have stale 301
    // redirects cached (e.g. blog.geotapp.com/* → geotapp.com/blog/*) from
    // before x-geotapp-proxy was respected by Apache. Those cached redirects
    // are served by CF edge *before* Apache sees the request, so the proxy
    // header is ignored and the Worker receives a 301 that rewrites to the
    // same geotapp.com/blog/* URL → infinite redirect loop for Googlebot.
    // Cache-Control: no-cache forces CF to validate with origin on every
    // Worker-to-blog fetch, ensuring Apache always handles the request.
    upstreamHeaders.set('cache-control', 'no-cache');
    if (!upstreamHeaders.has('cf-visitor')) {
      upstreamHeaders.set('cf-visitor', '{"scheme":"https"}');
    }

    let wpRes: Response;
    let adminPostAction = '';
    try {
      const fetchInit: RequestInit = {
        method: req.method,
        headers: upstreamHeaders,
        redirect: 'manual',
      };

      if (!['GET', 'HEAD'].includes(req.method)) {
        const reqContentType = req.headers.get('content-type') ?? '';
        const isWpAdminPath = normalizedWpPath.startsWith('/wp-admin/');

        if (reqContentType.includes('application/x-www-form-urlencoded')) {
          // Read body as text to avoid Cloudflare→Apache streaming body mismatch (HTTP 400).
          // The same fix was already applied to admin-post.php; extended here to admin-ajax.php.
          const bodyText = await req.text();
          fetchInit.body = bodyText;
          if (isWpAdminPath && normalizedWpPath === '/wp-admin/admin-post.php') {
            adminPostAction = new URLSearchParams(bodyText).get('action') ?? '';
          }
        } else if (reqContentType.includes('multipart/form-data')) {
          // File uploads: read as ArrayBuffer so Content-Length is satisfied on the upstream connection.
          // Covers async-upload.php and any other wp-admin endpoint that handles multipart data.
          fetchInit.body = await req.arrayBuffer();
        } else {
          // For application/json and all other content types (including REST API PUT/POST/PATCH),
          // eagerly read as ArrayBuffer to avoid Cloudflare→Apache streaming body mismatch.
          // Passing req.body (ReadableStream) directly causes the body to arrive empty at PHP.
          fetchInit.body = await req.arrayBuffer();
        }
      }

      wpRes = await fetch(wpUrl, fetchInit);
    } catch {
      return new NextResponse('Blog temporarily unavailable', { status: 502 });
    }

    // Handle WordPress redirects, rewrite Location to geotapp.com/blog/...
    const location = wpRes.headers.get('location');
    if (location && [301, 302, 307, 308].includes(wpRes.status)) {
      const rewrittenLocation = rewriteWpUrl(location);
      const currentUrl = req.nextUrl.toString();
      const redirectHeaders = copyResponseHeaders(wpRes.headers, {
        noCache: isNoCachePath,
      });
      redirectHeaders.set('location', rewrittenLocation);

      const normalizedCurrent = currentUrl.replace(/\/$/, '');
      const normalizedLocation = rewrittenLocation.replace(/\/$/, '');
      if (
        normalizedLocation === normalizedCurrent &&
        req.nextUrl.pathname.endsWith('.xml') &&
        !req.nextUrl.pathname.endsWith('/')
      ) {
        const fallbackUrl = req.nextUrl.clone();
        fallbackUrl.pathname = `${fallbackUrl.pathname}/`;
        redirectHeaders.set('location', fallbackUrl.toString());
        return new NextResponse(null, {
          status: wpRes.status as 301 | 302 | 307 | 308,
          headers: redirectHeaders,
        });
      }

      return new NextResponse(null, {
        status: wpRes.status as 301 | 302 | 307 | 308,
        headers: redirectHeaders,
      });
    }

    // Work around blank-page responses from GTMSA admin-post actions behind reverse proxy.
    // Some plugin actions can return 200 with empty body and no redirect under proxy context.
    const isGtmsaAction =
      normalizedWpPath === '/wp-admin/admin-post.php' &&
      req.method === 'POST' &&
      ['gtmsa_backfill', 'gtmsa_run_queue_now'].includes(adminPostAction);
    if (isGtmsaAction && wpRes.status === 200 && !location) {
      const headers = copyResponseHeaders(wpRes.headers, { noCache: true });
      headers.set(
        'location',
        `${SITE_ORIGIN}${BLOG_BASE}/wp-admin/options-general.php?page=gtmsa-settings`,
      );
      return new NextResponse(null, {
        status: 302,
        headers,
      });
    }

    const contentType = wpRes.headers.get('content-type') ?? '';
    const isHtml = contentType.includes('text/html');
    const isXml = contentType.includes('xml') || contentType.includes('rss');
    const isCss = contentType.includes('text/css');

    if (isHtml || isXml || isCss) {
      const text = await wpRes.text();
      const headers = copyResponseHeaders(wpRes.headers, {
        rewrittenBody: true,
        noCache: isNoCachePath,
      });

      if (!isNoCachePath && isHtml) {
        headers.set('cache-control', 'public, max-age=3600');
      }

      if (!isNoCachePath && isXml) {
        headers.set('cache-control', 'public, max-age=86400');
      }

      // Pagine demo del tema WordPress (05/10/2026): erano indicizzabili e nella
      // sitemap del blog, alcune anche vietate da robots.txt (Google lo segnala come
      // errore). Fuori dalla sitemap e noindex; WordPress non si tocca. Fuori anche
      // /blog/, che Yoast mette in post-sitemap ma e' un redirect con noindex.
      // Piu' le tre pagine legali di WordPress (01/12/2026, audit SEO): duplicano privacy e
      // termini del sito (/it/privacy/, /it/terms/) e potevano uscire in ricerca al loro posto.
      const THEME_PAGES = ['home', 'pagina-di-esempio', 'cart', 'checkout', 'my-account', 'contact', 'portfolio', 'services', 'about-us',
        'privacy-policy-2', 'informativa-privacy-per-blog-geotapp-com', 'termini-di-servizio-per-blog-geotapp-com'];
      let body = rewriteWpContent(text);
      if (isXml && /^\/blog\/(?:post|page)-sitemap\d*\.xml\/?$/.test(pathname)) {
        const fuori = new Set([`${SITE_ORIGIN}/blog/`, ...THEME_PAGES.map((p) => `${SITE_ORIGIN}/blog/${p}/`)]);
        // Anche gli articoli delle lingue sospese (russo dall'11/11/2026): fanno 302 verso
        // l'inglese, e una sitemap non deve elencare redirect.
        body = body.replace(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>\s*/g, (blocco, loc: string) =>
          fuori.has(loc.trim()) || isSuspendedBlogPath(loc.trim()) || eReindirizzato(loc.trim()) ? '' : blocco,
        );
      }
      if (isHtml && THEME_PAGES.some((p) => pathname === `/blog/${p}/` || pathname === `/blog/${p}`)) {
        headers.set('X-Robots-Tag', 'noindex, follow');
      }
      // Feed RSS (27/10/2026): sono XML e non hanno meta robots, quindi Google li scansiona e li
      // mette fra le "scansionate, non indicizzate" (circa un quinto dell'elenco di GSC).
      // L'header e' l'unico modo di dirgli che non sono pagine; i lettori di feed non lo guardano.
      if (isXml && /\/feed(?:\/(?:atom|rdf|rss2?))?\/?$/.test(pathname)) {
        headers.set('X-Robots-Tag', 'noindex, follow');
      }

      return new NextResponse(body, {
        status: wpRes.status,
        headers,
      });
    }

    const headers = copyResponseHeaders(wpRes.headers, { noCache: isNoCachePath });
    return new NextResponse(wpRes.body, {
      status: wpRes.status,
      headers,
    });
  }

  // 2. Bypass static files and API, security headers still applied for CSP coverage
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/static') ||
    PUBLIC_FILE.test(pathname)
  ) {
    const staticResponse = NextResponse.next();
    applySecurityHeaders(staticResponse, req);
    return staticResponse;
  }

  // 2b. /verifica, /verify-report, /r/ — pagine pubbliche di verifica dei report.
  //
  // Locale-agnostiche di proposito: `/verify-report?id=...` sta stampato in calce
  // a ogni report gia' consegnato e `/r/<codice>` dentro il QR sul documento.
  // Sono indirizzi su carta: non possono passare da un redirect di locale che
  // cambia il path, e chi li apre non e' detto che sia un utente del sito.
  if (
    pathname.startsWith('/verifica') ||
    pathname.startsWith('/verify-report') ||
    pathname.startsWith('/r/')
  ) {
    const response = NextResponse.next();
    applySecurityHeaders(response, req);
    return response;
  }

  // 2b-ter. /candidatura/<codice> — il questionario per i candidati, incorporato dal CRM.
  // Locale-agnostico (l'indirizzo viaggia per email) e fuori dagli indici: oltre al meta
  // robots della pagina, l'header vale anche per chi non esegue la pagina.
  if (pathname.startsWith('/candidatura/')) {
    const response = NextResponse.next();
    applySecurityHeaders(response, req);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  }

  // 2c. /blog/sindacazione/... — la resa spoglia dell'articolo per le piattaforme
  // che importano una pagina intera (Medium). La lingua sta gia' dentro il path
  // dell'articolo, quindi il prefisso di locale qui non aggiunge niente e anzi
  // rompe l'URL che si consegna all'importatore.
  if (pathname.startsWith('/blog/sindacazione/')) {
    const response = NextResponse.next();
    applySecurityHeaders(response, req);
    return response;
  }

  // 2b-bis. /s/<codice> — i link brevi incollati nei post dei gruppi.
  //
  // Locale-agnostici come /r/: la lingua di arrivo la decide la tabella in
  // src/lib/link-brevi.ts, non l'Accept-Language di chi clicca. Se passassero
  // di qui il middleware li riscriverebbe in /it/s/<codice>, il route handler
  // non verrebbe mai eseguito e il conteggio delle aperture sparirebbe.
  if (pathname.startsWith('/s/')) {
    const response = NextResponse.next();
    applySecurityHeaders(response, req);
    return response;
  }

  // 2c. /links - Instagram link-in-bio utility page. Locale-agnostic: bypass
  // locale detection and serve the page directly without locale prefix redirect.
  if (pathname === '/links' || pathname === '/links/') {
    const response = NextResponse.next();
    applySecurityHeaders(response, req);
    return response;
  }

  // 2d. Blog article URLs, rendered by Next.js [...slug] catch-all.
  // These have the locale embedded in the path (/blog/en/2026/...) not as a prefix.
  // Bypass locale routing so they don't get /it/ prepended.
  if (/^\/blog\/(?:[a-z]{2}\/)?20\d{2}\//.test(pathname)) {
    // Lingua dell'articolo dal path (/blog/da/... → da; nessun prefisso → it):
    // il layout del blog non vede l'URL e la legge da questo header per
    // impostare <html lang> (prima era fisso a "en" su ogni articolo).
    const langMatch = pathname.match(/^\/blog\/([a-z]{2})\//);
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-blog-locale', langMatch ? langMatch[1] : 'it');
    const response = NextResponse.next({ request: { headers: requestHeaders } });
    applySecurityHeaders(response, req);
    return response;
  }

  // 2e. Blog author URLs, rendered by Next.js /blog/author/[slug]/ route.
  // Locale is detected from cookie/Accept-Language inside the page, not from
  // the URL prefix, so bypass locale routing to avoid the /it/blog/author/...
  // ↔ /blog/author/... redirect loop the locale router would otherwise create.
  if (/^\/blog\/author\/[^/]+\/?$/.test(pathname)) {
    const response = NextResponse.next();
    applySecurityHeaders(response, req);
    return response;
  }

  const pathnameLocale = getLocaleFromPathname(pathname);
  if (pathnameLocale) {
    // Locale-prefixed blog paths → strip locale and redirect to /blog/* for WordPress proxy.
    // Exception: /blog/ and /blog (index) are served by Next.js, do NOT redirect them or
    // the middleware creates an infinite loop (/it/blog/ → /blog/ → /it/blog/ → …).
    const strippedPath = stripLocaleFromPathname(pathname);
    // Next.js-served sub-paths of /blog/, do NOT redirect to WP proxy.
    const BLOG_NEXTJS_PATHS = [`${BLOG_BASE}/feed/`];
    const isStrippedArticle = /^\/blog\/(?:[a-z]{2}\/)?20\d{2}\//.test(strippedPath);
    if (
      strippedPath.startsWith(BLOG_BASE) &&
      strippedPath !== BLOG_BASE &&
      strippedPath !== `${BLOG_BASE}/` &&
      !BLOG_NEXTJS_PATHS.includes(strippedPath) &&
      !isStrippedArticle
    ) {
      const redirectUrl = req.nextUrl.clone();
      redirectUrl.pathname = strippedPath;
      return NextResponse.redirect(redirectUrl, 308);
    }

    // 301 redirect from Italian canonical slug to localized slug for non-IT locales.
    // This preserves SEO equity for URLs that Google indexed before slug translation
    // existed (e.g. /da/sektorer/elettricisti/ → /da/sektorer/elektrikere/).
    if (pathnameLocale !== 'it') {
      const strippedForRedirect = stripLocaleFromPathname(pathname);
      const segmentsForRedirect = strippedForRedirect.split('/').filter(Boolean);
      const redirectSegments = segmentsForRedirect.map((seg) => {
        // If seg is an Italian canonical that has a translation for this locale, use it.
        const translations = SLUG_MAP[seg];
        if (translations && translations[pathnameLocale] && translations[pathnameLocale] !== seg) {
          return translations[pathnameLocale]!;
        }
        return seg;
      });
      const needsRedirect = redirectSegments.some((seg, i) => seg !== segmentsForRedirect[i]);
      if (needsRedirect) {
        const trailing = pathname.endsWith('/') ? '/' : '';
        const redirectUrl = req.nextUrl.clone();
        redirectUrl.pathname = `/${pathnameLocale}/${redirectSegments.join('/')}${trailing}`;
        return NextResponse.redirect(redirectUrl, 301);
      }
    }

    // Reverse-translate localized slugs to canonical Italian paths.
    // The sitemap generates translated URLs (e.g. /nl/sectoren/schoonmaak/) but
    // Next.js app-router files use Italian canonical slugs (settori/pulizie).
    // Rewrite translated paths internally so the correct page.tsx is served
    // while the browser URL stays at the translated form.
    const strippedForReverse = stripLocaleFromPathname(pathname);
    const reverseMap = REVERSE_SLUG_MAP[pathnameLocale] ?? {};
    const slugSegments = strippedForReverse.split('/').filter(Boolean);
    const canonicalSegments = slugSegments.map((seg) => reverseMap[seg] ?? seg);
    const hasTranslatedSlugs = canonicalSegments.some((seg, i) => seg !== slugSegments[i]);

    if (hasTranslatedSlugs) {
      const canonicalInternalPath = `/${pathnameLocale}/${canonicalSegments.join('/')}/`;
      const rewriteUrl = req.nextUrl.clone();
      rewriteUrl.pathname = canonicalInternalPath;
      const rewriteResponse = NextResponse.rewrite(rewriteUrl);
      rewriteResponse.cookies.set(LOCALE_COOKIE_NAME, pathnameLocale, {
        path: '/',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
      });
      applySecurityHeaders(rewriteResponse, req);
      return rewriteResponse;
    }

    const response = NextResponse.next();
    response.cookies.set(LOCALE_COOKIE_NAME, pathnameLocale, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    });
    applySecurityHeaders(response, req);
    return response;
  }

  // Country detection priority:
  // 1. Cloudflare cf-ipcountry, set by Cloudflare edge, cannot be spoofed from the public internet.
  // 2. x-vercel-ip-country - Vercel infrastructure header (kept for portability).
  // 3. geo.country - Next.js/framework-level geo enrichment (runtime-dependent).
  // x-country is intentionally removed: it was publicly spoofable (any curl -H "x-country: DK"
  // could bypass locale routing). Use cf-ipcountry, the only country signal Cloudflare guarantees.
  const countryCode =
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-vercel-ip-country') ||
    (req as any).geo?.country ||
    null;

  const resolvedLocale = resolveLocale({
    cookieLocale: req.cookies.get(LOCALE_COOKIE_NAME)?.value,
    countryCode,
    acceptLanguage: req.headers.get('accept-language'),
  });

  const url = req.nextUrl.clone();
  url.pathname = localizePath(pathname, resolvedLocale);

  // 302 e NON 308: la destinazione dipende da cookie + Accept-Language + paese,
  // quindi varia per visitatore. E' la stessa regola gia' applicata a /blog e a
  // /survey piu' sopra; qui era rimasta un 308 permanente, che e' una contraddizione:
  //   - i motori cachano "geotapp.com/ -> /it/" come definitivo per TUTTO il mondo
  //     (la prima destinazione vista dal crawler), e la radice del dominio e' l'URL
  //     piu' linkato da stampa, directory e firme email;
  //   - i browser cachano il 308 senza scadenza, quindi chi atterra una volta sulla
  //     radice resta inchiodato a quella lingua e le richieste successive non
  //     arrivano nemmeno piu' al server: il cookie di lingua non puo' correggerlo.
  // noindex, follow sulla risposta di redirect: la radice non e' in sitemap e non e'
  // x-default (x-default = /en/), quindi non deve competere con le pagine localizzate.
  const response = NextResponse.redirect(url, 302);
  response.headers.set('X-Robots-Tag', 'noindex, follow');
  response.cookies.set(LOCALE_COOKIE_NAME, resolvedLocale, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export const config = {
  matcher: [
    // Skip all internal paths (_next, etc)
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
