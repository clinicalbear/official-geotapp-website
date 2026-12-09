
import { localizePath } from '@/lib/i18n/locale-routing';
import type { AppLocale } from '@/lib/i18n/config';
import { V8Css, V8Js } from '@/components/v8/V8Js';
import { pcPage, pcUi } from '@/lib/v8/pc-ui';
import { v8Issue } from '@/lib/v8/issue';
import { getDictionary } from '@/lib/i18n/dictionaries';

export type LegalSlug = 'privacy' | 'terms' | 'cookies';

type LegalMarkdownPageProps = {
  markdownContent: string;
  title: string;
  subtitle: string;
  /** Meta description gia' esistente nella pagina (SEO): riusata come lede visibile. */
  description?: string;
  /** Quale dei tre documenti e' questo, per il sommario e per segnare "on". */
  slug: LegalSlug;
  locale: AppLocale;
};

/**
 * Le stesse etichette gia' scritte, per ciascuna lingua, dentro
 * privacy/page.tsx, terms/page.tsx e cookies/page.tsx (campo pageTitle
 * delle rispettive META). Copiate qui verbatim solo per poter mostrare,
 * nel sommario di UN documento, il titolo reale degli ALTRI due: nessun
 * testo nuovo, solo la stessa stringa gia' esistente resa raggiungibile
 * da chi la deve linkare.
 */
export const LEGAL_NAV_LABELS: Record<LegalSlug, Record<string, string>> = {
  privacy: {
    it: 'Informativa Privacy', en: 'Privacy Policy', de: 'Datenschutzerklärung',
    fr: 'Politique de confidentialité', es: 'Política de privacidad', pt: 'Política de privacidade',
    nl: 'Privacyverklaring', da: 'Privatlivspolitik', nb: 'Personvernerklæring',
    sv: 'Integritetspolicy', ru: 'Политика конфиденциальности', el: 'Ενημέρωση απορρήτου',
  },
  terms: {
    it: 'Termini di Servizio', en: 'Terms of Use', de: 'Nutzungsbedingungen',
    fr: "Conditions d'utilisation", es: 'Condiciones de uso', pt: 'Termos de serviço',
    nl: 'Gebruiksvoorwaarden', da: 'Servicevilkår', nb: 'Bruksvilkår',
    sv: 'Användarvillkor', ru: 'Условия использования', el: 'Όροι χρήσης',
  },
  cookies: {
    it: 'Informativa Cookie', en: 'Cookie Policy', de: 'Cookie-Richtlinie',
    fr: 'Politique de cookies', es: 'Política de cookies', pt: 'Política de cookies',
    nl: 'Cookieverklaring', da: 'Cookiepolitik', nb: 'Retningslinjer for informasjonskapsler',
    sv: 'Cookiepolicy', ru: 'Информация об использовании cookie', el: 'Ενημέρωση για τη χρήση των cookies',
  },
};

export const LEGAL_ROUTES: Record<LegalSlug, string> = {
  privacy: '/privacy',
  terms: '/terms',
  cookies: '/cookies',
};

/** Numero di pagina della "rivista" (folio) di ogni documento, come nel prototipo. */
const LEGAL_PAGE: Record<string, number> = { accessibilita: 9, privacy: 10, cookies: 11, terms: 12, 'delete-account': 13 };

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Minimal markdown → HTML converter for legal pages.
 * Handles: headings (H1-H3), bold, italic, links, horizontal rules,
 * unordered/ordered lists, blockquotes, tables, and paragraphs.
 * No external dependencies, safe in all runtimes including Cloudflare Workers.
 *
 * Gli h2 ricevono un id (slug del titolo vero) per poter essere raggiunti
 * dal sommario: e' solo un attributo aggiunto al markup, il testo e
 * l'ordine delle clausole restano quelli originali.
 */
function markdownToHtml(md: string): { html: string; headings: { id: string; text: string }[] } {
  const lines = md.split('\n');
  const out: string[] = [];
  const headings: { id: string; text: string }[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Heading
    const hMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2];
      if (level === 1) {
        // La pagina ha gia' il suo <h1>: il titolo scritto in testa al documento
        // diventa un'intestazione visiva, cosi' non ci sono due h1 nella stessa pagina.
        out.push(`<p class="doc-title"><strong>${inlineFormat(text)}</strong></p>`);
      } else if (level === 2) {
        const id = slugifyHeading(text);
        headings.push({ id, text: text.replace(/\*\*/g, '') });
        out.push(`<h${level} id="${id}">${inlineFormat(text)}</h${level}>`);
      } else {
        out.push(`<h${level}>${inlineFormat(text)}</h${level}>`);
      }
      i++; continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      out.push('<hr/>');
      i++; continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const content = line.slice(2);
      out.push(`<blockquote>${inlineFormat(content)}</blockquote>`);
      i++; continue;
    }

    // Unordered list
    if (/^[-*]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(`<li>${inlineFormat(lines[i].replace(/^[-*]\s/, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(`<li>${inlineFormat(lines[i].replace(/^\d+\.\s/, ''))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    // Table, collect all rows
    if (line.includes('|') && lines[i + 1]?.match(/^\|[-| :]+\|/)) {
      const rows: string[] = [];
      const headerCells = line.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      rows.push(`<thead><tr>${headerCells.map(c => `<th>${inlineFormat(c.trim())}</th>`).join('')}</tr></thead>`);
      i += 2; // skip header + separator
      const bodyRows: string[] = [];
      while (i < lines.length && lines[i].includes('|')) {
        const cells = lines[i].split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        bodyRows.push(`<tr>${cells.map(c => `<td>${inlineFormat(c.trim())}</td>`).join('')}</tr>`);
        i++;
      }
      if (bodyRows.length) rows.push(`<tbody>${bodyRows.join('')}</tbody>`);
      out.push(`<table>${rows.join('')}</table>`);
      continue;
    }

    // Empty line → paragraph break (skip)
    if (line.trim() === '') {
      i++; continue;
    }

    // Paragraph, collect consecutive non-special lines.
    // Uses specific prefix checks so bold lines like "**Note:**" are
    // treated as paragraph text and not skipped (preventing infinite loops).
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].match(/^#{1,6}\s/) &&
      !lines[i].startsWith('> ') &&
      !/^[-*]\s/.test(lines[i]) &&
      !/^\d+\.\s/.test(lines[i]) &&
      !lines[i].includes('|') &&
      !lines[i].match(/^---+$/)
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      out.push(`<p>${inlineFormat(paraLines.join(' '))}</p>`);
    } else {
      // Safety: if no condition matched and nothing was consumed, skip the
      // line to prevent an infinite loop on unexpected input (e.g. bare `|`).
      i++;
    }
  }

  return { html: out.join('\n'), headings };
}

