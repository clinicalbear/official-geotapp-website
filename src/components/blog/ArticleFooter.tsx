'use client';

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

function PostGrid({ posts, locale, read }: { posts: RelatedPost[]; locale: string; read: string }) {
  return (
    <div className="bl-grid bl-grid--3">
      {posts.map((post) => (
        <article key={post.id} className="bl-it bl-card">
          {post.image && (
            <Link className="bl-ph" href={post.url} tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.image} alt="" width={post.imageW} height={post.imageH} loading="lazy" decoding="async" />
            </Link>
          )}
          <div className="bl-bd">
            <h3 className="bl-h3"><Link href={post.url}>{post.title}</Link></h3>
            <p className="bl-meta"><span>{formatDate(post.date, locale)}</span></p>
            <Link className="bl-ext" href={post.url}>{read} {ARROW_EXT}</Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function ArticleFooter({ relatedPosts, morePosts, locale }: ArticleFooterProps) {
  const labels = FOOTER_LABELS[locale] || FOOTER_LABELS.en;
  const altri = [...relatedPosts, ...morePosts].slice(0, 6);

  return (
    <>
      {/* Continua a leggere: correlati + altri articoli, in un blocco solo */}
      {altri.length > 0 && (
        <section className="sec bl-rel">
          <div className="wrap">
            <div className="folio">
              <span>{labels.related}</span><span></span><span>{bu(locale, 'page')} 02</span>
            </div>
            <PostGrid posts={altri} locale={locale} read={labels.read} />
          </div>
        </section>
      )}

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
