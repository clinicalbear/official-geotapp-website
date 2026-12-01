'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';

interface ArticleSidebarProps {
  headings: Array<{ id: string; text: string; level: number }>;
  locale: string;
  categories?: Array<{ slug: string; name: string }>;
  title?: string;
  /** Bio breve dell'autore, calcolata lato server dal dizionario chi_siamo (01/12/2026). */
  autore?: { ruolo: string; frase: string; chiSiamoHref: string; chiSiamoLabel: string };
}

const SIDEBAR_LABELS: Record<string, {
  toc: string;
  share: string; copied: string; product_desc: string; product_btn: string;
}> = {
  it: { toc: 'In questo articolo', share: 'Condividi', copied: 'Copiato!', product_desc: 'Scopri come GeoTapp risolve questo problema', product_btn: 'Scopri di più' },
  en: { toc: 'In this article', share: 'Share', copied: 'Copied!', product_desc: 'See how GeoTapp solves this problem', product_btn: 'Learn more' },
  de: { toc: 'In diesem Artikel', share: 'Teilen', copied: 'Kopiert!', product_desc: 'So löst GeoTapp dieses Problem', product_btn: 'Mehr erfahren' },
  fr: { toc: 'Dans cet article', share: 'Partager', copied: 'Copié !', product_desc: 'Découvrez comment GeoTapp résout ce problème', product_btn: 'En savoir plus' },
  nl: { toc: 'In dit artikel', share: 'Delen', copied: 'Gekopieerd!', product_desc: 'Ontdek hoe GeoTapp dit probleem oplost', product_btn: 'Meer informatie' },
  es: { toc: 'En este artículo', share: 'Compartir', copied: '¡Copiado!', product_desc: 'Descubre cómo GeoTapp resuelve esto', product_btn: 'Saber más' },
  pt: { toc: 'Neste artigo', share: 'Partilhar', copied: 'Copiado!', product_desc: 'Descubra como o GeoTapp resolve este problema', product_btn: 'Saber mais' },
  da: { toc: 'I denne artikel', share: 'Del', copied: 'Kopieret!', product_desc: 'Se hvordan GeoTapp løser dette', product_btn: 'Læs mere' },
  sv: { toc: 'I den här artikeln', share: 'Dela', copied: 'Kopierat!', product_desc: 'Se hur GeoTapp löser det här', product_btn: 'Läs mer' },
  nb: { toc: 'I denne artikkelen', share: 'Del', copied: 'Kopiert!', product_desc: 'Se hvordan GeoTapp løser dette', product_btn: 'Les mer' },
  el: { toc: 'Σε αυτό το άρθρο', share: 'Κοινοποίηση', copied: 'Αντιγράφηκε!', product_desc: 'Δες πώς το GeoTapp λύνει αυτό το πρόβλημα', product_btn: 'Μάθε περισσότερα' },
  ru: { toc: 'В этой статье', share: 'Поделиться', copied: 'Скопировано!', product_desc: 'Узнайте, как GeoTapp решает это', product_btn: 'Подробнее' },
};

// Badge "dati in Europa" — localizzato in tutte e 11 le lingue (claim accurato: dati di lavoro in UE)
const EU_BADGE: Record<string, { title: string; desc: string }> = {
  it: { title: 'I tuoi dati restano in Europa', desc: 'Timbrature, foto e anagrafiche su server in UE.' },
  en: { title: 'Your data stays in Europe', desc: 'Clock-ins, photos and records on EU servers.' },
  de: { title: 'Ihre Daten bleiben in Europa', desc: 'Zeiterfassung, Fotos und Daten auf EU-Servern.' },
  nl: { title: 'Uw gegevens blijven in Europa', desc: 'Registraties, foto\'s en gegevens op servers in de EU.' },
  fr: { title: 'Vos données restent en Europe', desc: 'Pointages, photos et données sur des serveurs dans l’UE.' },
  es: { title: 'Tus datos se quedan en Europa', desc: 'Fichajes, fotos y datos en servidores de la UE.' },
  pt: { title: 'Os seus dados ficam na Europa', desc: 'Picagens, fotos e dados pessoais em servidores da UE.' },
  da: { title: 'Dine data bliver i Europa', desc: 'Stemplinger, fotos og persondata på EU-servere.' },
  sv: { title: 'Dina data stannar i Europa', desc: 'Stämplingar, foton och personuppgifter på EU-servrar.' },
  nb: { title: 'Dataene dine blir i Europa', desc: 'Stemplinger, bilder og personopplysninger på EU-servere.' },
  el: { title: 'Τα δεδομένα σου μένουν στην Ευρώπη', desc: 'Χτυπήματα κάρτας, φωτογραφίες και προσωπικά δεδομένα σε διακομιστές της ΕΕ.' },
  ru: { title: 'Ваши данные остаются в Европе', desc: 'Отметки, фото и данные на серверах в ЕС.' },
};

