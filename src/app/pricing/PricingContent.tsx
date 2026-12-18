'use client';

import Link from 'next/link';
import pricingStrings from '@/content/v8/pricing.json';
import dynamic from 'next/dynamic';
// Removed framer-motion import on this page: the only usage was a `whileInView`
// reveal on the price cards. That single intersection-observer driven animation
// pulled framer-motion into the pricing route bundle (~50KB gz) and contributed
// to mobile TBT ~430ms. Replaced with a pure CSS keyframe + animation-delay,
// visually identical, zero JS cost.
// ssr attivo: i prezzi per posto TimeTracker devono stare nell'HTML servito,
// non solo dopo l'hydration (crawler e motori AI leggono senza JavaScript).
const PricingCalculator = dynamic(() => import('@/components/PricingCalculator'), { ssr: true });
import { useCart } from '@/store/cart';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import {
  DEFAULT_LOCALE,
  getLocaleFromPathname,
  localizePath,
} from '@/lib/i18n/locale-routing';
import { trackEvent } from '@/lib/analytics';
import { promoFine2026Attiva } from '@/lib/promo-fine-2026';
import { useEffect, useState, type ReactNode } from 'react';
import {
  EUR_PRICES,
  convertEurToLocale,
  getFlowPlanPrice,
  getStandardRateMonthly,
  getCurrencyForLocale,
  type FlowPlanCode,
  type LocalizedAmount,
} from '@/lib/pricing';
import type { AppLocale } from '@/lib/i18n/config';
import { OPERATORI_ESEMPIO, POSTAZIONI_PIANO, contoAnnuale } from '@/lib/piano-per-operatori';
import { v8DefaultVars } from '@/lib/v8/render';
import { immagineRapportino } from '@/lib/immagine-rapportino';
import { V8Css } from '@/components/v8/V8Js';

interface Product {
  id: string;
  name: string;
  /** Display string for the annual price (locale-aware, e.g. "$3,990.00") */
  price: string;
  /** Numeric annual price in EUR (authoritative for backend) */
  priceEur: number;
  /** Numeric annual price in display currency */
  priceDisplay: number;
  period: string;
  tagline: string;
  desc: string;
  features: string[];
  button: string;
  isBestValue?: boolean;
  isCalculator?: boolean;
  idMonthly?: string;
  monthlyPrice?: string;
  savings?: string;
  metadata?: Record<string, unknown>;
}

interface BaseProductConfig {
  id: string;
  /** Stable code used to derive the price dynamically per locale */
  priceKey: 'tracker-annual' | FlowPlanCode;
  period: string;
  isBestValue?: boolean;
  isCalculator?: boolean;
  idMonthly?: string;
  metadata?: Record<string, unknown>;
}

interface BaseCategoryConfig {
  id: string;
  products: BaseProductConfig[];
}

const baseCategories: BaseCategoryConfig[] = [
  {
    id: 'app',
    products: [
      {
        id: 'prod_TZxemMJkQrWryr',
        priceKey: 'tracker-annual',
        period: '/year',
        isCalculator: true,
        metadata: {
          license_type: 'BUSINESS',
          product_key: 'GEOTAPP_APP',
        },
      },
    ],
  },
  {
    id: 'flow',
    products: [
      {
        id: process.env.NEXT_PUBLIC_STRIPE_PRICE_FLOW_ELITE_ANNUAL!,
        idMonthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_FLOW_ELITE_MONTHLY!,
        priceKey: 'business',
        period: '/year',
        metadata: {
          license_type: 'BUSINESS',
          seats: 1000,
          product_key: 'GEOTAPP_FLOW',
        },
      },
      {
        id: process.env.NEXT_PUBLIC_STRIPE_PRICE_FLOW_PRO_ANNUAL!,
        idMonthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_FLOW_PRO_MONTHLY!,
        priceKey: 'team',
        period: '/year',
        isBestValue: true,
        metadata: {
          license_type: 'TEAM',
          seats: 5,
          product_key: 'GEOTAPP_FLOW',
        },
      },
      {
        id: process.env.NEXT_PUBLIC_STRIPE_PRICE_FLOW_START_ANNUAL!,
        idMonthly: process.env.NEXT_PUBLIC_STRIPE_PRICE_FLOW_START_MONTHLY!,
        priceKey: 'solo',
        period: '/year',
        metadata: {
          license_type: 'SOLO',
          seats: 1,
          product_key: 'GEOTAPP_FLOW',
        },
      },
    ],
  },
];

