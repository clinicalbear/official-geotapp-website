'use client';

/**
 * Testata della v8 "Rivista + Quadrante" (prototipo: _parts/header.html).
 * Il comportamento (tendine, menu mobile, testata che diventa carta scorrendo)
 * lo fa public/v8/main.js, caricato da V8Scripts dopo l'idratazione: qui solo
 * il markup, con le etichette dei dizionari e i link localizzati.
 * La logica del pulsante (prova / modulo / guida) e' la stessa della Navbar vecchia.
 */

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from '@/store/cart';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { percorsoCanonico } from '@/lib/i18n/percorso-canonico';
import { LOCALE_COOKIE_NAME, type AppLocale } from '@/lib/i18n/config';
import { DEFAULT_LOCALE, getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';
import { trackEvent } from '@/lib/analytics';
import { V8_LANGS, v8Ui } from '@/lib/v8/ui';

function CartButton({ label }: { label: string }) {
  const { items, toggleCart } = useCart();
  // Il carrello vive in localStorage: il numero compare solo dopo il mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || items.length === 0) return null;
  return (
    <button type="button" onClick={toggleCart} className="hd__cart" aria-label={label}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2" /><circle cx="9.5" cy="20" r="1.3" /><circle cx="17.5" cy="20" r="1.3" /></svg>
      <span>{items.length}</span>
    </button>
  );
}

function setLocaleCookie(code: string) {
  document.cookie = `${LOCALE_COOKIE_NAME}=${code}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

export default function V8Header({ localeFissa }: { localeFissa?: AppLocale } = {}) {
  const pathname = usePathname() || '/';
  const locale = (localeFissa ?? getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE) as AppLocale;
  const dict = getDictionary(locale).navbar;
  const ui = v8Ui(locale);
  const L = (p: string) => localizePath(p, locale);

  const percorso = percorsoCanonico(pathname);
  const isTrialPage = /^\/trial(\/|$)/.test(percorso);
  const isBlogArticle = /\/blog\/.+/.test(pathname);
  const isPricingPage = /^\/pricing(\/|$)/.test(percorso);
  let ctaText = dict.cta_trial ?? dict.cta;
  let ctaHref = L('/trial');
  if (isTrialPage) {
    ctaText = dict.cta_start ?? dict.cta;
    ctaHref = '#trial-form';
  } else if (isPricingPage) {
    ctaText = dict.cta_start ?? dict.cta;
  } else if (isBlogArticle) {
    ctaText = dict.cta_how ?? dict.cta;
    ctaHref = L('/guida');
  }
  const ctaClick = (source: string) => () => {
    if (isTrialPage || isBlogArticle) return;
    trackEvent('trial_click', { cta_source: source, cta_locale: locale });
  };

  const products = [
    { name: 'GeoTapp Flow', href: L('/products/geotapp-flow'), icon: '/v8/press/iconaFlow.webp', desc: dict.product_flow_desc },
    { name: 'GeoTapp TimeTracker', href: L('/products/geotapp-timetracker'), icon: '/v8/press/iconaTT.webp', desc: dict.product_app_desc },
    { name: 'GeoTapp Verifier', href: L('/products/geotapp-verifier'), icon: '/v8/press/iconaVerifier.webp', desc: dict.product_verifier_desc },
  ];
  const sectorKeys = ['installatori', 'pulizie', 'sicurezza', 'elettricisti', 'idraulici', 'termoidraulici', 'edilizia', 'manutenzione'] as const;
  const sectors = sectorKeys.map((k) => ({ href: L(`/settori/${k}`), label: (dict.sectors as Record<string, string>)[k] }));
  const links = [
    { href: L('/pricing'), label: dict.pricing },
    { href: L('/confronto'), label: dict.compare },
    { href: L('/risorse'), label: dict.resources },
    { href: L('/blog'), label: dict.blog },
    { href: L('/contact'), label: dict.contact },
  ];

  const base = locale.split('-')[0];
  const current = V8_LANGS.find((l) => l.code === base) ?? V8_LANGS[1];
  const langLinks = V8_LANGS.map((l) => (
    // Su un articolo del blog (/blog/<lingua>/... o /blog/AAAA/... per l italiano) il percorso non ha equivalente sotto /<lingua>/:
    // localizePath dava /it/blog/en/... (404, ~15.000 link nel crawl Ahrefs del 10/12/2026). Si va al blog della lingua.
    <a key={l.code} href={/^\/blog\/.+/.test(pathname) ? `/${l.code}/blog/` : localizePath(pathname, l.code as AppLocale)} lang={l.code} hrefLang={l.code} onClick={() => setLocaleCookie(l.code)} aria-current={l.code === base ? 'true' : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="flg" src={`/v8/flags/${l.flag}.svg`} alt="" aria-hidden="true" width={20} height={15} loading="lazy" decoding="async" />
      <span>{l.label}</span>
    </a>
  ));

  return (
    <>
      <header className="hd">
        <div className="hd__in hd__w">
          <a className="logo" href={L('/')} aria-label="GeoTapp, home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/v8/shared/LogoGeoTapp-sito.webp" alt="GeoTapp" width={95} height={30} />
          </a>
          <nav className="mn" aria-label={ui.navAria}>
            <div className="mn__i">
              <button type="button" aria-expanded="false" aria-haspopup="true">{dict.products}</button>
              <div className="mn__p"><div className="mn__box mn__box--p">
                {products.map((p) => (
                  <a key={p.name} className="mn__it" href={p.href}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.icon} alt="" aria-hidden="true" width={40} height={40} loading="lazy" />
                    <span><b>{p.name}</b><small>{p.desc}</small></span>
                  </a>
                ))}
              </div></div>
            </div>
            <div className="mn__i">
              <button type="button" aria-expanded="false" aria-haspopup="true">{dict.sectors.label}</button>
              <div className="mn__p"><div className="mn__box mn__box--s">
                {sectors.map((s) => <a key={s.href} href={s.href}>{s.label}</a>)}
              </div></div>
            </div>
            {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
          <div className="hd__r">
            <a className="hd__login" href={L('/login')}>{dict.login}</a>
            <CartButton label={dict.aria_cart} />
            <details className="lg">
              <summary aria-label={ui.languageAria}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="flg" src={`/v8/flags/${current.flag}.svg`} alt="" aria-hidden="true" width={20} height={15} />
                <span>{current.short}</span>
              </summary>
              <div className="lg__l">{langLinks}</div>
            </details>
            <a className="btn btn--terra hd__cta" href={ctaHref} onClick={ctaClick('navbar')}>{ctaText}</a>
            <button className="hd__menu" type="button" aria-expanded="false" aria-controls="sheet">{ui.menu}</button>
          </div>
        </div>
      </header>
      <div className="sheet" id="sheet" role="dialog" aria-label={ui.menu}>
        <button className="sheet__x" type="button">{ui.close}</button>
        <a className="sheet__b" href={L('/')}>{ui.home}</a>
        {links.map((l) => <a key={l.href} className="sheet__b" href={l.href}>{l.label}</a>)}
        <p className="sheet__k">{dict.products}</p>
        <div className="sheet__g sheet__p">{products.map((p) => <a key={p.name} href={p.href}>{p.name}</a>)}</div>
        <p className="sheet__k">{dict.sectors.label}</p>
        <div className="sheet__g">{sectors.map((s) => <a key={s.href} href={s.href}>{s.label}</a>)}</div>
        <p className="sheet__k">{ui.language}</p>
        <div className="sheet__g sheet__lg">{langLinks}</div>
        <div className="sheet__f">
          <a className="sheet__l" href={L('/login')}>{dict.login}</a>
          <a className="btn btn--terra" href={ctaHref} onClick={ctaClick('navbar_mobile')}>{ctaText}</a>
        </div>
      </div>
    </>
  );
}
