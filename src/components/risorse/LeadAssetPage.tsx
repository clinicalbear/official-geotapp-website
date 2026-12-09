import type { Metadata } from 'next';
import Link from 'next/link';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { SUPPORTED_LOCALES } from '@/lib/i18n/config';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { JsonLd } from '@/components/seo/JsonLd';
import { ResPage, ResTop, ResSec } from '@/components/risorse/v8/ResKit';
import LeadAssetGate from '@/components/risorse/LeadAssetGate';
import { ASSETS, COPY, UI, baseLocale } from '@/content/lead-assets';
import type { AssetKey } from '@/content/lead-assets';

/**
 * Pagina di una risorsa scaricabile dietro email (manuale, checklist).
 * In italiano e' la pagina vera; nelle altre dieci lingue e' la stessa pagina
 * tradotta, con l'avviso che l'edizione in quella lingua e' in arrivo, la
 * raccolta email e, intanto, la copia italiana.
 */

export function safeLocale(locale: string): AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : ('it' as AppLocale);
}

export async function leadAssetMetadata(
  asset: AssetKey,
  params: Promise<{ locale: string }>,
): Promise<Metadata> {
  const { locale } = await params;
  const l = safeLocale(locale);
  const c = COPY[baseLocale(l)][asset];
  const a = ASSETS[asset];
  return {
    title: { absolute: c.metaTitle },
    description: c.metaDesc,
    alternates: buildLocaleAlternates(locale, a.path),
    openGraph: {
      url: buildCanonicalUrl(locale, a.path),
      type: 'website',
      title: c.metaTitle,
      description: c.metaDesc,
      images: [{ url: a.cover ?? '/og-default.png', alt: c.h1 }],
    },
  };
}

export async function LeadAssetPage({
  asset,
  params,
}: {
  asset: AssetKey;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const l = safeLocale(locale);
  const ui = UI[baseLocale(l)];
  const c = COPY[baseLocale(l)][asset];
  const a = ASSETS[asset];
  const isIt = baseLocale(l) === 'it';

  const schema = {
    '@context': 'https://schema.org',
    '@type': asset === 'manuale' ? 'Book' : 'CreativeWork',
    name: c.h1,
    alternateName: c.subtitle,
    description: c.metaDesc,
    inLanguage: l,
    author: { '@type': 'Person', name: 'Michele Angelo Petraroli' },
    publisher: { '@type': 'Organization', name: 'GeoTapp', url: 'https://geotapp.com' },
    datePublished: '2026-10-23',
    ...(a.cover ? { image: `https://geotapp.com${a.cover}` } : {}),
    url: buildCanonicalUrl(l, a.path),
  };

  const meta = `PDF, ${a.pages} ${isIt ? 'pagine' : 'p.'}, ${a.sizeLabel}.`;

  return (
    <ResPage locale={l}>
      <ResTop locale={l} n={asset === 'manuale' ? 12 : 13} occ={ui.kicker[asset]} title={c.h1} sum={c.subtitle} />
      <ResSec>
        <div className={`la-grid${a.cover ? '' : ' la-grid--one'}`}>
          {a.cover && (
            <figure className="la-cover" data-rv>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.cover} alt={c.h1} width={720} height={1103} />
            </figure>
          )}
          <div>
            {!isIt && (
              <div className="rs-box" style={{ marginTop: 0, marginBottom: 18 }}>
                <p className="t">{ui.comingTitle}</p>
                <p className="desc">{ui.comingText[asset]}</p>
              </div>
            )}
            <p className="rs-lead">{c.p1}</p>
            <p className="rs-lead" style={{ marginTop: '1em' }}>{c.p2}</p>
            <LeadAssetGate
              locale={l}
              leadMagnet={a.leadMagnet}
              privacyHref={localizePath('/privacy', l)}
              labels={{
                emailLabel: ui.emailLabel,
                emailPlaceholder: ui.emailPlaceholder,
                consent: ui.consent,
                consentLink: ui.consentLink,
                button: ui.button,
                sending: ui.sending,
                errorEmail: ui.errorEmail,
                errorConsent: ui.errorConsent,
                errorGeneric: ui.errorGeneric,
                successTitle: ui.successTitle,
                successText: ui.successText,
                download: ui.downloadLabel[asset],
                italianNote: isIt ? '' : ui.italianNote,
                meta,
              }}
            />
          </div>
          <div className="la-what">
            <h2 className="rs-h2" style={{ fontSize: '1.6rem' }}>{ui.whatTitle}</h2>
            <p style={{ marginTop: 10 }}>{ui.authorLine}</p>
          </div>
          <div className="la-disc">
            <h2 className="rs-h2" style={{ fontSize: '1.6rem' }}>{ui.disclaimerTitle}</h2>
            <p style={{ marginTop: 10 }}>{ui.disclaimer}</p>
            <p className="rs-note" style={{ marginTop: 10 }}>
              {ui.contactPrompt}{' '}
              <Link href={localizePath('/contact', l)} style={{ textUnderlineOffset: 3 }}>{ui.contactLink}</Link>.
            </p>
          </div>
        </div>
      </ResSec>
      <JsonLd data={schema} />
    </ResPage>
  );
}