// Build per-locale price strings for a product. Returns annual + monthly +
// savings, all formatted in the user's currency via the central pricing module.
function resolveProductPricing(
  priceKey: BaseProductConfig['priceKey'],
  locale: AppLocale,
): {
  annual: LocalizedAmount;
  monthly: LocalizedAmount | null;
  annualSavings: LocalizedAmount | null;
} {
  if (priceKey === 'tracker-annual') {
    const annual = convertEurToLocale(
      EUR_PRICES.tracker.tier1.perSeatAnnual,
      locale,
    );
    return { annual, monthly: null, annualSavings: null };
  }
  const plan = getFlowPlanPrice(priceKey, locale);
  return {
    annual: plan.annual,
    monthly: plan.monthly,
    annualSavings: plan.annualSavings,
  };
}

/** Stringhe nuove della veste v8 (src/content/v8/pricing.json): lingua, poi inglese, poi italiano. */
function v8Str(locale: string, key: 'annual_saving' | 'monthly_total'): string {
  const st = pricingStrings.strings as Record<string, Record<string, string>>;
  return st[locale]?.[key] ?? st[locale.split('-')[0]]?.[key] ?? st.en[key] ?? st.it[key];
}

/** "Per aziende strutturate." -> "Aziende strutturate": le etichette dei piani non portano la preposizione. */
function taglineSenzaPer(tagline: string): string {
  const t = String(tagline).replace(/\.$/, '').trim();
  const m = t.match(/^(Per|For|Für|Pour|Para|Voor|Til|För|Για|Для)\s+(.+)$/u);
  if (!m) return t;
  const rest = m[2];
  return rest.charAt(0).toLocaleUpperCase() + rest.slice(1);
}

/** Limiti per piano: geotapp-flow subscription_tier.dart e geotapp-crm plan-limits.ts. null = senza limiti.
 *  Le postazioni stanno in lib/piano-per-operatori.ts, le usa anche il calcolatore. */
const PLAN_LIMITS = {
  solo: { users: 1, clients: 50, automations: 3, api: false, reports: 'reports_basic', support: 'support_standard' },
  team: { users: 5, clients: null, automations: 20, api: true, reports: 'reports_operational', support: 'support_standard' },
  business: { users: null, clients: null, automations: null, api: true, reports: 'reports_advanced', support: 'support_priority' },
} as const;

