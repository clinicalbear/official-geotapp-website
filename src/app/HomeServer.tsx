/**
 * Home nella direzione L, ricostruita sul mockup
 * docs/redesign-sito-2026-07/esplorazione/index.html.
 * I contenuti sono quelli veri del sito (dizionari): cambia come sono vestiti.
 * L'unico testo nuovo e' quello dell'apertura, come concordato.
 *
 * 25/09/2026: da componente client (HomeClient.tsx) a componente SERVER. L'HTML e'
 * lo stesso di prima; nel browser non si ricostruisce piu' tutta la pagina, girano
 * solo gli effetti (HomeEffetti.tsx) e i componenti che hanno vita propria (video,
 * calcolo ROI, report demo, "Citati su", fiducia). I clic tracciati passano da
 * data-traccia / data-fonte, letti da HomeEffetti, con gli stessi eventi di prima.
 */

import type { ReactNode } from 'react';
import { testoLinkGeneratore } from '@/components/risorse/LinkGeneratore';
import Link from 'next/link';
import { getDictionary } from '@/lib/i18n/dictionaries';
import FounderViewTracker from '@/components/analytics/FounderViewTracker';
import {
  DEFAULT_LOCALE,
  getLocaleFromPathname,
  localizePath,
} from '@/lib/i18n/locale-routing';
import { REVIEWS, resolveReviewText, reviewerLine } from '@/data/reviews';
import { SOURCE_LOGOS, REVIEWS_COPY } from '@/components/reviews-copy';
import LNastro from '@/components/LNastro';
import FeaturedIn from '@/components/FeaturedIn';
import { featuredLabel } from '@/lib/press/labels';
import { splitAroundAnchor } from '@/lib/inline-link';
import TrustBar from '@/components/TrustBar';
import RoiMini from '@/components/RoiMini';
import DemoReportBanner from '@/components/DemoReportBanner';
import { DEMO_REPORT_DISPONIBILE } from '@/lib/demo-report';
import VideoGiro from '@/components/VideoGiro';
import HomeEffetti from './HomeEffetti';

const DIFF_COPY: Record<string, { h2_1: string; h2_2: string; desc: string; link: string }> = {
  it: { h2_1: 'Le app di timbratura registrano le ore.', h2_2: 'GeoTapp ti lascia anche la prova.', desc: 'Timbratura GPS, clienti, squadre: queste cose le facciamo anche noi. La differenza si vede quando il cliente contesta: con un foglio Excel devi spiegare, con GeoTapp mostri un report sigillato che chiunque può verificare, dove ogni modifica successiva è rilevabile.', link: 'Scopri la differenza' },
  en: { h2_1: 'Clock-in apps record the hours.', h2_2: 'GeoTapp also leaves you the proof.', desc: 'GPS clock-in, clients, teams: we do those things too. The difference shows when a client disputes your work: with an Excel sheet you have to explain, with GeoTapp you show a sealed report that anyone can verify, where every later change is detectable.', link: 'See the difference' },
  de: { h2_1: 'Stempel-Apps erfassen die Stunden.', h2_2: 'GeoTapp liefert Ihnen auch den Nachweis.', desc: 'Stempeln mit Standort, Kunden, Teams: Das können wir auch. Den Unterschied sehen Sie, wenn ein Kunde Ihre Arbeit bestreitet: Mit einer Excel-Tabelle müssen Sie erklären, mit GeoTapp zeigen Sie einen versiegelten Bericht, den jeder prüfen kann und in dem jede spätere Änderung erkennbar ist.', link: 'Den Unterschied sehen' },
  fr: { h2_1: 'Les applications de pointage enregistrent les heures.', h2_2: 'GeoTapp vous laisse aussi la preuve.', desc: 'Pointage GPS, clients, équipes : nous faisons cela aussi. La différence se voit quand le client conteste : avec une feuille Excel, vous devez expliquer ; avec GeoTapp, vous montrez un rapport scellé que chacun peut vérifier, où toute modification ultérieure est détectable.', link: 'Voir la différence' },
  nl: { h2_1: 'Registratie-apps leggen de uren vast.', h2_2: 'GeoTapp laat u ook het bewijs.', desc: 'Registreren met locatie, klanten, teams: dat doen wij ook. Het verschil ziet u wanneer een klant het werk betwist: met een Excel-bestand moet u uitleggen, met GeoTapp toont u een verzegeld rapport dat iedereen kan controleren, waarin elke latere wijziging zichtbaar is.', link: 'Ontdek het verschil' },
  es: { h2_1: 'Las aplicaciones de fichaje registran las horas.', h2_2: 'GeoTapp te deja también la prueba.', desc: 'Fichaje con GPS, clientes, equipos: eso también lo hacemos nosotros. La diferencia se nota cuando el cliente discute: con una hoja de Excel tienes que explicarte, con GeoTapp muestras un informe sellado que cualquiera puede verificar, en el que cualquier modificación posterior es detectable.', link: 'Ver la diferencia' },
  pt: { h2_1: 'As aplicações de picagem registam as horas.', h2_2: 'O GeoTapp deixa-lhe também a prova.', desc: 'Picagem com GPS, clientes, equipas: isso também fazemos nós. A diferença vê-se quando o cliente contesta: com uma folha de Excel tem de se explicar, com o GeoTapp mostra um relatório selado que qualquer pessoa pode verificar, onde qualquer alteração posterior é detetável.', link: 'Veja a diferença' },
  da: { h2_1: 'Stempelapps registrerer timerne.', h2_2: 'GeoTapp giver dig også beviset.', desc: 'Stempling med GPS, kunder, hold: det gør vi også. Forskellen ses, når kunden bestrider noget: med et Excel-ark skal du forklare dig, med GeoTapp viser du en forseglet rapport, som enhver kan verificere, og hvor enhver senere ændring kan opdages.', link: 'Se forskellen' },
  sv: { h2_1: 'Stämpelappar registrerar timmarna.', h2_2: 'GeoTapp ger dig också beviset.', desc: 'Stämpling med GPS, kunder, team: det gör vi också. Skillnaden syns när kunden ifrågasätter något: med ett Excel-blad måste du förklara dig, med GeoTapp visar du en förseglad rapport som vem som helst kan kontrollera och där varje senare ändring går att upptäcka.', link: 'Se skillnaden' },
  nb: { h2_1: 'Stemple-apper registrerer timene.', h2_2: 'GeoTapp gir deg også beviset.', desc: 'Stempling med GPS, kunder, team: det gjør vi også. Forskjellen ser du når kunden bestrider noe: med et Excel-ark må du forklare deg, med GeoTapp viser du en forseglet rapport som alle kan kontrollere, og der enhver senere endring kan oppdages.', link: 'Se forskjellen' },
  el: { h2_1: 'Οι εφαρμογές χτυπήματος κάρτας καταγράφουν τις ώρες.', h2_2: 'Το GeoTapp σου αφήνει και την απόδειξη.', desc: 'Χτύπημα κάρτας με GPS, πελάτες, ομάδες: αυτά τα κάνουμε κι εμείς. Η διαφορά φαίνεται όταν ο πελάτης αμφισβητεί: με ένα φύλλο Excel πρέπει να εξηγείς, με το GeoTapp δείχνεις μια σφραγισμένη αναφορά που μπορεί να επαληθεύσει οποιοσδήποτε και όπου κάθε μεταγενέστερη αλλαγή ανιχνεύεται.', link: 'Δες τη διαφορά' },
  ru: { h2_1: 'Приложения для учёта времени фиксируют часы.', h2_2: 'GeoTapp даёт вам ещё и доказательство.', desc: 'Отметка с местоположением, клиенты, команды: это умеем и мы. Разница видна, когда клиент оспаривает работу: с таблицей Excel приходится объяснять, а с GeoTapp вы показываете запечатанный отчёт, который может проверить кто угодно и в котором любое последующее изменение обнаруживается.', link: 'Увидеть разницу' },
};

