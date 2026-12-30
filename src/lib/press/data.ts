import type { AppLocale } from '@/lib/i18n/config';

// Banner per chi arriva dalla testata. Solo per uscite dove il link a noi e' VERIFICATO nella
// pagina (non per le menzioni senza link: non portano lettori). Non dipende da `follow`: il
// banner serve al lettore, non a Google, e un lettore da un link nofollow vale come gli altri.
export type PressReferrer = {
  hosts: string[];          // host esatti da cui arriva il clic (senza "www."); mai un dominio padre
  welcome?: string;         // frase intera nella lingua del pezzo, SENZA il nome della testata (sembra controllo). Obbligatoria per avere il banner
  noReferrer?: boolean;     // il link nel pezzo ha rel="noreferrer": il browser NON manda il referrer, il banner non puo' scattare.
                            // Si tiene la voce per documentarlo e per chiedere alla testata di togliere noreferrer o aggiungere ?utm_source=
  cta?: { label: string; path: string }; // path canonico (es. '/risorse/gps-lavoratori-ue'), localizzato sul `locale` del pezzo
};

export type PressItem = {
  date: string;       // ISO 'YYYY-MM-DD'
  outlet: string;     // testata o ente
  title: string;
  url: string;
  locale: AppLocale;  // lingua del pezzo
  country?: string;   // ISO 3166-1 alpha-2 della nazione della TESTATA (it, fr, gb, us...):
                      // mostra la bandiera in pagina. Serve l'SVG in /public/flags/<country>.svg
  logo?: string;      // path in /public del logo della testata (opzionale)
  referrer?: PressReferrer; // banner di benvenuto a chi arriva cliccando il link nel pezzo (vedi referrer.ts)
  visibleFrom?: string; // ISO con fuso ('2026-11-23T14:00:00+01:00'): prima di quel momento la voce NON compare ne' in /stampa
                      // ne' nella fascia loghi. Serve per le uscite programmate: si prepara tutto in anticipo e il sito la mostra da solo.
                      // Si valuta nel browser (vedi use-copertura.ts), quindi non serve un nuovo deploy a quell'ora.
  follow?: boolean;   // reciprocità rel: true = diamo dofollow SOLO a chi ci ha dato un link dofollow;
                      // assente/false = nofollow (chi ci cita in nofollow o senza link). Fonti autorevoli solo.
};

// rel del nostro link uscente verso la testata.
// DECISIONE 13/07/2026: niente più reciprocità. TUTTI i link esterni escono nofollow,
// senza eccezioni, anche verso chi ci concede un dofollow. Il flag `follow` resta nel tipo
// solo come annotazione storica di chi ci linka dofollow, ma NON cambia più il rel.
export function pressRel(_item: PressItem): string {
  return 'noopener noreferrer nofollow';
}

// ── Verifica del 15/09/2026 (A42 del piano). Ogni URL scaricato e letto sul
// grezzo, non fidandosi di quello che il file dice gia'. Esito:
//
//   200, dofollow verso di noi   hrportugal (1 ancora), PME Magazine (4),
//                                Personnel Today (1), AZ Big Media (1)
//   200, ci nominano SENZA link  ClockOn (3 volte), GPO Magazine (4 volte)
//   200, link ma nofollow        Vigilanza Privata Online (2 ancore, una
//                                perfino con rel="sponsored")
//   200, ma vedi sotto           Risorse Umane HR
//   429                          COO Insider e Small Business Leader: non
//                                sono morti, e' la protezione anti-bot della
//                                piattaforma (stessa risposta da 32 KB per
//                                entrambi). Vanno ricontrollati da Chrome vero.
//
// 🔴 Risorse Umane HR, 30/06/2026. Il pezzo e' vivo e a FIRMA di Michele Angelo
// Petraroli (14 occorrenze del nome, titolo compreso), ma non nomina GeoTapp
// nemmeno una volta: la bio dice «e' fondatore di un'azienda che sviluppa
// strumenti per dimostrare il lavoro svolto». Zero occorrenze di "geotapp" in
// tutta la pagina, e l'unico link della riga d'autore va a LinkedIn. E' un
// pezzo nostro dove il marchio e' anonimo: il link piu' facile che abbiamo, e
// basta chiederlo a chi ci ha gia' pubblicato. Vedi docs/backlink-outreach-log.md.

