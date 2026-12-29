import type { AppLocale } from '@/lib/i18n/config';

/**
 * Testi della risorsa "Osservatorio europeo" nelle undici lingue del sito.
 *
 * I nomi dei paesi restano in codice ISO (IT, FR, DE...) perche' sono neutri e leggibili
 * in ogni lingua, e il nome dell'autorita' resta nella SUA lingua: "Garante per la
 * protezione dei dati personali" non si traduce, e' il nome proprio di un ente.
 */

export interface OsservatorioStrings {
  kicker: string;
  h1: string;
  lede: string;
  conteggio: (voci: number, paesi: number, data: string) => string;
  quadroNota: string;
  filtroTitolo: string;
  tutti: string;
  conteggioFiltrato: (voci: number, paese: string, data: string) => string;
  thData: string;
  thPaese: string;
  thAutorita: string;
  thProvvedimento: string;
  thTemi: string;
  thSanzione: string;
  chiusura: string;
  metaTitle: string;
  metaDesc: string;
  nomeBreve: string;
  creditoEmbed: string;
  datiTitolo: string;
  datiLicenza: string;
  incorporaTitolo: string;
  incorporaIstruzioni: string;
  copia: string;
  copiato: string;
  temi: Record<string, string>;
}

const it: OsservatorioStrings = {
  kicker: 'Risorse',
  h1: 'Osservatorio europeo dei provvedimenti sul controllo dei lavoratori',
  lede: 'Le autorità per la protezione dei dati decidono ogni settimana su geolocalizzazione, videosorveglianza e rilevazione delle presenze, e quelle decisioni stanno sparse su molti siti ufficiali e in lingue diverse. Qui sono in una tabella sola, ognuna con il collegamento al documento originale. Se una sanzione è stata ridotta in appello, la tabella riporta la cifra ridotta.',
  conteggio: (v, p, d) => `${v} provvedimenti da ${p} paesi. Dati aggiornati al ${d}.`,
  quadroNota: 'Le decisioni britanniche nascono sotto un quadro normativo diverso dal Regolamento europeo (lo UK GDPR), ed è indicato riga per riga.',
  filtroTitolo: 'Filtra per paese',
  tutti: 'Tutti',
  conteggioFiltrato: (v, p, d) => `${v} provvedimenti, ${p}. Dati aggiornati al ${d}.`,
  thData: 'Data', thPaese: 'Paese', thAutorita: 'Autorità',
  thProvvedimento: 'Provvedimento', thTemi: 'Temi', thSanzione: 'Sanzione',
  chiusura: 'Ogni voce è raccolta dal sito ufficiale dell’autorità che l’ha emessa. Gli importi compaiono solo dove la fonte li scrive per esteso, i titoli restano quelli originali (quelli molto lunghi sono accorciati) e nessuna sintesi è interpretata: quello che si legge qui si può verificare in un clic.',
  metaTitle: 'Osservatorio europeo: provvedimenti su controllo e presenze dei lavoratori',
  metaDesc: 'I provvedimenti delle autorità europee su geolocalizzazione, videosorveglianza e presenze dei lavoratori, con il link al documento ufficiale.',
  nomeBreve: 'Osservatorio europeo',
  creditoEmbed: 'Dati: Osservatorio europeo GeoTapp',
  datiTitolo: 'Prendi questi dati',
  datiLicenza: 'Questi dati si possono riusare liberamente, anche per lavoro: basta citare GeoTapp e mettere un collegamento a questa pagina. Non serve chiedere il permesso e non c’è nessun modulo da compilare. Ogni riga porta il link al documento originale dell’autorità, che resta la fonte da citare quando si scrive di un singolo provvedimento.',
  incorporaTitolo: 'Incorpora la tabella nel tuo sito',
  incorporaIstruzioni: 'Copia questo codice dove vuoi che compaia. La tabella mostra il registro così com’è pubblicato su questa pagina, e porta con sé la citazione della fonte. Esce nella lingua di chi la guarda, non in quella di chi copia il codice.',
  copia: 'Copia',
  copiato: 'Copiato',
  temi: { geolocalizzazione: 'geolocalizzazione', controllo_a_distanza: 'controllo a distanza', presenze_orario: 'presenze e orario', email_dipendenti: 'posta dei dipendenti', lavoro_agile: 'lavoro agile' },
};

