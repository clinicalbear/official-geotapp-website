import Link from 'next/link';
import { comparisonBlogLink } from '@/lib/seo/comparisonBlogLinks';

/**
 * Link dalla compare page del sito all'ARTICOLO blog di confronto gemello.
 * Chiude il ciclo di autorita' interna (home -> hub -> compare -> articolo blog);
 * l'articolo blog e' quello che porta le citazioni AI. Rende nulla se per quel
 * competitor non esiste un articolo (blink, nobadge, personio, sage).
 */
export function CompareBlogLink({ competitor, locale, variant }: { competitor: string; locale: string; variant?: 'v8' }) {
  const link = comparisonBlogLink(competitor, locale);
  if (!link) return null;
  // Veste v8 (pagine di confronto): stessa etichetta e stesso indirizzo, markup del prototipo (pc-blog).
  if (variant === 'v8') {
    return (
      <p className="pc-blog" data-rv>
        <Link href={link.href}>
          {link.label}{' '}
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
        </Link>
      </p>
    );
  }
  return (
    <div className="text-center mb-16">
      <Link href={link.href} className="inline-block text-primary hover:underline font-medium">
        {link.label} &rarr;
      </Link>
    </div>
  );
}
