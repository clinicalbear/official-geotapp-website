'use client';

/**
 * Barra "Citati su" della v8 (prototipo: section.press). Stessa fonte dati di
 * FeaturedIn e della pagina stampa (PRESS_COVERAGE): una uscita nuova compare
 * qui senza toccare altro. Il set e' ripetuto tre volte, la copia 1 sono i
 * link veri e le altre due servono solo a chiudere il giro (fuori dall'albero
 * accessibile).
 */
import { hasPress, pressRel, LOGO_SIZE } from '@/lib/press/data';
import { useCopertura } from '@/lib/press/use-copertura';
import { featuredLabel } from '@/lib/press/labels';

export default function V8PressBar({ locale }: { locale: string }) {
  const copertura = useCopertura();
  if (!hasPress(copertura)) return null;
  const label = featuredLabel(locale);
  return (
    <section className="press" aria-label={label}>
      <div className="press__in">
        <p className="press__l">{label}</p>
        <div className="press__vp">
          <div className="press__tr" style={{ ['--pd' as string]: `${Math.max(24, copertura.length * 7)}s` }}>
            {[0, 1, 2].map((copy) =>
              copertura.map((item, i) => (
                <a
                  key={`${copy}-${i}-${item.outlet}`}
                  className={`pcell${copy === 0 ? '' : ' pdup'}`}
                  href={item.url}
                  target="_blank"
                  rel={pressRel(item)}
                  aria-label={copy === 0 ? item.outlet : undefined}
                  aria-hidden={copy === 0 ? undefined : true}
                  tabIndex={copy === 0 ? undefined : -1}
                >
                  {item.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.logo}
                      alt={copy === 0 ? item.outlet : ''}
                      width={LOGO_SIZE[item.logo]?.[0]}
                      height={LOGO_SIZE[item.logo]?.[1]}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span style={{ fontWeight: 600 }}>{item.outlet}</span>
                  )}
                </a>
              )),
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
