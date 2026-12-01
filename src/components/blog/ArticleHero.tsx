'use client';

import Link from 'next/link';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { trackEvent } from '@/lib/analytics';
import { CTA_LABELS } from './ArticleContent';

interface ArticleHeroProps {
  title: string;
  image: string | null;
  imageSrcSet?: string | null;
  categories: Array<{ slug: string; name: string }>;
  date: string;
  readingTime: number;
  locale: string;
  blogHref: string;
}

export default function ArticleHero({
  title,
  image,
  imageSrcSet,
  categories,
  date,
  readingTime,
  locale,
  blogHref,
}: ArticleHeroProps) {
  const primaryCategory = categories[0];
  const dict = getDictionary(locale as AppLocale);
  const cta = CTA_LABELS[locale] || CTA_LABELS.en;

  const formattedDate = new Date(date).toLocaleDateString(locale, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className={`ph${image ? ' img' : ''}`}>
      {/* Sfondo decorativo sotto la velatura: sui telefoni (fino a 700 px) basta la 768,
          anche a densita' 3 (250 px x 3 = 750); "100vw" avrebbe fatto scegliere la 1024. */}
      {image && (
        <img
          className="bg"
          src={image}
          srcSet={imageSrcSet ?? undefined}
          sizes={imageSrcSet ? '(max-width: 700px) 250px, 100vw' : undefined}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
        />
      )}
      <div className="sc" />
      <div className="crumb">
        <div className="w">
          <Link href={blogHref}>{dict.navbar.blog}</Link>
          {primaryCategory && <> / {primaryCategory.name}</>}
        </div>
      </div>
      <div className="w">
        <p className="kk k">
          <s></s>
          {primaryCategory && <>{primaryCategory.name} &middot; </>}
          {formattedDate}
          {readingTime > 0 && <> &middot; {readingTime} min</>}
        </p>
        <h1 className={title.length > 100 ? 'molto-lungo' : title.length > 60 ? 'lungo' : undefined}>{title}</h1>
        <div className="acts">
          <Link
            className="b1"
            href={`/${locale}/trial/`}
            onClick={() => trackEvent('trial_click', { cta_source: 'blog_article_hero' })}
          >
            {cta.btn}
          </Link>
        </div>
      </div>
    </section>
  );
}
