'use client';

/**
 * La rassegna "Ci hanno citato" nella veste v8: ultima uscita in grande, poi le
 * uscite per mese, con il filtro per paese della testata. I dati sono quelli
 * veri (src/lib/press/data.ts) e le uscite programmate (`visibleFrom`)
 * compaiono da sole all'ora giusta (useCopertura). Nomi di paesi, lingue e
 * mesi vengono da Intl nella lingua della pagina: nessun testo scritto qui.
 */
import { useState } from 'react';
import { hasPress, pressRel, type PressItem } from '@/lib/press/data';
import { useCopertura } from '@/lib/press/use-copertura';
import { az, bcp47 } from '@/lib/v8/azienda';
import { ArrowOut, Folio } from '@/components/v8/azienda/parts';

type Labels = { title: string; note: string };

function regionName(code: string, locale: string): string {
  try { return new Intl.DisplayNames([bcp47(locale)], { type: 'region' }).of(code.toUpperCase()) ?? code.toUpperCase(); } catch { return code.toUpperCase(); }
}
function nativeLanguage(lang: string): string {
  try {
    const n = new Intl.DisplayNames([lang], { type: 'language' }).of(lang) ?? lang;
    return n.charAt(0).toLocaleUpperCase(lang) + n.slice(1);
  } catch { return lang; }
}

export default function PressRassegna({ locale, labels }: { locale: string; labels: Labels }) {
  const copertura = useCopertura();
  const [paese, setPaese] = useState('tutte');
  if (!hasPress(copertura)) return null;

  const bc = bcp47(locale);
  const all = [...copertura].sort((a, b) => b.date.localeCompare(a.date));
  const paesi: string[] = [];
  all.forEach((i) => { if (i.country && !paesi.includes(i.country)) paesi.push(i.country); });
  const visibili = all.filter((i) => paese === 'tutte' || i.country === paese);
  const fmtLong = new Intl.DateTimeFormat(bc, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const fmtShort = new Intl.DateTimeFormat(bc, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const fmtMese = new Intl.DateTimeFormat(bc, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const fmtM = new Intl.DateTimeFormat(bc, { month: 'long', timeZone: 'UTC' });
  const d = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const first = all[all.length - 1].date;
  const last = all[0].date;
  const periodo = `${fmtM.format(d(first))} – ${fmtMese.format(d(last))}`;
  const nOut = (n: number) => `${n} ${az(locale, n === 1 ? 'piece' : 'pieces')}`;

  const mesi: { key: string; label: string; items: PressItem[] }[] = [];
  visibili.forEach((i) => {
    const k = i.date.slice(0, 7);
    let m = mesi.find((x) => x.key === k);
    if (!m) { const lm = fmtMese.format(d(i.date)); m = { key: k, label: lm.charAt(0).toLocaleUpperCase(bc) + lm.slice(1), items: [] }; mesi.push(m); }
    m.items.push(i);
  });
  const lead = visibili[0];

  const meta = (i: PressItem) => (
    <p className="az-row__k">
      {i.country && <img src={`/flags/${i.country}.svg`} alt="" aria-hidden="true" width={20} height={14} />}{' '}
      {i.country ? `${regionName(i.country, locale)} · ` : ''}{nativeLanguage(i.locale)}
    </p>
  );
  const title = (i: PressItem) => (i.url ? <a href={i.url} target="_blank" rel={pressRel(i)}>{i.title}</a> : <>{i.title}</>);

  return (
    <section className="az-sec az-rs" id="rassegna" style={{ paddingTop: 'clamp(28px,5vh,48px)' }}><div className="wrap">
      <Folio locale={locale} name={labels.title} n={2} />
      <div className="az-rs__head rd-side">
        <div><h2 className="az-h2" data-rv="">{labels.title}</h2>{labels.note && <p className="az-rs__note">{labels.note}</p>}</div>
        <p className="az-rs__n"><span>{visibili.length}</span> {az(locale, 'pieces')} · {periodo}</p>
      </div>
      <div className="az-chips rd-side" role="group" aria-label={az(locale, 'filterAria')}>
        <span className="az-chips__k">{az(locale, 'outletCountry')}</span>
        <button type="button" className={`az-chip${paese === 'tutte' ? ' is-on' : ''}`} aria-pressed={paese === 'tutte'} onClick={() => setPaese('tutte')}>{az(locale, 'allCountries')}</button>
        {paesi.map((c) => (
          <button key={c} type="button" className={`az-chip${paese === c ? ' is-on' : ''}`} aria-pressed={paese === c} onClick={() => setPaese(c)}>
            <img src={`/flags/${c}.svg`} alt="" aria-hidden="true" width={18} height={13} />{regionName(c, locale)}
          </button>
        ))}
      </div>
      {mesi.map((m) => (
        <div key={m.key}>
          <div className="rd-side az-mese"><h3>{m.label}</h3><span>{nOut(m.items.length)}</span></div>
          {m.items.map((i) => (
            i === lead ? (
              <article key={i.url + i.date} className="rd-side az-lead az-it">
                <a className="az-lead__lg" href={i.url} target="_blank" rel={pressRel(i)} aria-label={i.outlet}>
                  {i.logo && <img src={i.logo} alt={i.outlet} loading="lazy" />}
                </a>
                <div className="az-lead__tx">
                  <div>
                    <p className="az-lead__occ">{az(locale, 'latest')}</p>
                    <h4 className="az-lead__h" lang={i.locale}>{title(i)}</h4>
                    <div style={{ marginTop: 16 }}>{meta(i)}</div>
                    <p className="az-row__o">{i.outlet} · <time dateTime={i.date}>{fmtLong.format(d(i.date))}</time></p>
                  </div>
                  <a className="az-go" href={i.url} target="_blank" rel={pressRel(i)}>{az(locale, 'readArticle')} <ArrowOut /></a>
                </div>
              </article>
            ) : (
              <article key={i.url + i.date} className="rd-side az-row az-it az-row--bg" style={i.logo ? ({ ['--lg' as string]: `url('${i.logo}')` } as React.CSSProperties) : undefined}>
                <time dateTime={i.date}>{fmtShort.format(d(i.date))}</time>
                <a className="az-row__lg" href={i.url} target="_blank" rel={pressRel(i)} aria-label={i.outlet} tabIndex={-1}>
                  {i.logo && <img src={i.logo} alt={i.outlet} loading="lazy" />}
                </a>
                <div>{meta(i)}<h4 lang={i.locale}>{title(i)}</h4><p className="az-row__o">{i.outlet}</p></div>
                <a className="az-go" href={i.url} target="_blank" rel={pressRel(i)}>{az(locale, 'readArticle')} <ArrowOut /></a>
              </article>
            )
          ))}
        </div>
      ))}
    </div></section>
  );
}