const en: OsservatorioStrings = {
  kicker: 'Resources',
  h1: 'European register of rulings on monitoring at work',
  lede: 'Data protection authorities decide on location tracking, camera surveillance and attendance records every week, and those decisions sit on many official sites in different languages. Here they are in one table, each with a link to the original document. Where a fine was reduced on appeal, the table shows the reduced figure.',
  conteggio: (v, p, d) => `${v} rulings from ${p} countries. Data updated ${d}.`,
  quadroNota: 'UK decisions come from a different legal framework than the EU Regulation (the UK GDPR), and that is marked on every row.',
  filtroTitolo: 'Filter by country',
  tutti: 'All',
  conteggioFiltrato: (v, p, d) => `${v} rulings, ${p}. Data updated ${d}.`,
  thData: 'Date', thPaese: 'Country', thAutorita: 'Authority',
  thProvvedimento: 'Ruling', thTemi: 'Topics', thSanzione: 'Fine',
  chiusura: 'Every entry is collected from the official site of the authority that issued it. Amounts appear only where the source writes them out, titles stay as originally published (very long ones are shortened) and no summary is interpreted: everything here can be checked in one click.',
  metaTitle: 'European register: rulings on worker monitoring and attendance',
  metaDesc: 'Rulings from European data protection authorities on GPS, camera surveillance and attendance tracking at work, each linked to the official document.',
  nomeBreve: 'European register',
  creditoEmbed: 'Data: GeoTapp European register',
  datiTitolo: 'Take this data',
  datiLicenza: 'You are free to reuse this data, including commercially: just credit GeoTapp and link back to this page. No permission to ask for, no form to fill in. Every row links to the authority’s original document, which stays the source to cite when writing about a single ruling.',
  incorporaTitolo: 'Embed the table on your site',
  incorporaIstruzioni: 'Copy this code wherever you want the table to appear. It shows the register as published on this page, and carries the credit with it. It shows in each reader’s own language, not in the language of whoever copied the code.',
  copia: 'Copy',
  copiato: 'Copied',
  temi: { geolocalizzazione: 'location tracking', controllo_a_distanza: 'remote monitoring', presenze_orario: 'attendance and hours', email_dipendenti: 'employee email', lavoro_agile: 'remote work' },
};

const de: OsservatorioStrings = {
  kicker: 'Ressourcen',
  h1: 'Europäisches Register der Entscheidungen zur Überwachung am Arbeitsplatz',
  lede: 'Die Datenschutzbehörden entscheiden wöchentlich über Standortdaten, Videoüberwachung und Zeiterfassung, und diese Entscheidungen liegen auf vielen amtlichen Webseiten in verschiedenen Sprachen. Hier stehen sie in einer einzigen Tabelle, jede mit dem Link zum Originaldokument. Wurde ein Bußgeld im Rechtsmittel herabgesetzt, steht hier der herabgesetzte Betrag.',
  conteggio: (v, p, d) => `${v} Entscheidungen aus ${p} Ländern. Daten vom ${d}.`,
  quadroNota: 'Britische Entscheidungen beruhen auf einem anderen Rechtsrahmen als die EU-Verordnung (dem UK GDPR), und das ist in jeder Zeile vermerkt.',
  filtroTitolo: 'Nach Land filtern',
  tutti: 'Alle',
  conteggioFiltrato: (v, p, d) => `${v} Entscheidungen, ${p}. Daten vom ${d}.`,
  thData: 'Datum', thPaese: 'Land', thAutorita: 'Behörde',
  thProvvedimento: 'Entscheidung', thTemi: 'Themen', thSanzione: 'Bußgeld',
  chiusura: 'Jeder Eintrag stammt von der amtlichen Seite der Behörde, die ihn erlassen hat. Beträge erscheinen nur dort, wo die Quelle sie ausschreibt, Titel bleiben wie ursprünglich veröffentlicht (sehr lange werden gekürzt) und keine Zusammenfassung wird gedeutet: Alles hier lässt sich mit einem Klick prüfen.',
  metaTitle: 'Europäisches Register: Entscheidungen zu Überwachung und Zeiterfassung',
  metaDesc: 'Entscheidungen europäischer Datenschutzbehörden zu GPS, Videoüberwachung und Zeiterfassung am Arbeitsplatz, jeweils mit Link zum amtlichen Dokument.',
  nomeBreve: 'Europäisches Register',
  creditoEmbed: 'Daten: GeoTapp Europäisches Register',
  datiTitolo: 'Nehmen Sie diese Daten',
  datiLicenza: 'Diese Daten dürfen frei weiterverwendet werden, auch gewerblich: nennen Sie GeoTapp und setzen Sie einen Link auf diese Seite. Keine Anfrage, kein Formular. Jede Zeile verlinkt das Originaldokument der Behörde, das bei einer einzelnen Entscheidung die zu zitierende Quelle bleibt.',
  incorporaTitolo: 'Tabelle auf Ihrer Seite einbinden',
  incorporaIstruzioni: 'Kopieren Sie diesen Code an die Stelle, wo die Tabelle stehen soll. Sie zeigt das Register so, wie es auf dieser Seite veröffentlicht ist, und bringt die Quellenangabe mit. Sie erscheint in der Sprache der Lesenden, nicht in der Sprache dessen, der den Code kopiert hat.',
  copia: 'Kopieren',
  copiato: 'Kopiert',
  temi: { geolocalizzazione: 'Standortdaten', controllo_a_distanza: 'Fernüberwachung', presenze_orario: 'Anwesenheit und Arbeitszeit', email_dipendenti: 'dienstliche E-Mail', lavoro_agile: 'mobiles Arbeiten' },
};

