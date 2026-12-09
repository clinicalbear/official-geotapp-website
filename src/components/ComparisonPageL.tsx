/**
 * Template delle pagine di confronto singole (/confronto/geotapp-vs-NOME/),
 * nella veste v8 "Rivista + Quadrante" (prototipo: confronto-<nome>.html,
 * pagine-confronti.css). Dal 09/12/2026 e' un RIVESTIMENTO: i contenuti
 * (badge, h1, tabella, FAQ, nota, riga di data e fonti) restano quelli VERI
 * di ogni pagina e arrivano via props; questo componente non inventa testi.
 * Ogni geotapp-vs-NOME/page.tsx possiede ancora META, FAQ, righe, generateMetadata
 * e schema.org, esattamente come prima.
 */
import Link from 'next/link';
import { TrialCTALink } from '@/components/analytics/TrialCTALink';
import { CompareBlogLink } from '@/components/CompareBlogLink';
import { BREADCRUMB_LABEL, HOME_LABEL } from '@/lib/seo/comparisonSchema';
import { V8Css, V8Js } from '@/components/v8/V8Js';
import { PcFolio, PcFolioTop } from '@/components/v8/PcFolio';
import PcNastro from '@/components/v8/PcNastro';
import V8PressBar from '@/components/v8/V8PressBar';
import PcClosing, { ArrowIcon } from '@/components/v8/PcClosing';
import { pcUi } from '@/lib/v8/pc-ui';
import { yesNo } from '@/lib/v8/yesno';
import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalCompareBlock } from '@/content/regional-pages';

export type ComparisonRow = { feature: string; geotapp: boolean; competitor: boolean };
export type ComparisonFaqItem = { q: string; a: string };

export interface ComparisonPageLProps {
  locale: string;
  /** Nome visualizzato del competitor, es. "Clockify". */
  competitorName: string;
  /** Slug usato nei trackEvent/CompareBlogLink gia' esistenti, es. "clockify". */
  competitorId: string;
  badge: string;
  h1sub: string;
  desc: string;
  summaryLabel: string;
  summaryText: string;
  featuresTitle: string;
  featureColLabel: string;
  /** Paragrafo neutro estraibile dall'AI subito sotto la tabella (solo alcune pagine). */
  tableTakeaway?: string;
  footnote: string;
  diffTitle: string;
  geoItems: string[];
  compItems: string[];
  note?: { title: string; text: string };
  extraList?: { title: string; items: string[] };
  rows: ComparisonRow[];
  faqItems: ComparisonFaqItem[];
  ctaTitle: string;
  ctaDesc: string;
  ctaBtn: string;
  /** CompareBlogLink rende nulla da sola se non c'e' un articolo gemello: si passa sempre. */
  showBlogLink?: boolean;
}

const num = (i: number) => String(i + 1).padStart(2, '0');

function List({ items }: { items: string[] }) {
  return (
    <ol className="pc-list">
      {items.map((li, i) => <li key={i}><b>{num(i)}</b><span>{li}</span></li>)}
    </ol>
  );
}