// VUOTI al lancio. Aggiungere una voce = la sezione compare da sola in pagina.
export const PRESS_RELEASES: PressItem[] = [];
export const PRESS_COVERAGE: PressItem[] = [
  // trans.info (PL), articolo a firma Michele Angelo Petraroli, online dal 30/12/2026 (redazione Agnieszka Kulikowska-Wielgus).
  // Nessun link a geotapp.com: la testata non ne mette nei testi d'autore (risposta del 28/12/2026), quindi niente `referrer`.
  // Il polacco non e' fra le lingue del sito: `locale` 'en' e' solo un segnaposto del tipo, serve al banner che qui non c'e'.
  {
    date: '2026-12-30',
    outlet: 'trans.info',
    title: 'Kurier na B2B po reformie PIP. Aplikacja może dostarczyć inspektorowi dowodów',
    url: 'https://trans.info/pl/kurier-na-b2b-po-reformie-pip-aplikacja-moze-dostarczyc-inspektorowi-dowodow-522081',
    locale: 'en',
    country: 'pl',
    logo: '/press/transinfo.webp',
  },
  // INCLEAN (AU, gruppo ISSA), articolo a firma Michele Angelo Petraroli, online dal 15/12/2026 (editor Tim McDonald).
  // Link http://geotapp.com/en-au/ nella riga d'autore, nessun rel: DOFOLLOW (letto in Chrome il 16/12/2026).
  // Provato il clic il 16/12/2026: document.referrer arriva vuoto, quindi il banner non puo' scattare.
  {
    date: '2026-12-15',
    outlet: 'INCLEAN',
    title: 'What a cleaner’s day on-site should leave behind',
    url: 'https://incleanmag.com.au/what-a-cleaners-day-on-site-should-leave-behind/',
    locale: 'en-au',
    country: 'au',
    logo: '/press/inclean.webp',
    referrer: { hosts: ['incleanmag.com.au'], noReferrer: true },
    follow: true,
  },
  // C de Comunicación (ES, sezione Logistica), tribuna a firma Michele Angelo Petraroli, online dal 22/12/2026 alle 09:34
  // (article:published_time 08:34Z; redazione Lorena Carrero). Il 22/12/2026 zero ancore a geotapp.com (solo il tag interno
  // /tags/geotapp); il 23/12/2026 (pagina modificata alle 08:40Z) Lorena Carrero ha aggiunto il link: https://geotapp.com/es/
  // sulla parola «GeoTapp» della riga d'autore, rel="noreferrer noopener" (senza nofollow, quindi dofollow; letto sul grezzo).
  // `noreferrer` => il banner non puo' scattare. Edita da Grupo C de Comunicación Interprofesional, S.L. (letto il 23/12/2026).
  {
    date: '2026-12-22',
    outlet: 'C de Comunicación',
    title: 'Fichar sin que nadie te siga',
    url: 'https://logistica.cdecomunicacion.es/sector-logistico/166540/fichar-sin-que-nadie-te-siga',
    locale: 'es',
    country: 'es',
    logo: '/press/cdecomunicacion.webp',
    referrer: { hosts: ['logistica.cdecomunicacion.es'], noReferrer: true },
    follow: true,
  },
  // Installatie Journaal (NL), blog a firma Michele Angelo Petraroli, online dal 10/12/2026 alle 09:50
  // (article:published_time 08:50Z; hoofdredacteur Marjolein Eilander, testata di VMN media, Zeist). Riga d'autore
  // "oprichter van GeoTapp, software voor urenregistratie en werkbonnen van teams in de buitendienst" senza link:
  // zero ancore a geotapp.com (letto sul grezzo il 10/12/2026), quindi niente `referrer`. Pezzo dietro registrazione;
  // il link regalo di 72 ore della redazione e' usato solo nei social.
  {
    date: '2026-12-10',
    outlet: 'Installatie Journaal',
    title: 'De werkbon als bewijs, niet als controle',
    url: 'https://www.installatiejournaal.nl/25193/de-werkbon-als-bewijs-niet-als-controle',
    locale: 'nl',
    country: 'nl',
    logo: '/press/installatiejournaal.webp',
  },
  // PME Magazine (PT), secondo articolo a firma Michele Angelo Petraroli, online dal 26/11/2026 (via libera del
  // 20/10, redazione Daniela Felicio). Nessun link a geotapp.com (letto sul grezzo il 26/11/2026, zero ancore),
  // come da accordo: i link sono riservati agli sponsorizzati e non si richiede. Quindi niente `referrer`.
  {
    date: '2026-11-26',
    outlet: 'PME Magazine',
    title: 'Uma deliberação de 2014 para o trabalho de 2026',
    url: 'https://pmemagazine.sapo.pt/uma-deliberacao-de-2014-para-o-trabalho-de-2026/',
    locale: 'pt',
    country: 'pt',
    logo: '/press/pmemagazine.webp',
  },
  // Upphandling24 (SE), debattartikel a firma Michele Angelo Petraroli. Pubblicazione fissata dalla redazione
  // (Bettina Bieberstein Lee, 11/11/2026) per il 23/11/2026 alle 14:00: `visibleFrom` tiene la voce spenta fino a
  // quel momento, poi compare da sola in /stampa e nella fascia loghi (nessun deploy).
  // DA VERIFICARE IL 23/11 con la pagina online: (1) l'URL: questo e' il collegamento corto di WordPress
  // (?p=119533, dall'anteprima), che dopo la pubblicazione dovrebbe reindirizzare all'indirizzo vero; sostituirlo
  // con quello definitivo; (2) il titolo esatto (questo e' quello che Mike ha scritto a Maria Agren e che sta nelle
  // grafiche social); (3) se la riga d'autore ha un link a geotapp.com e con che `rel`: se c'e' va aggiunto
  // `referrer` (banner) e `follow`; (4) testata indipendente (e' il giornale di Upphandling24, nessun gruppo noto).
  {
    date: '2026-11-23',
    visibleFrom: '2026-11-23T14:00:00+01:00',
    outlet: 'Upphandling24',
    title: 'Avtalat på papper, följt i praktiken?',
    url: 'https://upphandling24.se/?p=119533',
    locale: 'sv',
    country: 'se',
    logo: '/press/upphandling24.webp',
  },
  // Computerworld (DK), klumme (rubrica d'opinione) a firma Michele Angelo Petraroli, online dal 12/11/2026
  // alle 13:15 (redattore Qendrim Fazliu, debat@cw.dk; pitch del 26/10). Il pezzo NON ha link a noi: GeoTapp e'
  // solo testo nella riga d'autore "Stifter af GeoTapp" (letto sul grezzo il 12/11/2026, zero `geotapp.com`),
  // quindi niente `referrer`. Link a geotapp.com/da/ chiesto da Mike il 28/10 alle 11:56, nessuna risposta: non si
  // richiede (decisione di Mike, 12/11). Il riquadro "Annonceindlaeg tema Cloud & AI" nella pagina e' un banner
  // pubblicitario automatico del sito (rel="sponsored"), non il pezzo: uscita non sponsorizzata. Proprieta' della
  // testata (gruppo editoriale) non verificata.
  {
    date: '2026-11-12',
    outlet: 'Computerworld',
    title: 'Jeres it-systemer ved mere om medarbejderne, end I måske tror',
    url: 'https://www.computerworld.dk/art/297496/jeres-it-systemer-ved-mere-om-medarbejderne-end-i-maaske-tror',
    locale: 'da',
    country: 'dk',
    logo: '/press/computerworld.webp',
  },
  // BygTek (DK), debatindlæg a firma Michele Angelo Petraroli, online dal 10/11/2026 (mail di
  // Daniel Christensen, journalist, 10/11 13:44). Proposto il 06/11 a redaktionen@odsgard.dk, solo per
  // il sito (l'edizione di BygTek-avis non c'e' stata). Il pezzo NON ha link a noi: GeoTapp e'
  // solo testo nella didascalia e nella riga d'autore (letto sul grezzo il 10/11/2026), quindi niente
  // `referrer`. Link a geotapp.com/da/ chiesto alla redazione il 10/11. Testata di Odsgard Forlag.
  {
    date: '2026-11-10',
    outlet: 'BygTek',
    title: 'Debat: Hvad tæller som dokumentation, når det er en anden, der har udført arbejdet?',
    url: 'https://bygtek.dk/artikel/debat/debat-hvad-taeller-som-dokumentation-naar-det-er-en-anden-der-har-udfoert-arbejdet',
    locale: 'da',
    country: 'dk',
    logo: '/press/bygtek.webp',
  },

  {
    date: '2026-11-05',
    outlet: 'Human Resources',
    title: 'O registo do tempo de quem trabalha na rua',
    url: 'https://hrportugal.sapo.pt/o-registo-do-tempo-de-quem-trabalha-na-rua/',
    locale: 'pt',
    country: 'pt',
    logo: '/press/hrportugal.webp',
    referrer: {
      hosts: ['hrportugal.sapo.pt'],
      // Stessa frase della voce del 09/09: matchReferrer prende la prima voce con questo host.
      welcome: 'Interessa-lhe o GPS no trabalho? Cada posição registada nasce de um gesto do trabalhador, e a aplicação não pede acesso à localização em segundo plano.',
      cta: { label: 'Ver como funciona', path: '/contestazioni' },
    },
    follow: true, // <a href="https://geotapp.com/pt/" target="_blank" rel="noopener">GeoTapp</a> nella riga
                  // d'autore, letto sul grezzo il 05/11/2026, nessun nofollow. Gruppo Multipublicacoes.
  },

  // Gastgewerbe-Magazin (DE), Gastbeitrag a firma Michele Angelo Petraroli, online dal 04/11/2026
  // (datePublished 2026-11-04T04:15:00+00:00 nello schema della pagina). Proposto il 26/10 a
  // redaktion@, accettato il 28/10 da David J. Knepper (Head of Content); link alla pubblicazione
  // mandato il 04/11 da Miriam Grothe (Chefredakteurin). Il link di approvazione promesso prima
  // della pubblicazione NON e' arrivato. Editore Inproma GmbH (Wuppertal), testata indipendente,
  // proposta diretta, nessun rapporto con Featured/Connectively.
  // Verificato il 04/11/2026 sull'HTML grezzo: HTTP 200, titolo dal <title>, autore nello schema.
  // Unico link a noi: «Mehr Informationen», rel="noopener" (dofollow), aggiunto dalla redazione
  // (nel nostro testo non c'era). All'uscita puntava a https://geotapp.com/de/k (404); su nostra
  // richiesta Grothe lo ha corretto il 04/11 in https://geotapp.com/de/, riletto sul grezzo. Logo ricavato da
  // https://gastgewerbe-magazin.de/wp-content/uploads/2021/08/Gastgewerbe-Magazin.svg.
  {
    date: '2026-11-04',
    outlet: 'Gastgewerbe-Magazin',
    title: 'Zeiterfassung ohne Ortung: Was Gesetz und Datenschutz tatsächlich verlangen',
    url: 'https://gastgewerbe-magazin.de/zeiterfassung-ohne-ortung-was-gesetz-und-datenschutz-tatsaechlich-verlangen-73774',
    locale: 'de',
    country: 'de',
    logo: '/press/gastgewerbemagazin.webp',
    referrer: {
      hosts: ['gastgewerbe-magazin.de'],
      // Stesso claim approvato delle altre voci, con la formulazione gia' rivista di contestazioni/de.ts.
      welcome: 'Interessiert Sie GPS bei der Arbeit? Ein Standort wird nur durch eine Handlung der Beschäftigten erfasst, und die App fragt nicht nach der Standortberechtigung im Hintergrund.',
      cta: { label: 'So funktioniert es', path: '/contestazioni' },
    },
    follow: true, // DOFOLLOW: <a href="https://geotapp.com/de/" rel="noopener">, letto sul grezzo il
                  // 04/11/2026 dopo la correzione. NB: dal 13/07/2026 il flag NON concede piu' dofollow in uscita.
  },
  // ManagementSite (NL), contributo a firma Michele Angelo Petraroli, online dal 21/10/2026
  // (data letta dal tag <time> dell'articolo). Proposto il 19/10; la redazione ha risposto il 20/10
  // che e' una piattaforma aperta con selezione: l'80% finisce nel cestino, questo e' passato.
  // Verificato online il 22/10/2026: HTTP 200, titolo dal <title> della pagina, canonical uguale
  // all'URL. Nessun link a geotapp.com nella pagina (zero occorrenze di "geotapp", anche nella
  // pagina autore): nessun flag follow. Chiesta la foto del profilo, il link va chiesto a parte.
  // Logo ricavato da https://www.managementsite.nl/img/logo.svg (non fornito dalla testata).
  {
    date: '2026-10-21',
    outlet: 'ManagementSite',
    title: 'Wie zijn uren niet kan aantonen, heeft ze niet gewerkt',
    url: 'https://www.managementsite.nl/wie-zijn-uren-niet-kan-aantonen-heeft-ze-niet-gewerkt',
    locale: 'nl',
    country: 'nl',
    logo: '/press/managementsite.webp',
  },
  // Vigilanza Privata Online, lettera al direttore a firma Michele Angelo Petraroli, uscita il
  // 19/10/2026 (secondo contributo dopo quello di luglio). Verificato online il 19/10/2026:
  // HTTP 200, titolo dal <title> della pagina. Il 19/10 nel pezzo non c'era nessun link; dal 20/10 la firma
  // ha <a href="http://geotapp.com/"> senza rel (registro backlink 20/10, riletto sulla pagina viva il
  // 26/10/2026). Nessun flag follow (non ricambiamo), ma il link porta lettori: banner attivo.
  {
    date: '2026-10-19',
    outlet: 'Vigilanza Privata Online',
    title: 'Vigilanza Privata: il GPS contiene dati personali',
    url: 'https://www.vigilanzaprivataonline.com/lettere-al-direttore/vigilanza-privata-il-gps-contiene-dati-personali-9646.html',
    locale: 'it',
    country: 'it',
    logo: '/press/vigilanzaprivataonline-v2.webp',
    referrer: {
      hosts: ['vigilanzaprivataonline.com'],
      // Niente manuale: e' solo in italiano e non e' quello che vogliamo spingere (decisione di Mike, 27/10/2026).
      welcome: "Ti interessa il GPS sul lavoro? Ogni posizione registrata nasce da un gesto di chi lavora, e l'app non chiede il permesso di localizzazione in background.",
      cta: { label: 'Vedi come funziona', path: '/contestazioni' },
    },
  },
  // ISPER HR Review, n. 292 del 7 ottobre 2026. Articolo a firma Michele Angelo Petraroli,
  // concordato con Anna Manavella (isper.org). Logo forniti da lei il 21/09/2026
  // (isperhrreview.png 780x239 e isperhrreview-sig.png 235x72), non ritagliati da noi.
  // Verificato online il 18/10/2026: HTTP 200, titolo dal <title> della pagina, firma senza "Dr.".
  {
    date: '2026-10-07',
    outlet: 'ISPER HR Review',
    title: 'Il perimetro dei controlli digitali: il ruolo HR dall’accordo alla governance',
    url: 'https://www.isper.org/ISPER-HR-Review/Post/ISPER0292-Geolocalizzazione-lavoratori-GPS-controlli-distanza-privacy.htm',
    locale: 'it',
    country: 'it',
    logo: '/press/isperhrreview.webp',
    // rel="noopener noreferrer" sulle due ancore (letto sul grezzo il 18/10/2026): niente referrer,
    // i clic arrivano come "direct" in GA4 (nota in backlinks-verified.json). Banner impossibile.
    referrer: { hosts: ['isper.org'], noReferrer: true },
    follow: true, // DOFOLLOW: due ancore dentro il pezzo (fac-simile informativa GPS e
                  // /it/risorse/gps-lavoratori-ue/), rel="noopener noreferrer" letto sul grezzo
                  // il 18/10/2026, nessun nofollow. Sono nelle fonti, non nella riga d'autore.
  },

  {
    date: '2026-09-09',
    outlet: 'Human Resources',
    title: 'GPS e as equipas no terreno: porque quem é localizado o vive como uma perseguição',
    url: 'https://hrportugal.sapo.pt/gps-e-as-equipas-no-terreno-porque-quem-e-localizado-o-vive-como-uma-perseguicao/',
    locale: 'pt',
    country: 'pt',
    logo: '/press/hrportugal.webp',
    referrer: {
      hosts: ['hrportugal.sapo.pt'],
      // Niente "minimização de dados": non e' fra i claim approvati (docs/stampa/scheda-claim.md).
      // La frase sotto e' il claim approvato, con l'avverbio, in portoghese.
      welcome: 'Interessa-lhe o GPS no trabalho? Cada posição registada nasce de um gesto do trabalhador, e a aplicação não pede acesso à localização em segundo plano.',
      cta: { label: 'Ver como funciona', path: '/contestazioni' },
    },
    follow: true, // DOFOLLOW dal 10/09/2026: Tania Reis ha aggiunto geotapp.com alla riga
                  // d'autore (post modificato alle 17:08 di Lisbona, otto minuti prima di
                  // scriverlo). Verificato sul contenuto servito: <a href="http://geotapp.com/"
                  // rel="noopener">GeoTapp</a> dentro "Por Michele Angelo Petraroli, fundador
                  // e CEO da GeoTapp", nessun nofollow. Fino al 09/09 il pezzo era uscito
                  // SENZA link (0 ancore verso di noi): la richiesta del 18/08 era rimasta
                  // senza risposta e l'abbiamo ripetuta il 09/09.
                  // NB: dal 13/07/2026 il flag NON concede piu' dofollow in uscita.
                  // Dominio sapo.pt: Domain Authority 93, il piu' forte che abbiamo.
    // Opiniao a firma di Michele Angelo Petraroli (byline in pagina: "Por Michele Angelo
    // Petraroli, fundador e CEO da GeoTapp"), non una citazione dentro un pezzo altrui.
    // Commissionata da Tania Reis (tania.reis@multipublicacoes.pt) il 23/07, vincoli della
    // testata: contributo senza carattere commerciale, max 5.000 caratteri spazi inclusi.
    // Uscita 09/09/2026 alle 11:00 di Lisbona, sezioni Opiniao / Noticias / SAPO Economia.
    // Testata del gruppo Multipublicacoes (PT), nessun rapporto con Featured/Connectively.
  },
  {
    date: '2026-09-01',
    outlet: 'ClockOn',
    title: '11 Payroll Checks Before Finalising a Pay Run',
    url: 'https://www.clockon.com.au/blog/11-payroll-checks-before-finalising-a-pay-run',
    locale: 'en',
    country: 'au',
    logo: '/press/clockon.webp',
    // Citazione (non a firma) di Michele Angelo Petraroli, CEO & Founder GeoTapp, tra 11
    // esperti payroll/finance/HR interpellati da ClockOn (Clockon Pty Ltd, azienda payroll/time
    // & attendance australiana indipendente, nessun rapporto con Featured/Connectively).
    // Foto usata nel riquadro esperto proviene dal profilo Connectively di Michele: la citazione
    // e' arrivata tramite una media query Connectively, non un contatto diretto con ClockOn.
    // NIENTE link a geotapp.com: verificato su HTML grezzo (0 occorrenze di "geotapp.com" nel
    // documento). Nessun giornalista/autore individuale in byline (autore pagina: "ClockOn").
  },
  {
    date: '2026-08-27',
    outlet: 'PME Magazine',
    title: 'Geolocalização no trabalho: onde acaba a prova e começa o controlo',
    url: 'https://pmemagazine.sapo.pt/geolocalizacao-no-trabalho-onde-acaba-a-prova-e-comeca-o-controlo/',
    locale: 'pt',
    country: 'pt',
    logo: '/press/pmemagazine.webp',
    // Opinião a firma di Michele Angelo Petraroli, CEO GeoTapp (nao una citazione dentro
    // un pezzo altrui). NIENTE link a geotapp.com: verificato sull'HTML grezzo (0 occorrenze
    // di "geotapp.com" nel documento), coerente con quanto Daniela Felicio (Redacao) aveva
    // gia' anticipato il 23/07: il link nel pezzo e' riservato ai contenuti sponsorizzati.
    // Menzione/autorita', NON backlink. Editore Massive Media, Lda. (PT), nessun rapporto
    // con Featured/Connectively.
  },
  {
    date: '2026-08-20',
    outlet: 'Personnel Today',
    title: 'Can GPS at work ever protect workers as well as bosses?',
    url: 'https://www.personneltoday.com/hr/gps-at-work/',
    locale: 'en',
    country: 'gb',
    logo: '/press/personneltoday.webp',
    referrer: {
      hosts: ['personneltoday.com'],
      // Il pezzo e' sulla posizione registrata a due soli istanti (entrata e uscita) e sul test di
      // proporzionalita' dell'ICO. Stesso claim approvato della scheda, con l'avverbio.
      welcome: 'Thinking about GPS at work? Every location point starts with an action by the worker, and the app does not ask for background location access.',
      cta: { label: 'See how it works', path: '/contestazioni' },
    },
    follow: true, // Dofollow verificato sull'HTML grezzo: <a href="https://geotapp.com/en-gb/">GeoTapp</a>
                  // nella bio autore, senza rel. Nella stessa pagina xperthr.co.uk e brightmine.com
                  // sono rel="sponsored", quindi il dofollow a noi e' una scelta della redazione.
                  // NB: dal 13/07/2026 il flag NON concede piu' dofollow in uscita.
                  // ✅ Testata INDIPENDENTE (ProMedia Group UK Ltd), nessun rapporto con
                  // Featured/Connectively. Articolo COMMISSIONATO a firma di Michele, non un
                  // roundup. Esclusiva di pubblicazione a loro: il testo non si ripubblica sul
                  // nostro blog in nessuna lingua, e la condivisione social linka sempre loro.
  },
  {
    date: '2026-08-11',
    outlet: 'COO Insider',
    title: 'How operations leaders win adoption for process changes without disrupting the day',
    url: 'https://cooinsider.com/qa/how-operations-leaders-win-adoption-for-process-changes-without-disrupting-the-day#answer1167',
    locale: 'en',
    country: 'us',
    logo: '/press/cooinsider.webp',
    referrer: {
      hosts: ['cooinsider.com'],
      welcome: 'See what a finished job looks like as a report: times, location and photos, ready to send to your client.',
      cta: { label: 'See how it works', path: '/contestazioni' },
    },
    follow: true, // Ci linkano in dofollow: rel="" verificato nel DOM sull'ancora "GeoTapp" ->
                  // https://geotapp.com/. Nella stessa pagina i profili LinkedIn degli altri
                  // esperti sono rel="nofollow", quindi e' una scelta, non distrazione.
                  // NB: dal 13/07/2026 il flag NON concede piu' dofollow in uscita.
                  // ⚠️ Testata di PROPRIETA' della piattaforma: la pagina "about" di COO Insider
                  // dice "Driving the content excellence at COO Insider is Featured" (Featured =
                  // vecchio nome di Connectively) e gli articoli sono firmati Brett Farmiloe,
                  // CEO di Connectively. Stessa cosa per Small Business Leader. Vale come
                  // menzione, NON come stampa indipendente: l'unica indipendente qui e' AZ Big Media.
  },
  {
    date: '2026-07-24',
    outlet: 'GPO Magazine',
    title: "GPS et salariés : ce n'est pas de la surveillance si c'est une preuve du travail effectué",
    url: 'https://www.gpomag.fr/gps-et-salaries-ce-nest-pas-de-la-surveillance-si-cest-une-preuve-du-travail-effectue/',
    locale: 'fr',
    country: 'fr',
    logo: '/press/gpomag.webp',
    // Tribuna firmata, non promozionale: ci citano come "Michele Angelo Petraroli,
    // fondateur de GeoTapp" ma SENZA link (menzione non linkata, per accordo editoriale).
  },
  {
    date: '2026-07-13',
    outlet: 'Small Business Leader',
    title: 'Stop scope creep in service work: boundaries that protect margin and relationships',
    url: 'https://smallbizleader.com/qa/stop-scope-creep-in-service-work-boundaries-that-protect-margin-and-relationships/',
    locale: 'en',
    country: 'us',
    logo: '/press/smallbizleader.webp',
    referrer: {
      hosts: ['smallbizleader.com'],
      welcome: 'See what a finished job looks like as a report: times, location and photos, ready to send to your client.',
      cta: { label: 'See how it works', path: '/contestazioni' },
    },
    // NIENTE follow: ci linkano in dofollow (rel="" verificato nel DOM), ma il dominio ha
    // Spam Score Moz 37% (fascia media) -> non ricambiamo. Reversibile in ogni momento.
  },
  {
    date: '2026-07-13',
    outlet: 'AZ Big Media',
    title: 'Workflow automation: How leaders pick first-win pilots without hurting quality',
    url: 'https://azbigmedia.com/business/workflow-automation-how-leaders-pick-first-win-pilots-without-hurting-quality/#answer7',
    locale: 'en',
    country: 'us',
    logo: '/press/azbigmedia.webp',
    referrer: {
      hosts: ['azbigmedia.com'],
      welcome: 'See what a finished job looks like as a report: times, location and photos, ready to send to your client.',
      cta: { label: 'See how it works', path: '/contestazioni' },
    },
    follow: true, // AZ Big Media ci linka in dofollow (rel="noopener", verificato).
                  // NB: dal 13/07/2026 questo flag NON concede piu' dofollow (pressRel torna
                  // sempre nofollow): resta solo come annotazione di chi ci linka dofollow.
  },
  {
    date: '2026-07-08',
    outlet: 'Vigilanza Privata Online',
    title: 'GPS e vigilanza privata, prova del servizio o controllo del lavoratore?',
    url: 'https://www.vigilanzaprivataonline.com/vigilanza-tecnologica/gps-e-vigilanza-privata-prova-del-servizio-o-controllo-del-lavoratore-3560.html',
    locale: 'it',
    country: 'it',
    logo: '/press/vigilanzaprivataonline-v2.webp',
  },
  {
    date: '2026-06-30',
    outlet: 'Risorse Umane HR',
    title: 'Presenze, GPS e art. 4: dove finisce la prova e dove comincia la sorveglianza',
    url: 'https://www.risorseumane-hr.it/presenze-gps-articolo-4/',
    locale: 'it',
    country: 'it',
    logo: '/press/logoHR.webp',
  },
];

