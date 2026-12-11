'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import LicenzaContenuto from '@/components/LicenzaContenuto';
import V8Closing from '@/components/v8/V8Closing';
import { bu, ARROW_EXT } from './v8';

interface RelatedPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  url: string;
  image: string | null;
  imageW?: number;
  imageH?: number;
}

interface ArticleFooterProps {
  relatedPosts: RelatedPost[];
  morePosts: RelatedPost[];
  locale: string;
}

const FOOTER_LABELS: Record<string, { related: string; cta_title: string; cta_desc: string; cta_btn: string; read: string }> = {
  it: { related: 'Articoli correlati', cta_title: 'Prova GeoTapp gratis per 14 giorni', cta_desc: 'Nessuna carta di credito richiesta. Inizia in 2 minuti.', cta_btn: 'Inizia subito', read: 'Leggi' },
  en: { related: 'Related articles', cta_title: 'Try GeoTapp free for 14 days', cta_desc: 'No credit card required. Get started in 2 minutes.', cta_btn: 'Start now', read: 'Read' },
  de: { related: 'Verwandte Artikel', cta_title: 'GeoTapp 14 Tage kostenlos testen', cta_desc: 'Keine Kreditkarte erforderlich. In 2 Minuten starten.', cta_btn: 'Jetzt starten', read: 'Lesen' },
  fr: { related: 'Articles connexes', cta_title: 'Essayez GeoTapp gratuitement pendant 14 jours', cta_desc: 'Aucune carte bancaire requise. Démarrez en 2 minutes.', cta_btn: 'Commencer maintenant', read: 'Lire' },
  nl: { related: 'Gerelateerde artikelen', cta_title: 'Probeer GeoTapp 14 dagen gratis', cta_desc: 'Geen creditcard nodig. Begin in 2 minuten.', cta_btn: 'Nu beginnen', read: 'Lees' },
  es: { related: 'Artículos relacionados', cta_title: 'Prueba GeoTapp gratis 14 días', cta_desc: 'Sin tarjeta de crédito. Empieza en 2 minutos.', cta_btn: 'Empieza ahora', read: 'Leer' },
  pt: { related: 'Artigos relacionados', cta_title: 'Experimente o GeoTapp grátis durante 14 dias', cta_desc: 'Sem cartão de crédito. Comece em 2 minutos.', cta_btn: 'Começar agora', read: 'Ler' },
  da: { related: 'Relaterede artikler', cta_title: 'Prøv GeoTapp gratis i 14 dage', cta_desc: 'Intet kreditkort. Kom i gang på 2 minutter.', cta_btn: 'Start nu', read: 'Læs' },
  sv: { related: 'Relaterade artiklar', cta_title: 'Prova GeoTapp gratis i 14 dagar', cta_desc: 'Inget kreditkort. Kom igång på 2 minuter.', cta_btn: 'Börja nu', read: 'Läs' },
  nb: { related: 'Relaterte artikler', cta_title: 'Prøv GeoTapp gratis i 14 dager', cta_desc: 'Ingen kredittkort. Kom i gang på 2 minutter.', cta_btn: 'Start nå', read: 'Les' },
  el: { related: 'Σχετικά άρθρα', cta_title: 'Δοκίμασε το GeoTapp δωρεάν για 14 ημέρες', cta_desc: 'Χωρίς πιστωτική κάρτα. Ξεκίνα σε 2 λεπτά.', cta_btn: 'Ξεκίνα τώρα', read: 'Διάβασε' },
  ru: { related: 'Похожие статьи', cta_title: 'Попробуйте GeoTapp бесплатно 14 дней', cta_desc: 'Без банковской карты. Запуск за 2 минуты.', cta_btn: 'Начать', read: 'Читать' },
};