export default function ComparisonPageL({
  locale,
  competitorName,
  competitorId,
  badge,
  h1sub,
  desc,
  summaryLabel,
  summaryText,
  featuresTitle,
  featureColLabel,
  tableTakeaway,
  footnote,
  diffTitle,
  geoItems,
  compItems,
  note,
  extraList,
  rows,
  faqItems,
  ctaTitle,
  ctaDesc,
  ctaBtn,
  showBlogLink = true,
}: ComparisonPageLProps) {
  const homeLabel = HOME_LABEL[locale] ?? HOME_LABEL.en;
  const compareLabel = BREADCRUMB_LABEL[locale] ?? BREADCRUMB_LABEL.en;
  const trialHref = `/${locale}/trial/`;
  const trialSource = `confronto_vs_${competitorId}`;
  const u = pcUi(locale);
  const [yes, no] = yesNo(locale);
  const h1a = `GeoTapp vs ${competitorName}:`;
  let page = 1;

  return (
    <div className="pc pc-vs">
      <V8Css href="pagine-confronti.css" />
      <V8Css href="next-confronti.css" />
      <V8Js src="pagine-confronti.js" />

      {/* ── testata ── */}
      <section className="pc-top" data-hero>
        <div className="wrap">
          <nav className="pc-crumb" aria-label={u.crumbAria}>
            <Link href={`/${locale}/`}>{homeLabel}</Link><i>/</i>
            <Link href={`/${locale}/confronto/`}>{compareLabel}</Link><i>/</i>
            <span aria-current="page">vs {competitorName}</span>
          </nav>
          <PcFolioTop locale={locale} section={compareLabel} page={page++} />
          <div className="pc-mast pc-mast--w">
            <p className="kicker pc-badge hero__fade">{badge}</p>
            <h1 className="pc-h1" aria-label={`${h1a} ${h1sub}`}>
              <span className="mask"><span className="ln">{h1a}</span></span>{' '}
              <span className="mask"><span className="ln"><em>{h1sub}</em></span></span>
            </h1>
            <div className="pc-lede hero__fade">
              <p>{desc}</p>
              <div className="hero__fade">
                <TrialCTALink href={trialHref} source={trialSource} className="btn btn--terra">{ctaBtn} <ArrowIcon /></TrialCTALink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── tabella comparativa ── */}
      <section className="sec pc-tab">
        <div className="wrap">
          <PcFolio locale={locale} section={u.secCompare} page={page++} />
          <div className="pc-tab__g">
            <h2 className="h2 pc-h2" data-rv>{featuresTitle}</h2>
            <div className="pc-tab__side">
              <p className="pc-sum" data-rv><b>{summaryLabel}</b> {summaryText}</p>
              {note && (
                <div className="pc-note" data-rv><h3>{note.title}</h3><p>{note.text}</p></div>
              )}
            </div>
            <div className="pc-tab__main" data-rv>
              <table className="pc-t">
                <caption className="sr">{featuresTitle}</caption>
                <thead>
                  <tr>
                    <th scope="col">{featureColLabel}</th>
                    <th scope="col" className="c gt">GeoTapp</th>
                    <th scope="col" className="c">{competitorName}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <th scope="row">{row.feature}</th>
                      <td className="c gt">{row.geotapp ? <span className="y" aria-hidden="true">✓</span> : <span className="n" aria-hidden="true">—</span>}<span className="sr">{row.geotapp ? yes : no}</span></td>
                      <td className="c">{row.competitor ? <span className="y" aria-hidden="true">✓</span> : <span className="n" aria-hidden="true">—</span>}<span className="sr">{row.competitor ? yes : no}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {tableTakeaway && <p className="pc-take">{tableTakeaway}</p>}
              <p className="pc-foot">{footnote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── due strumenti, sul verde ── */}
      <section className="sec dark pc-diff">
        <div className="wrap">
          <PcFolio locale={locale} section={u.secTwo} page={page++} />
          <h2 className="h2" data-rv>{diffTitle}</h2>
          <div className="pc-cols" data-rv>
            <div className="pc-col pc-col--g"><h3>GeoTapp</h3><List items={geoItems} /></div>
            <div className="pc-col"><h3>{competitorName}</h3><List items={compItems} /></div>
          </div>
        </div>
      </section>

      {/* ── elenco extra: casi d'uso o quando conviene l'altro ── */}
      {extraList && (
        <section className="sec pc-extra">
          <div className="wrap">
            <PcFolio locale={locale} section={extraList.title} page={page++} />
            <div className="pc-extra__g">
              <h2 className="h2" data-rv>{extraList.title}</h2>
              <ol className="pc-list" data-rv>
                {extraList.items.map((item, i) => <li key={i}><b>{num(i)}</b><span>{item}</span></li>)}
              </ol>
            </div>
          </div>
        </section>
      )}

      <PcNastro locale={locale} />

      {/* ── citati su: solo stampa vera ── */}
      <V8PressBar locale={locale} />

      <RegionalNote variant="v8" block={isRegionLocale(locale) ? regionalCompareBlock(competitorName, locale) : null} />

      {/* ── domande ── */}
      <section className="sec pc-faq">
        <div className="wrap">
          <PcFolio locale={locale} section={u.secFaq} page={page} />
          <div className="pc-faq__g">
            <h2 className="h2" data-rv>FAQ</h2>
            <div className="pc-faq__l" data-rv>
              {faqItems.map((item, i) => (
                <details key={i} open={i === 0}>
                  <summary><span className="pc-q__n">{num(i)}</span><h3>{item.q}</h3><i aria-hidden="true" /></summary>
                  <div className="pc-q__a"><p>{item.a}</p></div>
                </details>
              ))}
            </div>
          </div>
          {showBlogLink && <CompareBlogLink competitor={competitorId} locale={locale} variant="v8" />}
        </div>
      </section>

      <PcClosing title={ctaTitle} text={ctaDesc}>
        <TrialCTALink href={trialHref} source={trialSource} className="btn btn--terra">{ctaBtn} <ArrowIcon /></TrialCTALink>
      </PcClosing>
    </div>
  );
}