const fr: OsservatorioStrings = {
  kicker: 'Ressources',
  h1: 'Registre européen des décisions sur le contrôle des travailleurs',
  lede: 'Les autorités de protection des données statuent chaque semaine sur la géolocalisation, la vidéosurveillance et le relevé des présences, et ces décisions sont éparpillées sur de nombreux sites officiels, en plusieurs langues. Les voici réunies dans un seul tableau, chacune avec le lien vers le document d’origine. Lorsqu’une amende a été réduite en appel, le tableau indique le montant réduit.',
  conteggio: (v, p, d) => `${v} décisions issues de ${p} pays. Données à jour au ${d}.`,
  quadroNota: 'Les décisions britanniques relèvent d’un cadre juridique différent du règlement européen (l’UK GDPR), ce qui est indiqué ligne par ligne.',
  filtroTitolo: 'Filtrer par pays',
  tutti: 'Tous',
  conteggioFiltrato: (v, p, d) => `${v} décisions, ${p}. Données à jour au ${d}.`,
  thData: 'Date', thPaese: 'Pays', thAutorita: 'Autorité',
  thProvvedimento: 'Décision', thTemi: 'Thèmes', thSanzione: 'Sanction',
  chiusura: 'Chaque entrée provient du site officiel de l’autorité qui l’a rendue. Les montants n’apparaissent que lorsque la source les écrit en toutes lettres, les titres restent ceux d’origine (les plus longs sont raccourcis) et aucun résumé n’est interprété : ce que vous lisez ici se vérifie en un clic.',
  metaTitle: 'Registre européen : décisions sur le contrôle au travail',
  metaDesc: 'Les décisions des autorités européennes sur la géolocalisation, la vidéosurveillance et le relevé des présences au travail, avec le lien vers le document officiel.',
  nomeBreve: 'Registre européen',
  creditoEmbed: 'Données : registre européen GeoTapp',
  datiTitolo: 'Reprenez ces données',
  datiLicenza: 'Ces données sont librement réutilisables, y compris à titre professionnel : il suffit de citer GeoTapp et de mettre un lien vers cette page. Aucune autorisation à demander, aucun formulaire à remplir. Chaque ligne renvoie au document original de l’autorité, qui reste la source à citer lorsque vous écrivez sur une décision précise.',
  incorporaTitolo: 'Intégrez le tableau sur votre site',
  incorporaIstruzioni: 'Copiez ce code à l’endroit où vous voulez voir le tableau. Il affiche le registre tel qu’il est publié sur cette page et emporte la mention de la source avec lui. Il s’affiche dans la langue de chaque lecteur, et non dans celle de la personne qui a copié le code.',
  copia: 'Copier',
  copiato: 'Copié',
  temi: { geolocalizzazione: 'géolocalisation', controllo_a_distanza: 'contrôle à distance', presenze_orario: 'présences et horaires', email_dipendenti: 'messagerie des salariés', lavoro_agile: 'télétravail' },
};

const es: OsservatorioStrings = {
  kicker: 'Recursos',
  h1: 'Registro europeo de resoluciones sobre el control de los trabajadores',
  lede: 'Las autoridades de protección de datos resuelven cada semana sobre geolocalización, videovigilancia y registro de la jornada, y esas resoluciones están repartidas en muchos sitios oficiales y en distintos idiomas. Aquí están reunidas en una sola tabla, cada una con el enlace al documento original. Si una multa se redujo en apelación, la tabla muestra la cifra reducida.',
  conteggio: (v, p, d) => `${v} resoluciones de ${p} países. Datos actualizados a ${d}.`,
  quadroNota: 'Las resoluciones británicas nacen de un marco legal distinto del Reglamento europeo (el UK GDPR), y se indica en cada fila.',
  filtroTitolo: 'Filtrar por país',
  tutti: 'Todos',
  conteggioFiltrato: (v, p, d) => `${v} resoluciones, ${p}. Datos actualizados a ${d}.`,
  thData: 'Fecha', thPaese: 'País', thAutorita: 'Autoridad',
  thProvvedimento: 'Resolución', thTemi: 'Temas', thSanzione: 'Sanción',
  chiusura: 'Cada entrada procede del sitio oficial de la autoridad que la dictó. Los importes aparecen solo donde la fuente los escribe por extenso, los títulos se mantienen tal como son (los muy largos se acortan) y no se interpreta ningún resumen: lo que lees aquí se puede comprobar con un clic.',
  metaTitle: 'Registro europeo: resoluciones sobre control y jornada laboral',
  metaDesc: 'Resoluciones de las autoridades europeas sobre geolocalización, videovigilancia y registro de la jornada de los trabajadores, con enlace al documento oficial.',
  nomeBreve: 'Registro europeo',
  creditoEmbed: 'Datos: registro europeo GeoTapp',
  datiTitolo: 'Llévate estos datos',
  datiLicenza: 'Estos datos se pueden reutilizar libremente, también con fines profesionales: basta con citar a GeoTapp y enlazar esta página. No hace falta pedir permiso ni rellenar ningún formulario. Cada fila enlaza el documento original de la autoridad, que sigue siendo la fuente que hay que citar cuando se escribe sobre una resolución concreta.',
  incorporaTitolo: 'Inserta la tabla en tu web',
  incorporaIstruzioni: 'Copia este código donde quieras que aparezca. La tabla muestra el registro tal como está publicado en esta página y lleva consigo la cita de la fuente. Se muestra en el idioma de quien la mira, no en el de quien copia el código.',
  copia: 'Copiar',
  copiato: 'Copiado',
  temi: { geolocalizzazione: 'geolocalización', controllo_a_distanza: 'control a distancia', presenze_orario: 'jornada y presencia', email_dipendenti: 'correo de los empleados', lavoro_agile: 'teletrabajo' },
};

