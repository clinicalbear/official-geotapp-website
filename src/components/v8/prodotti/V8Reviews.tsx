/**
 * Recensioni vere (src/data/reviews.ts) nella veste v8 (.pp-revs), al posto del nastro
 * Tailwind di <Reviews>. Stessi dati, stessa lingua, stessi link alle fonti.
 */
import { REVIEWS, resolveReviewText, reviewerLine } from '@/data/reviews';
import { REVIEWS_COPY, SOURCE_NAMES } from '@/components/reviews-copy';
import { V8Folio } from './V8Hero';

export default function V8Reviews({ locale, issue }: { locale: string; issue: string }) {
  const lang = locale.split('-')[0];
  const c = REVIEWS_COPY[locale] ?? REVIEWS_COPY[lang] ?? REVIEWS_COPY.en;
  if (REVIEWS.length === 0) return null;
  const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;
  const avgStr = avg.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <section className="sec pp-sec" aria-label={c.heading}>
      <div className="wrap">
        <V8Folio issue={issue} label={c.heading} />
        <div className="pp-intro">
          <h2 className="h2" data-rv>{c.heading}</h2>
          <p data-rv>{c.subheading}</p>
        </div>
        <div className="pp-revs">
          {REVIEWS.map((r) => {
            const { text, lang: tl } = resolveReviewText(r, locale);
            const who = reviewerLine(r, locale);
            return (
              <a key={r.id} className="pp-rev" data-rv href={r.sourceUrl} target="_blank" rel="noopener noreferrer nofollow"
                aria-label={`${c.viewOn.replace('{source}', SOURCE_NAMES[r.source])}, ${who.name}`}>
                <blockquote lang={tl}>{`“${text.quote}”`}</blockquote>
                <cite><b>{who.name}</b>{[who.meta, SOURCE_NAMES[r.source]].filter(Boolean).join(' · ')}</cite>
              </a>
            );
          })}
        </div>
        <p className="pp-rating" data-rv>{c.aggregateLine.replace('{avg}', avgStr).replace('{count}', String(REVIEWS.length))}</p>
        <p className="pp-note" data-rv>{c.translationNote}</p>
      </div>
    </section>
  );
}
