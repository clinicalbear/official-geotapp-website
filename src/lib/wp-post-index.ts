// geotapp-site/src/lib/wp-post-index.ts
// Indice dei post del blog, condiviso da chi deve mostrare articoli filtrati per
// categoria (BlogHighlights, risorse di settore, hub /links).
//
// PERCHE' NON SI USA `?categories=`
// Verificato in produzione il 2026-09-02: `?categories=<id>` e `?tags=<id>` rispondono
// SEMPRE `[]`, anche per termini con post assegnati (la categoria 9 ha 21 post, la query
// ne torna zero). I term id ci sono nel payload di ogni post: e' la query per tassonomia
// a non filtrare. Stesso discorso per `?lang=`, che viene ignorato, e per `?author=`.
// Funzionano: paginazione, `_fields`, `include`, `_embed`, `search`.
// Quindi: si scarica l'indice una volta e si filtra qui.
//
// PERCHE' SI LEGGE A RUNTIME E NON IN BUILD
// Dal runner GitHub il blog risponde 403 (Cloudflare, 282 casi nel deploy del 02/09/2026):
// in CI i dati non arrivano, e una pagina prerenderizzata li' nascerebbe vuota. Con
// `cache: 'no-store'` Next non prerenderizza queste pagine e le rende nel Worker, dove la
// fetch funziona: e' lo stesso motivo per cui l'hub blog fa cosi'. La cache in memoria
// (un'ora) evita di ripaginare a ogni richiesta.
//
// CONTRATTO WORKER (vedi AGENTS.md): trailing slash sull'endpoint, header di proxy,
// `cache: 'no-store'` PIU' AbortSignal (con next.revalidate il data cache del Worker
// deduplica la fetch e il signal non si propaga).
//
// L'indice porta solo i campi che servono a filtrare: titoli ed estratti dei 1197 post
// sarebbero megabyte da scaricare e parsare a ogni render. I contenuti si prendono dopo,
// per i soli id scelti, con `include=`.

import { detectPostLocale, toBlogLocale } from '@/lib/blog-locale';
import { eReindirizzato } from '@/lib/blog-redirect';
import { mapLimit, resetSharedSWR, sharedPiece, sharedSWR } from '@/lib/shared-swr';

const WP = 'https://blog.geotapp.com';
const WP_HEADERS = {
  host: 'blog.geotapp.com',
  'x-geotapp-proxy': '1',
  'x-forwarded-proto': 'https',
};

const INDEX_FIELDS = 'id,slug,date,link,categories,class_list,gtmsa_lang,author,yoast_head_json.author';
const POST_FIELDS = 'id,slug,title,excerpt,date,link,featured_media,categories,class_list,gtmsa_lang,author,yoast_head_json.author';
const PER_PAGE = 100;
const MAX_PAGES = 25;
const CACHE_TTL_MS = 60 * 60 * 1000;
/** Una pagina appena scaricata non si richiede: serve a chi riprova dopo un elenco incompleto. */
const PAGE_FRESH_MS = 30 * 60 * 1000;

/** Riga dell'indice: il minimo per decidere lingua e categoria. */
export interface WpIndexEntry {
  id: number;
  slug: string;
  date: string;
  link: string;
  categories?: number[];
  class_list?: string[];
  gtmsa_lang?: string;
  /** Id dell'autore. Il nome arriva da Yoast: l'endpoint /users/ del blog e' 404. */
  author?: number;
  yoast_head_json?: { author?: string };
}

/** Post con i campi da mostrare. */
export interface WpIndexPost extends WpIndexEntry {
  title: { rendered: string };
  excerpt: { rendered: string };
  featured_media?: number;
}

function requestInit(timeoutMs: number): RequestInit {
  return { headers: WP_HEADERS, cache: 'no-store', signal: AbortSignal.timeout(timeoutMs) };
}