const pt: OsservatorioStrings = {
  kicker: 'Recursos',
  h1: 'Registo europeu das decisões sobre o controlo dos trabalhadores',
  lede: 'As autoridades de proteção de dados decidem todas as semanas sobre geolocalização, videovigilância e registo de assiduidade, e essas decisões estão espalhadas por muitos sítios oficiais e em várias línguas. Aqui estão reunidas numa só tabela, cada uma com a ligação ao documento original. Quando uma coima foi reduzida em recurso, a tabela mostra o valor reduzido.',
  conteggio: (v, p, d) => `${v} decisões de ${p} países. Dados atualizados a ${d}.`,
  quadroNota: 'As decisões britânicas nascem de um quadro legal diferente do Regulamento europeu (o UK GDPR), e isso é indicado linha a linha.',
  filtroTitolo: 'Filtrar por país',
  tutti: 'Todos',
  conteggioFiltrato: (v, p, d) => `${v} decisões, ${p}. Dados atualizados a ${d}.`,
  thData: 'Data', thPaese: 'País', thAutorita: 'Autoridade',
  thProvvedimento: 'Decisão', thTemi: 'Temas', thSanzione: 'Coima',
  chiusura: 'Cada entrada provém do sítio oficial da autoridade que a emitiu. Os montantes aparecem apenas onde a fonte os escreve por extenso, os títulos mantêm-se os originais (os muito longos são encurtados) e nenhum resumo é interpretado: o que se lê aqui pode verificar-se com um clique.',
  metaTitle: 'Registo europeu: decisões sobre controlo e assiduidade',
  metaDesc: 'As decisões das autoridades europeias sobre geolocalização, videovigilância e assiduidade dos trabalhadores, com ligação ao documento oficial.',
  nomeBreve: 'Registo europeu',
  creditoEmbed: 'Dados: registo europeu GeoTapp',
  datiTitolo: 'Leve estes dados',
  datiLicenza: 'Estes dados podem ser reutilizados livremente, inclusive para fins profissionais: basta citar a GeoTapp e pôr uma ligação para esta página. Não é preciso pedir autorização nem preencher qualquer formulário. Cada linha liga ao documento original da autoridade, que continua a ser a fonte a citar quando se escreve sobre uma decisão concreta.',
  incorporaTitolo: 'Incorpore a tabela no seu sítio',
  incorporaIstruzioni: 'Copie este código para onde quiser que a tabela apareça. Mostra o registo tal como está publicado nesta página e leva consigo a citação da fonte. Aparece na língua de quem a vê, não na de quem copiou o código.',
  copia: 'Copiar',
  copiato: 'Copiado',
  temi: { geolocalizzazione: 'geolocalização', controllo_a_distanza: 'controlo à distância', presenze_orario: 'assiduidade e horário', email_dipendenti: 'correio eletrónico dos trabalhadores', lavoro_agile: 'teletrabalho' },
};

