import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import { MDial, ARROW_EXT, bu } from '@/components/blog/v8';
import { v8DefaultVars } from '@/lib/v8/render';
import { V8Css, V8Js } from '@/components/v8/V8Js';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { detectLocale } from '@/lib/i18n/detect-locale';
import { sanitizeWpHtml } from '@/lib/sanitize-wp';
import {
  findAuthorBySlug,
  getPostsByAuthor,
  getMediaUrls,
  blogPostPath,
  type BlogAuthor,
  type WpIndexPost,
} from '@/lib/wp-post-index';

export const dynamic = 'force-dynamic';

// L'endpoint /wp-json/wp/v2/users/ del blog risponde 404 (hardening) e `?author=<id>`
// filtra a vuoto: questa pagina restava quindi sempre in notFound(). Autore e articoli
// arrivano ora dall'indice condiviso, che ricava il nome da Yoast e filtra in codice.
// La foto non e' piu' disponibile da WordPress (niente avatar_urls): si usa il ritratto
// del sito, lo stesso di /chi-siamo.
const AUTHOR_PHOTO = '/michele-petraroli-closeup.webp';
const ARTICLES_SHOWN = 24;

function stripHtml(s: string): string {
  return s
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#8217;/g, '’').replace(/&#8216;/g, '‘')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function formatDate(iso: string, locale: AppLocale): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric', month: 'long', day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = await findAuthorBySlug(slug);
  if (!author) return {};
  return {
    title: `${author.name} - GeoTapp`,
    alternates: { canonical: `https://geotapp.com/blog/author/${author.slug}/` },
  };
}

export default async function AuthorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [author, headerStore, cookieStore] = await Promise.all([
    findAuthorBySlug(slug),
    headers(),
    cookies(),
  ]);
  if (!author) notFound();
  const user: BlogAuthor = author;

  const locale = detectLocale(headerStore, cookieStore.get('geotapp_locale')?.value);
  const dict = getDictionary(locale);
  const t = (dict as any).author_page ?? {
    job_title: 'CEO & Founder',
    verified_label: 'Verified expert',
    bio: '',
    articles_heading: 'Articles by',
    view_profile: 'View verified profile',
    follow_linkedin: 'Connect on LinkedIn',
    read_more: 'Read',
    no_articles: 'No articles yet.',
  };

  // La lingua la decide detectPostLocale dentro l'indice, non il prefisso del permalink.
  // Il tetto e' di pagina, non tecnico: l'autore ha centinaia di pezzi per lingua e la
  // griglia non e' paginata.
  const posts: WpIndexPost[] = await getPostsByAuthor(user.id, locale, ARTICLES_SHOWN);
  const covers = await getMediaUrls(posts.map((p) => p.featured_media ?? 0));
  const avatar = AUTHOR_PHOTO;

  const featuredUrl = 'https://featured.com/p/michele-petraroli';
  const linkedinUrl = 'https://www.linkedin.com/in/mikepetraroli/';

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `https://geotapp.com/blog/author/${user.slug}/#person`,
    name: user.name,
    alternateName: ['Michele Petraroli', 'Mike Petraroli'],
    jobTitle: t.job_title,
    description: stripHtml(t.bio),
    image: avatar,
    url: `https://geotapp.com/blog/author/${user.slug}/`,
    sameAs: [featuredUrl, linkedinUrl],
    worksFor: { '@type': 'Organization', name: 'GeoTapp', url: 'https://geotapp.com' },
  };

  const vars = v8DefaultVars(locale);

  return (
    <div className="page-blog page-author">
      <V8Css href="blog.css" />
      <V8Css href="next-blog.css" />
      <V8Js src="blog.js" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, '\\u003c'),
        }}
      />

      <section className="bl-top">
        <div className="wrap">
          <div className="folio bl-folio">
            <MDial />
            <span>GeoTapp · {dict.navbar.blog}</span>
            <span>{vars.issue}</span>
            <span>{bu(locale, 'page')} 01</span>
          </div>
          <div className="au-head">
            {avatar && (
              <img
                className="au-head__ph"
                src={avatar}
                alt={user.name}
                width={160}
                height={160}
              />
            )}
            <div className="au-head__t">
              <span className="bl-occ">{t.verified_label}</span>
              <h1 className="rd-h1">{user.name}</h1>
              <p className="au-head__job">{t.job_title}</p>
              <p className="rd-sum" dangerouslySetInnerHTML={{ __html: t.bio }} />
              <div className="au-head__act">
                <a href={featuredUrl} target="_blank" rel="me noopener nofollow" className="btn btn--terra">
                  {t.view_profile} {ARROW_EXT}
                </a>
                <a href={linkedinUrl} target="_blank" rel="me noopener nofollow" className="btn btn--line">
                  {t.follow_linkedin}
                </a>
              </div>
            </div>
          </div>

          <div className="folio au-folio">
            <span>{t.articles_heading} {user.name}</span><span></span><span>{posts.length}</span>
          </div>
          {posts.length === 0 ? (
            <p>{t.no_articles}</p>
          ) : (
            <div className="bl-grid bl-grid--3 bl-grid--res">
              {posts.map((p) => {
                const cover = covers.get(p.featured_media ?? 0) ?? '';
                const href = blogPostPath(p.link, p.slug);
                return (
                  <article key={p.id} className="bl-it bl-card">
                    {cover && (
                      <Link className="bl-ph" href={href} tabIndex={-1} aria-hidden="true">
                        <img src={cover} alt={stripHtml(p.title.rendered)} width={768} height={430} loading="lazy" decoding="async" />
                      </Link>
                    )}
                    <div className="bl-bd">
                      <h3 className="bl-h3">
                        <Link href={href} dangerouslySetInnerHTML={{ __html: sanitizeWpHtml(p.title.rendered) }} />
                      </h3>
                      <p className="bl-ex" dangerouslySetInnerHTML={{ __html: stripHtml(p.excerpt.rendered) }} />
                      <p className="bl-meta"><span>{formatDate(p.date, locale)}</span></p>
                      <Link className="bl-ext" href={href}>{t.read_more} {ARROW_EXT}</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