/** Le voci visibili adesso. `adesso` null (render del server e primo render del browser) = solo quelle senza data di uscita. */
export function pressVisibili(items: PressItem[], adesso: number | null): PressItem[] {
  return items.filter((i) => !i.visibleFrom || (adesso !== null && Date.parse(i.visibleFrom) <= adesso));
}

export function hasPress(items: PressItem[]): boolean {
  return items.length > 0;
}

/**
 * Misure vere dei loghi (larghezza, altezza), per width/height sugli <img> della
 * striscia: senza, Lighthouse segnala le immagini senza dimensioni (audit SEO
 * 01/12/2026). I loghi sono in WebP dal 01/12 (404 -> ~200 KB in tutto); i PNG
 * restano in public/press per chi li linka da fuori.
 */
export const LOGO_SIZE: Record<string, [number, number]> = {
  '/press/azbigmedia.webp': [1600, 306],
  '/press/bygtek.webp': [341, 47],
  '/press/clockon.webp': [227, 41],
  '/press/computerworld.webp': [366, 60],
  '/press/cooinsider.webp': [549, 240],
  '/press/gastgewerbemagazin.webp': [650, 73],
  '/press/gpomag.webp': [480, 98],
  '/press/hrportugal.webp': [680, 270],
  '/press/isperhrreview.webp': [780, 239],
  '/press/logoHR.webp': [332, 193],
  '/press/managementsite.webp': [373, 68],
  '/press/personneltoday.webp': [538, 73],
  '/press/pmemagazine.webp': [567, 249],
  '/press/smallbizleader.webp': [1386, 331],
  '/press/upphandling24.webp': [716, 128],
  '/press/vigilanzaprivataonline-v2.webp': [760, 110],
};