async function wpJson<T>(path: string, timeoutMs = 8000): Promise<T | null> {
  try {
    const res = await fetch(`${WP}${path}`, requestInit(timeoutMs));
    if (!res.ok) {
      console.error(`wp-post-index: HTTP ${res.status} per ${path}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`wp-post-index: fetch fallita per ${path}:`, err);
    return null;
  }
}

async function wpJsonWithHeaders<T>(
  path: string,
  timeoutMs = 8000,
): Promise<{ data: T; headers: Headers } | null> {
  try {
    const res = await fetch(`${WP}${path}`, requestInit(timeoutMs));
    if (!res.ok) {
      console.error(`wp-post-index: HTTP ${res.status} per ${path}`);
      return null;
    }
    return { data: (await res.json()) as T, headers: res.headers };
  } catch (err) {
    console.error(`wp-post-index: fetch fallita per ${path}:`, err);
    return null;
  }
}

// Cache per numero di pagine richieste: le pagine statiche vogliono l'archivio intero,
// quelle force-dynamic solo i post recenti e non devono pagare 12 subrequest a richiesta.
const indexCache = new Map<number, { at: number; posts: WpIndexEntry[] }>();

// Elenchi a cui manca almeno una pagina. Si mostrano se non c'e' di meglio, ma non si
// conservano: fino al 17/12/2026 una pagina in timeout (almeno 100 al giorno nei log del
// Worker) lasciava nella copia condivisa un archivio senza i post piu' vecchi, e i settori
// italiani e inglesi restavano con «Nessun articolo disponibile al momento».
const incompleti = new WeakSet<WpIndexEntry[]>();
/** Ogni quanto riprovare quando l'elenco in memoria e' incompleto. */
const RETRY_INCOMPLETE_MS = 60 * 1000;

/** Svuota le cache in memoria. Serve ai test. */
export function resetWpPostIndexCache(): void {
  indexCache.clear();
  resetSharedSWR();
  categorySlugCache.clear();
  categoryIdCache.clear();
}

export interface PostIndexOptions {
  /** Quante pagine da 100 post scaricare. Default: tutto l'archivio. */
  maxPages?: number;
  /** Porta anche titolo, estratto e immagine. Costa molto di piu': solo per pochi post. */
  withContent?: boolean;
}

/**
 * Post pubblicati, dal piu' recente. Per default l'archivio intero, con i soli campi che
 * servono a filtrare: le pagine risorse devono trovare anche i pezzi vecchi di una
 * categoria. Chi mostra solo i piu' recenti passa `maxPages` basso.
 */
export function getPostIndex(
  options: PostIndexOptions & { withContent: true },
): Promise<WpIndexPost[]>;
export function getPostIndex(
  options?: PostIndexOptions & { withContent?: false },
): Promise<WpIndexEntry[]>;
export async function getPostIndex(options: PostIndexOptions = {}): Promise<WpIndexEntry[]> {
  const { maxPages = MAX_PAGES, withContent = false } = options;
  const cap = Math.max(1, Math.min(maxPages, MAX_PAGES));
  const cacheKey = withContent ? -cap : cap;
  const cached = indexCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.posts;
  // Copia condivisa tra isolate (shared-swr.ts): un isolate freddo non ripagina l'archivio.
  const shared = await sharedSWR(`post-index:${cacheKey}`, () => loadPostIndex(cap, withContent), {
    freshMs: CACHE_TTL_MS,
    keep: (v) => v.length > 0 && !incompleti.has(v),
  });
  if (shared && shared.length > 0) {
    const at = incompleti.has(shared) ? Date.now() - CACHE_TTL_MS + RETRY_INCOMPLETE_MS : Date.now();
    indexCache.set(cacheKey, { at, posts: shared });
    return shared;
  }
  return cached?.posts ?? [];
}

async function loadPostIndex(cap: number, withContent: boolean): Promise<WpIndexEntry[] | null> {
  const fields = withContent ? POST_FIELDS : INDEX_FIELDS;

  const kind = withContent ? 'c' : 'i';
  const path = (page: number) =>
    `/wp-json/wp/v2/posts/?per_page=${PER_PAGE}&page=${page}&status=publish&orderby=date&order=desc&_fields=${fields}`;

  const first = await sharedPiece(
    `post-page:${kind}:1`,
    async () => {
      const res = await wpJsonWithHeaders<WpIndexEntry[]>(path(1));
      if (!res || !Array.isArray(res.data)) return null;
      return { posts: res.data, total: parseInt(res.headers.get('x-wp-totalpages') ?? '1', 10) || 1 };
    },
    PAGE_FRESH_MS,
  );
  // Su fallimento null: shared-swr tiene la copia vecchia invece di una sezione vuota,
  // che e' esattamente il modo in cui questo bug era passato inosservato.
  if (!first) return null;

  const totalPages = Math.min(first.total, cap);
  const posts: WpIndexEntry[] = [...first.posts];
  let complete = true;
  if (totalPages > 1) {
    // Tre alla volta: con 12 richieste insieme WordPress ne lasciava cadere alcune in
    // timeout (log del Worker 24/09/2026) e l'indice restava bucato. Ogni pagina ha la sua
    // copia: se una cade si usa la precedente, e chi riprova scarica solo quelle mancanti.
    const rest = await mapLimit(
      Array.from({ length: totalPages - 1 }, (_, i) => i + 2),
      3,
      (page) =>
        sharedPiece(
          `post-page:${kind}:${page}`,
          async () => {
            const data = await wpJson<WpIndexEntry[]>(path(page));
            return Array.isArray(data) ? data : null;
          },
          PAGE_FRESH_MS,
        ),
    );
    for (const page of rest) {
      if (page) posts.push(...page);
      else complete = false;
    }
  }

  const seen = new Set<number>();
  // Fuori anche i post reindirizzati: restano su WordPress ma non si elencano (15/12/2026).
  const unique = posts.filter(
    (p) => !eReindirizzato(blogPostPath(p.link, p.slug)) && (seen.has(p.id) ? false : (seen.add(p.id), true)),
  );

  if (!complete) incompleti.add(unique);
  return unique;
}

// ─── Autori ──────────────────────────────────────────────────────────────────
//
// L'endpoint /wp-json/wp/v2/users/ risponde 404 (hardening del blog) e `?author=<id>`
// filtra a vuoto come tutte le query per tassonomia. L'autore si ricava quindi dai post:
// ogni post porta l'id (`author`) e il nome per esteso (`yoast_head_json.author`).

export interface BlogAuthor {
  id: number;
  slug: string;
  name: string;
  postCount: number;
}

/** Slug di un nome: "Michele Angelo Petraroli" → "michele-angelo-petraroli". */
export function authorSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Gli autori che hanno almeno un post, dal piu' prolifico. */
export async function getAuthors(): Promise<BlogAuthor[]> {
  const index = await getPostIndex();
  const perId = new Map<number, { name: string; count: number }>();

  for (const p of index) {
    if (typeof p.author !== 'number') continue;
    const name = p.yoast_head_json?.author?.trim();
    const found = perId.get(p.author);
    if (found) {
      found.count += 1;
      if (!found.name && name) found.name = name;
    } else {
      perId.set(p.author, { name: name ?? '', count: 1 });
    }
  }

  return [...perId.entries()]
    .filter(([, v]) => v.name.length > 0)
    .map(([id, v]) => ({ id, slug: authorSlug(v.name), name: v.name, postCount: v.count }))
    .sort((a, b) => b.postCount - a.postCount);
}

/**
 * Autore per slug. Accetta anche le forme abbreviate con cui le vecchie URL WordPress
 * lo nominano ("michele", "michele-petraroli" per "michele-angelo-petraroli"): le parole
 * chieste devono comparire, in ordine, in quelle del nome.
 */
export async function findAuthorBySlug(slug: string): Promise<BlogAuthor | null> {
  const wanted = authorSlug(slug).split('-').filter(Boolean);
  if (wanted.length === 0) return null;

  const authors = await getAuthors();
  const exact = authors.find((a) => a.slug === wanted.join('-'));
  if (exact) return exact;

  return (
    authors.find((a) => {
      const parts = a.slug.split('-');
      let i = 0;
      for (const part of parts) if (i < wanted.length && part === wanted[i]) i += 1;
      return i === wanted.length;
    }) ?? null
  );
}

/** Post di un autore, nella lingua richiesta, gia' completi di titolo ed estratto. */
export async function getPostsByAuthor(
  authorId: number,
  locale: string,
  limit?: number,
): Promise<WpIndexPost[]> {
  const index = await getPostIndex();
  const lang = toBlogLocale(locale);
  const scelti = index
    .filter((p) => p.author === authorId && detectPostLocale(p) === lang)
    .slice(0, limit ?? undefined);
  return hydratePosts(scelti.map((p) => p.id));
}

/**
 * URL delle immagini in evidenza. Sta a parte perche' `_fields` e `_embed` insieme non
 * restituiscono `_embedded`: chi vuole le immagini chiede gli id qui, e solo per i post
 * che mostra davvero.
 */
export async function getMediaUrls(ids: number[]): Promise<Map<number, string>> {
  const map = new Map<number, string>();
  const wanted = [...new Set(ids.filter((id) => id > 0))];
  if (wanted.length === 0) return map;

  const data = await wpJson<Array<{
    id: number;
    source_url?: string;
    media_details?: { sizes?: Record<string, { source_url?: string }> };
  }>>(
    `/wp-json/wp/v2/media/?include=${wanted.join(',')}&per_page=${wanted.length}&_fields=id,source_url,media_details`,
  );
  if (!data) return map;

  for (const m of data) {
    const sizes = m.media_details?.sizes ?? {};
    const url =
      sizes.medium_large?.source_url ??
      sizes.large?.source_url ??
      sizes.medium?.source_url ??
      m.source_url;
    if (url) map.set(m.id, url);
  }
  return map;
}

/**
 * Percorso interno di un post. I permalink del blog arrivano su `geotapp.com/blog/...`
 * (e storicamente su `blog.geotapp.com/...`): chi prefissava `/blog` al pathname
 * generava `/blog/blog/...`, chi non riconosceva l'host cadeva sul solo slug, e sono
 * entrambi 404. La lingua e la data fanno parte del permalink e vanno tenute.
 */
export function blogPostPath(link: string, slug: string): string {
  try {
    const u = new URL(link);
    if (u.hostname === 'blog.geotapp.com') return `/blog${u.pathname}`;
    if (u.hostname === 'geotapp.com') return u.pathname;
  } catch { /* link malformato: si ripiega sullo slug */ }
  return `/blog/${slug}/`;
}

// ─── Categorie ───────────────────────────────────────────────────────────────

const categorySlugCache = new Map<number, string | null>();
const categoryIdCache = new Map<string, number | null>();

/**
 * Tutte le categorie, id -> slug, in una copia condivisa tra isolate.
 *
 * 24/09/2026: le query per singola categoria (`categories/?slug=...`) dal Worker non
 * rispondevano e andavano in timeout dopo 8 s, a ogni render a freddo di home e pagine
 * settore in lingua diversa dall'italiano (log del Worker: TimeoutError). Da fuori la
 * stessa query risponde in 0,04 s. L'elenco completo (128 categorie, 2 pagine) funziona
 * e costa meno: si scarica una volta e si risolve tutto qui.
 */
async function getCategoryList(): Promise<Array<{ id: number; slug: string }> | null> {
  return sharedSWR(
    'wp-categories',
    async () => {
      const out: Array<{ id: number; slug: string }> = [];
      // Ogni pagina ha la sua copia. Se una manca e non c'e' copia si torna null: un elenco
      // monco veniva conservato 6 ore e le categorie delle pagine perse risultavano inesistenti.
      for (let page = 1; page <= 5; page++) {
        const data = await sharedPiece(
          `category-page:${page}`,
          async () => {
            const d = await wpJson<Array<{ id: number; slug: string }>>(
              `/wp-json/wp/v2/categories/?per_page=100&page=${page}&_fields=id,slug`,
            );
            return Array.isArray(d) ? d : null;
          },
          PAGE_FRESH_MS,
        );
        if (!data) return null;
        out.push(...data);
        if (data.length < 100) break;
      }
      return out;
    },
    { freshMs: 6 * 60 * 60 * 1000, keep: (v) => v.length > 0 },
  );
}

async function getCategorySlug(id: number): Promise<string | null> {
  const cached = categorySlugCache.get(id);
  if (cached !== undefined) return cached;
  const list = await getCategoryList();
  const slug = list ? (list.find((c) => c.id === id)?.slug ?? null) : null;
  if (list) categorySlugCache.set(id, slug);
  return slug;
}

export async function getCategoryIdBySlug(slug: string): Promise<number | null> {
  const cached = categoryIdCache.get(slug);
  if (cached !== undefined) return cached;
  const list = await getCategoryList();
  const id = list ? (list.find((c) => c.slug === slug)?.id ?? null) : null;
  if (list) categoryIdCache.set(slug, id);
  return id;
}

/**
 * Data una categoria italiana, la sua gemella nella lingua richiesta.
 * Le categorie sono suffisse per lingua: "gestione-presenze" (IT) → "gestione-presenze-de".
 * Senza questo passaggio una pagina tedesca cercherebbe la categoria italiana e,
 * incrociata col filtro di lingua, non troverebbe mai niente.
 */
export async function localizeCategoryId(baseCategoryId: number, locale: string): Promise<number | null> {
  const lang = toBlogLocale(locale);
  if (lang === 'it') return baseCategoryId;
  const slug = await getCategorySlug(baseCategoryId);
  if (!slug) return null;
  const base = slug.replace(/-[a-z]{2}$/, '');
  return getCategoryIdBySlug(`${base}-${lang}`);
}

/** Post di quelle categorie, nella lingua richiesta, dal piu' recente. */
/**
 * Articoli che restano nel blog ma non si mostrano nelle vetrine delle pagine del sito
 * (schede «Dal blog», risorse di settore, pagina dei link). Titolo o anteprima promettono
 * esiti o controllo che la scheda claim vieta («Controllo Totale», «Zero Contestazioni»,
 * «prova legale», «certificare ogni timbratura»), o hanno un refuso in anteprima
 * («decompte»). Deciso il 30/09/2026 nel giro di correzioni del sito; si toglie uno slug
 * da qui quando l'articolo e' stato corretto sul blog.
 */
export const NON_IN_VETRINA = new Set<string>([
  'geotapp-ecosystem-2026-la-tua-tutela-totale-immaginala-ora-e-rendila-reale',
  'app-per-imprese-di-pulizie-timbratura-geolocalizzata-gdpr',
  'timbrature-gps-2026-solo-geotapp-combina-crittografia-anti-spoofing-completo',
  'gps-time-tracking-contro-buddy-punching',
  'software-gestione-presenze-cantiere-edilizia',
  'lavoro-notturno-festivo-ore',
  'elettricista-da-excel-a-timbrature-gps-margine',
  'tempo-sprecato-in-azienda-come-geotapp-timetracker-rivela-inefficienze-nascoste-da-migliaia-di-euro-al-mese',
  'impresa-di-pulizie-quanto-cambierebbe-la-tua-vita-se-ogni-intervento-fosse-finalmente-sotto-controllo',
  // Versioni inglesi degli stessi articoli (titoli: «Total Protection», «Anti-Spoofing», «Stop Buddy
  // Punching: End €20K...», «Control Every Cleaning Job», «Time Wasted...»). Aggiunte il 30/09/2026.
  'geotapp-ecosystem-2026-your-total-protection-imagine-it-now-and-make-it-real',
  'gps-stamping-2026-only-geotapp-combines-encryption-full-anti-spoofing',
  'gps-time-tracking-against-buddy-punching-how-to-really-stop-it',
  'cleaning-company-how-much-would-your-life-change-if-every-intervention-were-finally-under-control',
  'time-wasted-in-the-company-how-geotapp-timetracker-reveals-hidden-inefficiencies-of-thousands-of-euros-per-month',
  'from-excel-to-gps-how-an-electrician-saves-e12000-a-year',
  // Versioni tedesche degli stessi articoli (titoli: «Nur GeoTapp bietet vollständigen Schutz»,
  // «Buddy Punching wirklich stoppen», «Ihr Außendienst vollständig transparent», ecc.). Aggiunte il 30/09/2026.
  'geotapp-ecosystem-2026-ihr-umfassender-schutz-stellen-sie-ihn-sich-jetzt-vor-und-setzen-sie-ihn-um',
  'gps-stamping-2026-nur-geotapp-kombiniert-verschlusselung-und-vollstandiges-anti-spoofing',
  'gps-zeiterfassung-gegen-buddy-punching-wie-man-es-wirklich-stoppt',
  'reinigungsfirma-wie-sehr-wurde-sich-ihr-leben-verandern-wenn-alle-eingriffe-endlich-unter-kontrolle-waren',
  'zeitverschwendung-im-unternehmen-wie-geotapp-timetracker-versteckte-ineffizienzen-von-tausenden-von-euro-pro-monat-aufdeckt',
  'von-excel-zum-gps-wie-ein-elektriker-12-000-e-pro-jahr-einsparen-kann',
  // Versioni olandesi: titoli che promettono esiti o prova che la scheda claim vieta
  // («niet vervalsbaar», «juridische bewijskracht», «werkcertificering», «win elk geschil»).
  // Aggiunte il 30/09/2026.
  'rapport-buitendienst-niet-vervalsbaar',
  'geotapp-vs-hubstaff-2026-surveillance-vs-certificering',
  'geotapp-vs-clockify-2026-tijdregistratie-certificering',
  'fotobewijs-werkbonnen-schoonmaakbedrijven-2026',
  // Versioni francesi: titoli che promettono esiti, conformita' o prova che la scheda claim
  // vieta («certification», «infalsifiable», «valeur légale», «bloquer les litiges»,
  // «conforme», «rester en règle», «qui est sur le chantier maintenant»). Aggiunte il 30/09/2026.
  'geotapp-vs-hubstaff-2026-surveillance-vs-certification',
  'geotapp-vs-clockify-2026-comparaison-pointage-certification',
  'rapport-intervention-infalsifiable',
  'rapport-intervention-non-falsifiable',
  'prouver-travail-execute-client',
  'contestation-client-nettoyage-non-realise',
  'obligation-preuve-service-nettoyage-logiciel',
  'suivi-temps-equipe-mobile-rgpd',
  'tracking-gps-agents-securite-rgpd',
  'avis-confidentialite-gps-salaries-automatique-geotapp-flow',
  'rapport-numerique-electricien',
  'application-tracking-equipe-mobile-france',
  'application-presence-chantier-gps',
  // Versiones en espanol: titulos o extractos que prometen cumplimiento o conformidad («conforme a la LOPDGDD»,
  // «cumplimiento RD 8/2019», «así cumples»), «certificación», «GPS verificado», «registro blindado»,
  // «quién está dentro ahora mismo» o evitar sanciones, que la scheda claim vieta. Aggiunte il 01/10/2026.
  'geotapp-vs-hubstaff-2026-vigilancia-vs-certificacion',
  'geotapp-vs-clockify-2026-comparacion-tiempo-certificacion',
  'informacion-geolocalizacion-fichaje-gps-empleados',
  'modelo-informacion-gps-empleados',
  'geolocalizacion-empleados-informacion-rgpd-2026',
  'geolocalizacion-empleados-lopdgdd-2026-evitar-sanciones-aepd',
  'gdpr-geolocalizacion-trabajadores-espana-2026',
  'software-gestion-guardias-seguridad-espana-2026',
  'fichaje-gps-construccion-espana-2026-estatuto-lopdgdd',
  'app-control-empleados-limpieza-espana-2026-guia',
  'como-reducir-disputas-clientes-empresa-limpieza-2026',
  'app-fichaje-gps-trabajadores-campo-2026',
  'software-empresa-limpieza-2026-guia',
  'app-geolocalizacion-instaladores-2026-guia',
  'app-geolocalizacion-instaladores-2026',
  'registro-jornada-temporeros-verano',
  'agosto-obra-presencia-seguridad',
  'sanciones-control-laboral-europa-lecciones',
  // Versoes em portugues: titulo ou extrato que prometem conformidade («conforme o RGPD e a CNPD», «conforme a Lei 58/2019»,
  // «App GPS conforme o Codigo do Trabalho»), «alertas em tempo real» ou funcoes que o GeoTapp nao tem (dispatching, geocercas)
  // e que a scheda claim veta. Aggiunte il 01/10/2026.
  'novidades-geotapp-verao-2026',
  'modelo-informacao-gps-trabalhadores',
  'geolocalizacao-trabalhadores-informacao-rgpd-2026',
  'app-fichagem-construcao-portugal-2026',
  'software-gestao-equipas-terreno-portugal-2026',
  'agosto-obra-presenca-seguranca',
  // Altri due in portoghese verificati sul corpo: «RGPD-conforme ... geocercas ... cumpre a CNPD», «evitam coimas»
  // (funzioni e promesse di conformita' che GeoTapp non ha) e «DPIA template», «log de acessos imutavel». Aggiunte il 01/10/2026.
  'app-geolocalizacao-empregados-limpeza-portugal-2026',
  'geolocalizacao-funcionarios-rgpd-portugal-2026',
  // Versioni in danese: titolo o estratto o corpo che promettono conformita' («opfylder Arbejdsmiljøloven og GDPR», «klar til Datatilsynet»,
  // «blive compliant»), «ingen binding» (c'e' un minimo di 12 mesi), sapere «i realtid» chi e' sul posto, geofence (funzione che GeoTapp non ha),
  // funzioni del portale clienti non verificate, oppure estratto scritto senza æ ø å («paa», «taeller»). Aggiunte il 01/10/2026.
  'byggepladsrapport-app-2026-arbejdsmiljolov-gdpr-danmark',
  'gps-firmabiler-hvad-er-lovligt',
  'august-halvt-hold-hvem-er-paa-pladsen',
  'stemple-ind-med-gps-ikke-overvaagning',
  'faktura-beviser-ikke-udfoert-arbejde-tvister-2026',
  'geotapp-nyheder-sommer-2026',
  'gps-sporing-medarbejdere-oplysning-skabelon-2026',
  'medarbejderdata-hvad-loven-tillader',
  // Versioni in svedese: titolo o estratto che promettono conformita' («uppfyller GDPR»), corpo che presenta come funzione di GeoTapp
  // il geofencing/geofence (che non esiste) o il tracciamento «i realtid», «ingen bindningstid» (c'e' un minimo di 12 mesi),
  // «GDPR-säker», certificazioni SBSC, NFC; oppure titolo/estratto scritto senza å ä ö («stampla», «overvakning», «Bestaellaren»).
  // Aggiunte il 01/10/2026 (da correggere sul blog, poi togliere da qui).
  'programvara-sakerhetsvakter-bevakning-sverige-2026',
  'geofencing-stadforetag-tvister',
  'id06-digital-personalliggare',
  'skarpta-id06-krav-2026',
  'kollektivavtal-stad-overtid-deltid',
  'oannonserade-kontroller-skatteverket',
  'gps-sparning-anstallda-imy',
  'installationsavtalet-2025-2027',
  'fusk-byggbranschen-byggnads-rapport',
  'underentreprenorer-bygget-timmar',
  'personalliggare-2026-nya-branscher',
  'elektronisk-personalliggare-skatteverket-2026',
  'almega-stad-tidrapportering-2026',
  'id06-byggnads-narvarokontroll-2026',
  'arbetstidslagen-13-dygnsvila-2026',
  'omstart-i-september-ordna-narvaron',
  'tidrapportering-och-gdpr',
  'overtid-dokumentera-granserna',
  'stampla-in-med-gps-inte-overvakning',
  'faktura-bevisar-inte-utfort-arbete-tvister-2026',
  // Versioni in norvegese (bokmal): titolo, estratto o corpo che presentano come funzione di GeoTapp il geofencing/geofence (che non esiste),
  // il «sanntid» (tracciamento o panoramica in tempo reale), «ingen bindingstid» (c'e' un minimo di 12 mesi), «GDPR-klar», la conformita'
  // a leggi (arbeidsmiljoloven, personopplysningsloven), moduli e integrazioni non verificati (HMS-kort, API/dashboard del coordinatore,
  // avvisi automatici, modelli di drøfting), QR-code/PIN per ogni persona; oppure testo scritto senza æ ø å («aerlig», «overvaaking»,
  // «drofting», «pa»). Verificati sul corpo il 01/10/2026 (da correggere sul blog, poi togliere da qui).
  'stemple-inn-med-gps-ikke-overvaaking',
  'geotapp-mot-clockify-feltteam',
  'omkledningstid-som-arbeidstid',
  'facsimile-gps-personvernerklaering-ansatte',
  'august-hvem-er-pa-byggeplassen-tilstedevaerelse',
  'elektronisk-oversiktsliste-byggeplass',
  'geofencing-eller-bevegelsesprofil',
  'byggherreforskriften-sha-plan',
  'forberede-a-krim-kontroll',
  'minstelonn-bygg-2026',
  'hms-kort-godstransport-2026',
  'renholdsregisteret-godkjenning-timer',
  'gps-sporing-firmabiler-personvern',
  'gdpr-byggeplass-tidsregistrering-norge-2026',
  'sha-plan-byggherreforskriften-2026',
  'allmenngjoringsloven-minstelonn-audit-2026',
  'renholdsforskriften-godkjenningsmerke-2026',
  'hms-kort-byggekort-byggeplass-2026',
  'hms-forskriften-arbeidstidskontroll-2026',
  'arbeidsmiljoloven-9-3-kontrolltiltak-2026',
  'personopplysningsloven-31-overvaking-2026',
  'sikkerhetsklarering-feltlogging-kritisk-infrastruktur-2026',
]);

export function filterPosts<T extends WpIndexEntry>(
  posts: T[],
  categoryIds: number[],
  locale: string,
  limit?: number,
): T[] {
  const lang = toBlogLocale(locale);
  const wanted = new Set(categoryIds);
  const out = posts.filter(
    (p) =>
      detectPostLocale(p) === lang &&
      !NON_IN_VETRINA.has(p.slug) &&
      (wanted.size === 0 || (p.categories ?? []).some((id) => wanted.has(id))),
  );
  return typeof limit === 'number' ? out.slice(0, limit) : out;
}

/**
 * Scorciatoia per i consumatori: categoria italiana + lingua della pagina → articoli.
 * Restituisce [] se in quella lingua la categoria non esiste o non ha post.
 */
export async function getPostsInCategory(
  baseCategoryId: number,
  locale: string,
  limit?: number,
): Promise<WpIndexPost[]> {
  const [categoryId, index] = await Promise.all([
    localizeCategoryId(baseCategoryId, locale),
    getPostIndex(),
  ]);
  if (categoryId === null) return [];
  const scelti = filterPosts(index, [categoryId], locale, limit);
  return hydratePosts(scelti.map((p) => p.id));
}

/**
 * Gli ultimi articoli pubblicati nella lingua della pagina, di qualsiasi categoria.
 * La home li usa cosi' mostra sempre il pezzo piu' recente di quella lingua (18/10/2026:
 * con la sola categoria 54 la home italiana era ferma al 17 giugno).
 */
export async function getLatestPosts(locale: string, limit?: number): Promise<WpIndexPost[]> {
  const index = await getPostIndex();
  const scelti = filterPosts(index, [], locale, limit);
  return hydratePosts(scelti.map((p) => p.id));
}

/** Scarica titolo, estratto e immagine dei soli post scelti, nell'ordine dato. */
export async function hydratePosts(ids: number[]): Promise<WpIndexPost[]> {
  if (ids.length === 0) return [];

  // WP rifiuta per_page oltre 100 con un 400: chiedere piu' post in un colpo solo non
  // dava una lista tagliata, dava zero post. La pagina autore ci era finita dentro.
  const blocchi: number[][] = [];
  for (let i = 0; i < ids.length; i += PER_PAGE) blocchi.push(ids.slice(i, i + PER_PAGE));

  const risposte = await Promise.all(
    blocchi.map((blocco) =>
      wpJson<WpIndexPost[]>(
        `/wp-json/wp/v2/posts/?include=${blocco.join(',')}&per_page=${blocco.length}&_fields=${POST_FIELDS}`,
      ),
    ),
  );

  const byId = new Map<number, WpIndexPost>();
  for (const data of risposte) {
    if (!data) continue;
    for (const p of data) byId.set(p.id, p);
  }
  return ids.map((id) => byId.get(id)).filter((p): p is WpIndexPost => Boolean(p));
}
