import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import ArticleHero from '@/components/blog/ArticleHero';
import ArticleContent from '@/components/blog/ArticleContent';
import ArticleDisclaimer from '@/components/blog/ArticleDisclaimer';
import FeaturedIn from '@/components/FeaturedIn';
import { featuredLabel } from '@/lib/press/labels';
import ArticleSidebar, { ArticleAside, ArticleAuthor } from '@/components/blog/ArticleSidebar';
import PromoArticolo from '@/components/blog/PromoArticolo';
import { promoFine2026Attiva } from '@/lib/promo-fine-2026';
import BlogTrialTrack from '@/components/blog/BlogTrialTrack';
import { V8Js } from '@/components/v8/V8Js';
import ArticleFooter from '@/components/blog/ArticleFooter';
import BackToTop from '@/components/blog/BackToTop';
import NewsletterInline from '@/components/blog/NewsletterInline';
import SurveyInline from '@/components/blog/SurveyInline';
import LeadMagnetInline from '@/components/blog/LeadMagnetInline';
import Comments, { type CommentItem } from '@/components/blog/Comments';
import { detectPostLocale } from '@/lib/blog-locale';
import { isSuspendedLocale } from '@/lib/i18n/config';
import { canonicalBlogPath, requestedBlogPath } from '@/lib/blog-canonical';
import { sanitizeWpHtml } from '@/lib/sanitize-wp';
import { aggiungiAltAlContenuto, altNellaLingua } from '@/lib/wp-alt';
import { tagliaAParola } from '@/lib/taglia-testo';
import { blogFaqJsonLd, extractBlogFaq } from '@/lib/blog-faq';
import { aggiornaElencoWebp, wpImmagine } from '@/lib/wp-webp';
import { fontiInElenco } from '@/lib/blog-fonti';
import { inserisciLinkTema, risolviLinkReindirizzati, slugCorrelati } from '@/lib/blog-temi';
import { inserisciLinkSettore } from '@/lib/blog-settore';
import { eReindirizzato } from '@/lib/blog-redirect';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';

export const dynamic = 'force-dynamic';

const WP = 'https://blog.geotapp.com';
const HEADERS = { host: 'blog.geotapp.com', 'x-geotapp-proxy': '1', 'x-forwarded-proto': 'https' };