function formatDate(iso: string, locale: string): string {
  try {
    return new Date(iso).toLocaleDateString(locale, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return iso.slice(0, 10);
  }
}

function Cover({ post, cls = 'mg-fig mg-fig--e' }: { post: RelatedPost; cls?: string }) {
  if (!post.image) return null;
  return (
    <figure className={cls}>
      <Link className="mg-ph" href={post.url} tabIndex={-1} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt={post.title} width={post.imageW ?? 768} height={post.imageH ?? 430} loading="lazy" decoding="async" />
      </Link>
    </figure>
  );
}

function Meta({ post, locale }: { post: RelatedPost; locale: string }) {
  return <p className="bl-meta"><span>{formatDate(post.date, locale)}</span></p>;
}

function Scheda({ post, locale, read, t = 'mg-t', ov = false, fig = 'mg-fig mg-fig--e', extra = '' }: {
  post: RelatedPost; locale: string; read: string; t?: string; ov?: boolean; fig?: string; extra?: string;
}) {
  return (
    <article className={`mg-pc mg-pc--e${extra}${ov && post.image ? ' mg-pc--ov' : ''}`}>
      <h3 className={t}><Link href={post.url}>{post.title}</Link></h3>
      {post.excerpt && <p className="mg-cat">{post.excerpt}</p>}
      <Cover post={post} cls={fig} />
      <Meta post={post} locale={locale} />
      <Link className="bl-ext" href={post.url}>{read} {ARROW_EXT}</Link>
    </article>
  );
}

function Riga({ posts, locale, read, ov, sep }: { posts: RelatedPost[]; locale: string; read: string; ov: number; sep: boolean }) {
  if (posts.length === 0) return null;
  return (
    <div className={`mg-norm__l${sep ? ' bl-rel__riga' : ''}`}>
      {posts.map((p, i) => <Scheda key={p.id} post={p} locale={locale} read={read} ov={i === ov} />)}
    </div>
  );
}

/** Pag. 01: apertura con un pezzo grande e due di spalla, poi una riga a tre. */
function Pagina1({ posts, locale, read }: { posts: RelatedPost[]; locale: string; read: string }) {
  if (posts.length < 3) return <Riga posts={posts} locale={locale} read={read} ov={1} sep={false} />;
  const [lead, ...resto] = posts;
  return (
    <>
      <section className="mg-open">
        <article className="mg-lead">
          <h3 className="mg-t mg-t--xxl"><Link href={lead.url}>{lead.title}</Link></h3>
          {lead.excerpt && <p className="mg-cat mg-cat--lead">{lead.excerpt}</p>}
          <Cover post={lead} />
          <div className="mg-lead__f">
            <Meta post={lead} locale={locale} />
            <Link className="bl-ext" href={lead.url}>{read} {ARROW_EXT}</Link>
          </div>
        </article>
        <div className="mg-side">
          {resto.slice(0, 2).map((p, i) => (
            <Scheda key={p.id} post={p} locale={locale} read={read} t="mg-t mg-t--l" ov={i === 1} fig="mg-fig mg-fig--e mg-fig--s" extra=" mg-pc--s" />
          ))}
        </div>
      </section>
      <Riga posts={resto.slice(2, 5)} locale={locale} read={read} ov={1} sep />
    </>
  );
}

/** Pag. 02: riga a tre con la foto piena a sinistra, poi un pezzo grande e una colonna di due. */
function Pagina2({ posts, locale, read }: { posts: RelatedPost[]; locale: string; read: string }) {
  const riga = posts.slice(0, 3);
  const [xl, ...col] = posts.slice(3, 6);
  return (
    <>
      <Riga posts={riga} locale={locale} read={read} ov={0} sep={false} />
      {xl && (
        <section className="mg-campo bl-rel__riga">
          <article className="mg-pc mg-pc--xl mg-pc--e">
            <h3 className="mg-t mg-t--xl"><Link href={xl.url}>{xl.title}</Link></h3>
            {xl.excerpt && <p className="mg-cat mg-cat--lead">{xl.excerpt}</p>}
            <Cover post={xl} />
            <div className="mg-lead__f">
              <Meta post={xl} locale={locale} />
              <Link className="bl-ext" href={xl.url}>{read} {ARROW_EXT}</Link>
            </div>
          </article>
          {col.length > 0 && (
            <div className="mg-campo__r">
              {col.map((p, i) => (
                <Scheda key={p.id} post={p} locale={locale} read={read} t="mg-t mg-t--l" ov={i === 0} fig="mg-fig mg-fig--e mg-fig--s" extra=" mg-pc--s" />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}

/** Pag. 03: riga a tre con la foto piena a destra, poi un sommario numerato. */
function Pagina3({ posts, locale, read }: { posts: RelatedPost[]; locale: string; read: string }) {
  const riga = posts.slice(0, 3);
  const elenco = posts.slice(3, 6);
  return (
    <>
      <Riga posts={riga} locale={locale} read={read} ov={2} sep={false} />
      {elenco.length > 0 && (
        <ol className="mg-ix__l bl-rel__riga bl-rel__ix" style={{ ['--n' as string]: elenco.length }}>
          {elenco.map((p, i) => (
            <li key={p.id}>
              <span className="ix-n">{String(i + 16).padStart(2, '0')}</span>
              <Link href={p.url}>{p.title}</Link>
              <span className="ix-d">{formatDate(p.date, locale)}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

const PAGINE = [Pagina1, Pagina2, Pagina3];

/**
 * Correlati impaginati come la rivista del blog (09/12/2026), in tre pagine da sei
 * sfogliabili dalla testatina (Pag. 01, 02, 03), ognuna con uno schema diverso.
 * Stesse classi mg-* dell'indice (public/v8/blog.css). Tutte le pagine stanno
 * nell'HTML: quelle non aperte sono solo nascoste, cosi' i link restano leggibili.
 */
function Rivista({ posts, locale, read, label }: { posts: RelatedPost[]; locale: string; read: string; label: string }) {
  const [pag, setPag] = useState(0);
  const sezione = useRef<HTMLElement>(null);
  const gruppi = [0, 1, 2].map((i) => posts.slice(i * 6, i * 6 + 6)).filter((g) => g.length > 0);
  const vai = (i: number) => {
    setPag(i);
    const el = sezione.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const pp = bu(locale, 'page');
  return (
    <section className="sec bl-rel" ref={sezione}>
      <div className="wrap">
        <div className="folio bl-rel__folio">
          <span>{label}</span><span></span>
          <span className="bl-rel__pp">
            <span aria-hidden="true">{pp}</span>
            {gruppi.map((_, i) => (
              <button
                key={i}
                type="button"
                className="bl-rel__n"
                aria-current={i === pag ? 'page' : undefined}
                aria-label={`${pp} ${String(i + 1).padStart(2, '0')}`}
                onClick={() => vai(i)}
              >
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </span>
        </div>
        {gruppi.map((g, i) => {
          const P = PAGINE[i];
          return (
            <div key={i} className="bl-rel__pag" hidden={i !== pag}>
              <P posts={g} locale={locale} read={read} />
            </div>
          );
        })}
        {gruppi.length > 1 && (
          <div className="bl-rel__piede">
            {pag < gruppi.length - 1 ? (
              <button type="button" className="bl-ext bl-rel__vai" onClick={() => vai(pag + 1)}>
                {pp} {String(pag + 2).padStart(2, '0')} {ARROW_EXT}
              </button>
            ) : (
              <button type="button" className="bl-ext bl-rel__vai" onClick={() => vai(0)}>
                {pp} 01 {ARROW_EXT}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function ArticleFooter({ relatedPosts, morePosts, locale }: ArticleFooterProps) {
  const labels = FOOTER_LABELS[locale] || FOOTER_LABELS.en;
  const altri = [...relatedPosts, ...morePosts].slice(0, 18);

  return (
    <>
      {/* Continua a leggere: correlati + altri articoli, in un blocco solo */}
      {altri.length > 0 && <Rivista posts={altri} locale={locale} read={labels.read} label={labels.related} />}

      {/* Chiusura verde con l'invito alla prova */}
      <V8Closing
        title={labels.cta_title}
        text={labels.cta_desc}
        cta={labels.cta_btn}
        href={`/${locale}/trial/`}
      />

      {/* Copyright + licenza d'uso del contenuto */}
      <div className="bl-lic"><LicenzaContenuto locale={locale} /></div>
    </>
  );
}