/** Testi nuovi introdotti dal mockup (apertura + occhielli + conto). */
type LCopy = {
  audience: string; h1a: string; h1b: string; lede: string; scroll: string; cycle: string;
  la_prova: string; il_ciclo: string; il_conto: string;
  presenti: string; chi: string; campo: string; ufficio: string; cliente: string;
  roi_h2: string; roi_p: string; roi_cta: string; roi_card: string;
  alt_hero: string; alt_sc1: string; alt_sc2: string; alt_sc3: string;
  alt_tt: string; alt_flow: string; alt_ver: string; alt_end: string;
};
const L_COPY: Record<string, LCopy> = {
  it: { audience: 'Per installatori, manutenzione, pulizie, vigilanza, impianti', h1a: 'L\'app che trasforma ogni intervento', h1b: 'in un report che il cliente controlla da solo.', lede: 'Il cliente nega che il lavoro sia stato fatto? I tuoi tecnici timbrano e scattano le foto dall\'app, l\'ufficio vede ogni intervento chiuso, e il cliente riceve un report che controlla da solo, senza account.', scroll: 'Scorri', cycle: 'Tre strumenti, un solo ciclo: il campo registra, l’ufficio vede, il cliente verifica. Nessun passaggio a voce, nessun foglio da ricostruire il venerdì sera.', la_prova: 'La prova', il_ciclo: 'Il ciclo', il_conto: 'Il conto', presenti: 'Presenti su', chi: 'Chi lo usa', campo: 'Campo', ufficio: 'Ufficio', cliente: 'Cliente', roi_h2: 'Il costo non ti arriva mai sotto forma di fattura.', roi_p: 'Le ore passate a ricostruire, le contestazioni che finisci per pagare tu, i giri rifatti perché nessuno aveva scritto niente. Non compaiono in nessuna riga del bilancio, e intanto escono. Il calcolatore li mette in fila voce per voce, con il confronto per settore.', roi_cta: 'Apri il conto completo', roi_card: 'Il conto completo, voce per voce', alt_hero: 'Squadre di mestieri diversi escono al mattino dal deposito verso i furgoni: un\'elettricista, un tecnico dei climatizzatori, un\'addetta alle pulizie con la lucidatrice, un muratore e uno steward', alt_sc1: 'Titolare al telefono la sera in ufficio, tra documenti e fogli ore', alt_sc2: 'Fogli ore sparsi sul tavolo per ricostruire i rapportini', alt_sc3: 'Squadra che carica il furgone davanti al magazzino a fine giornata', alt_tt: 'Operaio con casco e gilet timbra dal telefono in cantiere con GeoTapp TimeTracker', alt_flow: 'In ufficio, gli interventi seguiti su GeoTapp Flow su due monitor', alt_ver: 'Il cliente verifica il report dell\'intervento sul tablet con GeoTapp Verifier', alt_end: 'Operatore chiude il furgone al tramonto, a fine giornata di lavoro' },
  en: { audience: 'For installers, maintenance, cleaning, security, HVAC crews', h1a: 'The app that turns every job', h1b: 'into a report your client checks on their own.', lede: 'Your technicians clock in and take photos from the app. The office sees every job as it closes. The client gets a report with time, location and photos, and checks it on their own, no account needed.', scroll: 'Scroll', cycle: 'Three tools, one cycle: the field records, the office sees, the client verifies. No word of mouth, no sheet to reconstruct on Friday night.', la_prova: 'The proof', il_ciclo: 'The cycle', il_conto: 'The bill', presenti: 'Listed on', chi: 'Who uses it', campo: 'Field', ufficio: 'Office', cliente: 'Client', roi_h2: 'The cost never reaches you as an invoice.', roi_p: 'The hours spent reconstructing, the disputes you end up paying, the trips done twice because nobody wrote anything down. They appear on no line of the accounts, and out they go all the same. On the calculator page the bill is itemised, with the comparison for your sector.', roi_cta: 'Open the full bill', roi_card: 'The full bill, line by line', alt_hero: 'Teams from different trades leave the depot in the morning for their vans: an electrician, an HVAC technician, a cleaner with a floor polisher, a builder and an event steward', alt_sc1: 'Business owner on the phone at night in the office, among papers and timesheets', alt_sc2: 'Paper timesheets spread across a table to reconstruct job records', alt_sc3: 'Crew loading a van outside the warehouse at the end of the day', alt_tt: 'Worker in hard hat and hi-vis vest clocking in from a phone on site with GeoTapp TimeTracker', alt_flow: 'In the office, field jobs tracked on GeoTapp Flow across two monitors', alt_ver: 'Client verifying a job report on a tablet with GeoTapp Verifier', alt_end: 'Worker closing the van at sunset, at the end of the working day' },
  de: { audience: 'Für Installateure, Wartung, Reinigung, Sicherheitsdienste, Haustechnik', h1a: 'Die App, die jeden Einsatz', h1b: 'in einen Bericht verwandelt, den Ihr Kunde selbst prüft.', lede: 'Ihre Techniker stempeln und machen Fotos direkt in der App. Das Büro sieht jeden abgeschlossenen Einsatz. Der Kunde erhält einen Bericht mit Uhrzeit, Standort und Fotos und prüft ihn selbst, ganz ohne Konto.', scroll: 'Scrollen', cycle: 'Drei Werkzeuge, ein Kreislauf: Der Außendienst erfasst, das Büro sieht, der Kunde prüft. Keine mündlichen Übergaben, kein Blatt, das am Freitagabend rekonstruiert werden muss.', la_prova: 'Der Beweis', il_ciclo: 'Der Kreislauf', il_conto: 'Die Rechnung', presenti: 'Gelistet auf', chi: 'Wer es nutzt', campo: 'Außendienst', ufficio: 'Büro', cliente: 'Kunde', roi_h2: 'Die Kosten erreichen Sie nie als Rechnung.', roi_p: 'Die Stunden fürs Rekonstruieren, die Streitfälle, die am Ende Sie zahlen, die Wege, die zweimal gefahren werden, weil niemand etwas notiert hat. Sie stehen in keiner Zeile der Bilanz und gehen trotzdem hinaus. Auf der Seite des Rechners steht die Rechnung Posten für Posten, mit dem Vergleich für Ihre Branche.', roi_cta: 'Ganze Rechnung öffnen', roi_card: 'Die ganze Rechnung, Posten für Posten', alt_hero: 'Teams verschiedener Gewerke verlassen morgens das Depot zu ihren Transportern: eine Elektrikerin, ein Klimatechniker, eine Reinigungskraft mit Poliermaschine, ein Maurer und ein Ordner', alt_sc1: 'Firmeninhaber abends am Telefon im Büro, zwischen Unterlagen und Stundenzetteln', alt_sc2: 'Stundenzettel verstreut auf dem Tisch, um Einsatzberichte zu rekonstruieren', alt_sc3: 'Team belädt am Feierabend den Transporter vor dem Lager', alt_tt: 'Arbeiter mit Helm und Warnweste stempelt auf der Baustelle per Smartphone mit GeoTapp TimeTracker', alt_flow: 'Im Büro laufen die Einsätze auf GeoTapp Flow über zwei Monitore', alt_ver: 'Kunde prüft den Einsatzbericht am Tablet mit GeoTapp Verifier', alt_end: 'Mitarbeiter schließt den Transporter bei Sonnenuntergang am Feierabend' },
  fr: { audience: 'Pour installateurs, maintenance, nettoyage, sécurité, chauffage-climatisation', h1a: 'L\'application qui transforme chaque intervention', h1b: 'en un rapport que votre client vérifie lui-même.', lede: 'Vos techniciens pointent et prennent des photos depuis l\'application. Le bureau voit chaque intervention clôturée. Le client reçoit un rapport avec l\'heure, la position et les photos, et le vérifie lui-même, sans compte.', scroll: 'Faites défiler', cycle: 'Trois outils, un seul cycle : le terrain enregistre, le bureau voit, le client vérifie. Aucune transmission orale, aucune feuille à reconstituer le vendredi soir.', la_prova: 'La preuve', il_ciclo: 'Le cycle', il_conto: 'Le compte', presenti: 'Présents sur', chi: 'Qui l’utilise', campo: 'Terrain', ufficio: 'Bureau', cliente: 'Client', roi_h2: 'Le coût ne vous arrive jamais sous forme de facture.', roi_p: 'Les heures passées à reconstituer, les contestations que vous finissez par payer, les trajets refaits parce que personne n\'avait rien noté. Ils ne figurent sur aucune ligne du bilan, et pourtant ils sortent. Sur la page du calculateur, le compte est détaillé poste par poste, avec la comparaison pour votre secteur.', roi_cta: 'Ouvrir le compte complet', roi_card: 'Le compte complet, poste par poste', alt_hero: 'Des équipes de métiers différents quittent le dépôt le matin vers leurs fourgons : une électricienne, un technicien en climatisation, une agente de nettoyage avec une monobrosse, un maçon et un agent de sécurité', alt_sc1: 'Chef d\'entreprise au téléphone le soir au bureau, au milieu des papiers et des feuilles d\'heures', alt_sc2: 'Feuilles d\'heures étalées sur la table pour reconstituer les rapports', alt_sc3: 'Équipe qui charge le fourgon devant le dépôt en fin de journée', alt_tt: 'Un ouvrier avec casque et gilet pointe depuis son téléphone sur le chantier avec GeoTapp TimeTracker', alt_flow: 'Au bureau, les interventions suivies sur GeoTapp Flow sur deux écrans', alt_ver: 'Le client vérifie le rapport d\'intervention sur tablette avec GeoTapp Verifier', alt_end: 'Un ouvrier ferme le fourgon au coucher du soleil, en fin de journée' },
  es: { audience: 'Para instaladores, mantenimiento, limpieza, vigilancia, climatización', h1a: 'La app que convierte cada intervención', h1b: 'en un informe que tu cliente comprueba por sí mismo.', lede: 'Tus técnicos fichan y hacen fotos desde la app. La oficina ve cada intervención cerrada. El cliente recibe un informe con hora, ubicación y fotos, y lo comprueba por sí mismo, sin necesidad de cuenta.', scroll: 'Desplázate', cycle: 'Tres herramientas, un solo ciclo: el campo registra, la oficina ve, el cliente verifica. Nada de boca en boca, ninguna hoja que reconstruir el viernes por la noche.', la_prova: 'La prueba', il_ciclo: 'El ciclo', il_conto: 'La cuenta', presenti: 'Presentes en', chi: 'Quién lo usa', campo: 'Campo', ufficio: 'Oficina', cliente: 'Cliente', roi_h2: 'El coste nunca te llega en forma de factura.', roi_p: 'Las horas que pasas reconstruyendo, las disputas que acabas pagando tú, los viajes repetidos porque nadie había apuntado nada. No aparecen en ninguna línea del balance, y aun así salen. En la página de la calculadora la cuenta está desglosada partida por partida, con la comparación de tu sector.', roi_cta: 'Abrir la cuenta completa', roi_card: 'La cuenta completa, partida por partida', alt_hero: 'Equipos de oficios distintos salen por la mañana del almacén hacia sus furgonetas: una electricista, un técnico de climatización, una limpiadora con una pulidora, un albañil y un vigilante', alt_sc1: 'Titular al teléfono por la noche en la oficina, entre papeles y partes de horas', alt_sc2: 'Partes de horas esparcidos sobre la mesa para reconstruir los informes', alt_sc3: 'Equipo cargando la furgoneta frente al almacén al final del día', alt_tt: 'Operario con casco y chaleco ficha desde el móvil en la obra con GeoTapp TimeTracker', alt_flow: 'En la oficina, las intervenciones seguidas en GeoTapp Flow en dos monitores', alt_ver: 'El cliente verifica el informe del trabajo en la tablet con GeoTapp Verifier', alt_end: 'Operario cierra la furgoneta al atardecer, al final de la jornada' },
  pt: { audience: 'Para instaladores, manutenção, limpeza, vigilância, climatização', h1a: 'A app que transforma cada intervenção', h1b: 'num relatório que o seu cliente verifica sozinho.', lede: 'Os seus técnicos picam o ponto e tiram fotos a partir da app. O escritório vê cada intervenção fechada. O cliente recebe um relatório com hora, posição e fotos, e verifica-o sozinho, sem conta.', scroll: 'Role', cycle: 'Três ferramentas, um só ciclo: o campo regista, o escritório vê, o cliente verifica. Nenhuma passagem de boca, nenhuma folha para reconstruir na sexta à noite.', la_prova: 'A prova', il_ciclo: 'O ciclo', il_conto: 'A conta', presenti: 'Presentes em', chi: 'Quem o usa', campo: 'Campo', ufficio: 'Escritório', cliente: 'Cliente', roi_h2: 'O custo nunca lhe chega em forma de fatura.', roi_p: 'As horas passadas a reconstruir, as contestações que acaba por pagar, as deslocações repetidas porque ninguém tinha apontado nada. Não aparecem em nenhuma linha do balanço, e mesmo assim saem. Na página da calculadora a conta está detalhada rubrica a rubrica, com a comparação para o seu setor.', roi_cta: 'Abrir a conta completa', roi_card: 'A conta completa, rubrica a rubrica', alt_hero: 'Equipas de ofícios diferentes saem de manhã do armazém para as carrinhas: uma eletricista, um técnico de climatização, uma técnica de limpeza com uma enceradora, um pedreiro e um segurança', alt_sc1: 'Empresário ao telefone à noite no escritório, entre papéis e folhas de horas', alt_sc2: 'Folhas de horas espalhadas na mesa para reconstruir os relatórios', alt_sc3: 'Equipa a carregar a carrinha em frente ao armazém no fim do dia', alt_tt: 'Operário com capacete e colete regista o ponto pelo telemóvel na obra com o GeoTapp TimeTracker', alt_flow: 'No escritório, as intervenções acompanhadas no GeoTapp Flow em dois monitores', alt_ver: 'O cliente verifica o relatório do trabalho no tablet com o GeoTapp Verifier', alt_end: 'Operário fecha a carrinha ao pôr do sol, no fim do dia de trabalho' },
  nl: { audience: 'Voor installateurs, onderhoud, schoonmaak, beveiliging, klimaattechniek', h1a: 'De app die elke klus', h1b: 'omzet in een rapport dat uw klant zelf controleert.', lede: 'Uw monteurs klokken in en maken foto\'s vanuit de app. Het kantoor ziet elke afgeronde klus. De klant krijgt een rapport met tijd, locatie en foto\'s, en controleert dit zelf, zonder account.', scroll: 'Scroll', cycle: 'Drie tools, één cyclus: het veld registreert, het kantoor ziet, de klant controleert. Geen mondelinge overdracht, geen lijst om op vrijdagavond te reconstrueren.', la_prova: 'Het bewijs', il_ciclo: 'De cyclus', il_conto: 'De rekening', presenti: 'Te vinden op', chi: 'Wie het gebruikt', campo: 'Veld', ufficio: 'Kantoor', cliente: 'Klant', roi_h2: 'De kosten komen nooit als factuur bij u binnen.', roi_p: 'De uren die opgaan aan reconstrueren, de geschillen die u uiteindelijk zelf betaalt, de ritten die opnieuw gereden worden omdat niemand iets had opgeschreven. Ze staan op geen enkele regel van de boekhouding, en intussen gaan ze eruit. De calculator zet ze post voor post op een rij, met de vergelijking per sector.', roi_cta: 'Open de volledige berekening', roi_card: 'De volledige berekening, post voor post', alt_hero: 'Ploegen uit verschillende vakken vertrekken \'s ochtends vanaf het depot naar de bestelbussen: een elektricien, een airco-monteur, een schoonmaakster met een poetsmachine, een metselaar en een steward', alt_sc1: 'Eigenaar \'s avonds aan de telefoon op kantoor, tussen documenten en urenstaten', alt_sc2: 'Urenstaten verspreid over de tafel om de werkbonnen te reconstrueren', alt_sc3: 'Ploeg die aan het eind van de dag de bestelbus laadt voor het magazijn', alt_tt: 'Medewerker met helm en hesje registreert met zijn telefoon op de bouwplaats met GeoTapp TimeTracker', alt_flow: 'Op kantoor worden de klussen gevolgd in GeoTapp Flow op twee schermen', alt_ver: 'De klant controleert het rapport van de klus op de tablet met GeoTapp Verifier', alt_end: 'Medewerker sluit bij zonsondergang de bestelbus af, aan het eind van een werkdag' },
  da: { audience: 'Til installatører, vedligeholdelse, rengøring, vagtselskaber, VVS/klima', h1a: 'Appen der gør hver opgave', h1b: 'til en rapport, din kunde selv tjekker.', lede: 'Dine teknikere stempler og tager billeder fra appen. Kontoret ser hver afsluttet opgave. Kunden får en rapport med tid, position og billeder og tjekker den selv, uden konto.', scroll: 'Rul', cycle: 'Tre værktøjer, én cyklus: marken registrerer, kontoret ser, kunden verificerer. Ingen mundtlige overleveringer, intet ark der skal rekonstrueres fredag aften.', la_prova: 'Beviset', il_ciclo: 'Cyklussen', il_conto: 'Regningen', presenti: 'Optaget på', chi: 'Hvem bruger det', campo: 'Marken', ufficio: 'Kontoret', cliente: 'Kunden', roi_h2: 'Omkostningen når dig aldrig som en faktura.', roi_p: 'Timerne der går med at rekonstruere, tvisterne du ender med at betale, turene der køres to gange, fordi ingen havde skrevet noget ned. De står ikke på nogen linje i regnskabet, og alligevel går de ud. På beregnerens side er regningen gjort op post for post, med sammenligningen for din branche.', roi_cta: 'Åbn hele regningen', roi_card: 'Hele regningen, post for post', alt_hero: 'Hold fra forskellige fag forlader om morgenen depotet mod varevognene: en elektriker, en klimatekniker, en rengøringsassistent med en gulvpolermaskine, en murer og en vagt', alt_sc1: 'Virksomhedsejer i telefon om aftenen på kontoret, mellem papirer og timesedler', alt_sc2: 'Timesedler spredt på bordet for at rekonstruere rapporterne', alt_sc3: 'Sjak læsser varevognen foran lageret sidst på dagen', alt_tt: 'Arbejder med hjelm og vest stempler ind fra telefonen på pladsen med GeoTapp TimeTracker', alt_flow: 'På kontoret følges opgaverne i GeoTapp Flow på to skærme', alt_ver: 'Kunden verificerer arbejdsrapporten på en tablet med GeoTapp Verifier', alt_end: 'Arbejder lukker varevognen ved solnedgang, når dagen er slut' },
  sv: { audience: 'För installatörer, underhåll, städ, bevakning, VVS/klimat', h1a: 'Appen som gör varje uppdrag', h1b: 'till en rapport som kunden kontrollerar själv.', lede: 'Dina tekniker stämplar och tar foton från appen. Kontoret ser varje avslutat uppdrag. Kunden får en rapport med tid, plats och foton, och kontrollerar den själv, utan konto.', scroll: 'Scrolla', cycle: 'Tre verktyg, en cykel: fältet registrerar, kontoret ser, kunden verifierar. Inga muntliga överlämningar, inget blad att rekonstruera på fredagskvällen.', la_prova: 'Beviset', il_ciclo: 'Cykeln', il_conto: 'Notan', presenti: 'Listade på', chi: 'Vilka använder det', campo: 'Fältet', ufficio: 'Kontoret', cliente: 'Kunden', roi_h2: 'Kostnaden når dig aldrig som en faktura.', roi_p: 'Timmarna som går åt till att rekonstruera, tvisterna du till slut betalar, resorna som körs två gånger för att ingen hade skrivit ner något. De står inte på en enda rad i bokslutet, och ändå går de ut. På kalkylatorns sida är notan uppställd post för post, med jämförelsen för din bransch.', roi_cta: 'Öppna hela notan', roi_card: 'Hela notan, post för post', alt_hero: 'Team från olika yrken lämnar depån på morgonen mot sina skåpbilar: en elektriker, en klimattekniker, en lokalvårdare med en golvpolermaskin, en murare och en ordningsvakt', alt_sc1: 'Företagare i telefon på kvällen på kontoret, bland papper och tidrapporter', alt_sc2: 'Tidrapporter utspridda på bordet för att rekonstruera rapporterna', alt_sc3: 'Arbetslag lastar skåpbilen framför lagret i slutet av dagen', alt_tt: 'Arbetare med hjälm och väst stämplar in från telefonen på arbetsplatsen med GeoTapp TimeTracker', alt_flow: 'På kontoret följs uppdragen i GeoTapp Flow på två skärmar', alt_ver: 'Kunden verifierar arbetsrapporten på en surfplatta med GeoTapp Verifier', alt_end: 'Arbetare stänger skåpbilen i solnedgången, i slutet av arbetsdagen' },
  nb: { audience: 'For installatører, vedlikehold, renhold, vekterselskaper, VVS/klima', h1a: 'Appen som gjør hvert oppdrag', h1b: 'til en rapport som kunden sjekker selv.', lede: 'Teknikerne dine stempler og tar bilder fra appen. Kontoret ser hvert avsluttede oppdrag. Kunden får en rapport med tid, posisjon og bilder, og sjekker den selv, uten konto.', scroll: 'Rull', cycle: 'Tre verktøy, én syklus: feltet registrerer, kontoret ser, kunden verifiserer. Ingen muntlige overleveringer, ingen ark å rekonstruere fredag kveld.', la_prova: 'Beviset', il_ciclo: 'Syklusen', il_conto: 'Regnestykket', presenti: 'Oppført på', chi: 'Hvem bruker det', campo: 'Felt', ufficio: 'Kontor', cliente: 'Kunde', roi_h2: 'Kostnaden når deg aldri som en faktura.', roi_p: 'Timene som går med til å rekonstruere, tvistene du ender opp med å betale, turene som kjøres to ganger fordi ingen hadde skrevet noe ned. De står ikke på en eneste linje i regnskapet, og likevel går de ut. På siden til kalkulatoren er regningen satt opp post for post, med sammenligningen for din bransje.', roi_cta: 'Åpne hele regningen', roi_card: 'Hele regningen, post for post', alt_hero: 'Lag fra ulike fag forlater depotet om morgenen mot varebilene: en elektriker, en klimatekniker, en renholder med en gulvpolermaskin, en murer og en vakt', alt_sc1: 'Bedriftseier i telefonen om kvelden på kontoret, blant papirer og timelister', alt_sc2: 'Timelister utover bordet for å rekonstruere rapportene', alt_sc3: 'Arbeidslag laster varebilen foran lageret på slutten av dagen', alt_tt: 'Arbeider med hjelm og vest stempler inn fra telefonen på byggeplassen med GeoTapp TimeTracker', alt_flow: 'På kontoret følges oppdragene i GeoTapp Flow på to skjermer', alt_ver: 'Kunden verifiserer arbeidsrapporten på et nettbrett med GeoTapp Verifier', alt_end: 'Arbeider lukker varebilen i solnedgangen, på slutten av arbeidsdagen' },
  el: { audience: 'Για εγκαταστάτες, συντήρηση, καθαρισμό, φύλαξη, ηλεκτρομηχανολογικά', h1a: 'Η εφαρμογή που μετατρέπει κάθε εργασία', h1b: 'σε αναφορά που ο πελάτης ελέγχει μόνος του.', lede: 'Ο πελάτης αρνείται ότι η δουλειά έγινε; Οι τεχνικοί σου χτυπούν κάρτα και τραβούν φωτογραφίες από την εφαρμογή, το γραφείο βλέπει κάθε ολοκληρωμένη εργασία και ο πελάτης λαμβάνει μια αναφορά που ελέγχει μόνος του, χωρίς λογαριασμό.', scroll: 'Κύλισε', cycle: 'Τρία εργαλεία, ένας κύκλος: το πεδίο καταγράφει, το γραφείο βλέπει, ο πελάτης επαληθεύει. Καμία προφορική παράδοση, κανένα φύλλο να ανασυνθέσεις την Παρασκευή το βράδυ.', la_prova: 'Η απόδειξη', il_ciclo: 'Ο κύκλος', il_conto: 'Ο λογαριασμός', presenti: 'Παρόντες στο', chi: 'Ποιος το χρησιμοποιεί', campo: 'Πεδίο', ufficio: 'Γραφείο', cliente: 'Πελάτης', roi_h2: 'Το κόστος δεν σου έρχεται ποτέ με τη μορφή τιμολογίου.', roi_p: 'Οι ώρες που ξοδεύονται για να ανασυνθέσεις, οι αμφισβητήσεις που καταλήγεις να πληρώνεις εσύ, οι διαδρομές που ξαναγίνονται επειδή κανείς δεν είχε γράψει τίποτα. Δεν εμφανίζονται σε καμία γραμμή του ισολογισμού, και στο μεταξύ φεύγουν. Ο υπολογιστής τα βάζει στη σειρά, ένα προς ένα, με τη σύγκριση ανά κλάδο.', roi_cta: 'Άνοιξε τον πλήρη λογαριασμό', roi_card: 'Ο πλήρης λογαριασμός, ένα προς ένα', alt_hero: 'Ομάδες διαφορετικών ειδικοτήτων φεύγουν το πρωί από την αποθήκη προς τα οχήματα: ένας ηλεκτρολόγος, ένας τεχνικός κλιματιστικών, μια καθαρίστρια με το γυαλιστικό δαπέδων, ένας οικοδόμος και ένας φύλακας', alt_sc1: 'Ιδιοκτήτης στο τηλέφωνο το βράδυ στο γραφείο, ανάμεσα σε έγγραφα και φύλλα ωρών', alt_sc2: 'Φύλλα ωρών απλωμένα στο τραπέζι για να ανασυντεθούν οι αναφορές εργασιών', alt_sc3: 'Ομάδα που φορτώνει το όχημα μπροστά στην αποθήκη στο τέλος της ημέρας', alt_tt: 'Εργάτης με κράνος και γιλέκο χτυπά κάρτα από το τηλέφωνο στο εργοτάξιο με το GeoTapp TimeTracker', alt_flow: 'Στο γραφείο, οι εργασίες παρακολουθούνται στο GeoTapp Flow σε δύο οθόνες', alt_ver: 'Ο πελάτης επαληθεύει την αναφορά της εργασίας στο tablet με το GeoTapp Verifier', alt_end: 'Εργαζόμενος κλείνει το όχημα το ηλιοβασίλεμα, στο τέλος της εργάσιμης ημέρας' },
  ru: { audience: 'Для монтажников, обслуживания, клининга, охраны, инженерных служб', h1a: 'Приложение, которое превращает каждый выезд', h1b: 'в отчёт, который клиент проверяет сам.', lede: 'Ваши техники отмечаются и фотографируют прямо в приложении. Офис видит каждый завершённый выезд. Клиент получает отчёт со временем, местом и фото и проверяет его сам, без регистрации.', scroll: 'Листайте', cycle: 'Три инструмента, один цикл: поле записывает, офис видит, клиент проверяет. Никаких устных передач, никаких листов, которые нужно восстанавливать в пятницу вечером.', la_prova: 'Доказательство', il_ciclo: 'Цикл', il_conto: 'Счёт', presenti: 'Мы представлены на', chi: 'Кто им пользуется', campo: 'Поле', ufficio: 'Офис', cliente: 'Клиент', roi_h2: 'Эти расходы никогда не приходят к вам счётом.', roi_p: 'Часы, уходящие на восстановление данных, споры, которые в итоге оплачиваете вы, повторные выезды из-за того, что никто ничего не записал. Они не стоят ни в одной строке баланса и всё равно уходят. На странице калькулятора счёт разложен по каждой статье, со сравнением по вашей отрасли.', roi_cta: 'Открыть полный счёт', roi_card: 'Полный счёт, по каждой статье', alt_hero: 'Бригады разных профессий утром выходят со склада к своим фургонам: электрик, техник по кондиционерам, уборщица с поломоечной машиной, каменщик и охранник', alt_sc1: 'Владелец компании вечером в офисе говорит по телефону, разбирая бумаги и табели', alt_sc2: 'Табели, разложенные на столе: восстановление отчётов по выездам', alt_sc3: 'Бригада загружает фургон у склада в конце дня', alt_tt: 'Рабочий в каске и жилете отмечается с телефона на объекте в GeoTapp TimeTracker', alt_flow: 'В офисе выезды отслеживаются в GeoTapp Flow на двух мониторах', alt_ver: 'Клиент проверяет отчёт о работе на планшете в GeoTapp Verifier', alt_end: 'Рабочий закрывает фургон на закате, в конце рабочего дня' },
};


