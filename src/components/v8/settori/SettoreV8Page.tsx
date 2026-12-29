/**
 * Pagina di settore nella veste v8 "Rivista + Quadrante".
 * Corpo editoriale = modello estratto dal prototipo (src/content/v8/settori-<x>.json);
 * strumenti = le schermate vere per lingua (NovitaStrumenti); domande = quelle vere del
 * settore (con lo schema); "Approfondisci", contesto regionale, guide, norme e altri
 * settori = gli stessi dati della pagina precedente; JSON-LD identico.
 */
import type { ReactNode } from 'react';
import Link from 'next/link';
import V8Page from '@/components/v8/V8Page';
import { v8Text, type V8Model } from '@/lib/v8/render';
import { dividiH1, h1Settore } from '@/content/settori/titolo-pagina';
import type { AppLocale } from '@/lib/i18n/config';
import type { SettoreContent, SettoreSlug } from '@/content/settori/types';
import { sezioneGuide } from '@/content/settori/guide';
import { ALL_REGIONAL_FAQ, ALL_REGIONAL_FAQ_TITLES } from '@/content/settori/regional-faq-index';
import { localizePath } from '@/lib/i18n/locale-routing';
import { localizeEnglishDeep } from '@/lib/i18n/en-spelling';
import { JsonLd } from '@/components/seo/JsonLd';
import UpdatedOnLine, { updatedIsoFor } from '@/components/seo/UpdatedOnLine';
import RisorsaFaq from '@/components/risorse/RisorsaFaq';
import { EUR_PRICES, convertEurToLocale, getCurrencyForLocale } from '@/lib/pricing';
import { CROSS_TITLE, DEEPEN_LABEL, NORM_LINKS, NORM_TITLE, OTHER_SETTORI } from './settore-dati';
import TrialClickTracker from './TrialClickTracker';
import ModuloScaricabile from './ModuloScaricabile';
import V8PressBar from '@/components/v8/V8PressBar';
import { getDictionary } from '@/lib/i18n/dictionaries';

const CLASSIC_CLOCKIN: Record<string, string> = {
  it: 'App di timbratura classica',
  en: 'Classic clock-in app',
  de: 'Klassische Stempel-App',
  fr: 'Application de pointage classique',
  es: 'App de fichaje clásica',
  pt: 'App clássica de picagem',
  nl: 'Klassieke registratie-app',
  da: 'Klassisk stemplings-app',
  sv: 'Klassisk stämplingsapp',
  nb: 'Klassisk stemplingsapp',
  el: 'Κλασική εφαρμογή χτυπήματος κάρτας',
};

const ALTRI: SettoreSlug[] = ['pulizie', 'installatori', 'sicurezza', 'elettricisti', 'idraulici', 'termoidraulici', 'edilizia', 'manutenzione'];

interface Props {
  model: V8Model;
  content: SettoreContent;
  locale: AppLocale;
  settore: SettoreSlug;
  /** Sezione "strumenti del settore" (server component gia' pronto). */
  novita?: ReactNode;
  /** Altro contenuto in fondo (es. BlogHighlights). */
  children?: ReactNode;
  /** Prop della pagina vecchia, accettata e ignorata (l'hero e' il quadrante del prototipo). */
  heroVisual?: ReactNode;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Testata: H1 = mestiere e servizio, sotto la frase narrativa, poi il sottotitolo del settore
 * (diverso per mercato nelle varianti inglesi). Il paragrafo che c'era nell'hero parla degli
 * strumenti e apre la sezione strumenti.
 */
export function conTestata(model: V8Model, content: SettoreContent, locale: AppLocale, settore: SettoreSlug): { model: V8Model; lead: string } {
  const [prima, dopo] = dividiH1(h1Settore(settore, locale, content.meta.title));
  const h1 = `<h1 class="hero__h hero__h--k"><span class="mask"><span class="ln">${esc(prima)}${dopo ? ` <em>${esc(dopo)}</em>` : ''}</span></span></h1>`
    + `<p class="hero__story hero__fade">{{t:set003}}</p>`;
  let lead = '';
  const segments = model.segments.map((s, i) => {
    if (i !== 0 || !('html' in s)) return s;
    const html = s.html
      .replace(/<h1[^>]*class="hero__h"[^>]*>[\s\S]*?<\/h1>/, () => h1)
      .replace(/(<p class="hero__sub hero__fade">)\{\{t:(set\d+)\}\}(<\/p>)/, (_, a: string, k: string, b: string) => {
        lead = v8Text(model, locale, k);
        return `${a}${esc(content.hero.subtitle)}${b}`;
      });
    return { html };
  });
  return { model: { ...model, segments }, lead };
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="stx-d" open>
      <summary><h3>{title}</h3></summary>
      <div className="stx-d__b">{children}</div>
    </details>
  );
}

