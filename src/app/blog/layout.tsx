import type { ReactNode } from 'react';
import { cookies, headers } from 'next/headers';
import WebVitals from '@/components/analytics/WebVitals';
import { detectLocale } from '@/lib/i18n/detect-locale';
import { fontiPerLingua } from '@/lib/fonts';
import '../globals.css';
// Veste v8 "Rivista + Quadrante" (09/12/2026): stesso guscio del layout [locale]
// (fogli in public/v8/, script caricati da V8Scripts). Gli stili della direzione L
// (l-mockup, l-footer, l-palette, ibrida) non si caricano piu' sul blog.
import { clsx } from 'clsx';
import V8Header from '@/components/v8/V8Header';
import V8Footer from '@/components/v8/V8Footer';
import V8Scripts from '@/components/v8/V8Scripts';
import { V8_JS_LABELS } from '@/lib/v8/ui';
import CartDrawer from '@/components/CartDrawer';
import SurveyInvite from '@/components/SurveyInvite';
import NewsletterModal from '@/components/NewsletterModal';
import Script from 'next/script';
import SiteAnalytics from '@/components/SiteAnalytics';
import InternalTrafficBadge from '@/components/InternalTrafficBadge';
import CookieConsentBanner from '@/components/CookieConsentBanner';
import { buildConsentDefaultScript } from '@/lib/consent-mode';
import DictionaryBridge from '@/lib/i18n/DictionaryBridge';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import AssetRecoveryScript from '@/components/AssetRecoveryScript';


export default async function BlogLayout({ children }: { children: ReactNode }) {
  // Il layout non riceve params: la lingua dell'articolo arriva dal middleware
  // via header x-blog-locale (parsata dal path /blog/{lang}/...). Le route blog
  // sono force-dynamic, quindi headers() qui non cambia il modello di rendering.
  // Fallback 'en' per le route senza header (es. /blog/author/).
  const headerStore = await headers();
  // Pagine senza lingua nell'indirizzo (es. /blog/author/): stessa scelta della pagina,
  // altrimenti barra e contenuto parlavano lingue diverse e React scartava la pagina (#418).
  const locale = (headerStore.get('x-blog-locale') ??
    detectLocale(headerStore, (await cookies()).get('geotapp_locale')?.value)) as AppLocale;

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <AssetRecoveryScript />
        {/* v8: il primo schermo aspetta main.js (vedi public/v8/v8-next.css) */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('v8-pre');setTimeout(function(){d.classList.remove('v8-pre')},4000)}})()" }} />
        <script dangerouslySetInnerHTML={{ __html: `window.V8L=${JSON.stringify(V8_JS_LABELS[locale] ?? V8_JS_LABELS[locale.split('-')[0]] ?? V8_JS_LABELS.en)}` }} />
        <link rel="stylesheet" href="/v8/fonts/7705bc64db.css" />
        <link rel="stylesheet" href="/v8/style.css" />
        <link rel="stylesheet" href="/v8/v8-next.css" />
        <link rel="stylesheet" href="/v8/blog.css" />
        <link rel="stylesheet" href="/v8/next-blog.css" />
        <link rel="preload" as="script" href="/v8/vendor/gsap.min.js" />
        <link rel="preload" as="script" href="/v8/main.js" />
        <link rel="preload" as="script" href="/v8/vendor/ScrollTrigger.min.js" />
        <link rel="preload" as="script" href="/v8/vendor/lenis.min.js" />
        {/* Internal traffic toggle, same as [locale]/layout.tsx. Visit
            ?gt_internal=on/off to opt-out/in for this browser. */}
        <Script id="internal-traffic-toggle" strategy="beforeInteractive">
          {`(function(){try{var url=new URL(window.location.href);var p=url.searchParams.get('gt_internal');if(p==='on')localStorage.setItem('gt_skip_analytics','1');if(p==='off')localStorage.removeItem('gt_skip_analytics');if(p==='on'||p==='off'){url.searchParams.delete('gt_internal');history.replaceState(null,'',url.toString());}window.__gtSkip=localStorage.getItem('gt_skip_analytics')==='1';var h=location.hostname;if(h==='localhost'||h==='127.0.0.1'||h==='[::1]'||/\\.local$/.test(h)||/^(10\\.|192\\.168\\.|172\\.(1[6-9]|2\\d|3[01])\\.)/.test(h))window.__gtSkip=true;if(window.__gtSkip)console.warn('[GeoTapp] Internal traffic, analytics DISABLED. ?gt_internal=off to re-enable.');}catch(_){}})();`}
        </Script>
        {/* Google Consent Mode v2, client-side dal cookie gt_geo: l'HTML del
            blog e' edge-cached (fix 5xx 01/07), il regime per-visitatore non
            puo' stare nell'HTML o resta impresso nella copia cachata. */}
        <Script id="google-consent-default" strategy="beforeInteractive">
          {buildConsentDefaultScript()}
        </Script>
        {/* gtag.js alla prima interazione o 4 s dopo il load (vedi [locale]/layout.tsx). */}
        <Script id="gtag-loader" strategy="afterInteractive">
          {`(function(){var done=false;function go(){if(done)return;done=true;['scroll','pointerdown','keydown','touchstart'].forEach(function(e){removeEventListener(e,go,true)});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-87PN0GEMW4';document.head.appendChild(s);}['scroll','pointerdown','keydown','touchstart'].forEach(function(e){addEventListener(e,go,{capture:true,passive:true,once:true})});if(document.readyState==='complete'){setTimeout(go,4000)}else{addEventListener('load',function(){setTimeout(go,4000)})}})();`}
        </Script>
        <Script id="gtag-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}var ua=navigator.userAgent||'';var isBot=/bot|crawl|spider|headless|phantom|puppet|selenium|playwright|wget|curl|python|scrapy|httpclient/i.test(ua)||!navigator.languages||navigator.languages.length===0||navigator.webdriver===true;if(!isBot&&window.__gtSkip!==true){gtag('js',new Date());gtag('config','G-87PN0GEMW4');}`}
        </Script>
        {/* Adsense fully removed, owner decided not to configure ad inventory.
            Saves ~75-90ms TBT on every blog page on top of the main site. */}
      </head>
      <body className={clsx(...fontiPerLingua(locale), 'v8')}>
        <WebVitals />
        <DictionaryBridge locale={locale} dict={getDictionary(locale as AppLocale)}>
        <SiteAnalytics />
        {/* Testata v8 FUORI dal wrapper: un antenato con overflow!=visible rompe position:sticky */}
        <V8Header localeFissa={locale} />
        <div className="v8-page">
          <CartDrawer />
          <div>
            <main id="contenuto" tabIndex={-1}>{children}</main>
            <V8Footer localeFissa={locale} />
          </div>
        </div>
        <SurveyInvite />
        <NewsletterModal locale={locale} />
        <InternalTrafficBadge />
        <CookieConsentBanner locale={locale} />
        </DictionaryBridge>
        <V8Scripts />
      </body>
    </html>
  );
}
