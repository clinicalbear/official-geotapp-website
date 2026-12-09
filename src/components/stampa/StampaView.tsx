/**
 * Ufficio stampa nella veste v8 "Rivista + Quadrante" (prototipo: stampa.html).
 * I contenuti sono quelli veri del dizionario (stampa) e dei dati stampa reali
 * (@/lib/press/data): cambia come sono vestiti, non cosa dicono. Componente
 * server; la rassegna (filtro per paese, uscite programmate) e il modulo del
 * media kit sono componenti client.
 */

import type { SiteDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { PRESS_COVERAGE, PRESS_RELEASES, hasPress, pressRel } from '@/lib/press/data';
import PressKitForm from '@/components/stampa/PressKitForm';
import PressRassegna from '@/components/stampa/PressRassegna';
import { Arrow, ArrowOut, AzClosing, Folio, PageAz } from '@/components/v8/azienda/parts';
import { CopyBlock } from '@/components/v8/azienda/Interactive';
import { az, bcp47, splitLast } from '@/lib/v8/azienda';

const PRESS_SOCIALS: { label: string; href: string }[] = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/110850300/' },
  { label: 'Instagram', href: 'https://www.instagram.com/geotapp_official/' },
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61573628884608' },
  { label: 'X', href: 'https://x.com/GeoTappOfficial' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@geotapp' },
  { label: 'YouTube', href: 'https://www.youtube.com/@GeoTappOfficial' },
];

/** Testi alternativi delle foto e etichetta del pulsante "copia" (de/it/en, le altre lingue ricadono sull'inglese). */
const FOUNDER_ALT: Record<string, string> = {
  it: 'Michele Angelo Petraroli, fondatore di GeoTapp',
  en: 'Michele Angelo Petraroli, founder of GeoTapp',
  de: 'Michele Angelo Petraroli, Gründer von GeoTapp',
  nl: 'Michele Angelo Petraroli, oprichter van GeoTapp',
  fr: 'Michele Angelo Petraroli, fondateur de GeoTapp',
  es: 'Michele Angelo Petraroli, fundador de GeoTapp',
  pt: 'Michele Angelo Petraroli, fundador da GeoTapp',
  da: 'Michele Angelo Petraroli, grundlægger af GeoTapp',
  sv: 'Michele Angelo Petraroli, grundare av GeoTapp',
  nb: 'Michele Angelo Petraroli, grunnlegger av GeoTapp',
  el: 'Michele Angelo Petraroli, ιδρυτής του GeoTapp',
  ru: 'Микеле Анджело Петрароли, основатель GeoTapp',
};
const FOUNDER_ALT_STAGE: Record<string, string> = {
  it: 'Michele Angelo Petraroli, fondatore di GeoTapp, sul palco',
  en: 'Michele Angelo Petraroli, founder of GeoTapp, on stage',
  de: 'Michele Angelo Petraroli, Gründer von GeoTapp, auf der Bühne',
  nl: 'Michele Angelo Petraroli, oprichter van GeoTapp, op het podium',
  fr: 'Michele Angelo Petraroli, fondateur de GeoTapp, sur scène',
  es: 'Michele Angelo Petraroli, fundador de GeoTapp, en el escenario',
  pt: 'Michele Angelo Petraroli, fundador da GeoTapp, no palco',
  da: 'Michele Angelo Petraroli, grundlægger af GeoTapp, på scenen',
  sv: 'Michele Angelo Petraroli, grundare av GeoTapp, på scen',
  nb: 'Michele Angelo Petraroli, grunnlegger av GeoTapp, på scenen',
  el: 'Michele Angelo Petraroli, ιδρυτής του GeoTapp, στη σκηνή',
  ru: 'Микеле Анджело Петрароли, основатель GeoTapp, на сцене',
};
const COPY_LABEL: Record<string, string> = { it: 'Copia', en: 'Copy', de: 'Kopieren', nl: 'Kopiëren', fr: 'Copier', es: 'Copiar', pt: 'Copiar', da: 'Kopiér', sv: 'Kopiera', nb: 'Kopier', el: 'Αντιγραφή', ru: 'Копировать' };


export default function StampaView({
  d,
  locale,
  allResourcesLabel,
}: {
  d: SiteDictionary['stampa'];
  locale: AppLocale;
  allResourcesLabel: string;
}) {
  const facts = d.facts.filter((f) => !f.v.includes('{{'));
  const t = splitLast(d.hero_title);
  const hasCoverage = hasPress(PRESS_COVERAGE);
  const fmtDate = new Intl.DateTimeFormat(bcp47(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const logos = [
    { name: 'GeoTapp', src: '/LogoGeoTapp.webp' },
    { name: 'GeoTapp Flow', src: '/logoFlow.webp' },
    { name: 'TimeTracker', src: '/logoTT.webp' },
    { name: 'Verifier', src: '/logoVerifier.webp' },
  ];
  const photos = [
    { src: '/michele-petraroli-closeup.webp', alt: FOUNDER_ALT[locale] ?? FOUNDER_ALT.en, label: d.photo_download_3, w: 1254, h: 1254 },
    { src: '/michele-petraroli-2.webp', alt: FOUNDER_ALT_STAGE[locale] ?? FOUNDER_ALT_STAGE.en, label: d.photo_download_2, w: 863, h: 863 },
    { src: '/michele-petraroli-closeup-wide.webp', alt: FOUNDER_ALT[locale] ?? FOUNDER_ALT.en, label: d.photo_download_wide, w: 2048, h: 1272 },
  ];
  const copyLabel = COPY_LABEL[locale] ?? COPY_LABEL.en;
  const toc: [string, string][] = [
    ...(hasCoverage ? [['rassegna', d.coverage_label] as [string, string]] : []),
    ['in-breve', `${d.boilerplate_label} / ${d.facts_label}`],
    ['fondatore', d.founder_label],
    ['risorse', d.resources_label],
    ['contatti', d.contact_label],
  ];

  return (
    <PageAz>
      <section className="az-top"><div className="wrap">
        <Folio locale={locale} name={d.hero_title} n={1} first />
        <div className="az-head"><div>
          <span className="az-occ" data-rv="">{d.hero_title}</span>
          <h1 className="az-h1" data-rv="">{t.head}<em>{t.last}</em></h1>
          <p className="az-sum" data-rv="">{d.hero_desc}</p>
          <div className="az-acts" data-rv="">
            {hasCoverage && <a className="btn btn--terra" href="#rassegna">{d.coverage_label} <Arrow /></a>}
            <a className="btn btn--line" href="#risorse">{d.resources_label}</a>
            <a className="btn btn--line" href="#contatti">{d.contact_label}</a>
          </div>
        </div>
        <nav className="rd-side az-meta" data-rv="" aria-label={az(locale, 'inIssue')}>
          <span className="az-meta__k">{az(locale, 'inIssue')}</span>
          <ol>{toc.map(([id, label], i) => <li key={id}><a href={`#${id}`}><b>{String(i + 1).padStart(2, '0')}</b><span>{label}</span></a></li>)}</ol>
        </nav></div>
      </div></section>

      <PressRassegna locale={locale} labels={{ title: d.coverage_label, note: d.coverage_note }} />

      <section className="az-sec az-sec--alt" id="in-breve"><div className="wrap">
        <Folio locale={locale} name={d.boilerplate_label} n={3} />
        <div className="az-two az-two--e">
          <div data-rv="">
            <p className="az-kick">{d.boilerplate_label}</p>
            <CopyBlock text={d.boilerplate_short} label={copyLabel} doneLabel={az(locale, 'copied')} />
            <CopyBlock text={d.boilerplate_long} label={copyLabel} doneLabel={az(locale, 'copied')} />
          </div>
          <div data-rv="">
            <p className="az-kick">{d.facts_label}</p>
            <dl className="az-facts rd-side">
              {facts.map((f) => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}
            </dl>
          </div>
        </div>
      </div></section>

      <section className="az-sec" id="fondatore"><div className="wrap">
        <Folio locale={locale} name={d.founder_label} n={4} />
        <div className="az-found">
          <div data-rv=""><p className="az-kick">{d.founder_label}</p><h2 className="az-name">Michele Angelo Petraroli</h2></div>
          <p className="az-pro" data-rv="">{d.founder_bio}</p>
        </div>
        <div className="az-photos">
          {photos.map((p) => (
            <figure key={p.src} data-reveal-photo="">
              <div className="ph"><img src={p.src} alt={p.alt} width={p.w} height={p.h} loading="lazy" /></div>
              <div className="az-dl"><a href={p.src} download>{p.label}</a><span>.webp</span></div>
            </figure>
          ))}
        </div>
      </div></section>

      <section className="az-sec az-sec--alt" id="risorse"><div className="wrap">
        <Folio locale={locale} name={d.resources_label} n={5} />
        <div className="az-two az-two--e">
          <div data-rv="">
            <h2 className="az-h2">{d.resources_label}</h2>
            <p className="az-lede" style={{ marginTop: 18 }}>{d.resources_intro}</p>
            <div className="az-logos">
              {logos.map((logo) => (
                <a key={logo.name} className="rd-side" href={logo.src} download>
                  <span className="thumb"><img src={logo.src} alt={logo.name} loading="lazy" /></span>
                  <b>{logo.name}</b>
                  <span className="s">{d.logo_download}</span>
                </a>
              ))}
            </div>
          </div>
          <PressKitForm d={d} locale={locale} />
        </div>
        <div className="az-rows" data-rv="">
          <a className="rd-side" href={localizePath('/risorse/gps-lavoratori-ue/', locale)}><span>{d.asset_map}</span><small></small><ArrowOut /></a>
          <a className="rd-side" href={localizePath('/risorse/generatore-informativa-gps/', locale)}><span>{d.asset_facsimile}</span><small></small><ArrowOut /></a>
          {/* Risposta GeoTapp alla consultazione UK (DBT, chiusa il 30/09/2026), inviata il
              10/09 con consenso alla pubblicazione integrale. Il PDF e' quello inviato, invariato. */}
          <a className="rd-side" href="/downloads/geotapp-response-uk-workplace-monitoring-consultation-2026.pdf" target="_blank" rel="noopener"><span>{d.asset_uk_consultation}</span><small>.pdf</small><ArrowOut /></a>
          <a className="rd-side" href={localizePath('/risorse/', locale)}><span>{allResourcesLabel}</span><small></small><ArrowOut /></a>
        </div>
      </div></section>

      {hasPress(PRESS_RELEASES) && (
        <section className="az-sec"><div className="wrap">
          <h2 className="az-h2" data-rv="">{d.releases_label}</h2>
          <div className="az-rows" data-rv="">
            {PRESS_RELEASES.map((item) => (
              <a key={item.url} className="rd-side" href={item.url} target="_blank" rel={pressRel(item)}>
                <span>{item.outlet} · {item.title}</span><small>{fmtDate.format(new Date(`${item.date}T00:00:00Z`))}</small><ArrowOut />
              </a>
            ))}
          </div>
        </div></section>
      )}

      <section className="az-sec az-dark" id="contatti"><div className="wrap">
        <Folio locale={locale} name={d.contact_label} n={6} />
        <div className="az-ctg rd-side">
          <div>
            <p className="az-kick" data-rv="">{d.contact_label}</p>
            <h2 className="az-h2" data-rv="">{d.contact_office}</h2>
            <div className="az-acts" data-rv=""><a className="btn btn--terra" href={`mailto:${d.contact_email}`}>{d.contact_email}</a></div>
          </div>
          <div className="az-soc az-soc--l" data-rv="">
            {PRESS_SOCIALS.map(({ label, href }) => (
              <a key={label} className="rd-side" href={href} target="_blank" rel="noopener noreferrer nofollow">{label}</a>
            ))}
          </div>
        </div>
      </div></section>

      <AzClosing locale={locale} />
    </PageAz>
  );
}
