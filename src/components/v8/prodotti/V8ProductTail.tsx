/**
 * Coda delle pagine prodotto v8 (flow, timetracker, verifier, cos-e): articoli del blog
 * della lingua (o, senza rete verso il blog, quelli del prototipo), "Ideale per" e riga
 * "Aggiornato il ..." con la data vera dell'ultimo commit (UpdatedOnLine). Per cos-e
 * le domande vengono dalla pagina (le stesse dello schema FAQPage).
 * E' un componente server: costruisce una sola stringa HTML e la passa al renderer v8,
 * cosi' i link "xxx.html" del modello diventano gli indirizzi localizzati.
 */
import type { AppLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { contentDateFor } from '@/lib/seo/content-dates';
import { blogPostPath, filterPosts, getPostIndex, getPostsInCategory, hydratePosts } from '@/lib/wp-post-index';
import { sharedSWR } from '@/lib/shared-swr';
import { toBlogLocale } from '@/lib/blog-locale';
import { renderV8Html, type V8Model } from '@/lib/v8/render';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function plain(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#8216;/g, '‘').replace(/&#8217;/g, '’').replace(/&#8220;/g, '“').replace(/&#8221;/g, '”')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, ' ').trim();
}

function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  const c = text.slice(0, max);
  const i = c.lastIndexOf(' ');
  return `${(i > max * 0.6 ? c.slice(0, i) : c).trimEnd().replace(/[,;:.\-–]$/, '')}…`;
}

type Post = { id: number; title: string; excerpt: string; url: string; date: string };

/**
 * Gli articoli della categoria nella lingua della pagina; se in quella lingua la categoria
 * e' vuota, gli ultimi usciti nella stessa lingua. Mai quelli fissi del prototipo: hanno il
 * titolo tradotto ma portano all'articolo italiano (8 lingue fino al 18/12/2026).
 */
async function postiDellaLingua(categoryId: number, lang: string) {
  const inCategoria = await getPostsInCategory(categoryId, lang, 3);
  if (inCategoria.length > 0) return inCategoria;
  const ultimi = filterPosts(await getPostIndex(), [], lang, 3);
  return hydratePosts(ultimi.map((p) => p.id));
}

async function posts(locale: AppLocale, categoryId: number): Promise<Post[]> {
  const list = await sharedSWR(
    `v8tail:${locale}:${categoryId}`,
    async () => (await postiDellaLingua(categoryId, toBlogLocale(locale))).map((p) => ({
      id: p.id,
      title: plain(p.title?.rendered ?? ''),
      excerpt: cut(plain(p.excerpt?.rendered ?? ''), 140),
      url: blogPostPath(p.link, p.slug),
      date: p.date,
    })),
    { freshMs: 60 * 60 * 1000, keep: (v) => v.length > 0 },
  );
  return list ?? [];
}

function fmtDate(iso: string, locale: string): string {
  try { return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso)); } catch { return iso; }
}

export default async function V8ProductTail({ model, locale, pageKey, categoryId, faq }: {
  model: V8Model & { tail?: string }; locale: AppLocale; pageKey: string; categoryId?: number; faq?: { q: string; a: string }[];
}) {
  let html = model.tail ?? '';
  if (!html) return null;

  // articoli del blog della lingua al posto di quelli fissi del prototipo
  if (categoryId && html.includes('class="pp-res"')) {
    let list: Post[] = [];
    try { list = await posts(locale, categoryId); } catch { list = []; }
    if (list.length > 0) {
      const items = list.map((p) => `<a data-rv="" href="${esc(p.url)}"><time>${esc(fmtDate(p.date, locale))}</time><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></a>`).join('');
      html = html.replace(/<div class="pp-res">[\s\S]*?<\/div>(?=<a class="pp-more")/, `<div class="pp-res">${items}</div>`);
      html = html.replace(/(<a class="pp-more" href=")[^"]*(")/, `$1/${locale}/blog/$2`);
    }
  }

  // domande della pagina (cos-e)
  if (faq && faq.length > 0 && html.includes('class="qa__list"')) {
    const label = html.match(/<div class="qa__a"><b>(\{\{t:[a-z0-9]+\}\})<\/b>/)?.[1] ?? '';
    const items = faq.map((f) => `<div class="qa__i" data-rv=""><h3 class="qa__q">${esc(f.q)}</h3><div class="qa__a">${label ? `<b>${label}</b>` : ''}<p>${esc(f.a)}</p></div></div>`).join('');
    html = html.replace(/<div class="qa__list">[\s\S]*<\/div><\/div><\/div>(?=<\/section>)/, `<div class="qa__list">${items}</div></div></div>`);
  }

  // data vera dell'ultimo commit al posto di "Aggiornato il 1 ottobre 2026" del prototipo
  const label = (getDictionary(locale).contentDates as { updatedOn?: string } | undefined)?.updatedOn ?? 'Updated on';
  const upd = `${esc(label)} ${esc(fmtDate(contentDateFor(pageKey), locale))}`;
  html = html.replace(/(<p class="[^"]*pp-upd"[^>]*>)[\s\S]*?(<\/p>)/, `$1${upd}$2`);

  return <div className="v8-seg" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: renderV8Html(html, model, locale) }} />;
}