const nl: OsservatorioStrings = {
  kicker: 'Bronnen',
  h1: 'Europees register van besluiten over het toezicht op werknemers',
  lede: 'Toezichthouders beslissen elke week over locatiegegevens, cameratoezicht en urenregistratie, en die besluiten staan verspreid over veel officiële sites en in verschillende talen. Hier staan ze in een tabel, elk met de link naar het oorspronkelijke document. Is een boete in hoger beroep verlaagd, dan toont de tabel het verlaagde bedrag.',
  conteggio: (v, p, d) => `${v} besluiten uit ${p} landen. Gegevens bijgewerkt op ${d}.`,
  quadroNota: 'Britse besluiten komen uit een ander wettelijk kader dan de Europese verordening (de UK GDPR), en dat staat per regel vermeld.',
  filtroTitolo: 'Filter op land',
  tutti: 'Alle',
  conteggioFiltrato: (v, p, d) => `${v} besluiten, ${p}. Gegevens bijgewerkt op ${d}.`,
  thData: 'Datum', thPaese: 'Land', thAutorita: 'Toezichthouder',
  thProvvedimento: 'Besluit', thTemi: 'Onderwerpen', thSanzione: 'Boete',
  chiusura: 'Elke regel komt van de officiële site van de toezichthouder die het besluit nam. Bedragen verschijnen alleen waar de bron ze voluit schrijft, de titels blijven zoals ze oorspronkelijk zijn gepubliceerd (zeer lange zijn ingekort) en er wordt geen samenvatting uitgelegd: wat hier staat, is met één klik te controleren.',
  metaTitle: 'Europees register: besluiten over toezicht en aanwezigheid van werknemers',
  metaDesc: 'Besluiten van Europese toezichthouders over GPS, cameratoezicht en urenregistratie op het werk, met de link naar het officiële document.',
  nomeBreve: 'Europees register',
  creditoEmbed: 'Gegevens: Europees register GeoTapp',
  datiTitolo: 'Neem deze gegevens over',
  datiLicenza: 'Deze gegevens mag u vrij hergebruiken, ook voor werk: het volstaat GeoTapp te noemen en naar deze pagina te linken. U hoeft geen toestemming te vragen en er is geen formulier in te vullen. Elke regel bevat de link naar het originele document van de toezichthouder, dat de bron blijft om te citeren wanneer u over een afzonderlijk besluit schrijft.',
  incorporaTitolo: 'Zet de tabel op uw eigen site',
  incorporaIstruzioni: 'Kopieer deze code naar de plek waar de tabel moet verschijnen. De tabel toont het register zoals het op deze pagina staat en neemt de bronvermelding mee. Ze verschijnt in de taal van wie ernaar kijkt, niet in die van wie de code kopieert.',
  copia: 'Kopiëren',
  copiato: 'Gekopieerd',
  temi: { geolocalizzazione: 'locatiegegevens', controllo_a_distanza: 'toezicht op afstand', presenze_orario: 'aanwezigheid en uren', email_dipendenti: 'e-mail van werknemers', lavoro_agile: 'thuiswerken' },
};

const sv: OsservatorioStrings = {
  kicker: 'Resurser',
  h1: 'Europeiskt register över beslut om kontroll av anställda',
  lede: 'Dataskyddsmyndigheterna fattar varje vecka beslut om geolokalisering, kameraövervakning och registrering av arbetstid, och besluten ligger utspridda på många officiella webbplatser och på olika språk. Här finns de samlade i en enda tabell, var och en med länk till originaldokumentet. Har en sanktionsavgift sänkts efter överklagande visar tabellen det lägre beloppet.',
  conteggio: (v, p, d) => `${v} beslut från ${p} länder. Uppgifterna uppdaterade ${d}.`,
  quadroNota: 'De brittiska besluten vilar på ett annat regelverk än EU-förordningen (UK GDPR), och det anges rad för rad.',
  filtroTitolo: 'Filtrera efter land',
  tutti: 'Alla',
  conteggioFiltrato: (v, p, d) => `${v} beslut, ${p}. Uppgifterna uppdaterade ${d}.`,
  thData: 'Datum', thPaese: 'Land', thAutorita: 'Myndighet',
  thProvvedimento: 'Beslut', thTemi: 'Teman', thSanzione: 'Sanktion',
  chiusura: 'Varje post är hämtad från webbplatsen hos den myndighet som har fattat beslutet. Belopp visas bara där källan skriver ut dem, rubrikerna är de ursprungliga (mycket långa är förkortade) och ingen sammanfattning har tolkats: det du läser här går att kontrollera med ett klick.',
  metaTitle: 'Europeiskt register: beslut om kontroll och arbetstid',
  metaDesc: 'Beslut från europeiska myndigheter om geolokalisering, kameraövervakning och registrering av anställdas arbetstid, med länk till originaldokumentet.',
  nomeBreve: 'Europeiskt register',
  creditoEmbed: 'Data: GeoTapps europeiska register',
  datiTitolo: 'Ta del av dessa data',
  datiLicenza: 'Dessa data får återanvändas fritt, även i arbetet: det räcker att ange GeoTapp som källa och länka till den här sidan. Du behöver inte be om tillstånd och det finns inget formulär att fylla i. Varje rad länkar till myndighetens originaldokument, som fortfarande är den källa man bör ange när man skriver om ett enskilt beslut.',
  incorporaTitolo: 'Bädda in tabellen på din webbplats',
  incorporaIstruzioni: 'Kopiera koden dit du vill att tabellen ska visas. Tabellen visar registret så som det publicerats på den här sidan och har källhänvisningen med sig. Den visas på språket hos den som tittar på den, inte på språket hos den som kopierade koden.',
  copia: 'Kopiera',
  copiato: 'Kopierat',
  temi: { geolocalizzazione: 'geolokalisering', controllo_a_distanza: 'kontroll på distans', presenze_orario: 'närvaro och arbetstid', email_dipendenti: 'de anställdas e-post', lavoro_agile: 'flexibelt distansarbete' },
};

