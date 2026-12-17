import Link from 'next/link';
import type { AppLocale } from '@/lib/i18n/config';
import { blogPostPath, getLatestPosts, getPostsInCategory } from '@/lib/wp-post-index';
import { sharedSWR } from '@/lib/shared-swr';
import { toBlogLocale } from '@/lib/blog-locale';

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  url: string;
  date: string;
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

/** Taglia all'ultima parola intera entro `max` caratteri e chiude con i puntini. */
function cutAtWord(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd().replace(/[,;:.\-–]$/, '')}…`;
}

// La categoria arriva come id ITALIANO dalle pagine: getPostsInCategory la traduce
// nella gemella della lingua e filtra sull'indice, perche' ?categories= sul blog
// risponde sempre vuoto (vedi wp-post-index.ts).
async function fetchBlogPosts(locale: AppLocale, categoryId: number | undefined, limit = 3): Promise<BlogPost[]> {
  // Condivisa tra isolate: senza, ogni isolate freddo ripaginava l'archivio del blog e la
  // home o la pagina settore arrivava dopo 4-8 secondi (vedi shared-swr.ts).
  const posts = await sharedSWR(
    `highlights:${locale}:${categoryId ?? 'ultimi'}:${limit}`,
    () => loadBlogPosts(locale, categoryId, limit),
    { freshMs: 60 * 60 * 1000, keep: (v) => v.length > 0 },
  );
  return posts ?? [];
}

async function loadBlogPosts(locale: AppLocale, categoryId: number | undefined, limit: number): Promise<BlogPost[]> {
  // senza categoria: gli ultimi articoli della lingua, qualunque argomento (la home)
  const posts = categoryId === undefined
    ? await getLatestPosts(toBlogLocale(locale), limit)
    : await getPostsInCategory(categoryId, toBlogLocale(locale), limit);
  return posts.map((p) => ({
    id: p.id,
    title: stripHtml(p.title?.rendered ?? ''),
    excerpt: cutAtWord(stripHtml(p.excerpt?.rendered ?? ''), 140),
    url: blogPostPath(p.link, p.slug),
    date: p.date,
  }));
}

const SECTION_LABELS: Record<AppLocale, string> = {
  it: 'Dal blog', en: 'From the blog',
 'en-us': 'From the blog', 'en-gb': 'From the blog', 'en-au': 'From the blog', 'en-ie': 'From the blog', 'en-ca': 'From the blog',
  de: 'Aus dem Blog', nl: 'Van de blog',
  fr: 'Du blog', es: 'Del blog', pt: 'Do blog',
  da: 'Fra bloggen', sv: 'Från bloggen', nb: 'Fra bloggen', el: 'Από το blog', ru: 'Из блога',
};

const HIGHLIGHTS_TITLE_LABELS: Record<AppLocale, string> = {
  it: 'Risorse utili per il tuo settore',
  en: 'Useful resources for your sector',
 'en-us': 'Useful resources for your sector', 'en-gb': 'Useful resources for your sector', 'en-au': 'Useful resources for your sector', 'en-ie': 'Useful resources for your sector', 'en-ca': 'Useful resources for your sector',
  de: 'Nützliche Ressourcen für Ihre Branche',
  nl: 'Nuttige bronnen voor uw sector',
  fr: 'Ressources utiles pour votre secteur',
  es: 'Recursos útiles para tu sector',
  pt: 'Recursos úteis para o seu setor',
  da: 'Nyttige ressourcer til din branche',
  sv: 'Användbara resurser för din bransch',
  nb: 'Nyttige ressurser for din bransje',
  el: 'Χρήσιμοι πόροι για τον κλάδο σου',
  ru: 'Полезные ресурсы для вашей отрасли',
};

const SEE_ALL_LABELS: Record<AppLocale, string> = {
  it: 'Vedi tutti →', en: 'See all →', 'en-us': 'See all →', 'en-gb': 'See all →', 'en-au': 'See all →', 'en-ie': 'See all →', 'en-ca': 'See all →', de: 'Alle ansehen →', nl: 'Alles bekijken →',
  fr: 'Voir tout →', es: 'Ver todo →', pt: 'Ver tudo →',
  da: 'Se alle →', sv: 'Se alla →', nb: 'Se alle →', el: 'Δες όλα →', ru: 'Все →',
};

interface Props {
  locale: AppLocale;
  /** Assente = ultimi articoli della lingua di qualsiasi categoria. */
  categoryId?: number;
  className?: string;
}

export default async function BlogHighlights({ locale, categoryId, className = '' }: Props) {
  const posts = await fetchBlogPosts(locale, categoryId);
  if (posts.length === 0) return null;

  const label = SECTION_LABELS[locale] ?? SECTION_LABELS['en'];
  const highlightsTitle = HIGHLIGHTS_TITLE_LABELS[locale] ?? HIGHLIGHTS_TITLE_LABELS['en'];
  const seeAll = SEE_ALL_LABELS[locale] ?? SEE_ALL_LABELS['en'];

  // Veste v8 (17/12/2026): stessa coda delle pagine prodotto (V8ProductTail). Prima era
  // il blocco del sito vecchio, con schede bianche e pulsanti verdi. Stili in next-settori.css.
  // Niente data-rv: il blocco puo' arrivare dopo l'avvio di main.js e resterebbe invisibile.
  return (
    <section className={`sec stx-blog ${className}`.trim()}>
      <div className="wrap">
        <div className="stx-blog__h">
          <span className="kicker">{label}</span>
          <h2 className="h2">{highlightsTitle}</h2>
        </div>
        <div className="stx-blog__l">
          {posts.map((post) => (
            <Link key={post.id} href={post.url}>
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}
              </time>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
            </Link>
          ))}
        </div>
        <Link href={`/${locale}/blog/`} className="stx-blog__m">{seeAll}</Link>
      </div>
    </section>
  );
}