function wpFetch(url: string): Promise<Response> {
  return fetch(url, { headers: HEADERS, cache: 'no-store', signal: AbortSignal.timeout(10000) });
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#8216;/g, '\u2018')
    .replace(/&#8217;/g, '\u2019').replace(/&#8220;/g, '\u201C')
    .replace(/&#8221;/g, '\u201D').replace(/&nbsp;/g, ' ')
    .trim();
}

function extractHeadings(html: string): Array<{ id: string; text: string; level: number }> {
  // L'id si legge dall'attributo che addHeadingIds ha messo sul titolo. Prima la regex
  // mangiava l'attributo col primo [^>]* e l'id veniva ricalcolato dal testo gia' ripulito
  // dalle entita': diverso da quello del titolo, e nella colonna di sinistra quelle voci
  // non si accendevano mai (titoli con apostrofi, accenti, greco).
  const regex = /<h([23])([^>]*)>(.*?)<\/h[23]>/gi;
  const headings: Array<{ id: string; text: string; level: number }> = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    const level = parseInt(match[1]);
    // stripHtml e non solo il taglio dei tag: il titolo di sezione arriva da WP con le
    // entita' (&#8217; per l'apostrofo), e React poi ne ri-scappa la & , quindi
    // nell'indice si leggeva "l&#8217;accordo". Si vedeva solo sui titoli con apostrofo.
    const text = stripHtml(match[3]);
    const id = (match[2].match(/\bid="([^"]*)"/) || [])[1];
    if (id) headings.push({ id, text, level });
  }
  return headings;
}

function addHeadingIds(html: string): string {
  const usati = new Set<string>();
  for (const m of html.matchAll(/<h[23][^>]*\bid="([^"]*)"/gi)) usati.add(m[1]);
  return html.replace(/<h([23])([^>]*)>(.*?)<\/h[23]>/gi, (match, level, attrs, text) => {
    if (/\bid=/.test(attrs)) return match;
    const grezzo = text.replace(/<[^>]*>/g, '').trim();
    // Stesso id di sempre per i titoli latini (i link con # gia' in giro restano validi);
    // i titoli greci uscivano vuoti o tutti uguali: per quelli si tengono le lettere.
    let id = grezzo.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (id.replace(/[0-9-]/g, '').length < 3) {
      id = stripHtml(grezzo).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'sezione';
    }
    let unico = id;
    for (let n = 2; usati.has(unico); n++) unico = `${id}-${n}`;
    usati.add(unico);
    return `<h${level}${attrs} id="${unico}">${text}</h${level}>`;
  });
}

function parseSlug(slugSegments: string[]): { locale: string; articleSlug: string } {
  const first = slugSegments[0];
  const isLangCode = /^[a-z]{2}$/.test(first) && first !== 'it';
  const locale = isLangCode ? first : 'it';
  const articleSlug = slugSegments[slugSegments.length - 1];
  return { locale, articleSlug };
}

interface WPPost {
  id: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  excerpt: { rendered: string };
  date: string;
  modified: string;
  link: string;
  class_list?: string[];
  featured_media: number;
  categories: number[];
  meta?: { yoast_wpseo_title?: string; yoast_wpseo_metadesc?: string };
  // Mappa lingua => permalink delle traduzioni Polylang (include il post stesso).
  // Esposta dal mu-plugin gt-rest-translations.php sul WordPress.
  gt_translations?: Record<string, string>;
  // Yoast espone i metadati QUI (i campi `_yoast_wpseo_*` sono protetti e non
  // arrivano in `meta` sulla REST pubblica). E' questa la fonte vera dello snippet.
  yoast_head_json?: { title?: string; description?: string };
  _embedded?: {
    'wp:featuredmedia'?: Array<{ id?: number; source_url: string; alt_text?: string; media_details?: { sizes?: Record<string, { source_url: string }> } }>;
    'wp:term'?: Array<Array<{ id: number; slug: string; name: string }>>;
  };
}

// WordPress non raggiungibile: la pagina deve rispondere 5xx, non 404.
class WpUnavailable extends Error {}

async function fetchPost(articleSlug: string, requestedLocale?: string): Promise<WPPost | null> {
  const url = `${WP}/wp-json/wp/v2/posts/?slug=${encodeURIComponent(articleSlug)}&_embed=wp:featuredmedia,wp:term`;
  // 3 tentativi con backoff: un blip transitorio di WP non deve trasformare un post ESISTENTE
  // in un 404 (rischio deindicizzazione).
  //
  // 🔴 05/10/2026: prima, finiti i tentativi, si tornava null e la pagina dava 404. Misurato
  // dal vivo con lo user agent di Googlebot: 6 articoli vivi su 40 rispondevano 404 alla
  // prima richiesta e 200 a quella dopo, e il report GSC aveva articoli vivi fra i 404 e i
  // 5xx. Ora: WP irraggiungibile = eccezione = 5xx, che Google ritenta invece di togliere la
  // pagina; lista vuota = si richiede una seconda volta prima di dire che lo slug non esiste.
  let emptyAnswers = 0;
  let lastProblem = '';
  for (let i = 0; i < 3; i++) {
    try {
      const res = await wpFetch(url);
      if (res.ok) {
        const posts: WPPost[] = await res.json();
        if (posts.length === 0) {
          emptyAnswers += 1;
          if (emptyAnswers >= 2) return null; // detto due volte: lo slug non esiste
          lastProblem = 'lista vuota';
        } else {
          // Polylang permette lo stesso slug in lingue diverse: se la query ne ritorna
          // più d'uno, scegli quello che corrisponde alla lingua dell'URL richiesto.
          if (posts.length > 1 && requestedLocale) {
            const match = posts.find((p) => detectPostLocale(p) === requestedLocale);
            if (match) return match;
          }
          return posts[0];
        }
      } else {
        lastProblem = `HTTP ${res.status}`; // 5xx / 403 / 429 del WP: ritenta
      }
    } catch (err) {
      lastProblem = err instanceof Error ? err.name + ' ' + err.message : String(err); // rete / timeout
    }
    if (i < 2) await new Promise((r) => setTimeout(r, 250 * (i + 1)));
  }
  if (emptyAnswers > 0 && lastProblem === 'lista vuota') return null;
  console.error(`[blog] WP non risponde per lo slug "${articleSlug}": ${lastProblem}`);
  throw new WpUnavailable(`WP non risponde per ${articleSlug}`);
}

function resolvePostData(post: WPPost, locale: string) {
  const title = stripHtml(post.title.rendered);
  // Allowlist-sanitize il contenuto WP prima del render (difesa in profondità
  // contro XSS da WordPress compromesso, vedi src/lib/sanitize-wp.ts).
  const content = sanitizeWpHtml(post.content.rendered);
  const excerpt = tagliaAParola(stripHtml(post.excerpt.rendered), 160);
  const date = post.date;

  const media = post._embedded?.['wp:featuredmedia']?.[0];
  const sizes = media?.media_details?.sizes ?? {};
  const featuredImage = wpImmagine(sizes.large?.source_url ?? sizes.medium_large?.source_url ?? sizes.medium?.source_url ?? media?.source_url ?? null);
  // srcset della copertina (01/12/2026, audit SEO: LCP mobile 5,2 s): il telefono
  // prende la 768 (WebP da ~30-60 KB), il desktop la 1024. Solo se ci sono tutte e due.
  const featuredSrcSet =
    sizes.medium_large?.source_url && sizes.large?.source_url
      ? `${wpImmagine(sizes.medium_large.source_url)} 768w, ${wpImmagine(sizes.large.source_url)} 1024w`
      : null;

  const categories = post._embedded?.['wp:term']?.[0]?.map((t) => ({ id: t.id, slug: t.slug, name: t.name })) ?? [];

  // 🔴 I metadati Yoast NON arrivano in `post.meta` (WP non espone i campi protetti
  // `_yoast_wpseo_*` nella REST pubblica): quel ramo era sempre undefined, quindi il blog
  // serviva da sempre il TITOLO DEL POST e l'EXCERPT, ignorando ogni title/metadesc curato
  // in Yoast. Scoperto 14/07/2026 (CTR guida GDPR fermo all'1%: non stavamo servendo lo
  // snippet che credevamo). I valori veri stanno in `yoast_head_json`, che WP espone.
  //
  // Il title di Yoast include il suffisso del template (" - GeoTapp"): lo togliamo, cosi'
  // i 900 titoli esistenti restano identici a oggi e cambia SOLO chi ha un title custom.
  const yoastRawTitle = post.yoast_head_json?.title?.replace(/\s*[-–|]\s*GeoTapp\s*$/i, '').trim();
  const yoastTitle = yoastRawTitle || post.meta?.yoast_wpseo_title || title;
  const yoastDesc = post.yoast_head_json?.description || post.meta?.yoast_wpseo_metadesc || excerpt;

  const contentText = stripHtml(content);
  const wordCount = contentText.trim() ? contentText.trim().split(/\s+/).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  const contentWithIds = addHeadingIds(content);
  const headings = extractHeadings(contentWithIds);

  const modified = post.modified;
  const categoryIds = post.categories ?? [];

  // Alt della copertina: quello della scheda media di WordPress, altrimenti il titolo.
  const featuredAlt = (media?.id ? altNellaLingua(media.id, (media?.alt_text ?? '').trim(), locale) : (media?.alt_text ?? '').trim()) || title;

  return { title, content: contentWithIds, excerpt, date, modified, featuredImage, featuredAlt, featuredSrcSet, categories, categoryIds, yoastTitle, yoastDesc, readingTime, headings, locale };
}

function normalizeUrl(link: string, slug: string): string {
  try {
    const p = new URL(link);
    if (p.hostname === 'blog.geotapp.com') return `/blog${p.pathname}`;
    if (p.hostname === 'geotapp.com') return p.pathname;
  } catch { /* fallback */ }
  return `/blog/${slug}/`;
}

const STORIA: Record<string, string> = { it: 'La nostra storia', en: 'Our story', de: 'Unsere Geschichte', fr: 'Notre histoire', es: 'Nuestra historia', pt: 'A nossa história', nl: 'Ons verhaal', da: 'Vores historie', sv: 'Vår historia', nb: 'Vår historie', el: 'Η ιστορία μας' };

/** Ruolo e una frase di esperienza dalla bio vera di /chi-siamo/, nella lingua del post. */
function autoreBreve(locale: string) {
  try {
    const f = (getDictionary(locale as AppLocale) as any)?.chi_siamo?.founder;
    if (!f?.bio || !f?.role) return undefined;
    const frasi = String(f.bio).split(/(?<=[.!?])\s+/);
    return {
      ruolo: String(f.role),
      frase: frasi[1] ?? frasi[0],
      chiSiamoHref: localizePath('/chi-siamo/', locale as AppLocale),
      chiSiamoLabel: STORIA[locale] ?? STORIA.en,
    };
  } catch {
    return undefined;
  }
}

const VEDI_PREZZI: Record<string, string> = { it: 'Guarda i prezzi', en: 'See the prices', de: 'Preise ansehen', fr: 'Voir les tarifs', es: 'Ver los precios', pt: 'Ver os preços', nl: 'Bekijk de tarieven', da: 'Se priserne', sv: 'Se priserna', nb: 'Se prisene', el: 'Δες τις τιμές' };

/** La promo in corso accanto all'articolo, coi testi della pagina prezzi nella lingua del post. */
function promoArticolo(locale: string) {
  const pulsante = VEDI_PREZZI[locale];
  if (!pulsante || !promoFine2026Attiva()) return null;
  const t = getDictionary(locale as AppLocale).pricing?.promo_fine_2026;
  if (!t) return null;
  return (
    <PromoArticolo
      locale={locale}
      titolo={t.badge}
      testo={t.banner_short}
      pulsante={pulsante}
      href={localizePath('/pricing/', locale as AppLocale)}
      attiva
    />
  );
}

interface RelatedPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  url: string;
  image: string | null;
  imageW?: number;
  imageH?: number;
}

