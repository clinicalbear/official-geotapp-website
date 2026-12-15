import { tagliaAParola } from '@/lib/taglia-testo';
import type { Metadata } from 'next';

import { getDictionary } from '@/lib/i18n/dictionaries';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';
import type { AppLocale } from '@/lib/i18n/config';
import BlogClient, { type Post } from './BlogClient';
import { JsonLd } from '@/components/seo/JsonLd';
import { detectPostLocale } from '@/lib/blog-locale';
import { mapLimit, sharedPeek, sharedSWR } from '@/lib/shared-swr';
import { eReindirizzato } from '@/lib/blog-redirect';
import { aggiornaElencoWebp, wpImmagine } from '@/lib/wp-webp';
import { applyRegionalMeta } from '@/content/regional-pages';

const WP = 'https://blog.geotapp.com';
const HEADERS = { host: 'blog.geotapp.com', 'x-geotapp-proxy': '1', 'x-forwarded-proto': 'https' };
// 8 s timeout per le fetch WP, evita che il build SSG si blocchi se il server è lento.
// cache: 'no-store' previene il deadlock Next.js 16 tra next.revalidate e AbortSignal:
// con next.revalidate i worker deduplicano il fetch e il signal non si propaga, bloccando il build.
function wpFetch(url: string): Promise<Response> {
  return fetch(url, { headers: HEADERS, cache: 'no-store', signal: AbortSignal.timeout(8000) });
}

// Fetch critico (prima pagina): 3 tentativi con backoff, lancia se tutti falliscono.
// Un singolo hiccup di WP non deve tradursi in una pagina blog vuota servita con HTTP 200,
// ma nemmeno in un 500 visibile: il backoff assorbe i blip brevi anche su isolate "freddi"
// (cache in-memory vuota), che sono l'unico caso in cui oggi si arriva al throw.
async function wpFetchOrThrow(url: string, tries = 3): Promise<Response> {
  let lastErr: unknown = null;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await wpFetch(url);
      if (r.ok) return r;
      lastErr = new Error(`WP responded ${r.status}`);
    } catch (e) {
      lastErr = e;
    }
    if (i < tries - 1) await new Promise((res) => setTimeout(res, 250 * (i + 1)));
  }
  throw lastErr ?? new Error('WP fetch failed');
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#8216;/g, '\u2018')
    .replace(/&#8217;/g, '\u2019').replace(/&#8220;/g, '\u201C')
    .replace(/&#8221;/g, '\u201D').replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .trim();
}

function normalizeUrl(link: string, slug: string): string {
  try {
    const p = new URL(link);
    if (p.hostname === 'blog.geotapp.com') return `/blog${p.pathname}`;
    if (p.hostname === 'geotapp.com') return p.pathname;
  } catch { /* fallback */ }
  return `/blog/${slug}/`;
}

async function fetchAllPosts(): Promise<{ id: number; slug: string; title: any; excerpt: any; date: string; link: string; featured_media: number; categories: number[]; class_list?: string[]; content?: any }[]> {
  // class_list carries the language-suffixed category used by detectPostLocale.
  // Senza `content`: il testo intero dei 1285 articoli erano ~14 MB a ogni render a freddo,
  // solo per il tempo di lettura. Ora quello arriva da readingTimes() in background.
  const FIELDS = 'id,slug,title,excerpt,date,link,featured_media,categories,class_list';
  // Lancia su fallimento (rete/non-200): distingue "WP irraggiungibile" da "WP ok ma 0 post".
  const first = await wpFetchOrThrow(
    `${WP}/wp-json/wp/v2/posts/?per_page=100&page=1&_fields=${FIELDS}&status=publish`,
  );
  const totalPages = parseInt(first.headers.get('x-wp-totalpages') ?? '1', 10);
  const firstData = await first.json();

  const rest = totalPages > 1
    ? await mapLimit(
        Array.from({ length: totalPages - 1 }, (_, i) => i + 2),
        3,
        (page) =>
          wpFetch(`${WP}/wp-json/wp/v2/posts/?per_page=100&page=${page}&_fields=${FIELDS}&status=publish`)
            .then((r) => r.ok ? r.json() : [])
            .catch(() => [])
      )
    : [];

  return [firstData, ...rest].flat().filter(Boolean);
}

async function fetchCategoryMap(locale: string): Promise<Map<number, { slug: string; name: string }>> {
  try {
    const r = await wpFetch(`${WP}/wp-json/wp/v2/categories?per_page=100&hide_empty=true&_fields=id,slug,name,count`);
    if (!r.ok) return new Map();
    const data: Array<{ id: number; slug: string; name: string; count: number }> = await r.json();
    // Keep only categories relevant to the current locale:
    // IT → slugs without a language suffix (e.g. "gestione-presenze")
    // Other locales → slugs ending in "-{locale}" (e.g. "gestione-presenze-en")
    const OTHER_LANGS = ['en','de','fr','es','pt','da','sv','nb','nl','ru'];
    const map = new Map<number, { slug: string; name: string }>();
    for (const cat of data) {
      const hasLangSuffix = OTHER_LANGS.some((l) => cat.slug.endsWith(`-${l}`));
      if (locale === 'it') {
        if (!hasLangSuffix) map.set(cat.id, { slug: cat.slug, name: cat.name });
      } else {
        if (cat.slug.endsWith(`-${locale}`)) map.set(cat.id, { slug: cat.slug, name: cat.name });
      }
    }
    return map;
  } catch {
    return new Map();
  }
}

async function fetchMediaMap(ids: number[]): Promise<Map<number, string>> {
  if (ids.length === 0) return new Map();
  // WP caps per_page at 100; batch into chunks of 100
  const chunks: number[][] = [];
  for (let i = 0; i < ids.length; i += 100) chunks.push(ids.slice(i, i + 100));
  try {
    const results = await Promise.all(chunks.map((chunk) =>
      wpFetch(`${WP}/wp-json/wp/v2/media?include=${chunk.join(',')}&per_page=100&_fields=id,source_url,media_details`)
        .then((r) => r.ok ? r.json() : [])
        .catch(() => [])
    ));
    const data: any[] = results.flat();
    const map = new Map<number, string>();
    for (const m of data) {
      const sizes = m.media_details?.sizes ?? {};
      const url = wpImmagine((sizes.medium_large ?? sizes.large ?? sizes.medium ?? sizes.full)?.source_url ?? m.source_url);
      if (url) map.set(m.id, url);
    }
    return map;
  } catch {
    return new Map();
  }
}


/**
 * Minuti di lettura per id, calcolati dal testo intero ma FUORI dalla richiesta: la prima
 * volta la pagina esce senza minuti e la mappa si prepara dopo la risposta (shared-swr).
 */
async function readingTimes(): Promise<Record<number, number> | null> {
  return sharedPeek<Record<number, number>>(
    'blog-reading-times',
    async () => {
      const first = await wpFetch(`${WP}/wp-json/wp/v2/posts/?per_page=100&page=1&_fields=id,content&status=publish`);
      if (!first.ok) return null;
      const totalPages = parseInt(first.headers.get('x-wp-totalpages') ?? '1', 10);
      const pages: Array<Array<{ id: number; content?: { rendered?: string } }>> = [await first.json()];
      const rest = await mapLimit(
        Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => i + 2),
        2,
        (page) =>
          wpFetch(`${WP}/wp-json/wp/v2/posts/?per_page=100&page=${page}&_fields=id,content&status=publish`)
            .then((r) => (r.ok ? r.json() : []))
            .catch(() => []),
      );
      pages.push(...rest);
      const out: Record<number, number> = {};
      for (const p of pages.flat()) {
        const words = stripHtml(p.content?.rendered ?? '').trim().split(/\s+/).filter(Boolean).length;
        out[p.id] = Math.max(1, Math.ceil(words / 200));
      }
      return out;
    },
    { freshMs: 6 * 60 * 60 * 1000, keep: (v) => Object.keys(v).length > 0 },
  );
}