const da: OsservatorioStrings = {
  kicker: 'Ressourcer',
  h1: 'Europæisk register over afgørelser om kontrol af medarbejdere',
  lede: 'Databeskyttelsesmyndighederne træffer hver uge afgørelser om geolokalisering, videoovervågning og registrering af arbejdstid, og de afgørelser ligger spredt på mange officielle hjemmesider og på forskellige sprog. Her er de samlet i én tabel, hver med link til det oprindelige dokument. Er en bøde nedsat efter appel, viser tabellen det nedsatte beløb.',
  conteggio: (v, p, d) => `${v} afgørelser fra ${p} lande. Data opdateret ${d}.`,
  quadroNota: 'De britiske afgørelser bygger på en anden retlig ramme end EU-forordningen (UK GDPR), og det er angivet række for række.',
  filtroTitolo: 'Filtrer efter land',
  tutti: 'Alle',
  conteggioFiltrato: (v, p, d) => `${v} afgørelser, ${p}. Data opdateret ${d}.`,
  thData: 'Dato', thPaese: 'Land', thAutorita: 'Myndighed',
  thProvvedimento: 'Afgørelse', thTemi: 'Emner', thSanzione: 'Sanktion',
  chiusura: 'Hver post er hentet fra hjemmesiden hos den myndighed, der har truffet afgørelsen. Beløb vises kun, hvor kilden skriver dem ud, titlerne er de oprindelige (meget lange er forkortet), og intet resumé er fortolket: det, du læser her, kan kontrolleres med ét klik.',
  metaTitle: 'Europæisk register: afgørelser om kontrol og arbejdstid',
  metaDesc: 'Afgørelser fra europæiske myndigheder om geolokalisering, videoovervågning og registrering af medarbejderes arbejdstid, med link til det officielle dokument.',
  nomeBreve: 'Europæisk register',
  creditoEmbed: 'Data: GeoTapps europæiske register',
  datiTitolo: 'Brug disse data',
  datiLicenza: 'Disse data kan frit genbruges, også i erhvervsøjemed: det er nok at nævne GeoTapp og lægge et link til denne side. Du behøver ikke bede om tilladelse, og der er ingen formular at udfylde. Hver række har link til myndighedens originale dokument, som fortsat er den kilde, man bør henvise til, når man skriver om en enkelt afgørelse.',
  incorporaTitolo: 'Indsæt tabellen på din hjemmeside',
  incorporaIstruzioni: 'Kopiér denne kode derhen, hvor tabellen skal vises. Tabellen viser registret, som det er offentliggjort på denne side, og har kildeangivelsen med. Den vises på det sprog, som den, der ser den, bruger, ikke på det sprog, som den, der kopierede koden, bruger.',
  copia: 'Kopiér',
  copiato: 'Kopieret',
  temi: { geolocalizzazione: 'geolokalisering', controllo_a_distanza: 'fjernkontrol', presenze_orario: 'fremmøde og arbejdstid', email_dipendenti: 'medarbejdernes mail', lavoro_agile: 'fleksibelt hjemmearbejde' },
};

