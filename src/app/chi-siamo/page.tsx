'use client';

/**
 * Chi siamo nella veste v8 "Rivista + Quadrante" (prototipo: chi-siamo.html).
 * I contenuti sono quelli veri del dizionario (chi_siamo): cambia come sono vestiti.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import FounderViewTracker from '@/components/analytics/FounderViewTracker';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { DEFAULT_LOCALE, getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';
import { trackEvent } from '@/lib/analytics';
import { Arrow, AzClosing, Folio, PageAz } from '@/components/v8/azienda/parts';
import { az } from '@/lib/v8/azienda';
import { V8Css } from '@/components/v8/V8Js';
import { srcsetV8 } from '@/lib/v8/srcset';

export default function AboutPage() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const cs = dict.chi_siamo;
  const press = dict.stampa;
  const getLink = (path: string) => localizePath(path, locale);
  // Il titolo ha due righe nel dizionario: la seconda e' in corsivo, come nel prototipo.
  return (
    <PageAz>
      <V8Css href="pagine-azienda.css" />
      <section className="az-top"><div className="wrap">
        <Folio locale={locale} name={cs.badge} n={2} first />
        <div className="az-head"><div>
          <span className="az-occ" data-rv="">{cs.badge}</span>
          <h1 className="az-h1" data-rv="">{cs.hero_title_line1} <br /><em>{cs.hero_title_line2}</em></h1>
          <p className="az-sum" data-rv="">{cs.hero_desc}</p>
          <div className="az-acts" data-rv="">
            <Link className="btn btn--terra" href={getLink('/trial')} onClick={() => trackEvent('trial_click', { cta_source: 'chi_siamo_hero', cta_locale: locale })}>{dict.landing.hero_cta_primary} <Arrow /></Link>
            <Link className="btn btn--line" href={getLink('/contact')}>{cs.cta_btn}</Link>
          </div>
        </div>
        <figure className="rd-side az-fig" data-reveal-photo="">
          <div className="ph"><img src="/v8/shared/img/07-tavolo-sera.webp" {...srcsetV8('/v8/shared/img/07-tavolo-sera.webp')} alt={az(locale, 'altTavolo')} width={1920} height={1280} /></div>
        </figure></div>
      </div></section>

      <section className="az-sec" style={{ paddingTop: 'clamp(28px,5vh,56px)' }}><div className="wrap">
        <Folio locale={locale} name={cs.badge} n={2} />
        <div className="az-story" data-rv="">
          {cs.story.map((para: string, i: number) => <p key={i} dangerouslySetInnerHTML={{ __html: para }} />)}
        </div>
        <p className="az-quote" data-rv="">{cs.mission_quote}</p>
      </div></section>

      <section className="az-dark" aria-label={cs.stats.map((s: { label: string }) => s.label).join(', ')}><div className="wrap"><div className="az-stats">
        {cs.stats.map((s: { number: string; label: string }, i: number) => <div key={i} data-rv=""><b>{s.number}</b><span>{s.label}</span></div>)}
      </div></div></section>

      <section className="az-sec"><div className="wrap">
        <Folio locale={locale} name={cs.values_title} n={3} />
        <h2 className="az-h2" data-rv="">{cs.values_title}</h2>
        <div className="az-vals">
          {cs.values.map((v: { title: string; desc: string }, i: number) => (
            <article key={i} data-rv=""><span className="nn">{String(i + 1).padStart(2, '0')}</span><b>{v.title}</b><p>{v.desc}</p></article>
          ))}
        </div>
      </div></section>

      <section className="az-sec az-sec--alt"><div className="wrap">
        <Folio locale={locale} name={cs.founder.section_label} n={4} />
        <div className="az-fnd rd-side">
          <figure className="az-fig" data-reveal-photo="">
            <div className="ph"><img src="/michele-petraroli-closeup.webp" alt={`${cs.founder.name}, ${cs.founder.role} GeoTapp`} width={1254} height={1254} loading="lazy" /></div>
          </figure>
          <div data-rv="">
            <FounderViewTracker source="chi_siamo" />
            <p className="az-kick">{cs.founder.section_label}</p>
            <h2 className="az-name">{cs.founder.name}</h2>
            <p className="az-role">{cs.founder.role}</p>
            <p className="az-pro" style={{ marginTop: 20, maxWidth: '60ch' }}>{cs.founder.bio}</p>
            <p className="az-kick" style={{ marginTop: 28, marginBottom: 0 }}>{cs.founder.expertise_label}</p>
            <div className="az-chips2">{cs.founder.expertise.map((e: string) => <span key={e}>{e}</span>)}</div>
            <div className="az-acts">
              <a className="btn btn--line" href="https://www.linkedin.com/in/mikepetraroli/" target="_blank" rel="noopener noreferrer nofollow me">{cs.founder.cta_linkedin}</a>
              <Link className="btn btn--line" href={getLink('/contact')}>{cs.founder.cta_email}</Link>
              <Link className="btn btn--line" href={getLink('/stampa')}>{press.hero_title}</Link>
            </div>
          </div>
        </div>
      </div></section>

      <section className="az-sec"><div className="wrap">
        <Folio locale={locale} name={cs.cta_btn} n={5} />
        <div className="az-two rd-side">
          <h2 className="az-h2" data-rv="">{cs.cta_title}</h2>
          <div data-rv="">
            <p className="az-lede">{cs.cta_desc}</p>
            <div className="az-acts"><Link className="btn btn--terra" href={getLink('/contact')}>{cs.cta_btn} <Arrow /></Link></div>
          </div>
        </div>
      </div></section>

      <AzClosing locale={locale} source="chi_siamo_end" />
    </PageAz>
  );
}
