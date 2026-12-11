import Link from 'next/link';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { v8DefaultVars } from '@/lib/v8/render';
import { MDial, bu } from './v8';

interface ArticleHeroProps {
  title: string;
  excerpt?: string;
  image: string | null;
  /** Alt della copertina: scheda media di WordPress, altrimenti il titolo. */
  imageAlt?: string;
  imageSrcSet?: string | null;
  categories: Array<{ slug: string; name: string }>;
  date: string;
  readingTime: number;
  locale: string;
  blogHref: string;
}

/**
 * Testata dell'articolo nella veste v8 (prototipo articolo.html: .rd-top, .rd-head,
 * .rd-hero). Server component. Il titolo e' l'H1 della pagina, identico a prima.
 */
export default function ArticleHero({ title, excerpt, image, imageAlt, imageSrcSet, categories, date, readingTime, locale, blogHref }: ArticleHeroProps) {
  const primaryCategory = categories[0];
  const dict = getDictionary(locale as AppLocale);
  const vars = v8DefaultVars(locale as AppLocale);
  const formattedDate = new Date(date).toLocaleDateString(locale, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  const lungo = title.length > 100 ? ' rd-h1--xl' : title.length > 60 ? ' rd-h1--l' : '';

  return (
    <>
      <header className="rd-top">
        <div className="wrap">
          <div className="folio bl-folio">
            <MDial />
            <span>GeoTapp · {vars.issue}</span>
            <Link className="rd-back" href={blogHref}>{dict.navbar.blog}</Link>
            <span>{bu(locale, 'page')} 01</span>
          </div>
          <div className="rd-head">
            <div className="rd-head__l">
              {primaryCategory && <span className="bl-occ">{primaryCategory.name}</span>}
              <h1 className={`rd-h1${lungo}`}>{title}</h1>
              {excerpt && <p className="rd-sum">{excerpt}</p>}
            </div>
            <dl className="rd-meta">
              <div><dt>{bu(locale, 'date')}</dt><dd><time dateTime={date}>{formattedDate}</time></dd></div>
              {readingTime > 0 && <div><dt>{bu(locale, 'reading')}</dt><dd>{readingTime} {bu(locale, 'min')}</dd></div>}
              {primaryCategory && <div><dt>{bu(locale, 'topic')}</dt><dd>{primaryCategory.name}</dd></div>}
            </dl>
          </div>
        </div>
      </header>
      {image && (
        <figure className="rd-hero">
          <div className="ph">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              srcSet={imageSrcSet ?? undefined}
              sizes={imageSrcSet ? '(max-width: 800px) 100vw, 1100px' : undefined}
              alt={imageAlt || title}
              width={1600}
              height={893}
              fetchPriority="high"
            />
          </div>
        </figure>
      )}
    </>
  );
}