function relatedImage(m: any): string | null {
  const s = m?.media_details?.sizes ?? {};
  return s.medium_large?.source_url ?? s.large?.source_url ?? s.medium?.source_url ?? m?.source_url ?? null;
}

/** Misure della stessa immagine scelta da relatedImage (width/height sulle card, 01/12/2026). */
function relatedImageSize(m: any): { imageW?: number; imageH?: number } {
  const s = m?.media_details?.sizes ?? {};
  const x = s.medium_large ?? s.large ?? s.medium ?? m?.media_details;
  return x?.width && x?.height ? { imageW: Number(x.width), imageH: Number(x.height) } : {};
}

function mapRelatedPost(p: any): RelatedPost {
  return {
    id: p.id,
    slug: p.slug,
    title: stripHtml(p.title?.rendered ?? ''),
    excerpt: tagliaAParola(stripHtml(p.excerpt?.rendered ?? ''), 140),
    date: p.date,
    url: normalizeUrl(p.link, p.slug),
    // La scheda del correlato e' piccola: misura 768 come nell'elenco del blog, non
    // l'originale da 2560 px (che restava sopra i 100 KB anche in WebP, crawl 12/11).
    image: wpImmagine(relatedImage(p._embedded?.['wp:featuredmedia']?.[0])),
    ...relatedImageSize(p._embedded?.['wp:featuredmedia']?.[0]),
  };
}