async function buildPostList(all: Awaited<ReturnType<typeof fetchAllPosts>>, locale: string): Promise<Post[]> {
  const catMap = await fetchCategoryMap(locale);
  // I post uniti ad altri restano pubblicati su WordPress: qui non si elencano (15/12/2026).
  const filtered = all.filter((p) => detectPostLocale(p) === locale && !eReindirizzato(normalizeUrl(p.link, p.slug)));
  if (filtered.length === 0) return [];
  const mediaIds = [...new Set(filtered.map((p) => p.featured_media).filter((id) => id > 0))];
  const [mediaMap, minutes] = await Promise.all([fetchMediaMap(mediaIds), readingTimes()]);

  return filtered.map((p) => {
    const readingTime = minutes?.[p.id] ?? 0;
    const cats = (p.categories ?? [])
      .map((id: number) => catMap.get(id))
      .filter(Boolean) as Array<{ slug: string; name: string }>;

    return {
      id: p.id,
      slug: p.slug,
      title: stripHtml(p.title?.rendered ?? ''),
      excerpt: tagliaAParola(stripHtml(p.excerpt?.rendered ?? ''), 160),
      date: p.date,
      url: normalizeUrl(p.link, p.slug),
      image: mediaMap.get(p.featured_media) ?? null,
      categories: cats,
      readingTime,
    };
  });
}

