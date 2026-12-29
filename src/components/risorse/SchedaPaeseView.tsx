import type { SchedaPaese, RispostaChecklist, Fonte } from '@/lib/risorse/gps-lavoratori-ue/types';
import LinkGeneratore from '@/components/risorse/LinkGeneratore';
import type { AppLocale } from '@/lib/i18n/config';
import type { SiteDictionary } from '@/lib/i18n/dictionaries';
import { loc } from '@/lib/risorse/gps-lavoratori-ue/localize';
import InformativaFacsimile from '@/components/risorse/InformativaFacsimile';
import ChecklistDownload from '@/components/risorse/ChecklistDownload';
import { ResPage, ResTop, ResSec, ResBtn, ResLong } from '@/components/risorse/v8/ResKit';

/**
 * Vista presentazionale di una scheda-paese per la risorsa "GPS sui lavoratori in UE".
 *
 * Server component puro: nessun JS client. I testi-etichetta arrivano dal blocco
 * `risorseGps` del dizionario; i contenuti dalla `SchedaPaese`.
 *
 * Vestito "direzione L" (docs/redesign-sito-2026-07/esplorazione/risorsa-paese.html),
 * slug .lp-risorsa-paese: testata scura (.ph), tre dati chiave (.info), selettore
 * paese, procedura numerata (.steps), checklist (.rows), fac-simile, sanzione
 * (.ctain), attribuzione, fonti, disclaimer e chiusura fotografica (.end). Tutti i
 * dati restano quelli reali della scheda; cambia solo come sono vestiti.
 */

type RisorseGpsDict = SiteDictionary['risorseGps'];

/**
 * Etichetta che dice CHE COSA e' l'importo mostrato.
 *
 * Serve perche' la striscia in cima mostra solo la cifra, sotto "Quanto si
 * rischia", mentre il caso citato per esteso sta molto piu' giu' nella pagina:
 * senza qualifica, la Germania prometteva "35,3 milioni" come sanzione per il
 * GPS, quando quella multa (H&M) riguarda la schedatura della vita privata.
 * 29 schede su 39 mostrano un importo che NON viene da un caso GPS.
 */
/**
 * Fonte, con avviso quando NON e' ufficiale.
 * Regola (Mike, 17/08/2026): dove non esiste una fonte ufficiale verificabile
 * non si nasconde e non si finge. Si dichiara che cosa e', si da il
 * collegamento diretto, e si avvisa che correttezza e coerenza non sono
 * garantite. Chiarezza e onesta valgono piu di un link che sembra autorevole.
 */
function FonteConAvviso({
  fonte,
  dict,
  locale,
}: {
  fonte: Fonte;
  dict: RisorseGpsDict;
  locale: AppLocale;
}) {
  const link = <ExternalLink href={fonte.url}>{loc(fonte.titolo, locale)}</ExternalLink>;
  if (!fonte.nonUfficiale) return link;
  const d = dict as unknown as Record<string, string>;
  const tipo = d['fonteNonUfficialeTipo_' + fonte.nonUfficiale.replace(/-/g, '_')] ?? '';
  return (
    <span>
      {link}{' '}
      <span className="rs-warn">
        {d.fonteNonUfficialeEtichetta}
        {tipo ? ' \u00b7 ' + tipo : ''}
      </span>
      <span className="rs-warn-t">{d.fonteNonUfficialeAvviso}</span>
    </span>
  );
}

function qualificaImporto(tipo: SchedaPaese['sanzioneMax']['tipoImporto'], dict: RisorseGpsDict): string {
  if (tipo === 'caso-gps') return dict.sanzioneTipoCasoGps;
  if (tipo === 'caso-affine') return dict.sanzioneTipoCasoAffine;
  return dict.sanzioneTipoMassimale;
}