function detectProduct(categories: Array<{ slug: string; name: string }>): { name: string; logo: string; color: string; href: string } {
  const slugs = categories.map(c => c.slug.toLowerCase()).join(' ');
  if (/gps|track|timbr|presenz|geoloc|clock|attendance|zeit/.test(slugs)) {
    return { name: 'GeoTapp TimeTracker', logo: '/TimeTrackerTrasparente.webp', color: '#F97316', href: '/products/geotapp-timetracker/' };
  }
  if (/sicur|secur|verif|prov|proof|report|document/.test(slugs)) {
    return { name: 'GeoTapp Verifier', logo: '/logoVerifier.webp', color: '#22C55E', href: '/products/geotapp-verifier/' };
  }
  return { name: 'GeoTapp Flow', logo: '/logoFlow.webp', color: '#8B5CF6', href: '/products/geotapp-flow/' };
}

/* ── Social Share Icons (inline SVG) ── */
const LinkedInIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
);
const FacebookIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
);
const XIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
);
const EmailIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
);
const LinkIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
);
const CheckIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7"/></svg>
);

function ShareButtons({ title, copiedLabel, locale }: { title: string; copiedLabel: string; locale?: string }) {
  const [copied, setCopied] = useState(false);

  const [url, setUrl] = useState('');
  useEffect(() => { setUrl(window.location.href); }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLinks = [
    { icon: <LinkedInIcon />, label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, hoverColor: '#0A66C2' },
    { icon: <FacebookIcon />, label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, hoverColor: '#1877F2' },
    { icon: <XIcon />, label: 'X', href: `https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, hoverColor: '#0B1736' },
    { icon: <EmailIcon />, label: 'Email', href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`, hoverColor: '#EA4335' },
  ];

  return (
    <div className="flex items-center gap-1.5">
      {shareLinks.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target={s.label === 'Email' ? '_self' : '_blank'}
          rel="noopener noreferrer nofollow"
          aria-label={s.label}
          className="inline-flex h-11 w-11 items-center justify-center text-slate-500 rounded-lg transition-all duration-200 hover:bg-slate-50"
          onMouseEnter={(e) => { e.currentTarget.style.color = s.hoverColor; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = ''; }}
        >
          {s.icon}
        </a>
      ))}
      <button
        onClick={handleCopy}
        aria-label={locale === 'nl' ? 'Link kopiëren' : locale === 'fr' ? 'Copier le lien' : locale === 'es' ? 'Copiar enlace' : locale === 'pt' ? 'Copiar ligação' : locale === 'da' ? 'Kopiér link' : locale === 'nb' ? 'Kopier lenke' : locale === 'el' ? 'Αντιγραφή συνδέσμου' : locale === 'sv' ? 'Kopiera länk' : locale === 'ru' ? 'Скопировать ссылку' : 'Copy link'}
        className={`inline-flex h-11 w-11 items-center justify-center rounded-lg transition-all duration-200 ${copied ? 'text-green-700 bg-green-50' : 'text-slate-500 hover:bg-slate-50'}`}
        onMouseEnter={(e) => { if (!copied) e.currentTarget.style.color = '#22B573'; }}
        onMouseLeave={(e) => { if (!copied) e.currentTarget.style.color = ''; }}
      >
        {copied ? <CheckIcon /> : <LinkIcon />}
      </button>
    </div>
  );
}

