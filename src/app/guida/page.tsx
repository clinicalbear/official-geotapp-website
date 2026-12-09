'use client';

/**
 * Guida utente nella veste v8 (prototipo: guida.html, classi pp-* di pagine-prodotti.css).
 * Il contenuto resta quello vero (src/content/guida + dict.guida): cambia solo come
 * e' vestito. Il sommario e' costruito dai titoli reali del documento.
 */

import { Children, isValidElement, useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { guidaPer } from '@/content/guida';
import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getLocaleFromPathname, localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';
import Link from 'next/link';
import VideoTutorial from '@/components/VideoTutorial';
import { AzClosing } from '@/components/v8/azienda/parts';
import { V8Css } from '@/components/v8/V8Js';
import { TocSpy } from '@/components/v8/azienda/Interactive';
import { az, pageNo } from '@/lib/v8/azienda';

/** I riquadri del manuale (`:::nota` ... `:::`) diventano citazioni con l'etichetta in grassetto. */
function riquadri(md: string, g: { box_note?: string; box_warning?: string; box_tip?: string }): string {
  const etichetta: Record<string, string> = {
    nota: g.box_note ?? 'Nota',
    attenzione: g.box_warning ?? 'Attenzione',
    suggerimento: g.box_tip ?? 'Suggerimento',
  };
  return md.replace(/^:::(\w+)\n([\s\S]*?)\n:::$/gm, (_m, tipo: string, corpo: string) =>
    corpo
      .split('\n')
      .map((riga, i) => `> ${i === 0 ? `**${etichetta[tipo] ?? tipo}.** ` : ''}${riga}`)
      .join('\n'),
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/** "3. Invita il primo dipendente" -> numero e resto, per il numero in corsivo del titolo. */
function numero(text: string): { n: string; rest: string } | null {
  const m = text.match(/^(\d+\.)\s+(.*)$/);
  return m ? { n: m[1], rest: m[2] } : null;
}

export default function GuidePage() {
  const pathname = usePathname();
  const locale = getLocaleFromPathname(pathname);
  const g = getDictionary(locale).guida;
  const d = getDictionary(locale);
  const nav = d.navbar;
  const loc = (locale ?? 'it') as AppLocale;

  const content = useMemo(() => riquadri(guidaPer(locale ?? 'it'), g), [locale, g]);

  const handleDownload = () => {
    window.print();
  };

  /* il sommario: i titoli veri del documento (## …), non un indice inventato */
  const headings = useMemo(() => {
    const matches = [...content.matchAll(/^##\s+(.+)$/gm)];
    return matches.map((m) => ({ text: m[1].trim(), id: slugify(m[1]) }));
  }, [content]);

  const components: Components = {
    /* la H1 della pagina e' nella testata: il titolo del markdown scende a h2 per non duplicare il tag */
    h1: ({ children }) => <h2 style={{ marginTop: '1.6em' }}>{children}</h2>,
    h2: ({ children }) => {
      const text = String(Array.isArray(children) ? children.join('') : children);
      const num = numero(text);
      return (
        <h2 id={slugify(text)}>
          {num ? <><span className="pp-hn">{num.n}</span> {num.rest}</> : children}
        </h2>
      );
    },
    blockquote: ({ children }) => {
      const p = Children.toArray(children).find(isValidElement) as ReactElement<{ children?: ReactNode }> | undefined;
      const kids = Children.toArray(p?.props.children);
      const first = kids[0];
      if (isValidElement(first)) {
        const etichetta = String((first as ReactElement<{ children?: ReactNode }>).props.children ?? '').replace(/[.:]$/, '');
        return <p className="pp-call"><b>{etichetta}</b>{kids.slice(1)}</p>;
      }
      return <p className="pp-call">{kids}</p>;
    },
  };

  return (
    <>
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-azienda.css" />
      <TocSpy selector=".pp-toc a[data-t]" />
      <section className="pp-hero" data-hero=""><div className="wrap">
        <div className="pp-hero__top"><span>{g.page_title}</span><span>{az(loc, 'no')} 01</span><span>{pageNo(loc, 1)}</span></div>
        <div className="pp-hero__g"><div className="pp-hero__txt">
          <h1 className="pp-h1" aria-label={g.page_title}><span className="mask"><span className="ln">{g.page_title}</span></span></h1>
          <div className="pp-acts hero__fade">
            <button type="button" className="btn btn--line pp-print" onClick={handleDownload}>{g.download_pdf}</button>
          </div>
        </div></div>
      </div></section>

      <div className="wrap pp-docw" data-doc="">
        <aside className="pp-toc" aria-label={az(loc, 'inGuide')}><div className="pp-toc__in">
          <p className="pp-toc__h">{g.page_title}</p>
          <ol>{headings.map((h) => <li key={h.id}><a href={`#${h.id}`} data-t={h.id}>{h.text}</a></li>)}</ol>
        </div></aside>
        <article className="pp-doc">
          {/* In cima alla guida scritta, non in fondo: chi arriva qui ha gia' una domanda,
              e due minuti guardati costano meno di quaranta pagine lette. */}
          <VideoTutorial locale={locale} className="pp-vid-wrap print:hidden" />
          <ReactMarkdown components={components}>{content}</ReactMarkdown>
          {/* I moduli della guida, con link alle loro pagine (audit SEO 01/12/2026, voce 14:
              la guida aveva 0 link interni). Testi dalla barra di navigazione, gia' tradotti. */}
          <nav className="pp-guida-end print:hidden" aria-label={nav.products}>
            <Link href={localizePath('/products/geotapp-flow/', loc)}>GeoTapp Flow</Link>
            <Link href={localizePath('/products/geotapp-timetracker/', loc)}>GeoTapp TimeTracker</Link>
            <Link href={localizePath('/products/geotapp-verifier/', loc)}>GeoTapp Verifier</Link>
            <Link href={localizePath('/pricing/', loc)}>{nav.pricing}</Link>
          </nav>
        </article>
      </div>

      <AzClosing locale={loc} />
    </>
  );
}