interface SchedaPaeseViewProps {
  scheda: SchedaPaese;
  dict: RisorseGpsDict;
  locale: AppLocale;
  trialUrl: string;
  /** Nome del paese nella lingua corrente (ripiega su scheda.nome). */
  nomePaese?: string;
  /** Selettore-paese compatto (client) per saltare a un'altra scheda. */
  switcher?: React.ReactNode;
  /** Footer attribuzione + box "cita questa pagina". */
  attribuzione?: React.ReactNode;
  /** Href dell'hub /risorse/gps-lavoratori-ue/ e della home, gia' localizzati. */
  hubHref: string;
  homeHref: string;
  /** Etichetta "Risorse" del menu (navbar.resources), per il filo del pane. */
  resourcesLabel: string;
  /** Numero d'ordine della scheda (folio della testata). */
  numero?: number;
  /** Nota per mercato delle varianti inglesi, resa prima della chiusura. */
  regional?: React.ReactNode;
}

const IN_BREVE: Record<string, string> = {
  it: 'In breve: prima di usare il GPS qui servono',
  en: 'In short: before using GPS here you need',
  de: 'Kurz gesagt: Vor der GPS-Ortung brauchst du hier',
  fr: 'En bref : avant d’utiliser le GPS ici, il te faut',
  es: 'En resumen: antes de usar el GPS aquí necesitas',
  pt: 'Em resumo: antes de usar o GPS aqui precisas de',
  nl: 'Kort gezegd: voor je hier gps gebruikt, heb je nodig',
  sv: 'Kort sagt: innan du använder GPS här behöver du',
  nb: 'Kort sagt: før du bruker GPS her trenger du',
  da: 'Kort sagt: før du bruger GPS her, skal du have',
  el: 'Με λίγα λόγια: πριν χρησιμοποιήσετε GPS εδώ χρειάζεστε',
  ru: 'Коротко: до использования GPS здесь нужно',
};

const BADGE_CLASS: Record<RispostaChecklist, string> = {
  si: 'rs-badge--si',
  no: 'rs-badge--no',
  dipende: 'rs-badge--dip',
};

function rispostaLabel(dict: RisorseGpsDict, risposta: RispostaChecklist): string {
  if (risposta === 'si') return dict.rispostaSi;
  if (risposta === 'no') return dict.rispostaNo;
  return dict.rispostaDipende;
}

function serveGloss(dict: RisorseGpsDict, risposta: RispostaChecklist): string {
  if (risposta === 'si') return dict.serveObbligatorio;
  if (risposta === 'no') return dict.serveNonRichiesto;
  return dict.serveDipende;
}

function formatDate(iso: string, locale: AppLocale): string {
  // iso atteso YYYY-MM-DD. In caso di formato inatteso si rende il valore grezzo.
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(parsed);
  } catch {
    return iso;
  }
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" style={{ overflowWrap: 'anywhere' }}>
      {children}
    </a>
  );
}