export default function ArticleSidebar({ headings, locale, categories = [], title = '', autore }: ArticleSidebarProps) {
  const [activeId, setActiveId] = useState<string>('');
  const [indiceAperto, setIndiceAperto] = useState(false);
  // Oltre le 12 voci l'indice elenca solo i capitoli: con i sottotitoli arrivava a 23 righe.
  const voci = headings.length > 12 ? headings.filter((h) => h.level === 2) : headings;
  const labels = SIDEBAR_LABELS[locale] || SIDEBAR_LABELS['en'];
  const euBadge = EU_BADGE[locale] || EU_BADGE['en'];
  const product = detectProduct(categories);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [headings]);

  return (
    <aside className="side">
      {/* Scritto da: nome e ruolo reali (schema Person della pagina), nessuna
          etichetta "Scritto da" perche' non esiste ancora nei dizionari. */}
      <div className="au">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/michele-petraroli-closeup.webp" alt="Michele Angelo Petraroli" />
        <div>
          <b>Michele Angelo Petraroli</b>
          <span>{autore ? `${autore.ruolo} · GeoTapp` : 'GeoTapp'}</span>
        </div>
      </div>
      {/* Bio con l'esperienza vera (audit SEO 01/12/2026, voce 15): prima il byline era
          solo nome + GeoTapp. La frase e' la seconda della bio di /chi-siamo/. */}
      {autore && (
        <div className="au-bio" style={{ fontSize: 13.5, lineHeight: 1.5, color: '#475467', marginTop: 10 }}>
          <p>{autore.frase}</p>
          <p style={{ marginTop: 6 }}>
            <a href="https://www.linkedin.com/in/mikepetraroli/" target="_blank" rel="noopener noreferrer me" style={{ textDecoration: 'underline' }}>LinkedIn</a>
            {' · '}
            <Link href={autore.chiSiamoHref} style={{ textDecoration: 'underline' }}>{autore.chiSiamoLabel}</Link>
          </p>
        </div>
      )}

      {/* Indice: sul telefono e' chiuso, cosi' l'articolo comincia subito */}
      {voci.length > 0 && (
        <div className="side-indice">
          <p className="lb k">{labels.toc}</p>
          <button
            type="button"
            className="toc-t k"
            aria-expanded={indiceAperto}
            onClick={() => setIndiceAperto((v) => !v)}
          >
            {labels.toc}
            <span aria-hidden="true">{indiceAperto ? '−' : '+'}</span>
          </button>
          <nav className={`toc${indiceAperto ? ' open' : ''}`} onClick={() => setIndiceAperto(false)}>
            {voci.map((heading) => (
              <a
                key={heading.id}
                href={`#${heading.id}`}
                className={activeId === heading.id ? 'on' : ''}
                style={heading.level === 3 ? { paddingLeft: '28px' } : undefined}
              >
                {heading.text}
              </a>
            ))}
          </nav>
        </div>
      )}

      {/* Sul telefono questo blocco va dopo l'articolo (vedi l-page.css) */}
      <div className="side-fine">
        {/* Prodotto collegato alla categoria dell'articolo */}
        <Link href={localizePath(product.href, locale as AppLocale)} className="panel" style={{ display: 'block', padding: '22px 20px', marginTop: '30px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.logo}
            alt={product.name}
            style={{ maxHeight: '44px', maxWidth: '150px', width: 'auto', margin: '0 auto 14px', objectFit: 'contain' }}
          />
          <p className="text-[13px] text-center" style={{ color: '#475467' }}>{labels.product_desc}</p>
          <span className="k" style={{ display: 'block', textAlign: 'center', marginTop: '10px', fontSize: '12px', color: 'var(--seal-testo)' }}>
            {labels.product_btn} &rarr;
          </span>
        </Link>

        {/* Dati in Europa, residenza UE dei dati di lavoro */}
        <Link href={`/${locale}/privacy/`} className="panel" style={{ display: 'block', padding: '18px 20px', marginTop: '18px' }}>
          <p className="text-[14px] font-bold leading-snug">{euBadge.title}</p>
          <p className="text-[13px] mt-1" style={{ color: '#475467' }}>{euBadge.desc}</p>
        </Link>

        {/* Condividi */}
        <div className="share">
          <p className="lb k">{labels.share}</p>
          <ShareButtons title={title} copiedLabel={labels.copied} locale={locale} />
        </div>
      </div>
    </aside>
  );
}