/** Evidenzia una parte del titolo in verde GeoTapp (per pannello). */
const EV_WORD: Record<string, string> = {
  it: 'fidino', en: 'trust', de: 'vertrauen', fr: 'confiance', es: 'conf\u00eden',
  pt: 'confiem', nl: 'vertrouwen', da: 'stoler', sv: 'litar', nb: 'stoler', el: 'εμπιστ[α-ωά-ώ]*', ru: '\u0434\u043e\u0432\u0435\u0440\u044f\u043b\u0438',
};
function evidenzia(title: string, mode: 'ultima' | 'seconda-frase' | 'parola', locale?: string) {
  if (mode === 'ultima') {
    const m = title.trim().match(/^([\s\S]*?)(\S+)$/);
    if (!m) return title;
    return (<>{m[1]}<i className="ev">{m[2]}</i></>);
  }
  if (mode === 'seconda-frase') {
    const i = title.indexOf('. ');
    if (i < 0) return title;
    return (<>{title.slice(0, i + 2)}<i className="ev">{title.slice(i + 2)}</i></>);
  }
  const w = EV_WORD[locale ?? ''] ?? '';
  if (!w) return title;
  const rx = new RegExp(`(${w})`, 'i');
  const parts = title.split(rx);
  if (parts.length < 3) return title;
  return (<>{parts[0]}<i className="ev">{parts[1]}</i>{parts.slice(2).join('')}</>);
}

