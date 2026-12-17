/**
 * Prova gratuita nella veste v8. Dal 17/12/2026 il modulo sta nella testata, accanto al
 * titolo (sotto, su telefono): prima iniziava in fondo alla prima schermata, e il titolo
 * diceva "14 giorni gratis" senza dire di che cosa. Titolo e riga di spiegazione sono quelli
 * della home (hom042 e hom043), gia' rivisti in tutte le lingue: se cambiano li', cambiano qui.
 * Il modulo vero (Turnstile, honeypot, settore obbligatorio, payload, eventi, POST al CRM)
 * e' TrialForm.tsx. La rotta [locale]/trial riesporta questo default.
 */
import { getDictionary } from '@/lib/i18n/dictionaries';
import { DEFAULT_LOCALE, type AppLocale } from '@/lib/i18n/config';
import { v8DefaultVars, v8Text, type V8Model } from '@/lib/v8/render';
import homeModel from '@/content/v8/home.json';
import { REVIEWS } from '@/data/reviews';
import { REVIEWS_COPY } from '@/components/reviews-copy';
import { V8Css } from '@/components/v8/V8Js';
import V8PressStrip from '@/components/v8/prodotti/V8PressStrip';
import V8Reviews from '@/components/v8/prodotti/V8Reviews';
import TrialForm, { TrialFaq } from './TrialForm';

/** Titolo della home senza le maschere riga per riga: resta solo l'<em>. */
function titoloHome(locale: AppLocale): string {
  return v8Text(homeModel as unknown as V8Model, locale, 'hom042')
    .replace(/<\/?span[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default async function TrialPage({ params }: { params?: Promise<{ locale?: string }> }) {
  let locale: AppLocale = DEFAULT_LOCALE;
  try {
    const p = await params;
    if (p?.locale) locale = p.locale as AppLocale;
  } catch {
    /* rotta senza lingua */
  }
  const dict = getDictionary(locale);
  const d = dict.trial;
  const issue = v8DefaultVars(locale).issue;
  const titolo = titoloHome(locale);
  const recensioni = REVIEWS_COPY[locale] ?? REVIEWS_COPY[locale.split('-')[0]] ?? REVIEWS_COPY.en;
  const media = REVIEWS.length ? REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length : 0;
  const rigaRecensioni = REVIEWS.length
    ? recensioni.aggregateLine
        .replace('{avg}', media.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
        .replace('{count}', String(REVIEWS.length))
    : null;
  return (
    <>
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-prodotti.css" />
      <TrialForm
        issue={issue}
        kicker={d.badge}
        intro={
          <>
            <h1 className="pp-h1" aria-label={titolo.replace(/<[^>]+>/g, '')}>
              <span className="mask"><span className="ln" dangerouslySetInnerHTML={{ __html: titolo }} /></span>
            </h1>
            <p className="pp-lead hero__fade">{d.page_title}</p>
            <p className="pp-sub hero__fade">{v8Text(homeModel as unknown as V8Model, locale, 'hom043')}</p>
            {rigaRecensioni ? <a className="pp-trial__rev hero__fade" href="#recensioni">{rigaRecensioni}</a> : null}
          </>
        }
      />
      <V8PressStrip locale={locale} />
      <div id="recensioni" className="pp-trial__anchor"><V8Reviews locale={locale} issue={issue} /></div>
      <TrialFaq issue={issue} />
    </>
  );
}
