'use client';

/**
 * Piede della v8 (prototipo: _parts/footer.html, generato da footer/apply_footer.py).
 * La chiusura verde con il titolo della pagina ("closing__top") la mette la
 * pagina con <V8Closing>; qui c'e' la parte bassa: marchio, social, cinque
 * colonne, directory, note legali. Fondo verde bosco (classe dark).
 */

import { usePathname } from 'next/navigation';
import type { AppLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { DEFAULT_LOCALE, getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';
import { trackEvent } from '@/lib/analytics';
import { FOOTER_LABELS } from '@/lib/v8/footer-labels';
import { v8Ui } from '@/lib/v8/ui';
import { SOCIAL_ICONS } from './social-icons';

const DIRS: ReadonlyArray<[string, string]> = [
  ['Product Hunt', 'https://www.producthunt.com/posts/geotapp'],
  ['Capterra', 'https://www.capterra.com/p/10041643/GeoTapp-Flow/'],
  ['G2', 'https://www.g2.com/products/geotapp-flow/'],
  ['GetApp', 'https://www.getapp.com/operations-management-software/a/geotapp-flow/'],
  ['Software Advice', 'https://www.softwareadvice.com/product/548499-GeoTapp-Flow/'],
  ['TrustRadius', 'https://www.trustradius.com/products/geotapp-flow/'],
  ['SaaSHub', 'https://www.saashub.com/geotapp'],
  ['SourceForge', 'https://sourceforge.net/software/product/GeoTapp/'],
  ['Slashdot', 'https://slashdot.org/software/p/GeoTapp/'],
  ['AlternativeTo', 'https://alternativeto.net/software/geotapp-flow/about/'],
  ['SaaSworthy', 'https://www.saasworthy.com/product/geotapp-flow'],
];

/** Profili per lingua dove esistono (stessa scelta del piede vecchio). */
function socials(lang: string): ReadonlyArray<[string, string]> {
  const ig: Record<string, string> = { fr: 'https://www.instagram.com/geotapp_france/', de: 'https://www.instagram.com/geotapp_german/', en: 'https://www.instagram.com/geotapp_english/' };
  const fb: Record<string, string> = { fr: 'https://www.facebook.com/profile.php?id=61589271531399', de: 'https://www.facebook.com/profile.php?id=61560169964763', en: 'https://www.facebook.com/profile.php?id=61588876148784' };
  return [
    ['Instagram', ig[lang] ?? 'https://www.instagram.com/geotapp_official/'],
    ['Facebook', fb[lang] ?? 'https://www.facebook.com/profile.php?id=61573628884608'],
    ['LinkedIn', 'https://www.linkedin.com/company/110850300/'],
    ['YouTube', 'https://www.youtube.com/@GeoTappOfficial'],
    ['X', 'https://x.com/GeoTappOfficial'],
    ['TikTok', 'https://www.tiktok.com/@geotapp'],
    ['Telegram', 'https://t.me/geotapp'],
    ['Trustpilot', 'https://it.trustpilot.com/review/geotapp.com'],
  ];
}

export default function V8Footer({ localeFissa }: { localeFissa?: AppLocale } = {}) {
  const pathname = usePathname() || '/';
  const locale = (localeFissa ?? getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE) as AppLocale;
  const lang = locale.split('-')[0];
  const dict = getDictionary(locale);
  const t = FOOTER_LABELS[locale] ?? FOOTER_LABELS[lang] ?? FOOTER_LABELS.en;
  const ui = v8Ui(locale);
  const sec = dict.navbar.sectors as Record<string, string>;
  const L = (p: string) => localizePath(p, locale);

  const cols: ReadonlyArray<{ title: string; links: ReadonlyArray<[string, string]>; cookie?: boolean }> = [
    { title: t.products, links: [[t.flow, L('/products/geotapp-flow')], [t.timetracker, L('/products/geotapp-timetracker')], [t.verifier, L('/products/geotapp-verifier')], [t.pricing, L('/pricing')], [t.features, L('/features')], [t.comparisons, L('/confronto')]] },
    { title: t.solutions, links: [[t.sectors, L('/settori')], ...(['idraulici', 'termoidraulici', 'elettricisti', 'impianti', 'installatori', 'manutenzione', 'edilizia', 'pulizie', 'sicurezza'] as const).map((k) => [sec[k] ?? k, L(`/settori/${k}`)] as [string, string])] },
    { title: t.resources, links: [[t.blog, L('/blog')], [ui.resourcesHub, L('/risorse')], [t.guide, L('/guida')], [t.video, L('/video')], [t.roi, L('/roi-calculator')], [t.demo, L('/demo')], [ui.verifyReport, L('/verify-report')], [ui.disputes, L('/contestazioni')], [ui.survey, L('/survey')], [ui.newsletter, L('/newsletter')]] },
    { title: t.company, links: [[t.about, L('/chi-siamo')], [t.press, L('/stampa')], [t.whatis, L('/cos-e-geotapp')], [t.contact, L('/contact')], [t.trial, L('/trial')], [t.login, L('/login')], [ui.allLinks, L('/links')]] },
    { title: t.legal, links: [[t.privacy, L('/privacy')], [t.terms, L('/terms')], [t.cookies, L('/cookies')], [t.accessibility, L('/accessibilita')], [ui.deleteAccount, L('/delete-account')]], cookie: true },
  ];

  return (
    <footer className="closing dark v8-ft">
      <div className="wrap">
        <div className="closing__low ft">
          <div className="ft-top">
            <div className="ft-brand">
              <a className="logo" href={L('/')} aria-label="GeoTapp, home">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/v8/shared/LogoGeoTapp.webp" alt="GeoTapp" width={152} height={48} loading="lazy" />
              </a>
              <p>{dict.footer.tagline}</p>
              <ul className="ft-social" aria-label={ui.socialAria}>
                {socials(lang).map(([name, href]) => (
                  <li key={name}>
                    <a href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={name} title={name}>
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={SOCIAL_ICONS[name]} /></svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <nav className="ft-cols" aria-label={ui.footerAria}>
              {cols.map((c) => (
                <div className="ft-col" key={c.title}>
                  <h3>{c.title}</h3>
                  <ul>
                    {c.links.map(([label, href]) => (
                      <li key={href}>
                        <a href={href} onClick={href === L('/trial') ? () => trackEvent('trial_click', { cta_source: 'footer', cta_locale: locale }) : undefined}>{label}</a>
                      </li>
                    ))}
                    {c.cookie ? (
                      <li>
                        <button type="button" className="ft-cookie" onClick={() => window.dispatchEvent(new Event('gtapp:cookie-preferences'))}>
                          {t.manageCookies ?? FOOTER_LABELS.en.manageCookies}
                        </button>
                      </li>
                    ) : null}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
          <div className="ft-dirs">
            <span>{ui.listedOn}</span>
            <ul>
              {DIRS.map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/v8/dirs/${name.toLowerCase().replace(/[^a-z0-9]/g, '')}.webp`} alt="" width={20} height={20} loading="lazy" />
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="ft-legal">
            <small>© 2026 GeoTapp. {dict.footer.rights}</small>
            <small>GeoTapp di Michele Angelo Petraroli · {ui.vat} IT04183990987</small>
          </div>
        </div>
      </div>
    </footer>
  );
}