async function fetchAllRelated(postId: number, locale: string, path: string): Promise<{ related: RelatedPost[]; more: RelatedPost[] }> {
  try {
    // Prima i post dello stesso tema (src/lib/blog-temi.ts, 01/12/2026): fino a oggi i
    // correlati erano i sei piu' recenti della lingua, qualunque fosse l'argomento.
    const delTema = slugCorrelati(path);
    let stessoTema: any[] = [];
    if (delTema.length > 0) {
      const r = await wpFetch(
        `${WP}/wp-json/wp/v2/posts/?slug=${delTema.map(encodeURIComponent).join(',')}&per_page=${delTema.length}&_embed=wp:featuredmedia&_fields=id,slug,title,excerpt,date,link,class_list,_links,_embedded`,
      );
      if (r.ok) {
        const trovati: any[] = await r.json();
        stessoTema = delTema.map((sl) => trovati.find((p) => p.slug === sl)).filter(Boolean);
      }
    }
    // Polylang's lang= REST param does NOT filter (verified), so we fetch a wide
    // window and filter by locale client-side. class_list carries the language-suffixed
    // category used for detection; _fields keeps the payload light despite per_page=100
    // (this runs per request: force-dynamic + no-store).
    // Tre pagine da sei (09/12/2026): le ultime 100 in tutte le lingue non bastavano per
    // 18 correlati in inglese, quindi si leggono tre pagine da 100 in parallelo.
    const pagine = await Promise.all([1, 2, 3].map((n) =>
      wpFetch(
        `${WP}/wp-json/wp/v2/posts/?exclude=${postId}&per_page=100&page=${n}&_embed=wp:featuredmedia&_fields=id,slug,title,excerpt,date,link,class_list,_links,_embedded`,
      ).then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ));
    const posts: any[] = pagine.flat();
    if (posts.length === 0 && stessoTema.length === 0) return { related: [], more: [] };
    // Only ever show same-language posts. Never fall back to the mixed-language pool.
    const visti = new Set(stessoTema.map((p) => p.id));
    const pool = [...stessoTema, ...posts.filter((p: any) => detectPostLocale(p) === locale && !visti.has(p.id))];
    const related = pool.slice(0, 3).map(mapRelatedPost);
    // Tre pagine di correlati da sei (09/12/2026): fino a diciotto articoli.
    const more = pool.slice(3, 18).map(mapRelatedPost);
    return { related, more };
  } catch {
    return { related: [], more: [] };
  }
}