export default function SchedaPaeseView({
  scheda,
  dict,
  locale,
  trialUrl,
  nomePaese,
  switcher,
  attribuzione,
  hubHref,
  homeHref,
  resourcesLabel,
  numero = 1,
  regional,
}: SchedaPaeseViewProps) {
  const nomeLocale = nomePaese ?? scheda.nome;

  // Percorso in-arrivo: niente dossier, solo l'avviso "in preparazione".
  if (scheda.stato === 'in-arrivo') {
    return (
      <ResPage locale={locale}>
        <ResTop
          locale={locale}
          n={numero}
          sheet
          occ={dict.h1Selettore}
          title={nomeLocale}
          sum={dict.inArrivoNota}
          acts={<ResBtn href={hubHref}>{dict.scegliPaese}</ResBtn>}
        />
      </ResPage>
    );
  }

  const titolo = dict.metaTitleScheda.replace('{paese}', nomeLocale);
  const [titoloPaese, ...restoTitolo] = titolo.split(':');
  const titoloResto = restoTitolo.join(':').trim();

  const toc = [
    { id: 's1', label: dict.titoloChecklist },
    { id: 's2', label: dict.sezioneProcedura },
    { id: 's3', label: dict.sezioneAChiInviare },
    { id: 's4', label: dict.sezioneModello },
    { id: 's5', label: dict.sezioneSanzione },
    { id: 's6', label: dict.sezioneFonti },
  ];
  const nn = (n: number) => <span className="n">{String(n).padStart(2, '0')}</span>;

  const obbligatorie = scheda.checklist
    .filter((v) => v.risposta === 'si')
    .map((v) => loc(v.voce, locale));
  return (
    <ResPage locale={locale}>
      {/* testata */}
      <ResTop
        locale={locale}
        n={numero}
        sheet
        occ={dict.h1Selettore}
        title={
          <>
            {titoloPaese}
            {titoloResto && <><span className="sr-only">: </span>{' '}<em>{titoloResto}</em></>}
          </>
        }
        sum={<>{dict.aggiornatoIl} {formatDate(scheda.aggiornatoIl, locale)}</>}
        acts={<>
          <ResBtn href={trialUrl}>{dict.ctaBottone}</ResBtn>
          <ResBtn href="#cambia-paese" line>{dict.scegliPaese}</ResBtn>
        </>}
      />

      {/* tre dati chiave + selettore-paese */}
      <ResSec>
        <div className="rs-info">
          <div>
            <p className="lb">{dict.autoritaCompetente}</p>
            <b>{loc(scheda.autoritaCompetente.ente, locale)}</b>
            <p>{dict.verificatoIl} {formatDate(scheda.autoritaCompetente.verificatoIl, locale)}</p>
          </div>
          <div>
            <p className="lb">{dict.sezioneSanzione}</p>
            <b>{loc(scheda.sanzioneMax.importo, locale)}</b>
            <p>{qualificaImporto(scheda.sanzioneMax.tipoImporto, dict)}</p>
            <p>{dict.aggiornatoIl} {formatDate(scheda.aggiornatoIl, locale)}</p>
          </div>
          <div>
            <p className="lb">{dict.sezioneCosaServe}</p>
            <b>{scheda.checklist.length}</b>
            <p>{dict.cosaServeLegenda}</p>
          </div>
        </div>
        {switcher}
      </ResSec>

      <ResLong locale={locale} toc={toc} current="/risorse/gps-lavoratori-ue/">
        {/* risposta breve: solo le voci della checklist segnate come obbligatorie */}
        {obbligatorie.length > 0 && (
          <div className="rs-note" style={{ borderLeft: '4px solid #1E3A2F', paddingLeft: 16 }}>
            <b>{IN_BREVE[locale.split('-')[0]] ?? IN_BREVE.en}</b>
            <ul>{obbligatorie.map((v, i) => <li key={i}>{v}</li>)}</ul>
          </div>
        )}

        {/* 1. cosa serve */}
        <h2 id="s1">{nn(1)}{dict.titoloChecklist}</h2>
        <p className="rs-note">{dict.cosaServeLegenda}</p>
        <ul className="rs-rows">
          {scheda.checklist.map((item, i) => (
            <li className="rs-row" key={i}>
              <div className="rs-row__h">
                <b>{loc(item.voce, locale)}</b>
                <span className="rs-row__r">
                  <span className={`rs-badge ${BADGE_CLASS[item.risposta]}`}>{rispostaLabel(dict, item.risposta)}</span>
                  <span>{serveGloss(dict, item.risposta)}</span>
                </span>
              </div>
              <p>{loc(item.dettaglio, locale)}</p>
              <p className="rs-src">
                <FonteConAvviso fonte={item.fonte} dict={dict} locale={locale} />
                {(Array.isArray(item.fonteAggiuntiva) ? item.fonteAggiuntiva : item.fonteAggiuntiva ? [item.fonteAggiuntiva] : []).map((f, k) => (
                  <span key={k}>
                    {' · '}
                    <FonteConAvviso fonte={f} dict={dict} locale={locale} />
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
        <ChecklistDownload
          locale={locale}
          countryISO={scheda.codiceISO}
          data={{
            paese: nomeLocale,
            autorita: loc(scheda.autoritaCompetente.ente, locale),
            verificatoIl: formatDate(scheda.aggiornatoIl, locale),
            sezioneVoci: dict.sezioneCosaServe,
            sezioneProcedura: dict.sezioneProcedura,
            sezioneContatti: dict.sezioneAChiInviare,
            voci: scheda.checklist.map((item) => ({
              voce: loc(item.voce, locale),
              rispostaLabel: rispostaLabel(dict, item.risposta),
              risposta: item.risposta,
              dettaglio: loc(item.dettaglio, locale),
              fonteTitolo: item.fonte.titolo,
              fonteUrl: item.fonte.url,
            })),
            passi: scheda.procedura.map((passo) => loc(passo.descrizione, locale)),
            contatti: scheda.contatti.map((k) => ({
              ente: loc(k.ente, locale),
              email: k.email,
              portale: k.portale,
            })),
          }}
        />

        {/* 2. la procedura, passo per passo */}
        <h2 id="s2">{nn(2)}{dict.sezioneProcedura}</h2>
        <ol className="rs-steps">
          {scheda.procedura.map((passo) => (
            <li key={passo.passo}>
              <p>{loc(passo.descrizione, locale)}</p>
            </li>
          ))}
        </ol>

        {/* 3. a chi rivolgerti */}
        <h2 id="s3">{nn(3)}{dict.sezioneAChiInviare}</h2>
        <ul>
          <li className="rs-contli">
            <Contatto contatto={scheda.autoritaCompetente} dict={dict} locale={locale} />
          </li>
          {scheda.contatti
            .filter((c) => loc(c.ente, locale) !== loc(scheda.autoritaCompetente.ente, locale))
            .map((contatto, i) => (
              <li className="rs-contli" key={i}>
                <Contatto contatto={contatto} dict={dict} locale={locale} />
              </li>
            ))}
        </ul>

        {/* 4. il modello da scaricare */}
        <h2 id="s4">{nn(4)}{dict.sezioneModello}</h2>
        <InformativaFacsimile
          locale={locale}
          countryName={nomeLocale}
          authority={loc(scheda.autoritaCompetente.ente, locale)}
          countryISO={scheda.codiceISO}
        />

        {/* 5. quanto si rischia */}
        <h2 id="s5">{nn(5)}{dict.sezioneSanzione}</h2>
        <div className="sz-dark">
          <p className="k">{dict.sezioneSanzione}</p>
          <b>{loc(scheda.sanzioneMax.importo, locale)}</b>
          <p>{loc(scheda.sanzioneMax.casoCitato, locale)}</p>
          <p className="sz-sub">{qualificaImporto(scheda.sanzioneMax.tipoImporto, dict)}</p>
          <ExternalLink href={scheda.sanzioneMax.urlFonte}>{scheda.sanzioneMax.urlFonte}</ExternalLink>
        </div>

        {/* 6. fonti */}
        <h2 id="s6">{nn(6)}{dict.sezioneFonti}</h2>
        <ul className="rs-rows">
          {scheda.fonti.map((fonte, i) => (
            <li className="rs-row" key={i}>
              <p><FonteConAvviso fonte={fonte} dict={dict} locale={locale} /></p>
            </li>
          ))}
        </ul>

        {attribuzione}

        <LinkGeneratore locale={locale} style={{ marginTop: 28 }} />
        <p className="rs-note" style={{ marginTop: 18 }}>{dict.disclaimer}</p>
      </ResLong>
      {regional}
    </ResPage>
  );
}

function Contatto({
  contatto,
  dict,
  locale,
}: {
  contatto: SchedaPaese['autoritaCompetente'];
  dict: RisorseGpsDict;
  locale: AppLocale;
}) {
  return (
    // `data-verificato-il` espone la data di verifica per tooling interno
    // (es. monitor di freschezza). Nessun effetto visivo: la staleness e una
    // preoccupazione di report, non un allarme per l'utente.
    <div className="rs-cont" data-verificato-il={contatto.verificatoIl}>
      <p><b>{loc(contatto.ente, locale)}</b></p>
      {contatto.email && (
        <p><a href={`mailto:${contatto.email}`}>{contatto.email}</a></p>
      )}
      {contatto.portale && (
        <p><ExternalLink href={contatto.portale}>{contatto.portale}</ExternalLink></p>
      )}
      <p><ExternalLink href={contatto.urlFonte}>{contatto.urlFonte}</ExternalLink></p>
      {contatto.note && <p style={{ color: 'var(--ink2)' }}>{loc(contatto.note, locale)}</p>}
      <p>
        <small>{dict.verificatoIl} {formatDate(contatto.verificatoIl, locale)}</small>
      </p>
    </div>
  );
}
