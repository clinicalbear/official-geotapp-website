import Link from 'next/link';
import { DEFAULT_LOCALE, type AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { PcFolioTop, PcFolio } from '@/components/v8/PcFolio';
import PcNastro from '@/components/v8/PcNastro';
import V8PressBar from '@/components/v8/V8PressBar';
import { V8Css } from '@/components/v8/V8Js';
import { V8Js } from '@/components/v8/V8Js';
import { pcUi } from '@/lib/v8/pc-ui';

import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalPageBlock } from '@/content/regional-pages';
import { srcsetV8 } from '@/lib/v8/srcset';
import { HUB_COPY } from '@/lib/v8/settori-hub-copy';
interface Props {
  locale?: AppLocale;
}


// Stesse foto della griglia settori della home (HomeClient.tsx SETTORI_IMGS):
// solo bg1/bg2/bg3 disponibili, riusate con object-position diversa per varietà.
// Foto e punto di fuoco delle otto schede, come nel prototipo v8 (public/v8/shared/img).
const CARD_IMG: Record<string, { img: string; pos: string }> = {
  installatori: { img: '/v8/shared/img/11-furgone-mattino.webp', pos: '80% 50%' },
  sicurezza: { img: '/v8/shared/img/05-vigilanza-evento.webp', pos: '42% 50%' },
  pulizie: { img: '/v8/shared/img/03-pulizie-scale.webp', pos: '70% 50%' },
  elettricisti: { img: '/v8/shared/img/09-elettricista-quadro.webp', pos: '69% 50%' },
  idraulici: { img: '/v8/shared/img/01-idraulico-lavello.webp', pos: '50% 50%' },
  termoidraulici: { img: '/v8/shared/img/02-caldaia-balcone.webp', pos: '69% 50%' },
  edilizia: { img: '/v8/shared/img/04-cantiere-ferri.webp', pos: '62% 50%' },
  manutenzione: { img: '/v8/shared/img/13-manutenzione.webp', pos: '50% 50%' },
};

// Divide un titolo reale "Frase uno. Frase due." nelle due righe dell'h1
// (seconda riga in corsivo). Se il titolo non ha questa forma resta su una riga sola.
function splitTitle(title: string): [string, string | null] {
  const idx = title.indexOf('. ');
  if (idx === -1 || idx === title.length - 2) return [title, null];
  return [title.slice(0, idx + 1), title.slice(idx + 2)];
}

export default function SettoriPage({ locale }: Props) {
  const l = locale ?? DEFAULT_LOCALE;
  const copy = HUB_COPY[l] ?? HUB_COPY['en'];
  const dict = getDictionary(l) as any;
  const sectorsLabel: string = dict?.navbar?.sectors?.label ?? 'Settori';
  const sectorNames: Record<string, string> = dict?.navbar?.sectors ?? {};
  const [h1a, h1b] = splitTitle(copy.title);
  const ui = pcUi(l);

  const cards = [
    { slug: 'installatori', label: copy.installatori, desc: copy.installatori_desc },
    { slug: 'sicurezza', label: copy.sicurezza, desc: copy.sicurezza_desc },
    { slug: 'pulizie', label: copy.pulizie, desc: copy.pulizie_desc },
    { slug: 'elettricisti', label: copy.elettricisti, desc: copy.elettricisti_desc },
    { slug: 'idraulici', label: copy.idraulici, desc: copy.idraulici_desc },
    { slug: 'termoidraulici', label: sectorNames.termoidraulici, desc: copy.termoidraulici_desc },
    { slug: 'edilizia', label: sectorNames.edilizia, desc: copy.edilizia_desc },
    { slug: 'manutenzione', label: sectorNames.manutenzione, desc: copy.manutenzione_desc },
  ];

  return (
    <>
      <V8Css href="pagine-confronti.css" />
      <section className="pc-top" data-hero="">
        <div className="wrap">
          <nav className="pc-crumb" aria-label={ui.crumbAria}>
            <Link href={localizePath('/', l)}>Home</Link><i>/</i><span aria-current="page">{sectorsLabel}</span>
          </nav>
          <PcFolioTop locale={l} section={sectorsLabel} page={1} />
          <div className="pc-mast">
            <p className="kicker pc-badge hero__fade">{sectorsLabel}</p>
            <h1 className="pc-h1" aria-label={copy.title}>
              <span className="mask"><span className="ln">{h1a}</span></span>
              {h1b && <> <span className="mask"><span className="ln"><em>{h1b}</em></span></span></>}
            </h1>
            <div className="pc-lede hero__fade"><p>{copy.subtitle}</p></div>
          </div>
        </div>
      </section>

      <section className="sec pc-sec">
        <div className="wrap">
          <PcFolio locale={l} section={sectorsLabel} page={2} />
          <div className="pc-scs">
            {cards.map((c, i) => {
              const img = CARD_IMG[c.slug] ?? CARD_IMG.installatori;
              return (
                <Link key={c.slug} className={`pc-sc pc-sc--${i + 1}`} data-rv="" href={localizePath(`/settori/${c.slug}`, l)}>
                  <div className="ph pc-sc__ph">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.img} {...srcsetV8(img.img)} sizes="(max-width:900px) 100vw, 50vw" alt={c.label} width={1920} height={1080} loading="lazy" style={{ objectPosition: img.pos }} />
                  </div>
                  <span className="pc-card__n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{c.label}</h3>
                  <p>{c.desc}</p>
                  <span className="pc-card__go">{copy.cta}{' '}
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 16 16"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <V8PressBar locale={l} />

      <RegionalNote block={isRegionLocale(l) ? regionalPageBlock('sector-index', l) : null} />
      <PcNastro locale={l} />
      <V8Js src="pagine-confronti.js" />
    </>
  );
}