async function fetchComments(postId: number): Promise<CommentItem[]> {
  try {
    const res = await wpFetch(
      `${WP}/wp-json/wp/v2/comments/?post=${postId}&per_page=100&order=asc&orderby=date&_fields=id,author_name,date,content,author_avatar_urls`,
    );
    if (!res.ok) return [];
    const data: Array<{
      id: number;
      author_name?: string;
      date: string;
      content?: { rendered?: string };
      author_avatar_urls?: Record<string, string>;
    }> = await res.json();
    return data.map((c) => ({
      id: c.id,
      author: stripHtml(c.author_name ?? ''),
      date: c.date,
      html: sanitizeWpHtml(c.content?.rendered ?? ''),
      avatar: c.author_avatar_urls?.['48'] ?? null,
    }));
  } catch {
    return [];
  }
}

type Props = {
  params: Promise<{ slug: string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { locale: urlLocale, articleSlug } = parseSlug(slug);
  const post = await fetchPost(articleSlug, urlLocale);
  if (!post) return { title: 'Not Found' };

  // Lingua e canonical dal permalink REALE del post, non dall'URL richiesto:
  // così l'URL senza prefisso di un post tradotto non si auto-referenzia.
  const locale = detectPostLocale(post);
  const { title, yoastTitle, yoastDesc, featuredImage } = resolvePostData(post, locale);
  const canonical = `https://geotapp.com${canonicalBlogPath(post)}`;

  // hreflang reciproci tra le versioni tradotte: la mappa di Polylang include
  // il post stesso, quindi si emette solo se esiste almeno un'altra lingua.
  const languages: Record<string, string> = {};
  for (const [lang, link] of Object.entries(post.gt_translations ?? {})) {
    // Lingua sospesa (es. ru): la traduzione resta su WordPress ma non si annuncia.
    if (isSuspendedLocale(lang)) continue;
    try {
      const u = new URL(link);
      const path = u.hostname === 'blog.geotapp.com' ? `/blog${u.pathname}` : u.pathname;
      // Traduzione reindirizzata (es. pulizie IT del 09/04, unita il 20/11): non e' un'alternativa.
      if (eReindirizzato(path)) continue;
      languages[lang] = `https://geotapp.com${path}`;
    } catch { /* permalink malformato: si salta la lingua */ }
  }
  const hasTranslations = Object.keys(languages).length > 1;
  // x-default per chi non combacia con nessuna lingua: l'inglese se c'è, altrimenti
  // l'italiano, altrimenti la pagina stessa. Allinea il blog alle pagine del sito,
  // che l'x-default lo emettono già.
  if (hasTranslations) {
    languages['x-default'] = languages.en ?? languages.it ?? canonical;
  }

  return {
    title: { absolute: yoastTitle },
    description: yoastDesc,
    alternates: { canonical, ...(hasTranslations ? { languages } : {}) },
    openGraph: {
      url: canonical,
      type: 'article',
      title: yoastTitle,
      description: yoastDesc,
      ...(featuredImage ? { images: [{ url: featuredImage }] } : {}),
    },
  };
}

// Articoli che mostrano un lead magnet al posto della newsletter generica.
// Il fac-simile dell'informativa GPS esiste in undici lingue, una per mercato,
// e ogni articolo consegna il PDF con la legge del proprio Paese (vedi
// LEAD_MAGNETS in LeadMagnetInline.tsx): il file lo sceglie la lingua del post.
const ARTICLE_LEAD_MAGNETS: Record<string, string> = {
  'fac-simile-informativa-gps-dipendenti-2026': 'informativa-gps',
  'gps-employee-privacy-notice-template': 'informativa-gps',
  'gps-datenschutzerklaerung-mitarbeiter-muster': 'informativa-gps',
  'modele-information-geolocalisation-salaries-gps': 'informativa-gps',
  'modelo-informacion-gps-empleados': 'informativa-gps',
  'voorbeeld-privacyverklaring-gps-werknemers': 'informativa-gps',
  'modelo-informacao-gps-trabalhadores': 'informativa-gps',
  'gps-persondatapolitik-medarbejdere-facsimile': 'informativa-gps',
  'gps-integritetspolicy-anstallda-mall': 'informativa-gps',
  'facsimile-gps-personvernerklaering-ansatte': 'informativa-gps',
  'obrazec-uvedomleniya-gps-sotrudniki': 'informativa-gps',
  // Le versioni di aprile e maggio dello stesso fac-simile e le guide "come farla bene"
  // di agosto: parlano dello stesso documento ma non avevano il PDF (21/10/2026). Il
  // tedesco di aprile e' quello che Google gia' mostra in pagina 1.
  'gps-employee-privacy-notice-template-2026': 'informativa-gps',
  'sample-gps-employee-information-notice-form-2026-ready-and-gdpr-compliant': 'informativa-gps',
  'gps-clock-in-privacy-notice-uk': 'informativa-gps',
  'muster-datenschutzerklaerung-gps-mitarbeiterortung-2026': 'informativa-gps',
  'muster-fur-die-gps-mitarbeiterinformation-formular-2026-fertiggestellt-und-dsgvo-konform': 'informativa-gps',
  'gps-datenschutzhinweis-zeiterfassung-richtig': 'informativa-gps',
  'gps-volgen-personeel-avg-privacyverklaring-2026': 'informativa-gps',
  'gps-inklokken-informatie-medewerkers-goed-geregeld': 'informativa-gps',
  'geolocalisation-salaries-information-rgpd-2026': 'informativa-gps',
  'geolocalizacion-empleados-informacion-rgpd-2026': 'informativa-gps',
  'geolocalizacao-trabalhadores-informacao-rgpd-2026': 'informativa-gps',
  'gps-sporing-medarbejdere-oplysning-skabelon-2026': 'informativa-gps',
  'gps-overvakning-anstallda-information-mall-2026': 'informativa-gps',
  'gps-sporing-ansatte-informasjon-mal-2026': 'informativa-gps',
  'gps-otslezhivanie-sotrudnikov-uvedomlenie-gdpr-2026': 'informativa-gps',
  'uvedomlenie-gps-sotrudniki-zakonnaya-otmetka': 'informativa-gps',
  'informativa-gps-dipendenti-come-farla-bene': 'informativa-gps',
};

export default async function BlogArticlePage({ params }: Props) {
  await aggiornaElencoWebp();
  const { slug } = await params;
  const { locale: urlLocale, articleSlug } = parseSlug(slug);
  const post = await fetchPost(articleSlug, urlLocale);
  if (!post) notFound();

  // Lingua dal permalink REALE del post (post.link), non dal prefisso dell'URL
  // richiesto. Se l'URL richiesto non coincide col canonical (es. post tradotto
  // raggiunto senza prefisso lingua, o con un prefisso errato) → 301 al canonical.
  // Elimina il contenuto duplicato in modo sistemico, per tutti i post.
  const canonicalPath = canonicalBlogPath(post);
  if (requestedBlogPath(slug) !== canonicalPath) {
    permanentRedirect(canonicalPath); // 308, equivalente permanente del 301
  }
  const locale = detectPostLocale(post);

  const { title, content: contentWithIds, excerpt, date, modified, featuredImage, featuredAlt, featuredSrcSet, categories, categoryIds, readingTime, headings } = resolvePostData(post, locale);
  // Alt delle immagini del corpo: dove manca o e' vuoto, quello della scheda media (o il titolo).
  const contentConAlt = await aggiungiAltAlContenuto(contentWithIds, title, locale);

  const contenuto = await inserisciLinkSettore(
    inserisciLinkTema(risolviLinkReindirizzati(fontiInElenco(contentConAlt), canonicalPath), canonicalPath),
    canonicalPath,
    locale,
  );

  const canonicalUrl = `https://geotapp.com${canonicalPath}`;

  const [{ related: relatedPosts, more: morePosts }, comments] = await Promise.all([
    fetchAllRelated(post.id, locale, canonicalPath),
    fetchComments(post.id),
  ]);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: excerpt,
    image: featuredImage || undefined,
    datePublished: date,
    dateModified: modified || date,
    author: {
      '@type': 'Person',
      '@id': 'https://geotapp.com/#founder',
      name: 'Michele Angelo Petraroli',
      alternateName: ['Michele Petraroli', 'Mike Petraroli'],
      url: 'https://geotapp.com/chi-siamo/',
      sameAs: [
        'https://www.linkedin.com/in/mikepetraroli/',
        'https://featured.com/p/michele-petraroli',
      ],
    },
    publisher: {
      '@type': 'Organization',
      name: 'GeoTapp',
      url: 'https://geotapp.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://geotapp.com/LogoGeoTapp.webp',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GeoTapp', item: 'https://geotapp.com' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `https://geotapp.com/${locale}/blog/` },
      { '@type': 'ListItem', position: 3, name: title },
    ],
  };

  // Domande frequenti: se l'articolo ha la sezione .gt-faq, lo schema FAQPage si ricava
  // dallo stesso HTML che il lettore vede.
  const faqSchema = blogFaqJsonLd(extractBlogFaq(contentWithIds));

  const blogHref = `/${locale}/blog/`;

  return (
    <div className="page-art lp-articolo" data-read={readingTime}>
      <V8Js src="blog.js" />
      <BlogTrialTrack source="blog_article_footer" locale={locale} />
      {/* Barra di lettura (la riempie blog.js scorrendo) */}
      <div className="rd-bar" aria-hidden="true"><i data-bar /></div>
      <BackToTop />

      {/* Structured data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      ) : null}

      {/* Testata + copertina */}
      <ArticleHero
        title={title}
        excerpt={excerpt}
        image={featuredImage}
        imageAlt={featuredAlt}
        imageSrcSet={featuredSrcSet}
        categories={categories}
        date={date}
        readingTime={readingTime}
        locale={locale}
        blogHref={blogHref}
      />

      {/* Indice a sinistra, corpo al centro, prodotto a destra: .rd-wrap del prototipo */}
      <div className="wrap rd-wrap">
        <ArticleSidebar headings={headings} locale={locale} title={title} readingTime={readingTime} />
        <ArticleContent
          html={contenuto}
          locale={locale}
          leadMagnet={
            ARTICLE_LEAD_MAGNETS[articleSlug]
              ? <LeadMagnetInline key="lead-magnet" magnet={ARTICLE_LEAD_MAGNETS[articleSlug]} locale={locale} />
              : undefined
          }
          newsletter={<NewsletterInline key="newsletter" locale={locale} />}
          survey={<SurveyInline key="survey" locale={locale} />}
        />
        <ArticleAside locale={locale} categories={categories} promo={promoArticolo(locale)} />
        <ArticleAuthor locale={locale} autore={autoreBreve(locale)} />
      </div>

      {/* Citazioni editoriali (testate, non directory): prova terza su ogni articolo */}
      <section className="bl-feat">
        <div className="wrap">
          <p className="bl-feat__k">{featuredLabel(locale)}</p>
          <FeaturedIn locale={locale} />
        </div>
      </section>

      {/* Disclaimer YMYL, non è consulenza legale (tutti gli articoli, lingua dell'articolo) */}
      <ArticleDisclaimer locale={locale} />

      {/* Comments */}
      <Comments postId={post.id} locale={locale} comments={comments} />

      {/* Related posts + CTA */}
      <ArticleFooter relatedPosts={relatedPosts} morePosts={morePosts} locale={locale} />
    </div>
  );
}