export default function SettoreV8Page({ model, content, locale, settore, novita, children }: Props) {
  const standardRate = convertEurToLocale(EUR_PRICES.tracker.tier1.perSeatMonthly, locale);
  const standardCurrency = getCurrencyForLocale(locale);
  const base = locale.split('-')[0];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sl = ((getDictionary(locale) as any).settore_layout ?? {}) as Record<string, string>;

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.items.map((item) => ({
      '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
  const pageKey = `settori/${settore}`;
  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: content.meta.title,
    description: content.meta.description,
    url: `https://geotapp.com/${locale}/settori/${settore}/`,
    dateModified: updatedIsoFor(pageKey),
  };
  const hasSchemaFaq = !!(content.schema_faq && content.schema_faq.length > 0);

  const normLinks = NORM_LINKS[locale] ?? NORM_LINKS[base] ?? NORM_LINKS.en;
  const normTitle = NORM_TITLE[locale] ?? NORM_TITLE[base] ?? NORM_TITLE.en;
  const { titolo: guideTitolo, guide } = sezioneGuide(settore, locale, (normLinks ?? []).map((l) => l.href));
  const regionalItemsRaw = ALL_REGIONAL_FAQ[settore]?.[locale];
  const regionalItems = regionalItemsRaw ? localizeEnglishDeep(regionalItemsRaw, locale) : regionalItemsRaw;
  const regionalTitle = ALL_REGIONAL_FAQ_TITLES[settore]?.[locale] ?? 'Regional compliance';
  const cosaCambia = content.cosa_cambia ?? null;
  const hasGuida = !!(content.guida && content.guida.length > 0);
  const deepenTitle = DEEPEN_LABEL[locale] ?? DEEPEN_LABEL[base] ?? DEEPEN_LABEL.en;
  const otherNames = OTHER_SETTORI[locale] ?? OTHER_SETTORI.en;
  const trialHref = localizePath('/trial', locale);
  const testata = conTestata(model, content, locale, settore);

  const hasProof = !!(content.trust || content.scenario || content.prova_visiva || content.testimonial.fonte);
  const corpoSlot = (
    <>
      <section className="sec stx-b" id="problema">
        <div className="wrap">
          <h2 className="h2" data-rv>{content.pain.title}</h2>
          <div className="stx-cols">
            {content.pain.items.map((it, i) => (
              <div className="stx-col" data-rv key={i}><h3>{it.title}</h3><p>{it.desc}</p></div>
            ))}
          </div>
        </div>
      </section>
      <ModuloScaricabile locale={locale} settore={settore} />
      <section className="sec stx-b stx-b--alt" id="come-funziona">
        <div className="wrap">
          <h2 className="h2" data-rv>{content.workflow.title}</h2>
          <p className="stx-sub" data-rv>{content.workflow.subtitle}</p>
          <ol className="stx-steps">
            {content.workflow.steps.map((st, i) => (
              <li data-rv key={i}><b>{String(i + 1).padStart(2, '0')}</b><div><h3>{st.title}</h3><p>{st.desc}</p></div></li>
            ))}
          </ol>
        </div>
      </section>
      {hasProof && (
        <section className="sec stx-b" id="prova">
          <div className="wrap">
            {content.trust && (<><h2 className="h2" data-rv>{content.trust.title}</h2><p className="stx-sub" data-rv>{content.trust.body}</p></>)}
            {content.prova_visiva && (
              <>
                {!content.trust && <h2 className="h2" data-rv>{content.prova_visiva.title}</h2>}
                <p className="stx-sub" data-rv>{content.prova_visiva.subtitle}</p>
              </>
            )}
            {content.scenario && (
              <blockquote className="stx-q" data-rv>
                <p className="stx-q__k">{content.scenario.title}</p>
                <p>&ldquo;{content.scenario.body}&rdquo;</p>
                <p className="stx-q__r">{content.scenario.resolution}</p>
              </blockquote>
            )}
            {content.testimonial.fonte && (
              <blockquote className="stx-q" data-rv>
                <p>&ldquo;{content.testimonial.quote}&rdquo;</p>
                <p className="stx-q__r"><b>{content.testimonial.author}</b> {content.testimonial.role}</p>
              </blockquote>
            )}
          </div>
        </section>
      )}
      {(content.prima_dopo || content.differenza) && (
        <section className="sec stx-b stx-b--alt" id="confronto">
          <div className="wrap">
            <h2 className="h2" data-rv>{content.prima_dopo?.title ?? content.differenza?.title}</h2>
            {content.prima_dopo && (
              <div className="stx-ba" data-rv>
                <div><p className="stx-ba__k">{sl.before ?? 'Before'}</p><ul>{content.prima_dopo.prima.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
                <div className="stx-ba__on"><p className="stx-ba__k">{sl.after ?? 'With GeoTapp'}</p><ul>{content.prima_dopo.dopo.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
              </div>
            )}
            {content.differenza && (
              <div className="stx-tab" data-rv>
                {content.prima_dopo && <h3>{content.differenza.title}</h3>}
                <p className="stx-sub">{content.differenza.subtitle}</p>
                <div className="stx-tab__g">
                  <div className="stx-tab__r stx-tab__h"><b></b><span>{CLASSIC_CLOCKIN[base] ?? CLASSIC_CLOCKIN.en}</span><span className="on">GeoTapp</span></div>
                  {content.differenza.rows.map((r, i) => (
                    <div className="stx-tab__r" key={i}><b>{r.label}</b><span data-k={CLASSIC_CLOCKIN[base] ?? CLASSIC_CLOCKIN.en}>{r.competitor}</span><span className="on" data-k="GeoTapp">{r.geotapp}</span></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );

  const faqSlot = (
    <>
      <RisorsaFaq title={content.faq.title} items={content.faq.items} schema={false} />
      <section className="sec stx" id="approfondisci">
        <div className="wrap">
          <h2 className="h2" data-rv>{deepenTitle}</h2>
          <div className="stx-list">
            {content.features.items.length > 0 && (
              <Detail title={content.features.title}>
                <dl className="stx-dl">
                  {content.features.items.map((it, i) => (<div key={i}><dt>{it.title}</dt><dd>{it.desc}</dd></div>))}
                </dl>
              </Detail>
            )}
            {cosaCambia && (
              <Detail title={cosaCambia.title}>
                <dl className="stx-dl">
                  {cosaCambia.items.map((it, i) => (<div key={i}><dt>{it.title}</dt><dd>{it.desc}</dd></div>))}
                </dl>
              </Detail>
            )}
            {content.non_gestionale && (
              <Detail title={content.non_gestionale.title}>
                <p>{content.non_gestionale.subtitle}</p>
                <dl className="stx-dl">
                  {content.non_gestionale.items.map((r, i) => (<div key={i}><dt>{r.label}</dt><dd>{r.gestionale} / <b>GeoTapp</b>: {r.geotapp}</dd></div>))}
                </dl>
              </Detail>
            )}
            {hasGuida && content.guida!.map((g, i) => (
              <Detail key={`g-${i}`} title={g.h2}>
                {g.paras.map((para, j) => <p key={j}>{para}</p>)}
                {g.link && <p><Link href={g.link.href}>{g.link.label} &rarr;</Link></p>}
              </Detail>
            ))}
            {content.regional_context && (
              <Detail title={content.regional_context.title}>
                {content.regional_context.paras.map((para, i) => <p key={i}>{para}</p>)}
              </Detail>
            )}
            {regionalItems && regionalItems.length > 0 && (
              <Detail title={regionalTitle}>
                <dl className="stx-dl">
                  {regionalItems.map((it, i) => (<div key={i}><dt>{it.q}</dt><dd>{it.a}</dd></div>))}
                </dl>
              </Detail>
            )}
            {guide.length > 0 && (
              <Detail title={guideTitolo}>
                <ul className="stx-ul">{guide.map((g) => (<li key={g.href}><Link href={g.href}>{g.titolo} &rarr;</Link></li>))}</ul>
              </Detail>
            )}
            {normLinks && normLinks.length > 0 && (
              <Detail title={normTitle}>
                <ul className="stx-ul">{normLinks.map((l, i) => (<li key={`n-${i}`}><Link href={l.href}>{l.label} &rarr;</Link></li>))}</ul>
              </Detail>
            )}
          </div>
          <div className="stx-others">
            <p className="stx-others__k">{CROSS_TITLE[locale] ?? CROSS_TITLE[base] ?? 'Other sectors'}</p>
            <ul>
              {ALTRI.filter((s) => s !== settore).map((s) => (
                <li key={s}><Link href={localizePath(`/settori/${s}`, locale)}>{otherNames[s]}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {children}
    </>
  );

  return (
    <>
      <JsonLd data={webPageSchema} />
      {/* Solo le domande che si leggono in pagina: schema_faq conteneva risposte non visibili. */}
      <JsonLd data={faqSchema} />
      {hasSchemaFaq && (
        <>
          <JsonLd data={{
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: content.meta.title.split(' | ')[0].trim(),
            description: content.meta.description,
            provider: { '@type': 'Organization', name: 'GeoTapp', url: 'https://geotapp.com' },
            url: `https://geotapp.com/${locale}/settori/${settore}/`,
          }} />
          <JsonLd data={{
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'GeoTapp',
            operatingSystem: 'Android, iOS, Web',
            applicationCategory: 'BusinessApplication',
            offers: {
              '@type': 'Offer',
              price: standardRate.amount.toFixed(2),
              priceCurrency: standardCurrency,
              description: `TimeTracker plan from ${standardRate.formatted} per operator per month. 14-day free trial.`,
            },
            url: `https://geotapp.com/${locale}/settori/${settore}/`,
          }} />
        </>
      )}
      <V8Page
        model={testata.model}
        locale={locale}
        css={['next-settori.css']}
        slots={{ strumenti: (
          <>
            {testata.lead && <div className="wrap"><p className="stx-lead" data-rv>{testata.lead}</p></div>}
            {novita}
          </>
        ), corpo: corpoSlot, faq: faqSlot, press: <V8PressBar locale={locale} /> }}
      />
      <TrialClickTracker settore={settore} locale={locale} trialHref={trialHref} />
      <UpdatedOnLine pageKey={pageKey} locale={locale} />
    </>
  );
}
