import type { Metadata } from 'next';
import Link from 'next/link';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import { translatePath } from '@/lib/i18n/slug-map';
import type { AppLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import VideoGiro from '@/components/VideoGiro';
import { V8Css } from '@/components/v8/V8Js';
import V8Closing from '@/components/v8/V8Closing';
import { az, issueLabel, pageNo } from '@/lib/v8/azienda';
import {
  GIRO_CAPITOLI,
  giroMiniatura,
  giroYouTube,
  linguaGiro,
  orologio,
} from '@/lib/video-giro';
import { GIRO_CONTENUTI } from '@/lib/video-giro-contenuti';
import { giroVideoJsonLd } from '@/lib/video-giro-jsonld';
import { applyRegionalMeta } from '@/content/regional-pages';

export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

const BASE_URL = 'https://geotapp.com';

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(locale as AppLocale).videoGiro;
  const url = `${BASE_URL}/${locale}${translatePath('/video/', locale as AppLocale)}`;
  const miniatura = `${BASE_URL}${giroMiniatura(locale)}`;

  return {
    title: { absolute: `${t.page.metaTitle} | GeoTapp` },
    description: t.page.metaDescription,
    alternates: buildLocaleAlternates(locale, '/video/'),
    openGraph: {
      title: t.page.metaTitle,
      description: t.page.metaDescription,
      type: 'video.other',
      url,
      images: [{ url: miniatura, width: 1200, height: 675, alt: t.posterAlt }],
      videos: [{ url: `${BASE_URL}/video/giro-${linguaGiro(locale)}.mp4`, type: 'video/mp4', width: 1920, height: 1080 }],
    },
    twitter: {
      card: 'player',
      title: t.page.metaTitle,
      description: t.page.metaDescription,
      images: [miniatura],
    },
  };
}

export default async function VideoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const dict = getDictionary(locale as AppLocale);
  const t = dict.videoGiro;
  const contenuto = GIRO_CONTENUTI[linguaGiro(locale)];
  // Il titolo in due tempi come nel prototipo: l'ultima parte, in corsivo, e' la promessa.
  const parole = t.page.h1.split(' ');
  const taglio = Math.max(1, parole.length - Math.ceil(parole.length * 0.45));
  const h1 = { head: `${parole.slice(0, taglio).join(' ')} `, last: parole.slice(taglio).join(' ') };

  const percorso = `/${locale}${translatePath('/video/', locale as AppLocale)}`;
  const trialHref = `/${locale}${translatePath('/trial/', locale as AppLocale)}`;
  const prodotti = [
    { nome: 'GeoTapp Flow', href: `/${locale}${translatePath('/products/geotapp-flow/', locale as AppLocale)}` },
    { nome: 'GeoTapp TimeTracker', href: `/${locale}${translatePath('/products/geotapp-timetracker/', locale as AppLocale)}` },
    { nome: 'GeoTapp Verifier', href: `/${locale}${translatePath('/products/geotapp-verifier/', locale as AppLocale)}` },
  ];

  const videoSchema = giroVideoJsonLd(locale, percorso);
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GeoTapp', item: `${BASE_URL}/${locale}/` },
      { '@type': 'ListItem', position: 2, name: t.page.h1, item: `${BASE_URL}${percorso}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-azienda.css" />
      <section className="pp-hero" data-hero=""><div className="wrap">
        <div className="pp-hero__top"><span>{t.kicker}</span><span>{az(locale, 'no')} 01</span><span>{pageNo(locale, 1)}</span></div>
        <div className="pp-hero__g"><div className="pp-hero__txt">
          <h1 className="pp-h1" aria-label={t.page.h1}><span className="mask"><span className="ln">{h1.head}<em>{h1.last}</em></span></span></h1>
          <p className="pp-sub hero__fade">{t.page.intro}</p>
        </div></div>
      </div></section>

      {/* ── il video, alto nella pagina: chi e' arrivato qui e' venuto per questo ── */}
      <section className="sec pp-sec"><div className="wrap">
        <div className="folio"><span>GeoTapp · {issueLabel(locale)}</span><span>{az(locale, 'theVideo')}</span><span>{pageNo(locale, 2)}</span></div>
        <div data-rv="">
          <VideoGiro locale={locale as AppLocale} capitoli subito id="giro" v8 />
        </div>
      </div></section>

      {/* ── la trascrizione: quello che Google legge, e quello che si legge in ufficio senza cuffie ── */}
      <section className="sec pp-sec pp-sec--paper2"><div className="wrap">
        <div className="folio"><span>GeoTapp · {issueLabel(locale)}</span><span>{t.page.transcriptTitle}</span><span>{pageNo(locale, 3)}</span></div>
        <div className="pp-intro"><h2 className="h2" data-rv="">{t.page.transcriptTitle}</h2><p data-rv="">{t.page.transcriptNote}</p></div>
        <ol className="pp-tr2" data-rv="">
          {contenuto.trascrizione.map((voce) => (
            <li key={voce.da}><time>{orologio(voce.da)}</time><span>{voce.testo}</span></li>
          ))}
        </ol>
      </div></section>

      {/* ── i sette atti, come indice e come rimando alle tre pagine ── */}
      <section className="sec pp-sec"><div className="wrap">
        <div className="folio"><span>GeoTapp · {issueLabel(locale)}</span><span>{t.page.actsTitle}</span><span>{pageNo(locale, 4)}</span></div>
        <div className="pp-intro"><h2 className="h2" data-rv="">{t.page.actsTitle}</h2></div>
        <ol className="pp-acts7" data-rv="">
          {contenuto.atti.map((atto, i) => (
            // Il minuto e' scritto, non linkato: i salti veri stanno sotto al video.
            <li key={atto}><time>{orologio(GIRO_CAPITOLI[i].da)}</time><span>{atto}</span></li>
          ))}
        </ol>
        <p className="pp-note" data-rv="">
          {prodotti.map((p, i) => (
            <span key={p.nome}>{i > 0 ? ' · ' : ''}<Link href={p.href} className="pp-link">{p.nome}</Link></span>
          ))}
        </p>
      </div></section>

      {/* ── quello che il video non e': sta scritto qui, non in una nota in fondo ── */}
      <section className="sec pp-sec"><div className="wrap">
        <div className="folio"><span>GeoTapp · {issueLabel(locale)}</span><span>{t.page.honestyTitle}</span><span>{pageNo(locale, 5)}</span></div>
        <div className="pp-two">
          <div data-rv=""><h2 className="h2" style={{ fontSize: 'clamp(2rem,3.8vw,3.4rem)' }}>{t.page.honestyTitle}</h2></div>
          <div className="pp-txt" data-rv="">
            <p>{t.page.honesty}</p>
            <p><a className="pp-link" href={giroYouTube(locale)} target="_blank" rel="noopener">{t.youtube}</a> {t.page.youtubeNote}</p>
          </div>
        </div>
      </div></section>

      <V8Closing
        title={<>{t.page.ctaTitle}</>}
        text={<>{t.page.ctaText}</>}
        cta={dict.landing.hero_cta_primary}
        href={trialHref}
      />
    </>
  );
}


// Title e description per mercato nelle varianti inglesi (audit SEO 01/12/2026).
export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