export default function PricingContent({ beforeEnd, promoIniziale = false }: { beforeEnd?: ReactNode; promoIniziale?: boolean }) {
  const { addItem, toggleCart } = useCart();
  const pathname = usePathname();
  const currentLocale = getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE;
  const dict = getDictionary(currentLocale);
  const getLink = (path: string) => localizePath(path, currentLocale);

  // A18: chi guarda il listino e' il passo che mancava fra l'arrivo e il modulo.
  // Senza, non si sa se chi non si iscrive il prezzo l'ha visto o no.
  useEffect(() => {
    trackEvent('pricing_view', { locale: currentLocale });
  }, [currentLocale]);

  // Merge base data with dictionary translations + locale-aware pricing.
  const categories = baseCategories
    .map((cat) => {
      // @ts-ignore, dictionary categories indexed by string code
      const catDict = dict.pricing?.categories?.[cat.id];
      if (!catDict) {
        console.error(`Missing category in dictionary: ${cat.id}`);
        return null;
      }
      return {
        ...cat,
        title: catDict.title,
        description: catDict.description,
        products: cat.products.map((prod, i) => {
          const dictProduct = catDict.products[i] ?? {};
          const pricing = resolveProductPricing(prod.priceKey, currentLocale);
          return {
            ...prod,
            ...dictProduct,
            price: pricing.annual.formatted,
            priceEur: pricing.annual.eurAmount,
            priceDisplay: pricing.annual.amount,
            monthlyPrice: pricing.monthly?.formatted,
            savings: pricing.annualSavings?.formatted,
          };
        }),
      };
    })
    .filter((cat): cat is NonNullable<typeof cat> => cat !== null);

  const cartCurrency = getCurrencyForLocale(currentLocale);

  const handleAddToCart = (product: any) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.priceEur,
      currency: cartCurrency,
      displayAmount: product.priceDisplay,
      displayFormatted: product.price,
      period: product.period?.includes('year')
        ? 'year'
        : product.period?.includes('once')
          ? undefined
          : 'mo',
      quantity: 1,
      metadata: { details: product.desc, ...(product.metadata || {}) },
    });
    toggleCart();
  };

  const appCategory = categories.find((c) => c.id === 'app');
  const flowCategory = categories.find((c) => c.id === 'flow');
  const p = dict.pricing as any;
  // Promo di fine 2026. Si accende solo nel browser: la pagina e' generata in
  // anticipo, e una data decisa al momento della build resterebbe accesa oltre
  // la scadenza. Il 19/12 il badge sparisce senza ripubblicare.
  const [promoOn, setPromoOn] = useState(promoIniziale);
  useEffect(() => {
    setPromoOn(promoFine2026Attiva());
  }, []);
  const promoT = promoOn ? (p.promo_fine_2026 as
    | { badge: string; banner_short: string; footnote: string; plan_badge_one: string; plan_badge_many: string; renewal_example: string }
    | undefined) : undefined;

  // Il titolo del trial ("14 giorni gratis. Nessuna carta.") si spezza in due
  // righe come nel mockup solo dove il testo del dict ha davvero due frasi
  // (non tutte le lingue lo scrivono cosi', es. nl e' una frase unica).
  const trialTitleParts = dict.trial.page_title.split('. ');
  const trialTitleFirst = trialTitleParts[0];
  const trialTitleRest = trialTitleParts.slice(1).join('. ');

  // Le stesse righe, nello stesso ordine, su tutti e tre i piani Flow: e' cio' che
  // permette di confrontarli. L'elenco di voci diverse per ogni piano obbligava a
  // indovinare cosa mancasse a quale.
  const c = p.compare as Record<string, string>;
  const unlimited = (v: number | null) => (v === null ? c.unlimited : String(v));
  const seatsCap = (key: keyof typeof PLAN_LIMITS) => {
    const cap = promoT ? POSTAZIONI_PIANO[key].tettoPromo : POSTAZIONI_PIANO[key].tetto;
    return cap === null ? c.unlimited : c.seats_up_to.replace('{n}', String(cap));
  };
  const seatsIncluded = (key: keyof typeof PLAN_LIMITS) => {
    if (!promoT) return undefined;
    const n = POSTAZIONI_PIANO[key].compresePromo;
    return n === 1 ? c.seats_included_one : c.seats_included_many.replace('{n}', String(n));
  };

  /** "3 postazioni comprese per 12 mesi: 108 € in meno": il valore vero, piano per piano. */
  const badgePiano = (key: keyof typeof PLAN_LIMITS) => {
    if (!promoT) return undefined;
    const n = POSTAZIONI_PIANO[key].compresePromo;
    const amount = convertEurToLocale(n * EUR_PRICES.tracker.tier1.perSeatAnnual, currentLocale).formatted;
    return (n === 1 ? promoT.plan_badge_one : promoT.plan_badge_many)
      .replace('{n}', String(n))
      .replace('{amount}', amount);
  };
  // L'esempio nel titolo e quello sul rinnovo escono dallo stesso conto del calcolatore.
  const esempio = contoAnnuale(OPERATORI_ESEMPIO, Boolean(promoT));
  const primoAnno = convertEurToLocale(esempio.annuale, currentLocale).formatted;
  const dalSecondo = convertEurToLocale(esempio.rinnovo, currentLocale).formatted;

  // Il calcolatore mette nel carrello anche il piano che ha proposto: uno solo alla volta.
  const aggiungiPianoAlCarrello = (chiave: 'solo' | 'team' | 'business') => {
    const prodotto = categories
      .flatMap((c: any) => c?.products ?? [])
      .find((p: any) => p.priceKey === chiave);
    if (!prodotto) return;
    useCart.getState().items
      .filter((i) => i.metadata?.product_key === 'GEOTAPP_FLOW')
      .forEach((i) => useCart.getState().removeItem(i.id));
    addItem({
      id: prodotto.id,
      name: prodotto.name,
      price: prodotto.priceEur,
      currency: cartCurrency,
      displayAmount: prodotto.priceDisplay,
      displayFormatted: prodotto.price,
      period: 'year',
      quantity: 1,
      metadata: { details: prodotto.desc, ...(prodotto.metadata || {}) },
    });
  };

  const renderPlanCard = (product: any) => {
    const key = product.priceKey as keyof typeof PLAN_LIMITS;
    const l = PLAN_LIMITS[key];
    const rows: Array<[string, string, string?]> = [
      [c.users, unlimited(l.users)],
      [c.seats, seatsCap(key), seatsIncluded(key)],
      [c.clients, unlimited(l.clients)],
      [c.automations, unlimited(l.automations)],
      [c.api, l.api ? c.yes : c.no],
      [c.reports, c[l.reports]],
      [c.support, c[l.support]],
      [c.verify, c.verify_free],
    ];
    const eur = EUR_PRICES.flow[key as FlowPlanCode];
    const monthlyTotal = convertEurToLocale(eur.monthly * 12, currentLocale).formatted;
    return (
      <div key={product.name} className="pp-plan" data-rv>
        {promoT && <span className="pp-plan__pr">{badgePiano(key)}</span>}

        <p className="pp-plan__tag">{taglineSenzaPer(product.tagline)}</p>
        <h3>{product.name}</h3>

        <div className="pp-plan__p">
          <b>{product.price}</b>
          <span>{p.per_year ?? '/year'}</span>
          {p.price_excl_vat && <small>{p.price_excl_vat}</small>}
          {/* Il risparmio sta sotto il prezzo annuale; il mensile e' la seconda riga. */}
          {product.savings && (
            <p className="pp-sv2">{v8Str(currentLocale, 'annual_saving').replace('{saving}', product.savings)}</p>
          )}
          {product.monthlyPrice && (
            <p className="pp-mo">
              {p.or_monthly ?? 'or'} <strong>{product.monthlyPrice}{p.per_month_short ?? '/month'}</strong>
              <span className="pp-sv">{v8Str(currentLocale, 'monthly_total').replace('{total}', monthlyTotal)}</span>
            </p>
          )}
        </div>

        <p>{product.desc}</p>

        <dl className="pp-rows">
          {rows.map(([label, value, note]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {value}
                {note && <small>{note}</small>}
              </dd>
            </div>
          ))}
        </dl>

        {/* Trial-first: l'azione primaria della card e' provare, non comprare a
            freddo. Il carrello resta come azione secondaria. */}
        <Link
          className="btn btn--terra"
          href={getLink('/trial')}
          onClick={() => trackEvent('trial_click', { cta_source: `pricing_card_${key}`, cta_locale: currentLocale })}
        >
          {dict.navbar.cta_start ?? dict.navbar.cta}
        </Link>
        <button type="button" className="btn btn--ghost-ink plan-add" onClick={() => handleAddToCart(product)}>
          {p.add_to_cart_btn}
        </button>
      </div>
    );
  };

  const flowFrom = getFlowPlanPrice('solo', currentLocale).monthly?.formatted ?? '';
  const seatMonthly = getStandardRateMonthly(currentLocale).formatted;
  const tracker = appCategory?.products[0] as any;
  const footnote = String(promoT?.footnote ?? p.tracker_footnote ?? '').replace(/^\*\s*/, '');

  const issue = v8DefaultVars(currentLocale).issue;
  const planList = (['solo', 'team', 'business'] as const)
    .map((key) => flowCategory?.products.find((prod) => (prod as any).priceKey === key))
    .filter((prod): prod is NonNullable<typeof prod> => Boolean(prod));

  return (
    <div className="v8-pricing">
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-prodotti.css" />
      <section className="pp-hero" data-hero="">
        <div className="wrap">
          <div className="pp-hero__top">
            <span>{dict.pricing.badge}</span>
            <span>GeoTapp &middot; {issue}</span>
          </div>
          <div className="pp-hero__g">
            <div className="pp-hero__txt">
              <h1 className="pp-h1" aria-label={`${dict.pricing.title} ${p.title_gradient ?? ''}`.trim()}>
                <span className="mask">
                  <span className="ln">
                    <span dangerouslySetInnerHTML={{ __html: dict.pricing.title }} />
                    {p.title_gradient ? <> <em>{p.title_gradient}</em></> : null}
                  </span>
                </span>
              </h1>
              <p className="pp-lead hero__fade">
                {String(p.hero_price).replace('{flow}', flowFrom).replace('{seat}', seatMonthly)}
              </p>
              <p className="pp-sub hero__fade">
                {dict.pricing.subtitle}{' '}
                {(promoT ? p.hero_example_first : p.hero_example_year).replace('{total}', primoAnno)}
              </p>
              {promoT && <p className="pp-promo hero__fade">{promoT.banner_short}</p>}
              <div className="pp-acts hero__fade">
                <Link
                  className="btn btn--terra"
                  href={getLink('/trial')}
                  onClick={() => trackEvent('trial_click', { cta_source: 'pricing_hero', cta_locale: currentLocale })}
                >
                  {dict.navbar.cta_start ?? dict.navbar.cta}
                  <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 16 16"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
                </Link>
                <Link className="btn btn--line" href={getLink('/contact')}>
                  {dict.kairos.quick_contact}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec pp-sec">
        <div className="wrap">
          <div className="folio">
            <span>GeoTapp &middot; {issue}</span>
            <span>{flowCategory?.title}</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pp-ico" src="/v8/prodotti/icona-flow.webp" alt="" aria-hidden="true" width={114} height={56} data-rv />
          {flowCategory && (
            <p className="pp-ey" data-rv>
              {flowCategory.title} &middot; {flowCategory.description}
            </p>
          )}
          {/* Ordine di lettura: dal piano d'ingresso al piano grande. Il dizionario mappa le
              card per indice, quindi il riordino avviene qui al render, mai dentro baseCategories.
              Nessun piano e' "consigliato": le tre card hanno lo stesso peso. */}
          <div className="pp-plans">
            {planList.map((product) => renderPlanCard(product))}
          </div>
          <p className="pp-trialnote" data-rv>{dict.trial.page_title}</p>

          {footnote && <p className="pp-note" data-rv>{footnote}</p>}
          {promoT && (
            <p className="pp-note" data-rv style={{ marginTop: 10 }}>
              {promoT.renewal_example.replace('{first}', primoAnno).replace('{next}', dalSecondo)}
            </p>
          )}
          <p className="pp-note" data-rv style={{ marginTop: 10 }}>{dict.pricing.vat_note}</p>
        </div>
      </section>

      {/* Subito sotto i piani (17/12/2026): e' cio' che ci distingue da un'app di timbrature. */}
      <section className="sec pp-sec pp-sec--paper2">
        <div className="wrap">
          <div className="folio">
            <span>GeoTapp &middot; {issue}</span>
            <span>Verifier</span>
          </div>
          <div className="pp-two pp-two--c">
            <div data-rv>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pp-ico" src="/v8/prodotti/icona-verifier.webp" alt="" aria-hidden="true" width={44} height={56} />
              <h2 className="h2" style={{ fontSize: 'clamp(2rem,3.8vw,3.4rem)' }}>{p.proof_title}</h2>
              <p className="pp-txt" style={{ margin: '18px 0' }}>{p.proof_body}</p>
              <Link className="btn btn--ink" href={getLink('/products/geotapp-verifier')}>
                {p.proof_link}
              </Link>
            </div>
            <figure className="pp-fig" data-rv>
              <div className="pp-crop">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={immagineRapportino(currentLocale)} alt={p.proof_title} width={993} height={1475} loading="lazy" />
              </div>
            </figure>
          </div>
        </div>
      </section>

      <section className="sec pp-sec">
        <div className="wrap">
          <div className="folio">
            <span>GeoTapp &middot; {issue}</span>
            <span>{dict.pricing.categories.app.title}</span>
          </div>
          {/* TimeTracker non e' un quarto piano: si aggiunge a uno dei tre. */}
          {tracker && (
            <div className="pp-addon" data-rv>
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="pp-ico" src="/v8/prodotti/icona-timetracker.webp" alt="GeoTapp TimeTracker" width={51} height={56} />
                <h3>{p.addon_title}</h3>
                <p>{tracker.desc}</p>
              </div>
              <ul className="pp-ticks">
                {tracker.features.map((f: string) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="pp-addon__p">
                <span className="pp-plan__tag">{tracker.tagline}</span>
                <b>{seatMonthly}</b>
                <span>{p.per_month_short ?? '/month'}</span>
                <small>{tracker.price}{p.per_year ?? '/year'} &middot; {p.price_excl_vat}</small>
                <Link className="btn btn--terra" href="#calculator">{tracker.button}</Link>
              </div>
            </div>
          )}

          {(dict as any).roi?.pricing_link && (
            <p className="pp-more" data-rv style={{ marginTop: 12 }}>
              <Link href={`/${currentLocale}/roi-calculator/`} className="pp-link">
                {(dict as any).roi.pricing_link} &rarr;
              </Link>
            </p>
          )}
        </div>
      </section>

      <section className="sec pp-sec dark">
        <div className="wrap">
          <div className="folio">
            <span>GeoTapp &middot; {issue}</span>
            <span>{dict.pricing.categories.app.title}</span>
          </div>
          <PricingCalculator promoIniziale={promoIniziale} aggiungiPiano={aggiungiPianoAlCarrello} />
        </div>
      </section>

      {beforeEnd}
    </div>
  );
}