const SETTORI_IMGS: Record<string, { img: string; pos: string }> = {
  installatori: { img: '/settori/installatori.webp', pos: '62% 30%' },
  pulizie: { img: '/settori/pulizie.webp', pos: '74% 35%' },
  sicurezza: { img: '/settori/sicurezza.webp', pos: '62% 30%' },
  elettricisti: { img: '/settori/elettricisti.webp', pos: '67% 30%' },
  idraulici: { img: '/settori/idraulici.webp', pos: '72% 35%' },
  termoidraulici: { img: '/settori/termoidraulici.webp', pos: '72% 30%' },
  edilizia: { img: '/settori/edilizia.webp', pos: '55% 35%' },
  manutenzione: { img: '/settori/manutenzione.webp', pos: '47% 30%' },
  impianti: { img: '/settori/impianti.webp', pos: '72% 30%' },
};

export default function Home({ locale, jrSlot, fqSlot }: { locale?: string; jrSlot?: ReactNode; fqSlot?: ReactNode } = {}) {
  // Stessa risoluzione di prima (usePathname), fatta sul segmento della rotta.
  const currentLocale = getLocaleFromPathname(locale ? `/${locale}/` : '/') ?? DEFAULT_LOCALE;
  const dict = getDictionary(currentLocale);
  const getLink = (path: string) => localizePath(path, currentLocale);
  const D = DIFF_COPY[currentLocale] ?? DIFF_COPY.en;
  const L = L_COPY[currentLocale] ?? L_COPY.en;
  const VG = dict.videoGiro;

  // 01/10/2026: media recensioni, usata sia nella riga di fiducia desktop in hero
  // sia (aggiunta ora) nella barra sticky mobile. Stesso calcolo di REVIEWS_COPY
  // piu' in basso in "voci": un solo posto dove si calcola, due posti dove si legge.
  const reviewsAvg = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;
  const reviewsAvgStr = reviewsAvg.toLocaleString(currentLocale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const reviewsCopy = REVIEWS_COPY[currentLocale] ?? REVIEWS_COPY.en;
  const trustLineText = reviewsCopy.aggregateLine.replace('{avg}', reviewsAvgStr).replace('{count}', String(REVIEWS.length));

  // La sequenza parte sulla prima scena; le successive le accende HomeEffetti.
  const scene = 0;

  const problems = dict.landing.problem_items as { title: string; desc: string }[];
  const core = dict.home_sections.core;
  const settori = dict.home_sections.settori as Record<string, any>;
  const sectorNames = dict.navbar.sectors as Record<string, string>;
  const seqImgs = ['/geo-scena-telefonata.webp', '/geo-scena-carte.webp', '/geo-scena-furgone.webp'];
  const seqAlts = [L.alt_sc1, L.alt_sc2, L.alt_sc3];

  const prodotti = [
    {
      kk: `GeoTapp TimeTracker · ${L.campo}`,
      ev: 'ultima' as const,
      d: dict.home_sections.app,
      href: getLink('/products/geotapp-timetracker'),
      feats: [
        `<strong>${dict.home_sections.app.card_gps.title}</strong>: ${dict.home_sections.app.card_gps.desc}`,
        `<strong>${dict.home_sections.app.card_gdpr.title}</strong>: ${dict.home_sections.app.card_gdpr.desc}`,
      ],
      bg: '/geo-tt-campo.webp',
      bgAlt: L.alt_tt,
      dev: (
        <div className="phone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/TT1.webp" alt="GeoTapp TimeTracker" loading="lazy" />
        </div>
      ),
    },
    {
      kk: `GeoTapp Flow · ${L.ufficio}`,
      ev: 'seconda-frase' as const,
      d: dict.home_sections.flow,
      href: getLink('/products/geotapp-flow'),
      feats: [dict.home_sections.flow.features.crm, dict.home_sections.flow.features.pipeline],
      bg: '/geo-flow-ufficio-sx.webp',
      bgAlt: L.alt_flow,
      dev: (
        <div className="browser">
          <div className="bar"><i /><i /><i /><b>GeoTapp Flow</b></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/schermataFlow.webp" alt="GeoTapp Flow" loading="lazy" />
        </div>
      ),
    },
    {
      kk: `GeoTapp Verifier · ${L.cliente}`,
      ev: 'parola' as const,
      d: dict.home_sections.verifier,
      href: getLink('/products/geotapp-verifier'),
      feats: [dict.home_sections.verifier.features.integrity, dict.home_sections.verifier.features.independent],
      bg: '/geo-verifier-cliente.webp',
      bgAlt: L.alt_ver,
      dev: (
        <div className="sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/verifier-report.webp" alt="Report GeoTapp" loading="lazy" />
        </div>
      ),
    },
  ];

  const sectorSlugs = ['installatori', 'pulizie', 'sicurezza', 'elettricisti', 'idraulici',
    'termoidraulici', 'edilizia', 'manutenzione'];

  return (
    <div className="lp-l lp-home">
      <HomeEffetti locale={currentLocale} />
      {/* ── apertura: la foto, e sopra la frase corta ── */}
      <section className="op">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {/* A14: la foto dell'apertura pesava 144 KB e veniva scaricata intera
            anche su un telefono da 390 punti, cioe' 1600 pixel di larghezza per
            mostrarne 780. Con lo srcset un telefono prende la variante da 960
            (58 KB) e il primo contenuto utile arriva prima. L'originale resta
            per gli schermi grandi. width/height dichiarati: senza, il riquadro
            nasce a zero e la pagina salta quando la foto arriva. */}
        <img
          className="bg"
          src="/hero-squadre.webp"
          srcSet="/hero-squadre-640.webp 640w, /hero-squadre-960.webp 960w, /hero-squadre-1280.webp 1280w, /hero-squadre.webp 1600w"
          sizes="100vw"
          width={1600}
          height={893}
          alt={L.alt_hero}
          fetchPriority="high"
          decoding="async"
        />
        <div className="sc" />
        <div className="w">
          <div className="top">
            <span><i>✓</i>{dict.landing.trust_gdpr}</span>
            <span><i>◎</i>{dict.landing.trust_gps}</span>
            <span><i>⇄</i>{dict.landing.trust_offline}</span>
            <span><i>◉</i>{dict.landing.trust_eu_data}</span>
          </div>
          {/* A15: la hero diceva "cosa succede dopo" senza mai dire ne' cos'e'
              GeoTapp ne' per chi e'. Questa riga da' il pubblico (i mestieri)
              prima ancora del titolo; il titolo stesso ora contiene "app".
              Nascosta su mobile (vedi l-mockup.css): niente spazio verticale
              da dare via sotto i 900px, stesso motivo dei badge sopra. */}
          <p className="aud">{L.audience}</p>
          <h1><span><b>{L.h1a}</b></span>{' '}<span><b>{L.h1b}</b></span></h1>
          <div className="low">
            <p>{L.lede}</p>
            <div className="acts">
              <Link className="b1" href={getLink('/trial')} data-traccia="trial_click" data-fonte="homepage_hero">
                {dict.landing.hero_cta_primary}
              </Link>
              {/* A11: 'Scopri i settori' non e' un desiderio di chi arriva; guardare
                  un rapportino sigillato si', e chi lo scarica e' un contatto
                  migliore di chi si iscrive per curiosita'. Porta al pannello
                  del rapportino demo piu' in basso nella stessa pagina. */}
              {DEMO_REPORT_DISPONIBILE && (
                <a
                  className="b2"
                  href="#rapportino"
                  data-traccia="demo_report_cta"
                  data-fonte="homepage_hero"
                >
                  {dict.landing.hero_cta_report}
                </a>
              )}
            </div>
            {/* 01/10/2026: "Credibilita' 3/10" nel test dei 5 secondi — sopra la
                piega non c'era nessuna prova terza, solo le funzioni dichiarate
                da noi. Stessi dati reali gia' usati piu' in basso in "voci" (le
                4 recensioni vere, Capterra+Trustpilot): qui solo il numero
                aggregato, con link a quella sezione. Nascosta su mobile (vedi
                l-mockup.css): l'hero e' a 100svh e gia' al limite, vedi i
                commenti su .pnote qui sopra. */}
            <a href="#recensioni" className="trustline" data-traccia="trust_badge_click" data-fonte="homepage_hero">
              <span aria-hidden="true" className="stars">★★★★★</span>
              <span>{trustLineText}</span>
            </a>
          </div>
          {/* Il fatto tecnico che regge tutto il resto, a tutta larghezza sotto le
              CTA perche' si veda: la seconda meta' nomina l'autorita' del mercato
              (ICO, Garante, CNIL...), presa dalle schede paese verificate.
              Vedi landing.proof_note / proof_claim nei dizionari e
              src/lib/risorse/gps-lavoratori-ue/paesi/*.ts */}
          <p className="pnote">
            <i aria-hidden="true">✓</i>
            <span>{dict.landing.proof_note}</span>{' '}
            <b>{dict.landing.proof_claim}</b>
          </p>
        </div>
        <p className="cue k"><s />{L.scroll}</p>
      </section>

      {/* ── il nastro, nei tre colori del marchio ── */}
      <LNastro />

      {/* ── A12: citati su. Le testate che ci hanno pubblicato sono l'unica prova
             terza che abbiamo, e stavano in quarta posizione. Con due recensioni
             su Capterra e zero loghi cliente, quella riga vale il doppio: sta
             subito sotto la piega. Solo stampa vera; "Presente su" (le directory)
             resta nel footer e non si ripete qui. ── */}
      <section className="dirs">
        <div className="w"><p className="kk k r dirs-kk">{featuredLabel(currentLocale)}</p></div>
        <div className="host">
          <FeaturedIn locale={currentLocale} />
        </div>
      </section>

      {/* ── il claim lungo ── */}
      <section className="cl"><div className="w">
        <h2 className="r"><span>{D.h2_1}</span><span className="s">{D.h2_2}</span></h2>
        <div className="row">
          <p className="r d1">{D.desc}</p>
          <p className="r d2" style={{ color: '#475467' }}>{L.cycle}</p>
        </div>
      </div></section>

      {/* ── il giro completo: ottanta secondi di turno vero, prima del racconto.
             Sta qui e non piu' in basso perche' la promessa l'abbiamo appena
             fatta, e questo e' il punto in cui si dimostra. Parte da solo e
             muto: la regia sta in VideoGiro.tsx. ── */}
      <section className="sec" style={{ padding: '76px 0', borderTop: '1px solid rgba(11,23,54,.10)' }}>
        <div className="w">
          <p className="kk k">{VG.kicker}</p>
          <h2 className="r" style={{ fontSize: 'clamp(26px,3vw,44px)', margin: '10px 0 26px', maxWidth: '22ch' }}>
            {VG.title}
          </h2>
          <VideoGiro locale={currentLocale} capitoli />
          <p style={{ marginTop: 18 }}>
            <Link className="b2" href={getLink('/video')}>{VG.pageLink}</Link>
          </p>
        </div>
      </section>

      {/* ── la sequenza: la foto resta, le scene cambiano ── */}
      <section className="seq" style={{ height: '340vh' }}>
        <div className="stick">
          {seqImgs.map((src, i) => (
            <div key={src} className={`fr${scene === i ? ' on' : ''}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} srcSet={`${src.replace('.webp', '-800.webp')} 800w, ${src} 1600w`} sizes="100vw" alt={seqAlts[i]} loading="lazy" />
            </div>
          ))}
          <div className="veil" />
          <div className="prog"><i /></div>
          <div className="hd"><div className="w"><h2>{dict.landing.problem_subtitle}</h2></div></div>
          <div className="hold"><div className="w"><div className="cap">
            <p className="lbl k"><s />{dict.landing.problem_title}</p>
            <div className="tx">
              {problems.map((item, i) => (
                <article key={i} className={scene === i ? 'on' : ''}>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div></div></div>
          <div className="cnt">
            <div className="num">
              {problems.map((_, i) => (
                <span key={i} className={scene === i ? 'on' : ''}>{String(i + 1).padStart(2, '0')}</span>
              ))}
            </div>
            {/* Una barra al posto di «di»: il contatore sta su tutte le lingue. */}
            <span className="of">{`/ ${String(problems.length).padStart(2, '0')}`}</span>
            <div className="tk">
              {problems.map((_, i) => <i key={i} className={scene === i ? 'on' : ''} />)}
            </div>
          </div>
          <p className="hint k"><s />{L.scroll}</p>
        </div>
      </section>

      {/* ── le pagine che si impilano ── */}
      <div className="deck">
        <section className="scr pg1"><div className="w">
          <p className="kk k">{L.la_prova}</p>
          <div className="g">
            <div>
              <h2>{dict.landing.report_section_title}</h2>
              <p className="s">{dict.landing.report_section_subtitle}</p>
              <p className="b">
                {(() => {
                  // Link testuale nel corpo verso TimeTracker: pesa piu' di quelli in fondo pagina.
                  const parts = splitAroundAnchor(dict.landing.report_section_body, dict.landing.report_section_link_text);
                  if (!parts) return dict.landing.report_section_body;
                  return (<>{parts.before}<Link href={getLink('/products/geotapp-timetracker')}>{parts.anchor}</Link>{parts.after}</>);
                })()}
              </p>
              <ul>
                <li>{dict.landing.report_feature_1}</li>
                <li>{dict.landing.report_feature_2}</li>
                <li>{dict.landing.report_feature_3}</li>
                <li>{dict.landing.report_feature_4}</li>
              </ul>
            </div>
            <div className="stage">
              <div className="sheet">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/verifier-report.webp" alt={dict.landing.hero_cta_report} loading="lazy" />
              </div>
            </div>
          </div>
        </div></section>

        <section className="scr pg2"><div className="w">
          <p className="kk k">{core.badge}</p>
          <div className="hd2">
            <div>
              <h2>{core.title}</h2>
              <p className="sub">{core.subtitle}</p>
            </div>
            <div className="lead">
              <span className="n k">{L.il_ciclo}</span>
              <b>{core.features[0].title}</b>
              <p dangerouslySetInnerHTML={{ __html: core.features[0].desc }} />
            </div>
          </div>
          <div className="three">
            {core.features.slice(1).map((f: { title: string; desc: string }, i: number) => (
              <article key={i}>
                <span className="nn">{String(i + 1).padStart(2, '0')}</span>
                <b>{f.title}</b>
                <p dangerouslySetInnerHTML={{ __html: f.desc }} />
              </article>
            ))}
          </div>
        </div></section>

        <section className="scr pg3"><div className="w">
          <p className="kk k">{L.il_conto}</p>
          <div className="g">
            <div>
              <h2>{L.roi_h2}</h2>
              <p>{L.roi_p}</p>
            </div>
            <div className="card">
              <b>{L.roi_card}</b>
              <Link href={getLink('/roi-calculator')}>{L.roi_cta}</Link>
            </div>
          </div>
        </div></section>
      </div>

      {/* ── il calcolatore vero e il report demo, subito dopo "il conto":
             il pannello pg3 pone la domanda, qui c'e' lo strumento che risponde ── */}
      <section className="roi-wrap">
        <div className="wn">
          {/* Solo le due sezioni che usa: il dizionario intero finirebbe nei dati della pagina. */}
          <RoiMini dict={{ landing: { roi_mini: dict.landing.roi_mini }, roi: dict.roi }} locale={currentLocale} />
          {DEMO_REPORT_DISPONIBILE && (
          <div id="rapportino" style={{ marginTop: 40, scrollMarginTop: 90 }}>
            <DemoReportBanner />
          </div>
          )}
        </div>
      </section>

      {/* ── i tre strumenti: pannelli che si aprono ── */}
      <section className="acc">
        {prodotti.map((p) => (
          <div className="p" key={p.kk}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="bg" src={p.bg} srcSet={`${p.bg.replace('.webp', '-800.webp')} 800w, ${p.bg} 1600w`} sizes="(max-width: 900px) 100vw, 70vw" alt={p.bgAlt} loading="lazy" />
            <div className="sh" />
            <div className="dev">{p.dev}</div>
            <div className="ct">
              <p className="kk k">{p.kk}</p>
              <h3>{evidenzia(p.d.title, p.ev, currentLocale)}</h3>
              <div className="cl2">
                <p dangerouslySetInnerHTML={{ __html: p.d.subtitle }} />
                {p.feats && (
                  <ul className="feats">
                    {p.feats.map((f: string, fi: number) => (
                      <li key={fi} dangerouslySetInnerHTML={{ __html: f }} />
                    ))}
                  </ul>
                )}
                <Link href={p.href}>{p.d.link}</Link>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── fascia trial (testi del sito online) ── */}
      <section style={{ padding: '72px 0', borderTop: '1px solid rgba(11,23,54,.14)' }}>
        <div className="wn" style={{ textAlign: 'center' }}>
          <h2 className="r" style={{ fontSize: 'clamp(26px,3vw,48px)', marginBottom: 12 }}>
            {(dict.landing as any)?.trial_cta_headline ?? 'Provalo gratis per 14 giorni'}
          </h2>
          <p className="r d1" style={{ color: '#475467', marginBottom: 26 }}>
            {(dict.landing as any)?.trial_cta_subtitle ?? 'Nessuna carta di credito richiesta'}
          </p>
          <div className="r d2" style={{ display: 'flex', justifyContent: 'center' }}>
            <Link className="b1" href={getLink('/trial')} data-traccia="trial_click" data-fonte="homepage_cta_band">
              {dict.landing.hero_cta_primary}
            </Link>
          </div>
          {/* Voce 13 dell'audit SEO (01/12/2026): il generatore non era linkato dalla home. */}
          <p className="r d3" style={{ marginTop: 22 }}>
            <Link href={getLink('/risorse/generatore-informativa-gps/')} data-traccia="resource_click" data-fonte="homepage_generatore" style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>
              {testoLinkGeneratore(currentLocale)} →
            </Link>
          </p>
        </div>
      </section>

      {/* ── barra fiducia (numeri veri) ── */}
      <TrustBar locale={currentLocale} />

      {/* ── il fondatore ── */}
      {(() => {
        const f = dict.chi_siamo.founder;
        const storyLabel = ({ it: 'La nostra storia', en: 'Our story', de: 'Unsere Geschichte', fr: 'Notre histoire', es: 'Nuestra historia', pt: 'A nossa história', nl: 'Ons verhaal', ru: 'Наша история', da: 'Vores historie', sv: 'Vår historia', nb: 'Vår historie', el: 'Η ιστορία μας' } as Record<string, string>)[currentLocale] ?? 'Our story';
        return (
          <section className="fdr"><div className="wn">
            <FounderViewTracker source="homepage_block" />
            <p className="kk k r" style={{ color: '#15803D', marginBottom: 34 }}>{f.section_label}</p>
            <div className="g">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="r-s" src="/michele-petraroli-closeup.webp" alt={`${f.name}, ${f.role} GeoTapp`} loading="lazy" />
              <blockquote className="r d1">
                <p>&ldquo;{dict.chi_siamo.mission_quote}&rdquo;</p>
                <cite><b>{f.name}</b><span>{f.role}</span></cite>
                <div><Link className="b2i" href={getLink('/chi-siamo')}>{storyLabel} &rarr;</Link></div>
              </blockquote>
            </div>
          </div></section>
        );
      })()}

      {/* ── settori ── */}
      <section className="set"><div className="w">
        <div className="hd">
          <h2 className="r">{settori.title}</h2>
          <p className="r d1">{settori.subtitle}</p>
        </div>
        <div className="setg">
          {sectorSlugs.map((slug, i) => {
            const s = settori[slug] as { name?: string; desc?: string; cta?: string } | undefined;
            const img = SETTORI_IMGS[slug];
            return (
              <Link key={slug} className={`r-s d${Math.min(i + 1, 4)}`} href={getLink(`/settori/${slug}`)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.img} srcSet={`${img.img.replace('.webp', '-800.webp')} 800w, ${img.img} 1600w`} sizes="(max-width: 900px) 100vw, 34vw" alt={s?.name ?? sectorNames[slug] ?? slug} loading="lazy" style={{ objectPosition: img.pos }} />
                <div className="cp">
                  <h3>{s?.name ?? sectorNames[slug] ?? slug}</h3>
                  {s?.desc && <p>{s.desc}</p>}
                  <span className="go">{(s?.cta ?? settori.see_all)} &rarr;</span>
                </div>
              </Link>
            );
          })}
        </div>
        <div style={{ marginTop: 28 }}>
          <Link href={getLink('/settori')} className="k" style={{ color: '#15803D' }}>{settori.see_all} &rarr;</Link>
        </div>
      </div></section>

      {/* ── voci: le recensioni vere ── */}
      <section id="recensioni" className="rev" style={{ scrollMarginTop: 90 }}><div className="wn">
        <p className="kk k r">{L.chi}</p>
        <div className="r d1" style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 'clamp(24px,2.8vw,44px)', marginBottom: 12 }}>{reviewsCopy.heading}</h2>
          <p style={{ color: 'rgba(247,249,252,.66)', margin: 0 }}>{reviewsCopy.subheading}</p>
          <p className="k" style={{ color: '#22B573', fontSize: 12, marginTop: 10 }}>
            {trustLineText}
          </p>
        </div>
        {REVIEWS.map((r, i) => {
          const { text } = resolveReviewText(r, currentLocale);
          const { name, meta } = reviewerLine(r, currentLocale);
          const Logo = SOURCE_LOGOS[r.source];
          return (
            <blockquote key={r.id} className={`r d${Math.min(i + 1, 4)}`}>
              <cite>
                <b>{name}</b>
                <span>{meta}</span>
                {/* role="img" non e' decorazione: `aria-label` su uno <span> senza ruolo e'
                    VIETATO dalle specifiche ARIA, e axe lo segnala come violazione seria.
                    Con il ruolo, le cinque stelline diventano una sola immagine con il suo
                    nome ("4/5") invece di cinque disegni muti. (Audit EAA del 23/09/2026.) */}
                <span
                  className="stars"
                  role="img"
                  aria-label={`${r.rating}/5`}
                  style={{ display: 'flex', flexDirection: 'row', gap: 3 }}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <svg key={n} width="15" height="15" viewBox="0 0 24 24" fill={n <= r.rating ? '#22B573' : 'rgba(247,249,252,.22)'} aria-hidden="true"><path d="M12 0l2.927 8.986H24l-7.336 5.328 2.8 8.614L12 17.6l-7.464 5.328 2.8-8.614L0 8.986h9.073z"/></svg>
                  ))}
                </span>
                {/* Dentro c'e' solo il logo della fonte, che e' un SVG decorativo: senza
                    questo nome il link si annuncia come "link" e basta, e chi usa uno
                    screen reader non sa dove va. Si apre in una scheda nuova, e anche
                    quello va detto. (Audit EAA del 23/09/2026.) */}
                <a
                  className="src"
                  href={r.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  aria-label={`${name} — ${r.source} (${(REVIEWS_COPY[currentLocale] ?? REVIEWS_COPY.en).newTab ?? 'opens in a new tab'})`}
                >
                  <Logo />
                </a>
              </cite>
              <p>&ldquo;{text.quote}&rdquo;</p>
            </blockquote>
          );
        })}
        <p className="r" style={{ marginTop: 26, fontSize: 13, color: 'rgba(247,249,252,.68)', maxWidth: '64ch' }}>
          {(REVIEWS_COPY[currentLocale] ?? REVIEWS_COPY.en).translationNote}
        </p>
      </div></section>

      {/* ── letture: gli ultimi articoli veri del blog ── */}
      {jrSlot && (
        <section className="jr jr-wrap"><div className="w">{jrSlot}</div></section>
      )}

      {/* ── domande, che si aprono con calma ── */}
      {fqSlot && (
        <section className="fq fq-wrap"><div className="w">{fqSlot}</div></section>
      )}

      {/* ── ultima inquadratura ── */}
      <section className="end" id="home-end">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bg" src="/geo-fine-serata.webp" srcSet="/geo-fine-serata-800.webp 800w, /geo-fine-serata.webp 1600w" sizes="100vw" alt={L.alt_end} loading="lazy" />
        <div className="ov" />
        <div className="w">
          <h2 className="r" dangerouslySetInnerHTML={{ __html: dict.home_sections.footer_cta.title }} />
          <p className="r d1">{dict.home_sections.footer_cta.subtitle}</p>
          <div className="acts r d2">
            <Link className="b1" href={getLink('/trial')} data-traccia="trial_click" data-fonte="homepage_cta">
              {dict.landing.hero_cta_primary}
            </Link>
            <Link className="b2" href={getLink('/contact')}>{dict.home_sections.footer_cta.button}</Link>
          </div>
          <div style={{ marginTop: 22 }}>
            <Link href={getLink('/pricing')} className="k" style={{ color: 'rgba(247,249,252,.6)' }}>
              {dict.home_sections.footer_cta.pricing_link}
            </Link>
          </div>
        </div>
      </section>

      {/* ── barra mobile fissa ── */}
      <div
        id="sticky-mobile-cta"
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 py-3 shadow-2xl"
      >
        {/* 01/10/2026: su mobile la riga di fiducia della hero e' nascosta (100svh gia'
            al limite, vedi i commenti su .pnote/.trustline in l-mockup.css). Questa barra
            sticky invece vive FUORI dalla hero, a spazio fisso suo: la stessa prova reale
            (dati da src/data/reviews.ts) ci sta senza toccare il layout fragile sopra. */}
        <a
          href="#recensioni"
          className="flex items-center justify-center gap-1.5 mb-1"
          data-traccia="trust_badge_click"
          data-fonte="homepage_sticky"
        >
          <span aria-hidden="true" className="text-[12px] leading-none text-[#22B573]">★★★★★</span>
          <span className="text-[12px] text-slate-500">{trustLineText}</span>
        </a>
        <p className="text-xs text-slate-500 text-center mb-1">
          {(dict.landing as any)?.sticky_cta_subtitle ?? '14 giorni gratis, nessuna carta di credito'}
        </p>
        <Link
          href={getLink('/trial')}
          data-traccia="trial_click"
          data-fonte="homepage_sticky"
          className="btn-ring w-full"
        >
          {dict.landing.hero_cta_primary}
        </Link>
      </div>
    </div>
  );
}
