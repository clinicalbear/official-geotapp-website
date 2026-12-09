/**
 * Dichiarazione di accessibilita'.
 *
 * Richiesta dall'European Accessibility Act (direttiva UE 2019/882) e, prima
 * ancora, da chi ci mette una gara pubblica davanti: e' la prima cosa che
 * cerca chi verifica, e fino al 23/09/2026 non esisteva.
 *
 * 🔴 Dice «parzialmente conforme», e lo dice apposta. Una dichiarazione che
 * promette conformita' piena senza una verifica manuale con lettore di schermo
 * e' una dichiarazione che cade alla prima obiezione. Qui si scrive cosa e'
 * stato provato, come, e cosa NON e' stato provato: il perimetro e' la parte
 * che regge.
 *
 * Veste v8 (09/12/2026): stessi testi del dizionario, resi nel guscio comune dei
 * documenti legali. Prima era un componente client; ora e' server, i testi sono gli stessi.
 */
import { Fragment } from 'react';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { LegalShell } from '@/components/legal/LegalMarkdownPage';

/** Rende il **grassetto** del testo tradotto senza passare da un parser markdown. */
function ConGrassetto({ testo }: { testo: string }) {
  const parti = testo.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parti.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : p))}
    </>
  );
}

export default async function AccessibilitaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDictionary(locale as AppLocale).accessibilita;

  const sezioni = [
    ['stato', t.stato_t, t.stato],
    ['fatto', t.fatto_t, t.fatto],
    ['limiti', t.limiti_t, t.limiti],
    ['metodo', t.metodo_t, t.metodo],
    ['segnala', t.segnala_t, t.segnala],
    ['data', t.data_t, t.data],
  ] as const;

  return (
    <LegalShell
      locale={locale as AppLocale}
      current="accessibilita"
      title={t.title}
      lede={t.intro}
      toc={sezioni.map(([id, titolo]) => ({ id, text: titolo }))}
    >
      {sezioni.map(([id, titolo, corpo]) => (
        <Fragment key={id}>
          <h2 id={id}>{titolo}</h2>
          <p><ConGrassetto testo={corpo} /></p>
        </Fragment>
      ))}
    </LegalShell>
  );
}
