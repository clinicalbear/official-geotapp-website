/**
 * Il guscio della pagina di verifica servita senza locale.
 *
 * `geotapp.com/verify-report?id=...` sta stampato in calce a ogni report gia'
 * consegnato: quell'indirizzo deve funzionare cosi' com'e', senza passare da un
 * redirect di locale. Ma il layout radice del sito non mette html e body (li
 * mette `[locale]/layout.tsx`), quindi la pagina servita direttamente ha bisogno
 * del suo guscio, altrimenti muore con "Missing <html> and <body> tags".
 *
 * La versione con il locale (`/it/verify-report/`) continua a usare il guscio del
 * sito, con navigazione e piede.
 *
 * Dalla v8 la pagina e' vestita con `/v8/style.css` e `/v8/pagine-azienda.css`
 * (classi `.az-*`): il guscio senza locale li carica da solo, cosi' rende uguale
 * anche qui, che e' l'indirizzo che il cliente finale apre davvero dal QR.
 * `<main>` avvolge i children per la stessa convenzione delle pagine con
 * locale (`main:has(> .lp-l){padding-top:0}` in l-mockup.css).
 */

import type { ReactNode } from 'react';
import DictionaryBridge from '@/lib/i18n/DictionaryBridge';
import { getDictionary } from '@/lib/i18n/dictionaries';
import '../globals.css';
import AssetRecoveryScript from '@/components/AssetRecoveryScript';

export default function LayoutVerifica({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <AssetRecoveryScript />
        {/* La pagina e' vestita nella v8: questo guscio senza lingua carica da solo font e fogli (niente testata ne' script v8). */}
        <link rel="stylesheet" href="/v8/fonts/7705bc64db.css" />
        <link rel="stylesheet" href="/v8/style.css" />
      </head>
      <body className="antialiased">
        <DictionaryBridge locale="en" dict={getDictionary('en')}>
        <main>{children}</main>
        </DictionaryBridge>
      </body>
    </html>
  );
}