function inlineFormat(text: string): string {
  return text
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary hover:underline">$1</a>');
}

/** "Informativa privacy" -> "Informativa <em>privacy</em>": l'ultima parola in corsivo, come nel prototipo. */
export function LegalH1({ title }: { title: string }) {
  const k = title.lastIndexOf(' ');
  if (k < 1) return <h1 className="az-h1" data-rv>{title}</h1>;
  return <h1 className="az-h1" data-rv>{title.slice(0, k)} <em>{title.slice(k + 1)}</em></h1>;
}

type TocItem = { id: string; text: string };

/**
 * Guscio comune dei documenti legali nella veste v8: testata con folio, indice a
 * sinistra, testo al centro, scheda del documento a destra. Il testo del documento
 * arriva gia' reso (html) o come figli: qui non si tocca una parola.
 */
export function LegalShell({
  locale, current, title, lede, versionLine, toc, html, children,
}: {
  locale: AppLocale;
  current: LegalSlug | 'accessibilita';
  title: string;
  lede?: string;
  versionLine?: string;
  toc: TocItem[];
  html?: string;
  children?: React.ReactNode;
}) {
  const u = pcUi(locale);
  const acc = getDictionary(locale).accessibilita;
  const docs: Array<{ key: LegalSlug | 'accessibilita'; href: string; label: string }> = [
    ...(['privacy', 'cookies', 'terms'] as LegalSlug[]).map((s) => ({
      key: s, href: localizePath(LEGAL_ROUTES[s], locale), label: LEGAL_NAV_LABELS[s][locale] ?? LEGAL_NAV_LABELS[s][locale.split('-')[0]] ?? LEGAL_NAV_LABELS[s].en,
    })),
    { key: 'accessibilita', href: localizePath('/accessibilita', locale), label: acc.title },
  ];
  return (
    <div className="page-az">
      <V8Css href="pagine-azienda.css" />
      <V8Js src="pagine-azienda.js" />
      <section className="az-top"><div className="wrap">
        <div className="folio az-folio rd-side"><span>GeoTapp · {v8Issue(locale)}</span><span>{u.legal}</span><span>{pcPage(locale, LEGAL_PAGE[current])}</span></div>
        <div className="az-head az-head--split">
          <div><LegalH1 title={title} /></div>
          {lede ? <div className="az-head__r"><p className="az-sum" data-rv>{lede}</p></div> : null}
        </div>
      </div></section>
      <div className="wrap az-doc">
        <aside className="az-toc rd-toc" aria-label={u.tocAria}><div className="az-toc__in">
          <p className="az-toc__h">{u.onPage}</p>
          <ol>{toc.map((h) => <li key={h.id}><a href={`#${h.id}`} data-t={h.id}>{h.text}</a></li>)}</ol>
        </div></aside>
        <article className="az-txt">
          <details className="az-tocm"><summary>{u.pageIndex}</summary>
            <ol>{toc.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
          </details>
          {html !== undefined ? <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} /> : children}
        </article>
        <aside className="az-side rd-side" aria-label={u.cardAria}><div className="az-side__in">
          <div className="az-side__c">
            {versionLine ? <><small>{u.versionDate}</small><b>{versionLine}</b></> : null}
            <p>{u.questions} <a href="mailto:info@geotapp.com">info@geotapp.com</a></p>
          </div>
          <div className="az-side__l" aria-label={u.docsAria}>
            {docs.map((d) => <a key={d.key} href={d.href} className={d.key === current ? 'on' : undefined} aria-current={d.key === current ? 'page' : undefined}>{d.label}</a>)}
          </div>
        </div></aside>
      </div>
    </div>
  );
}

export function LegalMarkdownPage({
  markdownContent,
  title,
  subtitle,
  description,
  slug,
  locale,
}: LegalMarkdownPageProps) {
  const { html, headings } = markdownToHtml(markdownContent);
  return (
    <LegalShell
      locale={locale}
      current={slug}
      title={title}
      lede={description}
      versionLine={subtitle}
      toc={headings}
      html={html}
    />
  );
}