// Cache della lista post per locale, persistente tra richieste nello stesso isolate Worker.
// Due scopi SEO:
//  - TTL fresco: entro CACHE_TTL_MS serviamo dalla cache senza colpire WP (veloce per i crawler,
//    meno carico sul backend).
//  - stale-on-error: se WP fallisce, serviamo l'ultima lista buona invece di una pagina vuota.
// Se WP fallisce e non c'e' cache disponibile, rilanciamo -> HTTP 500 (mai un 200 "blog vuoto",
// che Google interpreterebbe come soft-404 / thin content e potrebbe deindicizzare l'hub).
const POST_CACHE = new Map<string, { posts: Post[]; ts: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

// Cache CONDIVISA tra isolate (Cloudflare Cache API). L'unico caso in cui oggi si arriva al 500 è
// un isolate "freddo" (POST_CACHE in-memory vuota) che becca un blip di WP: niente stale da servire.
// La Cache API persiste tra isolate dello stesso colo, quindi anche un isolate freddo legge l'ultima
// lista buona invece di lanciare. Best-effort e guardata: se il runtime non espone `caches`, no-op.
const SHARED_KEY = (locale: string) => new Request(`https://geotapp.com/__blog-stale/${locale}`);

async function readSharedPosts(locale: string): Promise<Post[] | null> {
  try {
    const cs = (globalThis as any).caches;
    if (!cs?.default) return null;
    const hit = await cs.default.match(SHARED_KEY(locale));
    if (!hit) return null;
    return (await hit.json()) as Post[];
  } catch {
    return null;
  }
}

async function fetchPosts(locale: string): Promise<Post[]> {
  const cached = POST_CACHE.get(locale);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.posts;
  // Copia condivisa tra isolate con rinfresco in background (shared-swr.ts). Prima un
  // isolate freddo riscaricava da WP i 1285 articoli completi: 18 secondi al cliente.
  // Se WP fallisce e non esiste nessuna copia, loadPosts lancia -> 500 come prima
  // (mai un 200 "blog vuoto", che Google leggerebbe come soft-404).
  try {
    const posts = await sharedSWR(`blog-index:${locale}`, () => loadPosts(locale), {
      freshMs: 30 * 60 * 1000,
      keep: (v) => v.length > 0,
    });
    if (posts && posts.length > 0) {
      POST_CACHE.set(locale, { posts, ts: Date.now() });
    }
    return posts ?? [];
  } catch {
    if (cached) return cached.posts;
    const shared = await readSharedPosts(locale);
    if (shared && shared.length > 0) return shared;
    throw new Error('Blog temporarily unavailable');
  }
}

async function loadPosts(locale: string): Promise<Post[]> {
  const all = await fetchAllPosts();
  let posts = await buildPostList(all, locale);
  // Fallback to English if no posts exist for this locale
  if (posts.length === 0 && locale !== 'en') {
    posts = await buildPostList(all, 'en');
  }
  // WP ha risposto ma non risultano post: empty-state legittimo, HTTP 200.
  return posts;
}

export { generateStaticParams };

// Fetch real posts from WP at request time - Cloudflare Worker renders on demand.
// force-dynamic skips SSG for this route so the build doesn't hang on WP API calls.
export const dynamic = 'force-dynamic';

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const b = getDictionary(locale as AppLocale).blog;
  return {
    title: { absolute: b.meta_title },
    description: b.meta_desc,
    alternates: buildLocaleAlternates(locale, '/blog/'),
    openGraph: {
      url: buildCanonicalUrl(locale, '/blog/'),
      type: 'website',
      title: b.meta_title,
      description: b.meta_desc,
      images: [{ url: '/og-default.png', width: 1200, height: 630, alt: b.meta_title }],
    },
  };
}

// Structured data Blog + BlogPosting: rende esplicito alle macchine (Google, e soprattutto i
// motori AI che prendono un solo snapshot e non eseguono bene il JS) che questo hub e' un blog
// con questi articoli. Emesso SOLO se ci sono post: un blogPost[] vuoto segnalerebbe "blog vuoto".
function buildBlogJsonLd(locale: string, posts: Post[]): Record<string, unknown> | null {
  if (posts.length === 0) return null;
  const dict = getDictionary(locale as AppLocale).blog;
  const hubUrl = `https://geotapp.com/${locale}/blog/`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${hubUrl}#blog`,
    url: hubUrl,
    name: dict.meta_title,
    description: dict.meta_desc,
    inLanguage: locale,
    publisher: { '@type': 'Organization', name: 'GeoTapp', url: 'https://geotapp.com/' },
    blogPost: posts.slice(0, 50).map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: `https://geotapp.com${p.url}`,
      datePublished: p.date,
      inLanguage: locale,
      ...(p.image ? { image: p.image } : {}),
    })),
  };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  await aggiornaElencoWebp();
  const { locale } = await params;
  const posts = await fetchPosts(locale);
  const blogLd = buildBlogJsonLd(locale, posts);
  return (
    <>
      {blogLd && <JsonLd data={blogLd} />}
      <BlogClient locale={locale as AppLocale} posts={posts} />
    </>
  );
}


// Title e description per mercato nelle varianti inglesi (audit SEO 01/12/2026).
export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