const nb: OsservatorioStrings = {
  kicker: 'Ressurser',
  h1: 'Europeisk register over vedtak om kontroll av ansatte',
  lede: 'Datatilsynene fatter hver uke vedtak om geolokalisering, videoovervåking og registrering av arbeidstid, og vedtakene ligger spredt på mange offisielle nettsteder og på ulike språk. Her er de samlet i én tabell, hvert med lenke til originaldokumentet. Er en bot redusert etter klage, viser tabellen det reduserte beløpet.',
  conteggio: (v, p, d) => `${v} vedtak fra ${p} land. Data oppdatert ${d}.`,
  quadroNota: 'De britiske og sveitsiske vedtakene bygger på et annet regelverk enn EU-forordningen, og det er oppgitt rad for rad.',
  filtroTitolo: 'Filtrer etter land',
  tutti: 'Alle',
  conteggioFiltrato: (v, p, d) => `${v} vedtak, ${p}. Data oppdatert ${d}.`,
  thData: 'Dato', thPaese: 'Land', thAutorita: 'Tilsyn',
  thProvvedimento: 'Vedtak', thTemi: 'Temaer', thSanzione: 'Sanksjon',
  chiusura: 'Hver oppføring er hentet fra nettstedet til tilsynet som fattet vedtaket. Beløp vises bare der kilden skriver dem ut, titlene er de opprinnelige (svært lange er forkortet), og ingen sammendrag er tolket: det du leser her, kan kontrolleres med ett klikk.',
  metaTitle: 'Europeisk register: vedtak om kontroll og arbeidstid',
  metaDesc: 'Vedtak fra europeiske tilsynsmyndigheter om geolokalisering, videoovervåking og registrering av ansattes arbeidstid, med lenke til det offisielle dokumentet.',
  nomeBreve: 'Europeisk register',
  creditoEmbed: 'Data: GeoTapps europeiske register',
  datiTitolo: 'Bruk disse dataene',
  datiLicenza: 'Disse dataene kan gjenbrukes fritt, også i næringsvirksomhet: det holder å nevne GeoTapp og lenke til denne siden. Du trenger ikke be om tillatelse, og det er ikke noe skjema å fylle ut. Hver rad lenker til tilsynets originaldokument, som fortsatt er kilden man bør vise til når man skriver om et enkelt vedtak.',
  incorporaTitolo: 'Legg tabellen inn på nettstedet ditt',
  incorporaIstruzioni: 'Kopier denne koden dit tabellen skal vises. Tabellen viser registeret slik det er publisert på denne siden, og har kildehenvisningen med seg. Den vises på språket til den som ser den, ikke på språket til den som kopierte koden.',
  copia: 'Kopier',
  copiato: 'Kopiert',
  temi: { geolocalizzazione: 'geolokalisering', controllo_a_distanza: 'fjernkontroll', presenze_orario: 'oppmøte og arbeidstid', email_dipendenti: 'ansattes e-post', lavoro_agile: 'fleksibelt hjemmekontor' },
};

const el: OsservatorioStrings = {
  kicker: 'Πόροι',
  h1: 'Ευρωπαϊκό παρατηρητήριο των αποφάσεων για τον έλεγχο των εργαζομένων',
  lede: 'Οι αρχές προστασίας δεδομένων αποφασίζουν κάθε εβδομάδα για τον γεωεντοπισμό, τη βιντεοεπιτήρηση και την καταγραφή παρουσίας, και οι αποφάσεις αυτές είναι διάσπαρτες σε πολλούς επίσημους ιστότοπους και σε διάφορες γλώσσες. Εδώ βρίσκονται σε έναν μόνο πίνακα, η καθεμία με σύνδεσμο προς το πρωτότυπο έγγραφο. Όταν ένα πρόστιμο μειώθηκε σε δεύτερο βαθμό, ο πίνακας δείχνει το μειωμένο ποσό.',
  conteggio: (v, p, d) => `${v} αποφάσεις από ${p} χώρες. Δεδομένα ενημερωμένα έως ${d}.`,
  quadroNota: 'Οι βρετανικές αποφάσεις εκδίδονται υπό διαφορετικό κανονιστικό πλαίσιο από τον ευρωπαϊκό κανονισμό (το UK GDPR), και αυτό σημειώνεται σε κάθε γραμμή.',
  filtroTitolo: 'Φιλτράρισμα ανά χώρα',
  tutti: 'Όλες',
  conteggioFiltrato: (v, p, d) => `${v} αποφάσεις, ${p}. Δεδομένα ενημερωμένα έως ${d}.`,
  thData: 'Ημερομηνία', thPaese: 'Χώρα', thAutorita: 'Αρχή',
  thProvvedimento: 'Απόφαση', thTemi: 'Θέματα', thSanzione: 'Κύρωση',
  chiusura: 'Κάθε εγγραφή συλλέγεται από τον επίσημο ιστότοπο της αρχής που την εξέδωσε. Τα ποσά εμφανίζονται μόνο όπου η πηγή τα γράφει ολογράφως, οι τίτλοι μένουν οι πρωτότυποι (οι πολύ μεγάλοι συντομεύονται) και καμία περίληψη δεν ερμηνεύεται: ό,τι διαβάζεις εδώ μπορείς να το επαληθεύσεις με ένα κλικ.',
  metaTitle: 'Ευρωπαϊκό παρατηρητήριο: αποφάσεις για τον έλεγχο και την παρουσία των εργαζομένων',
  metaDesc: 'Οι αποφάσεις των ευρωπαϊκών αρχών για τον γεωεντοπισμό, τη βιντεοεπιτήρηση και την καταγραφή παρουσίας των εργαζομένων, με σύνδεσμο προς το επίσημο έγγραφο.',
  nomeBreve: 'Ευρωπαϊκό παρατηρητήριο',
  creditoEmbed: 'Δεδομένα: Ευρωπαϊκό παρατηρητήριο GeoTapp',
  datiTitolo: 'Πάρε αυτά τα δεδομένα',
  datiLicenza: 'Τα δεδομένα αυτά μπορούν να επαναχρησιμοποιηθούν ελεύθερα, ακόμη και επαγγελματικά: αρκεί να αναφέρεις το GeoTapp και να βάλεις έναν σύνδεσμο προς αυτή τη σελίδα. Δεν χρειάζεται να ζητήσεις άδεια και δεν υπάρχει καμία φόρμα να συμπληρώσεις. Κάθε γραμμή περιέχει σύνδεσμο προς το πρωτότυπο έγγραφο της αρχής, που παραμένει η πηγή που πρέπει να αναφέρεις όταν γράφεις για μια συγκεκριμένη απόφαση.',
  incorporaTitolo: 'Ενσωμάτωσε τον πίνακα στον ιστότοπό σου',
  incorporaIstruzioni: 'Αντίγραψε αυτόν τον κώδικα εκεί που θέλεις να εμφανίζεται. Ο πίνακας δείχνει το μητρώο όπως δημοσιεύεται σε αυτή τη σελίδα και φέρει μαζί του την αναφορά της πηγής. Εμφανίζεται στη γλώσσα εκείνου που τον βλέπει, όχι εκείνου που αντέγραψε τον κώδικα.',
  copia: 'Αντιγραφή',
  copiato: 'Αντιγράφηκε',
  temi: { geolocalizzazione: 'γεωεντοπισμός', controllo_a_distanza: 'εξ αποστάσεως έλεγχος', presenze_orario: 'παρουσίες και ωράριο', email_dipendenti: 'αλληλογραφία των εργαζομένων', lavoro_agile: 'τηλεργασία' },
};

