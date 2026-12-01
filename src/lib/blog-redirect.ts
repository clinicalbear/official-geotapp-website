import { deadBlogPostRedirects } from '@/data/dead-blog-post-redirects.mjs';

/** Post del blog reindirizzati (next.config li serve in 308): path sorgente -> destinazione. */
export const REDIRECT_BLOG: ReadonlyMap<string, string> = new Map(
  (deadBlogPostRedirects as Array<{ source: string; destination: string }>)
    .filter((r) => r.source.startsWith('/blog/'))
    .map((r) => [r.source, r.destination]),
);

/**
 * Un post reindirizzato non va in sitemap (01/12/2026, audit SEO): i tre articoli
 * delle pulizie uniti il 20/11 restano pubblicati su WordPress, quindi Yoast e la
 * nostra sitemap continuavano a elencarli, e una sitemap non deve elencare redirect.
 * Accetta path o URL assoluti.
 */
export function eReindirizzato(urlOrPath: string): boolean {
  const p = urlOrPath.replace(/^https?:\/\/(?:www\.)?geotapp\.com/, '');
  return REDIRECT_BLOG.has(p) || REDIRECT_BLOG.has(p.endsWith('/') ? p : `${p}/`);
}