const ru: OsservatorioStrings = {
  kicker: 'Ресурсы',
  h1: 'Европейский реестр решений о контроле на работе',
  lede: 'Надзорные органы по защите данных каждую неделю выносят решения о геолокации, видеонаблюдении и учёте рабочего времени, и эти решения разбросаны по множеству официальных сайтов на разных языках. Здесь они собраны в одну таблицу, и у каждого — ссылка на оригинальный документ. Если штраф снижен по апелляции, в таблице указана сниженная сумма.',
  conteggio: (v, p, d) => `${v} решений из ${p} стран. Обновлено ${d}.`,
  quadroNota: 'Решения Великобритании и Швейцарии относятся к иной правовой системе, что указано в каждой строке.',
  filtroTitolo: 'Фильтр по стране',
  tutti: 'Все',
  conteggioFiltrato: (v, p, d) => `${v} решений, ${p}. Обновлено ${d}.`,
  thData: 'Дата', thPaese: 'Страна', thAutorita: 'Орган',
  thProvvedimento: 'Решение', thTemi: 'Темы', thSanzione: 'Штраф',
  chiusura: 'Каждая запись взята с официального сайта органа, вынесшего решение. Суммы указаны только там, где их пишет источник, заголовки остаются оригинальными (очень длинные — сокращены), и ни одно резюме не домыслено: то, что вы читаете здесь, можно проверить одним кликом.',
  metaTitle: 'Европейский реестр решений о контроле работников',
  metaDesc: 'Решения европейских надзорных органов о GPS, видеонаблюдении и учёте времени с ссылками на документы.',
  nomeBreve: 'Европейский реестр',
  creditoEmbed: 'Данные: европейский реестр GeoTapp',
  datiTitolo: 'Заберите эти данные',
  datiLicenza: 'Эти данные можно свободно использовать, в том числе в коммерческих целях: укажите GeoTapp и поставьте ссылку на эту страницу. Разрешения спрашивать не нужно, формы заполнять не нужно. Каждая строка ведёт к оригинальному документу органа, и именно он остаётся источником для ссылки на конкретное решение.',
  incorporaTitolo: 'Встройте таблицу на свой сайт',
  incorporaIstruzioni: 'Скопируйте этот код туда, где должна быть таблица. Она показывает реестр в том виде, в каком он опубликован на этой странице, и несёт ссылку на источник с собой. Она выводится на языке читателя, а не того, кто скопировал код.',
  copia: 'Копировать',
  copiato: 'Скопировано',
  temi: { geolocalizzazione: 'геолокация', controllo_a_distanza: 'дистанционный контроль', presenze_orario: 'учёт рабочего времени', email_dipendenti: 'рабочая почта', lavoro_agile: 'удалённая работа' },
};

const BY_LOCALE: Record<AppLocale, OsservatorioStrings> = {
  it, en, de, fr, es, pt, nl, sv, da, nb, el, ru,
  'en-us': en, 'en-gb': en, 'en-au': en, 'en-ie': en, 'en-ca': en,
};

export function osservatorioStrings(locale: AppLocale): OsservatorioStrings {
  return BY_LOCALE[locale] ?? it;
}
