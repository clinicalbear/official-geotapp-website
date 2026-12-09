import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildLocaleAlternates } from '@/lib/i18n/locale-metadata';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, type AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { SETTORI_CON_RISORSE } from '@/content/settori/risorse-disponibili';
import { blogPostPath, getPostsInCategory } from '@/lib/wp-post-index';
import { PcFolioTop, PcFolio } from '@/components/v8/PcFolio';
import V8PressBar from '@/components/v8/V8PressBar';
import { V8Css, V8Js } from '@/components/v8/V8Js';
import { pcUi } from '@/lib/v8/pc-ui';
import { ARROW } from '@/components/risorse/v8/ResKit';
import { RISORSE_LABELS } from '@/components/v8/settori/settore-dati';

import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalSectorGuidesBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';
import { srcsetV8 } from '@/lib/v8/srcset';
const CTA_LABELS: Record<string, { discover: string; cta: string }> = {
  it: { discover: 'Scopri', cta: 'Vai al prodotto →' },
  en: { discover: 'Discover', cta: 'Go to product →' },
  de: { discover: 'Entdecken', cta: 'Zum Produkt →' },
  fr: { discover: 'Découvrir', cta: 'Voir le produit →' },
  es: { discover: 'Descubrir', cta: 'Ver el producto →' },
  pt: { discover: 'Descobrir', cta: 'Ver o produto →' },
  nl: { discover: 'Ontdekken', cta: 'Naar product →' },
  da: { discover: 'Opdag', cta: 'Gå til produkt →' },
  sv: { discover: 'Upptäck', cta: 'Till produkt →' },
  nb: { discover: 'Oppdag', cta: 'Til produkt →' },
  ru: { discover: 'Узнать', cta: 'К продукту →' },
  el: { discover: 'Ανακάλυψε', cta: 'Πήγαινε στο προϊόν →' },
};

const SETTORE_CONFIG: Record<string, {
  categoryId: number;
  labels: Record<string, { title: string; description: string; heading: string }>;
  intro: Record<string, string>;
  sections: Record<string, Array<{ h2: string; body: string; listItems?: string[]; productLink?: boolean }>>;
  product: {
    name: string;
    slug: 'geotapp-timetracker' | 'geotapp-flow' | 'geotapp-verifier';
    ctaLabel: Record<string, { discover: string; cta: string }>;
  };
}> = {
  pulizie: {
    categoryId: 9,
    labels: {
      it: { title: 'Gestione presenze imprese di pulizie: guida e risorse - GeoTapp', description: 'Come gestire presenze, turni e interventi nelle imprese di pulizie con timbratura GPS. Guide pratiche per responsabili operativi.', heading: 'Gestione presenze nelle imprese di pulizie' },
      en: { title: 'GPS clock-ins for cleaning companies: guides - GeoTapp', description: 'How to manage attendance, shifts and jobs in cleaning companies with GPS clock-ins. Practical guides for operations managers.', heading: 'Attendance tracking for cleaning companies' },
      de: { title: 'GPS-Zeiterfassung für Reinigungsunternehmen: Leitfäden - GeoTapp', description: 'Anwesenheit, Schichten und Einsätze in Reinigungsunternehmen mit GPS-Zeiterfassung verwalten. Praxisnahe Leitfäden für Betriebsleiter.', heading: 'Anwesenheitsverwaltung in Reinigungsunternehmen' },
      fr: { title: 'Gestion des présences en entreprise de nettoyage : guide - GeoTapp', description: 'Comment gérer les présences, les équipes et les interventions dans les entreprises de nettoyage avec le pointage GPS.', heading: 'Gestion des présences en entreprise de nettoyage' },
      es: { title: 'Control de presencia en empresas de limpieza: guía - GeoTapp', description: 'Cómo gestionar presencias, turnos e intervenciones en empresas de limpieza con fichaje GPS. Guías prácticas.', heading: 'Control de presencia en empresas de limpieza' },
      pt: { title: 'Gestão de presenças em empresas de limpeza: guia - GeoTapp', description: 'Como gerir presenças, turnos e intervenções em empresas de limpeza com picagem GPS. Guias práticas para responsáveis operacionais.', heading: 'Gestão de presenças em empresas de limpeza' },
      nl: { title: 'Aanwezigheidsbeheer in schoonmaakbedrijven: gids - GeoTapp', description: 'Hoe u aanwezigheid, diensten en klussen beheert bij schoonmaakbedrijven met registratie met gps. Praktische gidsen voor operationeel verantwoordelijken.', heading: 'Aanwezigheidsbeheer bij schoonmaakbedrijven' },
      da: { title: 'Styring af fremmøde i rengøringsfirmaer: guide - GeoTapp', description: 'Sådan styrer du fremmøde, vagter og opgaver i rengøringsfirmaer med stempling med GPS. Praktiske guides til driftsledere.', heading: 'Styring af fremmøde i rengøringsfirmaer' },
      sv: { title: 'Närvaro i städföretag: guide - GeoTapp', description: 'Så hanterar du närvaro, skift och uppdrag i städföretag med stämpling med GPS. Praktiska guider för driftchefer.', heading: 'Hantering av närvaro i städföretag' },
      nb: { title: 'Styring av oppmøte i renholdsbedrifter: veiledning - GeoTapp', description: 'Slik styrer du oppmøte, vakter og oppdrag i renholdsbedrifter med stempling med GPS. Praktiske veiledninger for driftsledere.', heading: 'Styring av oppmøte i renholdsbedrifter' },
      ru: { title: 'Ресурсы для клининговых компаний - GeoTapp', description: 'Статьи и руководства по управлению присутствием и заявками в клининговых компаниях.', heading: 'Ресурсы для клининговых компаний' },
      el: { title: 'Διαχείριση παρουσιών σε εταιρείες καθαρισμού: οδηγός - GeoTapp', description: 'Πώς να διαχειρίζεσαι παρουσίες, βάρδιες και εργασίες σε εταιρείες καθαρισμού με χτύπημα κάρτας μέσω GPS. Πρακτικοί οδηγοί για υπευθύνους λειτουργίας.', heading: 'Διαχείριση παρουσιών σε εταιρείες καθαρισμού' },
    },
    intro: {
      it: 'Gestire le presenze in un\'impresa di pulizie non è come timbrare in ufficio. I collaboratori sono distribuiti su cantieri diversi, gli orari variano ogni giorno e il cliente finale vuole sempre sapere chi era presente, quando e per quanto tempo. Queste guide raccolgono le soluzioni operative usate dalle imprese di pulizie per risolvere questo problema.',
      en: 'Managing attendance in a cleaning company is nothing like office clock-ins. Staff are spread across multiple sites, schedules change daily, and clients always want to know who was present, when, and for how long. These guides collect the operational solutions cleaning companies use to solve this problem.',
      de: 'Die Anwesenheitsverwaltung in einem Reinigungsunternehmen unterscheidet sich grundlegend vom Bürobetrieb. Die Mitarbeitenden sind auf mehrere Einsatzorte verteilt, die Arbeitszeiten ändern sich täglich, und Kunden wollen immer wissen, wer wann anwesend war. Diese Leitfäden sammeln die Lösungen, mit denen Reinigungsunternehmen dieses Problem lösen.',
      fr: 'Gérer les présences dans une entreprise de nettoyage n\'a rien à voir avec le pointage en bureau. Les équipes sont réparties sur plusieurs chantiers, les horaires changent chaque jour et les clients veulent toujours savoir qui était présent, quand et combien de temps. Ces guides rassemblent les solutions opérationnelles utilisées par les entreprises de nettoyage.',
      es: 'Gestionar las presencias en una empresa de limpieza no tiene nada que ver con fichar en la oficina. Los trabajadores están distribuidos en varios centros, los horarios cambian cada día y el cliente siempre quiere saber quién estuvo presente, cuándo y cuánto tiempo. Estas guías recogen las soluciones operativas usadas por las empresas de limpieza.',
      pt: 'Gerir as presenças numa empresa de limpeza não tem nada que ver com picar o ponto no escritório. Os trabalhadores estão distribuídos por vários locais, os horários mudam todos os dias e o cliente final quer sempre saber quem esteve presente, quando e durante quanto tempo. Estes guias reúnem as soluções operacionais usadas pelas empresas de limpeza.',
      nl: 'Aanwezigheid beheren in een schoonmaakbedrijf is iets anders dan inklokken op kantoor. De medewerkers zijn verdeeld over verschillende locaties, de tijden veranderen elke dag en de eindklant wil altijd weten wie er was, wanneer en hoe lang. Deze gidsen bundelen de operationele oplossingen die schoonmaakbedrijven gebruiken om dit probleem op te lossen.',
      da: 'Fremmøde i et rengøringsfirma er noget helt andet end at stemple ind på et kontor. Medarbejderne er fordelt på flere steder, arbejdstiderne ændrer sig fra dag til dag, og slutkunden vil altid vide, hvem der var der, hvornår og hvor længe. Disse guides samler de løsninger, rengøringsfirmaer bruger til at løse det problem.',
      sv: 'Att hantera närvaro i ett städföretag är något helt annat än att stämpla in på ett kontor. Medarbetarna är fördelade på flera platser, arbetstiderna ändras från dag till dag och slutkunden vill alltid veta vem som var där, när och hur länge. De här guiderna samlar de lösningar som städföretag använder för att lösa problemet.',
      nb: 'Oppmøte i en renholdsbedrift er noe helt annet enn å stemple inn på et kontor. De ansatte er fordelt på flere steder, arbeidstidene endrer seg fra dag til dag, og sluttkunden vil alltid vite hvem som var der, når og hvor lenge. Disse veiledningene samler løsningene renholdsbedrifter bruker for å løse det problemet.',
      ru: 'Учёт рабочего времени в клининговой компании существенно отличается от офисного. Сотрудники рассредоточены по нескольким объектам, расписание меняется каждый день, а клиенты всегда хотят знать, кто присутствовал, когда и сколько времени.',
      el: 'Η διαχείριση των παρουσιών σε μια εταιρεία καθαρισμού δεν έχει καμία σχέση με το χτύπημα κάρτας στο γραφείο. Οι εργαζόμενοι είναι διασκορπισμένοι σε διαφορετικούς χώρους εργασίας, τα ωράρια αλλάζουν κάθε μέρα και ο τελικός πελάτης θέλει πάντα να ξέρει ποιος ήταν παρών, πότε και για πόση ώρα. Οι οδηγοί αυτοί συγκεντρώνουν τις λύσεις που χρησιμοποιούν οι εταιρείες καθαρισμού για να λύσουν αυτό το πρόβλημα.',
    },
    sections: {
      it: [
        {
          h2: 'Il problema operativo che rallenta le imprese di pulizie',
          body: 'Chi gestisce un\'impresa di pulizie con più di 5 collaboratori conosce questi problemi: non sai se il collaboratore è arrivato alle 7:00 o alle 7:45, il cliente ti chiama per sapere se la squadra è stata presente ieri, e i fogli presenze non quadrano mai. Il problema non è la volontà delle persone, è che i sistemi tradizionali non funzionano quando le squadre cambiano cantiere ogni giorno.',
        },
        {
          h2: 'Come funziona la timbratura GPS per le imprese di pulizie',
          body: 'La timbratura GPS permette ai collaboratori di registrare entrata e uscita direttamente dallo smartphone, con la posizione registrata in quel momento, e solo in quel momento. Non richiede hardware fisso e funziona su qualsiasi cantiere. Il responsabile vede le timbrature appena arrivano e può esportare i report per il cliente a fine mese. GeoTapp TimeTracker aggiunge le foto di prova dei lavori completati e la comunicazione con il coordinatore dallo stesso telefono.',
          productLink: true,
        },
        {
          h2: 'Cosa controllare prima di scegliere un software per imprese di pulizie',
          body: 'Non tutti i software di gestione presenze sono adatti al lavoro su cantieri distribuiti. Prima di scegliere, verifica che supporti:',
          listItems: [
            'Timbratura da smartphone, senza hardware aggiuntivo',
            'Posizione registrata e controllata al momento della timbratura, mai in continuo',
            'Possibilità di allegare foto agli interventi',
            'Report esportabili per il cliente finale',
            'Comunicazione interna integrata tra collaboratori e ufficio',
          ],
        },
      ],
      ru: [
        {
          h2: 'Операционная проблема, которая тормозит клининговые компании',
          body: 'Любой, кто управляет клининговой компанией с более чем 5 сотрудниками, знает эти проблемы: вы не знаете, пришёл ли сотрудник в 7:00 или в 7:45, клиент звонит, чтобы узнать, была ли бригада вчера на объекте, а табели учёта времени никогда не сходятся. Дело не в добросовестности людей — традиционные системы просто не работают, когда бригады каждый день меняют объект.',
        },
        {
          h2: 'Как работает GPS-учёт времени для клининговых компаний',
          body: 'GPS-учёт времени позволяет сотрудникам отмечать приход и уход прямо со смартфона: позиция фиксируется именно в этот момент — и только в этот момент. Не требуется стационарное оборудование, система работает на любом объекте. Руководитель видит отметки сразу, как только они поступают, и может выгрузить отчёты для клиента в конце месяца. GeoTapp TimeTracker добавляет к этому фотоподтверждение выполненных работ и переписку с координатором с того же телефона.',
          productLink: true,
        },
        {
          h2: 'Что проверить перед выбором программы для клининговой компании',
          body: 'Не всякая программа учёта присутствия подходит для работы на рассредоточенных объектах. Перед выбором убедитесь, что она поддерживает:',
          listItems: [
            'Отметку со смартфона без дополнительного оборудования',
            'Позицию, которая фиксируется и проверяется только в момент отметки, а не непрерывно',
            'Возможность прикреплять фото к выполненным работам',
            'Отчёты, которые можно выгрузить для конечного клиента',
            'Встроенную переписку между сотрудниками и офисом',
          ],
        },
      ],
      el: [
        {
          h2: 'Το επιχειρησιακό πρόβλημα που επιβραδύνει τις εταιρείες καθαρισμού',
          body: 'Όποιος διευθύνει μια εταιρεία καθαρισμού με περισσότερους από 5 εργαζόμενους ξέρει αυτά τα προβλήματα: δεν ξέρεις αν ο εργαζόμενος έφτασε στις 7:00 ή στις 7:45, ο πελάτης σε παίρνει τηλέφωνο για να μάθει αν η ομάδα ήταν παρούσα χθες και τα φύλλα παρουσίας δεν ταιριάζουν ποτέ. Το πρόβλημα δεν είναι η θέληση των ανθρώπων, είναι ότι τα παραδοσιακά συστήματα δεν δουλεύουν όταν οι ομάδες αλλάζουν χώρο εργασίας κάθε μέρα.',
        },
        {
          h2: 'Πώς λειτουργεί το χτύπημα κάρτας με GPS για τις εταιρείες καθαρισμού',
          body: 'Το χτύπημα κάρτας με GPS επιτρέπει στους εργαζόμενους να καταγράφουν την άφιξη και την αποχώρηση απευθείας από το smartphone, με την τοποθεσία να καταγράφεται εκείνη τη στιγμή, και μόνο τότε. Δεν χρειάζεται σταθερός εξοπλισμός και λειτουργεί σε οποιονδήποτε χώρο εργασίας. Ο υπεύθυνος βλέπει τις καταγραφές μόλις φτάνουν και μπορεί να εξάγει τις αναφορές για τον πελάτη στο τέλος του μήνα. Το GeoTapp TimeTracker προσθέτει τις φωτογραφίες απόδειξης των ολοκληρωμένων εργασιών και την επικοινωνία με τον συντονιστή από το ίδιο κινητό.',
          productLink: true,
        },
        {
          h2: 'Τι να ελέγξεις πριν διαλέξεις λογισμικό για εταιρείες καθαρισμού',
          body: 'Δεν είναι όλα τα λογισμικά διαχείρισης παρουσιών κατάλληλα για εργασία σε διασκορπισμένους χώρους. Πριν διαλέξεις, έλεγξε ότι υποστηρίζει:',
          listItems: [
            'Χτύπημα κάρτας από smartphone, χωρίς πρόσθετο εξοπλισμό',
            'Τοποθεσία που καταγράφεται και ελέγχεται τη στιγμή του χτυπήματος κάρτας, ποτέ σε συνεχή βάση',
            'Δυνατότητα επισύναψης φωτογραφιών στις εργασίες',
            'Αναφορές που εξάγονται για τον τελικό πελάτη',
            'Ενσωματωμένη εσωτερική επικοινωνία ανάμεσα στους εργαζόμενους και το γραφείο',
          ],
        },
      ],
      en: [
        {
          h2: 'The operational problem that slows cleaning companies down',
          body: 'Anyone managing a cleaning company with more than 5 staff knows these problems: you don\'t know if someone arrived at 7:00 or 7:45, a client calls asking if the team was there yesterday, and your timesheets never add up. The issue isn\'t the staff, it\'s that traditional systems don\'t work when teams move between sites every day.',
        },
        {
          h2: 'How GPS time tracking works for cleaning companies',
          body: 'GPS time tracking lets staff clock in and out directly from their smartphone, with the position recorded at that moment, and only at that moment. No fixed hardware needed, it works on any site. Managers see clock-ins as they arrive and can export client reports at month end. GeoTapp TimeTracker adds proof photos of completed work and communication with the coordinator from the same phone.',
          productLink: true,
        },
        {
          h2: 'What to check before choosing software for your cleaning company',
          body: 'Not all attendance software is built for distributed site work. Before choosing, check that it supports:',
          listItems: [
            'Smartphone clock-in, no additional hardware required',
            'Position recorded and checked at clock-in, never continuously',
            'Photo attachments to completed jobs',
            'Exportable reports for end clients',
            'Built-in communication between staff and office',
          ],
        },
      ],
      de: [
        {
          h2: 'Das Problem im Alltag, das Reinigungsunternehmen ausbremst',
          body: 'Wer ein Reinigungsunternehmen mit mehr als 5 Mitarbeitenden führt, kennt das: Sie wissen nicht, ob jemand um 7:00 oder um 7:45 Uhr angekommen ist, ein Kunde ruft an und fragt, ob das Team gestern da war, und die Stundenzettel stimmen nie. Es liegt nicht am guten Willen der Leute, sondern daran, dass herkömmliche Systeme nicht funktionieren, wenn die Teams jeden Tag die Baustelle wechseln.',
        },
        {
          h2: 'So funktioniert die GPS-Zeiterfassung in Reinigungsunternehmen',
          body: 'Mit der GPS-Zeiterfassung melden sich die Mitarbeitenden direkt mit dem Smartphone an und ab, mit dem Standort in diesem Moment, und nur in diesem Moment. Es braucht keine feste Hardware, und sie funktioniert auf jeder Baustelle. Die Leitung sieht die Buchungen, sobald sie eintreffen, und kann am Monatsende die Berichte für den Kunden exportieren. GeoTapp TimeTracker ergänzt Nachweisfotos der erledigten Arbeiten und den Austausch mit der Koordination vom selben Telefon aus.',
          productLink: true,
        },
        {
          h2: 'Worauf Sie vor der Wahl einer Software für Ihr Reinigungsunternehmen achten sollten',
          body: 'Nicht jede Software zur Zeiterfassung ist für Arbeit an verteilten Einsatzorten gemacht. Prüfen Sie vor der Wahl, ob sie Folgendes kann:',
          listItems: [
            'Stempeln per Smartphone, ohne zusätzliche Hardware',
            'Standort bei der Buchung erfasst und geprüft, nie fortlaufend',
            'Fotos an erledigte Einsätze anhängen',
            'Exportierbare Berichte für den Endkunden',
            'Interne Kommunikation zwischen Mitarbeitenden und Büro',
          ],
        },
      ],
      da: [
        {
          h2: 'Det driftsmæssige problem, der bremser rengøringsfirmaerne',
          body: 'Den, der driver et rengøringsfirma med mere end 5 medarbejdere, kender problemerne: du ved ikke, om medarbejderen kom klokken 7.00 eller 7.45, kunden ringer for at høre, om holdet var der i går, og tidssedlerne stemmer aldrig. Problemet er ikke folks vilje, men at de traditionelle systemer ikke virker, når holdene skifter sted hver dag.',
        },
        {
          h2: 'Sådan fungerer stempling med GPS i rengøringsfirmaer',
          body: 'Stempling med GPS lader medarbejderne registrere ind- og udstempling direkte fra smartphonen, med positionen registreret i det øjeblik og kun i det øjeblik. Det kræver ingen fast hardware og virker på ethvert sted. Lederen ser stemplingerne, så snart de kommer ind, og kan eksportere rapporter til kunden ved månedens slutning. GeoTapp TimeTracker tilføjer bevisfotos af det udførte arbejde og kommunikation med koordinatoren fra den samme telefon.',
          productLink: true,
        },
        {
          h2: 'Hvad du skal tjekke, før du vælger software til dit rengøringsfirma',
          body: 'Ikke al software til fremmøde er lavet til arbejde på flere steder. Tjek, før du vælger, at den understøtter:',
          listItems: [
            'Stempling fra smartphonen, uden ekstra hardware',
            'Position registreret og kontrolleret ved stemplingen, aldrig løbende',
            'Mulighed for at vedlægge fotos til opgaverne',
            'Rapporter, der kan eksporteres til slutkunden',
            'Intern kommunikation mellem medarbejdere og kontor',
          ],
        },
      ],
      nb: [
        {
          h2: 'Det operative problemet som bremser renholdsbedriftene',
          body: 'Den som driver en renholdsbedrift med mer enn 5 ansatte, kjenner problemene: du vet ikke om den ansatte kom klokken 7.00 eller 7.45, kunden ringer for å høre om teamet var der i går, og timelistene stemmer aldri. Problemet er ikke folks vilje, men at de tradisjonelle systemene ikke fungerer når teamene bytter sted hver dag.',
        },
        {
          h2: 'Slik fungerer stempling med GPS i renholdsbedrifter',
          body: 'Stempling med GPS lar de ansatte registrere inn- og utstempling direkte fra smarttelefonen, med posisjonen registrert i det øyeblikket og bare i det øyeblikket. Det krever ingen fast maskinvare og fungerer på ethvert sted. Lederen ser stemplingene så snart de kommer inn, og kan eksportere rapporter til kunden ved månedens slutt. GeoTapp TimeTracker legger til bevisbilder av det utførte arbeidet og kommunikasjon med koordinatoren fra den samme telefonen.',
          productLink: true,
        },
        {
          h2: 'Hva du bør sjekke før du velger programvare for renholdsbedriften din',
          body: 'Ikke all programvare for oppmøte er laget for arbeid på flere steder. Sjekk før du velger at den støtter:',
          listItems: [
            'Stempling fra smarttelefonen, uten ekstra maskinvare',
            'Posisjon registrert og kontrollert ved stemplingen, aldri løpende',
            'Mulighet til å legge ved bilder til oppdragene',
            'Rapporter som kan eksporteres til sluttkunden',
            'Intern kommunikasjon mellom ansatte og kontor',
          ],
        },
      ],
      sv: [
        {
          h2: 'Det operativa problemet som bromsar städföretagen',
          body: 'Den som driver ett städföretag med fler än 5 medarbetare känner igen problemen: du vet inte om medarbetaren kom klockan 7.00 eller 7.45, kunden ringer för att fråga om teamet var på plats igår och närvarobladen stämmer aldrig. Problemet är inte människors vilja, utan att de traditionella systemen inte fungerar när teamen byter arbetsplats varje dag.',
        },
        {
          h2: 'Så fungerar stämpling med GPS i städföretag',
          body: 'Stämpling med GPS låter medarbetarna registrera in- och utstämpling direkt från smartphonen, med positionen registrerad i just det ögonblicket och bara då. Det kräver ingen fast hårdvara och fungerar på vilken arbetsplats som helst. Chefen ser stämplingarna så fort de kommer in och kan exportera rapporter till kunden i slutet av månaden. GeoTapp TimeTracker lägger till bevisfoton av det utförda arbetet och kommunikation med samordnaren från samma telefon.',
          productLink: true,
        },
        {
          h2: 'Vad du bör kontrollera innan du väljer programvara för ditt städföretag',
          body: 'Inte all programvara för närvaro är gjord för arbete på flera platser. Kontrollera innan du väljer att den stöder:',
          listItems: [
            'Stämpling från smartphonen, utan extra hårdvara',
            'Position som registreras och kontrolleras vid stämplingen, aldrig löpande',
            'Möjlighet att bifoga foton till uppdragen',
            'Rapporter som kan exporteras till slutkunden',
            'Intern kommunikation mellan medarbetare och kontor',
          ],
        },
      ],
      nl: [
        {
          h2: 'Het operationele probleem dat schoonmaakbedrijven vertraagt',
          body: 'Wie een schoonmaakbedrijf met meer dan 5 medewerkers beheert, kent deze problemen: u weet niet of de medewerker om 7:00 of om 7:45 is aangekomen, de klant belt u om te weten of de ploeg gisteren aanwezig was, en de presentielijsten kloppen nooit. Het probleem is niet de goede wil van de mensen, het is dat de traditionele systemen niet werken wanneer de ploegen elke dag van locatie wisselen.',
        },
        {
          h2: 'Hoe registratie met gps werkt voor schoonmaakbedrijven',
          body: 'Met registratie met gps leggen de medewerkers aankomst en vertrek rechtstreeks met hun smartphone vast, met de locatie die op dat moment wordt vastgelegd, en alleen op dat moment. Er is geen vaste hardware nodig en het werkt op elke locatie. De verantwoordelijke ziet de registraties zodra ze binnenkomen en kan aan het eind van de maand de rapporten voor de klant exporteren. GeoTapp TimeTracker voegt de bewijsfoto\'s van afgeronde werkzaamheden toe en de communicatie met de coördinator vanaf dezelfde telefoon.',
          productLink: true,
        },
        {
          h2: 'Waar u op moet letten voordat u software voor schoonmaakbedrijven kiest',
          body: 'Niet elke software voor aanwezigheidsbeheer is geschikt voor werk op verspreide locaties. Controleer voordat u kiest dat ze het volgende ondersteunt:',
          listItems: [
            'Registratie met de smartphone, zonder extra hardware',
            'Locatie die wordt vastgelegd en gecontroleerd op het moment van de registratie, nooit doorlopend',
            'Mogelijkheid om foto\'s bij de klussen te voegen',
            'Exporteerbare rapporten voor de eindklant',
            'Geïntegreerde interne communicatie tussen medewerkers en kantoor',
          ],
        },
      ],
      fr: [
        {
          h2: 'Le problème opérationnel qui ralentit les entreprises de nettoyage',
          body: 'Quiconque dirige une entreprise de nettoyage de plus de 5 personnes connaît ces problèmes : vous ne savez pas si l\'agent est arrivé à 7 h 00 ou à 7 h 45, le client vous appelle pour savoir si l\'équipe est venue hier, et les feuilles de présence ne tombent jamais juste. Le problème n\'est pas la bonne volonté des gens, c\'est que les systèmes traditionnels ne fonctionnent pas quand les équipes changent de site chaque jour.',
        },
        {
          h2: 'Comment fonctionne le pointage GPS pour les entreprises de nettoyage',
          body: 'Le pointage GPS permet aux agents d\'enregistrer leur arrivée et leur départ directement depuis leur smartphone, avec la position relevée à cet instant, et uniquement à cet instant. Il ne demande aucun matériel fixe et fonctionne sur n\'importe quel site. Le responsable voit les pointages dès qu\'ils arrivent et peut exporter les rapports pour le client en fin de mois. GeoTapp TimeTracker ajoute les photos de preuve des travaux terminés et la communication avec le coordinateur depuis le même téléphone.',
          productLink: true,
        },
        {
          h2: 'Ce qu\'il faut vérifier avant de choisir un logiciel pour entreprise de nettoyage',
          body: 'Tous les logiciels de gestion des présences ne conviennent pas au travail sur des sites dispersés. Avant de choisir, vérifiez qu\'il prend en charge :',
          listItems: [
            'Le pointage depuis un smartphone, sans matériel supplémentaire',
            'Une position relevée et contrôlée au moment du pointage, jamais en continu',
            'La possibilité de joindre des photos aux interventions',
            'Des rapports exportables pour le client final',
            'Une communication interne intégrée entre les agents et le bureau',
          ],
        },
      ],
      es: [
        {
          h2: 'El problema operativo que frena a las empresas de limpieza',
          body: 'Quien dirige una empresa de limpieza con más de 5 trabajadores conoce estos problemas: no sabes si la persona llegó a las 7:00 o a las 7:45, el cliente te llama para saber si el equipo estuvo ayer y las hojas de presencia nunca cuadran. El problema no es la voluntad de las personas, sino que los sistemas tradicionales no funcionan cuando los equipos cambian de centro cada día.',
        },
        {
          h2: 'Cómo funciona el fichaje con GPS en las empresas de limpieza',
          body: 'El fichaje con GPS permite a los trabajadores registrar la entrada y la salida directamente desde el smartphone, con la posición registrada en ese momento y solo en ese momento. No requiere hardware fijo y funciona en cualquier centro de trabajo. El responsable ve los fichajes en cuanto llegan y puede exportar los informes para el cliente a final de mes. GeoTapp TimeTracker añade las fotos de prueba de los trabajos terminados y la comunicación con el coordinador desde el mismo teléfono.',
          productLink: true,
        },
        {
          h2: 'Qué comprobar antes de elegir un software para empresas de limpieza',
          body: 'No todos los programas de control de presencia sirven para trabajar en centros dispersos. Antes de elegir, comprueba que admita:',
          listItems: [
            'Fichaje desde el smartphone, sin hardware adicional',
            'Una posición registrada y comprobada en el momento del fichaje, nunca de forma continua',
            'La posibilidad de adjuntar fotos a las intervenciones',
            'Informes exportables para el cliente final',
            'Comunicación interna integrada entre los trabajadores y la oficina',
          ],
        },
      ],
      pt: [
        {
          h2: 'O problema operativo que trava as empresas de limpeza',
          body: 'Quem gere uma empresa de limpeza com mais de 5 trabalhadores conhece estes problemas: não sabe se o trabalhador chegou às 7:00 ou às 7:45, o cliente liga para saber se a equipa esteve lá ontem e as folhas de presença nunca batem certo. O problema não é a vontade das pessoas, é que os sistemas tradicionais não funcionam quando as equipas mudam de local todos os dias.',
        },
        {
          h2: 'Como funciona a picagem GPS nas empresas de limpeza',
          body: 'A picagem GPS permite aos trabalhadores registar a entrada e a saída diretamente a partir do smartphone, com a posição registada nesse momento, e só nesse momento. Não exige equipamento fixo e funciona em qualquer local de trabalho. O responsável vê as picagens assim que chegam e pode exportar os relatórios para o cliente no fim do mês. O GeoTapp TimeTracker acrescenta as fotos de prova dos trabalhos concluídos e a comunicação com o coordenador a partir do mesmo telemóvel.',
          productLink: true,
        },
        {
          h2: 'O que verificar antes de escolher um programa para empresas de limpeza',
          body: 'Nem todos os programas de gestão de presenças servem para trabalhar em locais dispersos. Antes de escolher, verifique se suporta:',
          listItems: [
            'Picagem a partir do smartphone, sem equipamento adicional',
            'Uma posição registada e verificada no momento da picagem, nunca de forma contínua',
            'A possibilidade de anexar fotos às intervenções',
            'Relatórios exportáveis para o cliente final',
            'Comunicação interna integrada entre os trabalhadores e o escritório',
          ],
        },
      ],
    },
    product: {
      name: 'GeoTapp TimeTracker',
      slug: 'geotapp-timetracker',
      ctaLabel: CTA_LABELS,
    },
  },
  installatori: {
    categoryId: 65,
    labels: {
      it: { title: 'Gestione interventi per installatori e tecnici: guida - GeoTapp', description: 'Come gestire ordini di lavoro, tecnici sul campo e reportistica per aziende di installazione. Guide operative.', heading: 'Gestione interventi per installatori e tecnici' },
      en: { title: 'Field service management for installers: guides - GeoTapp', description: 'How to manage work orders, field technicians and reporting for installation and service companies.', heading: 'Field service management for installers' },
      de: { title: 'Außendienstmanagement für Installateure: Leitfäden - GeoTapp', description: 'Wie Sie Arbeitsaufträge, Techniker im Außendienst und Berichte für Installations- und Servicebetriebe verwalten. Praxisnahe Leitfäden.', heading: 'Außendienstmanagement für Installateure' },
      fr: { title: 'Gestion des interventions pour installateurs : guide - GeoTapp', description: 'Comment gérer les ordres de travail, les techniciens terrain et les rapports pour les entreprises d\'installation.', heading: 'Gestion des interventions pour installateurs' },
      es: { title: 'Gestión de intervenciones para instaladores: guía - GeoTapp', description: 'Cómo gestionar órdenes de trabajo, técnicos de campo y reportes para empresas de instalación.', heading: 'Gestión de intervenciones para instaladores' },
      pt: { title: 'Gestão de intervenções para instaladores: guia - GeoTapp', description: 'Como gerir ordens de trabalho, técnicos no terreno e relatórios para empresas de instalação. Guias operacionais.', heading: 'Gestão de intervenções para instaladores e técnicos' },
      nl: { title: 'Klusbeheer voor installateurs en monteurs: gids - GeoTapp', description: 'Hoe u werkbonnen, monteurs in het veld en rapportage beheert voor installatiebedrijven. Operationele gidsen.', heading: 'Klusbeheer voor installateurs en monteurs' },
      da: { title: 'Styring af opgaver for installatører og teknikere: guide - GeoTapp', description: 'Sådan styrer du arbejdsordrer, teknikere i felten og rapportering i installationsvirksomheder. Praktiske guides.', heading: 'Styring af opgaver for installatører og teknikere' },
      sv: { title: 'Uppdragshantering för installatörer och tekniker - GeoTapp', description: 'Så hanterar du arbetsorder, tekniker i fält och rapportering i installationsföretag. Praktiska guider.', heading: 'Uppdragshantering för installatörer och tekniker' },
      nb: { title: 'Styring av oppdrag for installatører og teknikere: veiledning - GeoTapp', description: 'Slik styrer du arbeidsordrer, teknikere i felten og rapportering i installasjonsbedrifter. Praktiske veiledninger.', heading: 'Styring av oppdrag for installatører og teknikere' },
      ru: { title: 'Ресурсы для монтажников - GeoTapp', description: 'Статьи и руководства для монтажников и выездных технических служб.', heading: 'Ресурсы для монтажников' },
      el: { title: 'Διαχείριση εργασιών για εγκαταστάτες και τεχνικούς: οδηγός - GeoTapp', description: 'Πώς να διαχειρίζεσαι εντολές εργασίας, τεχνικούς πεδίου και αναφορές για εταιρείες εγκαταστάσεων. Επιχειρησιακοί οδηγοί.', heading: 'Διαχείριση εργασιών για εγκαταστάτες και τεχνικούς' },
    },
    intro: {
      it: 'Coordinare tecnici sul campo significa sapere quale intervento è stato appena chiuso e cosa è rimasto in sospeso, senza rincorrere nessuno al telefono. Con telefonate e messaggi WhatsApp il quadro è sempre incompleto: gli aggiornamenti arrivano in ritardo, le priorità cambiano senza che l\'ufficio lo sappia e la documentazione per il cliente è sempre un problema. Questi articoli raccolgono le pratiche operative più efficaci per aziende con tecnici sul campo.',
      en: 'Coordinating field technicians means knowing which jobs have just been closed and what is still pending, without chasing anyone by phone. With phone calls and WhatsApp the picture is always incomplete: updates arrive late, priorities shift without the office knowing, and client documentation is always a last-minute scramble. These guides cover effective operational practices for field service companies.',
      de: 'Techniker im Außendienst zu koordinieren heißt zu wissen, welcher Einsatz gerade abgeschlossen wurde und was noch offen ist, ohne jemandem telefonisch nachzulaufen. Mit Anrufen und WhatsApp-Nachrichten bleibt das Bild immer unvollständig: Updates kommen zu spät, Prioritäten ändern sich, ohne dass das Büro es erfährt, und die Unterlagen für den Kunden sind immer ein Problem. Diese Leitfäden behandeln bewährte Abläufe für Außendienstbetriebe.',
      fr: 'Coordonner des techniciens de terrain, c\'est savoir quelle intervention vient d\'être clôturée et ce qui reste en suspens, sans courir après personne au téléphone. Avec les appels et WhatsApp, le tableau reste toujours incomplet : les mises à jour arrivent en retard, les priorités changent sans que le bureau le sache et la documentation pour le client est toujours un problème. Ces guides couvrent les bonnes pratiques opérationnelles pour les entreprises avec des techniciens de terrain.',
      es: 'Coordinar técnicos de campo es saber qué intervención se acaba de cerrar y qué sigue pendiente, sin ir detrás de nadie por teléfono. Con llamadas y mensajes de WhatsApp el panorama siempre es incompleto: las actualizaciones llegan tarde, las prioridades cambian sin que la oficina lo sepa y la documentación para el cliente siempre es un problema. Estas guías recogen las prácticas operativas más eficaces para empresas con técnicos de campo.',
      pt: 'Coordenar técnicos no terreno é saber que intervenção acabou de ser encerrada e o que continua pendente, sem andar atrás de ninguém ao telefone. Com telefonemas e mensagens de WhatsApp o quadro é sempre incompleto: as atualizações chegam tarde, as prioridades mudam sem que o escritório o saiba e a documentação para o cliente é sempre um problema. Estes guias reúnem as práticas operacionais mais eficazes para empresas com técnicos no terreno.',
      nl: 'Monteurs in het veld coördineren betekent weten welke klus net is afgesloten en wat er nog openstaat, zonder iemand telefonisch achterna te zitten. Met telefoontjes en WhatsApp-berichten is het beeld altijd onvolledig: de updates komen te laat, de prioriteiten veranderen zonder dat het kantoor het weet en de documentatie voor de klant is altijd een probleem. Deze artikelen bundelen de meest effectieve operationele werkwijzen voor bedrijven met monteurs in het veld.',
      da: 'At koordinere teknikere i felten betyder at vide, hvilken opgave der lige er afsluttet, og hvad der stadig mangler, uden at ringe efter nogen. Med telefonopkald og WhatsApp-beskeder er billedet altid ufuldstændigt: opdateringerne kommer for sent, prioriteterne ændrer sig uden at kontoret ved det, og dokumentationen til kunden er altid et problem. Disse artikler samler de mest effektive arbejdsgange for virksomheder med teknikere i felten.',
      sv: 'Att samordna tekniker i fält betyder att veta vilket uppdrag som just avslutats och vad som återstår, utan att ringa efter någon. Med telefonsamtal och WhatsApp-meddelanden blir bilden alltid ofullständig: uppdateringarna kommer för sent, prioriteringarna ändras utan att kontoret vet om det och dokumentationen till kunden är alltid ett problem. De här artiklarna samlar de mest effektiva arbetssätten för företag med tekniker i fält.',
      nb: 'Å koordinere teknikere i felten betyr å vite hvilket oppdrag som nettopp er avsluttet, og hva som fortsatt gjenstår, uten å ringe etter noen. Med telefonsamtaler og WhatsApp-meldinger er bildet alltid ufullstendig: oppdateringene kommer for sent, prioriteringene endrer seg uten at kontoret vet det, og dokumentasjonen til kunden er alltid et problem. Disse artiklene samler de mest effektive arbeidsmåtene for virksomheter med teknikere i felten.',
      ru: 'Координация выездных техников означает знать в каждый момент, кто где находится, какие заявки только что закрыты и что ещё в работе. Эти руководства охватывают эффективные операционные практики для компаний с выездным персоналом.',
      el: 'Ο συντονισμός τεχνικών πεδίου σημαίνει να ξέρεις ποια εργασία μόλις έκλεισε και τι έμεινε σε εκκρεμότητα, χωρίς να κυνηγάς κανέναν στο τηλέφωνο. Με τηλεφωνήματα και μηνύματα WhatsApp η εικόνα είναι πάντα ελλιπής: οι ενημερώσεις φτάνουν αργά, οι προτεραιότητες αλλάζουν χωρίς να το ξέρει το γραφείο και η τεκμηρίωση για τον πελάτη είναι πάντα πρόβλημα. Τα άρθρα αυτά συγκεντρώνουν τις πιο αποτελεσματικές επιχειρησιακές πρακτικές για εταιρείες με τεχνικούς πεδίου.',
    },
    sections: {
      it: [
        {
          h2: 'Il problema di coordinamento nelle aziende con tecnici sul campo',
          body: 'Quando un tecnico chiude un intervento e l\'ufficio lo scopre solo a fine giornata, non sa se mandare rinforzi o chiudere la pratica. Quando la documentazione è cartacea o via messaggio, ricostruire lo storico di un cliente richiede ore, e il coordinamento telefonico si mangia una parte della giornata che si potrebbe recuperare.',
        },
        {
          h2: 'Come gestire ordini di lavoro e interventi senza telefonate',
          body: 'Un sistema di gestione interventi digitale permette di assegnare ordini di lavoro direttamente allo smartphone del tecnico, con priorità, istruzioni e storico del cliente già inclusi. Il tecnico lavora con l\'app GeoTapp TimeTracker: timbra, scatta le foto di prova e scrive le note, e il report si compone da solo. Dall\'ufficio, GeoTapp Flow assegna gli interventi, riceve le timbrature appena arrivano e manda al cliente il report sigillato.',
          productLink: true,
        },
        {
          h2: 'Cosa deve poter fare un software per installatori e tecnici sul campo',
          body: 'Prima di scegliere uno strumento di gestione per il tuo team di tecnici, verifica che supporti:',
          listItems: [
            'Assegnazione e modifica degli interventi da remoto',
            'Posizione registrata solo alle timbrature, mai in continuo',
            'Foto di prova collegate all\'intervento',
            'Reportistica automatica per ogni intervento chiuso',
            'Storico completo degli interventi per cliente',
          ],
        },
      ],
      ru: [
        {
          h2: 'Проблема координации в компаниях с выездными техниками',
          body: 'Когда техник закрывает заявку, а офис узнаёт об этом только к концу дня, непонятно — отправлять подкрепление или закрывать дело. Когда документация ведётся на бумаге или в переписке, восстановление истории клиента занимает часы, а координация по телефону съедает часть дня, которую можно было бы вернуть.',
        },
        {
          h2: 'Как управлять заявками и выездами без звонков',
          body: 'Цифровая система управления заявками позволяет назначать заказы на работу прямо на смартфон техника, с приоритетом, инструкциями и историей клиента. Техник работает в приложении GeoTapp TimeTracker: отмечается, делает фото подтверждения и пишет заметки, а отчёт формируется сам. В офисе GeoTapp Flow назначает заявки, получает отметки сразу по мере поступления и отправляет клиенту запечатанный отчёт.',
          productLink: true,
        },
        {
          h2: 'Что должна уметь программа для монтажников и выездных техников',
          body: 'Перед выбором инструмента управления для вашей команды техников убедитесь, что он поддерживает:',
          listItems: [
            'Удалённое назначение и изменение заявок',
            'Позицию, которая фиксируется только при отметках, а не непрерывно',
            'Фото подтверждения, привязанные к заявке',
            'Автоматический отчёт по каждой закрытой заявке',
            'Полную историю заявок по каждому клиенту',
          ],
        },
      ],
      el: [
        {
          h2: 'Το πρόβλημα συντονισμού στις εταιρείες με τεχνικούς πεδίου',
          body: 'Όταν ένας τεχνικός κλείνει μια εργασία και το γραφείο το μαθαίνει μόνο στο τέλος της ημέρας, δεν ξέρει αν πρέπει να στείλει ενίσχυση ή να κλείσει την υπόθεση. Όταν η τεκμηρίωση είναι σε χαρτί ή σε μηνύματα, η ανασύνθεση του ιστορικού ενός πελάτη παίρνει ώρες και ο τηλεφωνικός συντονισμός τρώει ένα κομμάτι της ημέρας που θα μπορούσε να ανακτηθεί.',
        },
        {
          h2: 'Πώς να διαχειρίζεσαι εντολές εργασίας και παρεμβάσεις χωρίς τηλεφωνήματα',
          body: 'Ένα ψηφιακό σύστημα διαχείρισης εργασιών σου επιτρέπει να αναθέτεις εντολές εργασίας απευθείας στο smartphone του τεχνικού, με προτεραιότητα, οδηγίες και ιστορικό του πελάτη ήδη συμπεριλαμβανόμενα. Ο τεχνικός δουλεύει με την εφαρμογή GeoTapp TimeTracker: καταγράφει την Έναρξη εργασίας, τραβάει τις φωτογραφίες απόδειξης και γράφει τις σημειώσεις, και η αναφορά συντάσσεται μόνη της. Από το γραφείο, το GeoTapp Flow αναθέτει τις εργασίες, λαμβάνει τις καταγραφές μόλις φτάνουν και στέλνει στον πελάτη τη σφραγισμένη αναφορά.',
          productLink: true,
        },
        {
          h2: 'Τι πρέπει να μπορεί να κάνει ένα λογισμικό για εγκαταστάτες και τεχνικούς πεδίου',
          body: 'Πριν διαλέξεις ένα εργαλείο διαχείρισης για την ομάδα των τεχνικών σου, έλεγξε ότι υποστηρίζει:',
          listItems: [
            'Απομακρυσμένη ανάθεση και τροποποίηση των εργασιών',
            'Τοποθεσία που καταγράφεται μόνο στα χτυπήματα κάρτας, ποτέ σε συνεχή βάση',
            'Φωτογραφίες απόδειξης συνδεδεμένες με την εργασία',
            'Αυτόματη αναφορά για κάθε εργασία που κλείνει',
            'Πλήρες ιστορικό των εργασιών ανά πελάτη',
          ],
        },
      ],
      en: [
        {
          h2: 'The coordination problem for field service companies',
          body: 'When a technician closes a job and the office only finds out at the end of the day, it does not know whether to send backup or close the file. When documentation is on paper or via text messages, reconstructing a client\'s history takes hours, and phone coordination eats into a part of the day that could be recovered.',
        },
        {
          h2: 'How to manage work orders and field jobs without phone calls',
          body: 'A digital job management system lets you assign work orders directly to the technician\'s smartphone, complete with priority, instructions, and client history. The technician works with the GeoTapp TimeTracker app: clocks in, takes proof photos and writes notes, and the report builds itself. From the office, GeoTapp Flow assigns jobs, receives the clock-ins as they arrive and sends the client the sealed report.',
          productLink: true,
        },
        {
          h2: 'What field service management software must support',
          body: 'Before choosing a management tool for your field team, check that it supports:',
          listItems: [
            'Remote job assignment and changes',
            'Position recorded only at clock-in, never continuously',
            'Proof photos linked to the job',
            'Automatic report generation per closed job',
            'Complete job history per client',
          ],
        },
      ],
      de: [
        {
          h2: 'Das Koordinationsproblem in Unternehmen mit Technikern im Außendienst',
          body: 'Wenn ein Techniker einen Einsatz abschließt und das Büro es erst am Ende des Tages erfährt, weiß es nicht, ob es Verstärkung schicken oder den Vorgang schließen soll. Wenn die Unterlagen auf Papier oder per Nachricht kommen, dauert es Stunden, die Geschichte eines Kunden zu rekonstruieren, und die Abstimmung per Telefon frisst einen Teil des Tages, den man zurückgewinnen könnte.',
        },
        {
          h2: 'So verwalten Sie Aufträge und Einsätze ohne Telefonate',
          body: 'Ein digitales System für die Einsatzverwaltung weist Aufträge direkt dem Smartphone des Technikers zu, mit Priorität, Anweisungen und Kundenhistorie. Der Techniker arbeitet mit der App GeoTapp TimeTracker: Er stempelt, macht die Nachweisfotos und schreibt Notizen, und der Bericht entsteht von selbst. Im Büro weist GeoTapp Flow die Einsätze zu, empfängt die Buchungen, sobald sie eintreffen, und schickt dem Kunden den versiegelten Bericht.',
          productLink: true,
        },
        {
          h2: 'Was eine Software für Installateure und Techniker im Außendienst können muss',
          body: 'Bevor Sie ein Verwaltungswerkzeug für Ihr Technikerteam wählen, prüfen Sie, ob es Folgendes kann:',
          listItems: [
            'Einsätze aus der Ferne zuweisen und ändern',
            'Standort nur bei den Buchungen erfasst, nie fortlaufend',
            'Nachweisfotos, dem Einsatz zugeordnet',
            'Automatischer Bericht für jeden abgeschlossenen Einsatz',
            'Vollständige Einsatzhistorie pro Kunde',
          ],
        },
      ],
      da: [
        {
          h2: 'Koordineringsproblemet i virksomheder med teknikere i felten',
          body: 'Når en tekniker afslutter en opgave, og kontoret først opdager det ved dagens slutning, ved det ikke, om der skal sendes forstærkning, eller sagen kan lukkes. Når dokumentationen er på papir eller i beskeder, tager det timer at genskabe en kundes historik, og koordineringen over telefon æder en del af dagen, som kunne vindes tilbage.',
        },
        {
          h2: 'Sådan styrer du arbejdsordrer og opgaver uden telefonopkald',
          body: 'Et digitalt system til opgavestyring lader dig tildele arbejdsordrer direkte til teknikerens smartphone, med prioritet, instrukser og kundens historik allerede med. Teknikeren arbejder med appen GeoTapp TimeTracker: stempler, tager bevisfotos og skriver noter, og rapporten samler sig selv. Fra kontoret tildeler GeoTapp Flow opgaverne, modtager stemplingerne, så snart de kommer ind, og sender kunden den forseglede rapport.',
          productLink: true,
        },
        {
          h2: 'Hvad software til installatører og teknikere i felten skal kunne',
          body: 'Tjek, før du vælger et værktøj til dit teknikerteam, at det understøtter:',
          listItems: [
            'Tildeling og ændring af opgaver på afstand',
            'Position registreret kun ved stemplingerne, aldrig løbende',
            'Bevisfotos knyttet til opgaven',
            'Automatisk rapportering for hver afsluttet opgave',
            'Fuld historik over opgaverne pr. kunde',
          ],
        },
      ],
      nb: [
        {
          h2: 'Koordineringsproblemet i virksomheter med teknikere i felten',
          body: 'Når en tekniker avslutter et oppdrag, og kontoret først oppdager det ved dagens slutt, vet det ikke om det skal sendes forsterkninger, eller om saken kan lukkes. Når dokumentasjonen ligger på papir eller i meldinger, tar det timer å rekonstruere en kundes historikk, og koordineringen over telefon tar en del av dagen som kunne vært vunnet tilbake.',
        },
        {
          h2: 'Slik styrer du arbeidsordrer og oppdrag uten telefonsamtaler',
          body: 'Et digitalt system for oppdragsstyring lar deg tildele arbeidsordrer direkte til teknikerens smarttelefon, med prioritet, instrukser og kundens historikk allerede med. Teknikeren jobber med appen GeoTapp TimeTracker: stempler, tar bevisbilder og skriver notater, og rapporten settes sammen av seg selv. Fra kontoret tildeler GeoTapp Flow oppdragene, mottar stemplingene så snart de kommer inn, og sender kunden den forseglede rapporten.',
          productLink: true,
        },
        {
          h2: 'Hva programvare for installatører og teknikere i felten må kunne',
          body: 'Sjekk før du velger et verktøy for teknikerteamet ditt at det støtter:',
          listItems: [
            'Tildeling og endring av oppdrag på avstand',
            'Posisjon registrert bare ved stemplingene, aldri løpende',
            'Bevisbilder knyttet til oppdraget',
            'Automatisk rapportering for hvert avsluttet oppdrag',
            'Full historikk over oppdragene per kunde',
          ],
        },
      ],
      sv: [
        {
          h2: 'Samordningsproblemet i företag med tekniker i fält',
          body: 'När en tekniker avslutar ett uppdrag och kontoret upptäcker det först i slutet av dagen vet kontoret inte om förstärkning ska skickas eller om ärendet kan stängas. När dokumentationen finns på papper eller i meddelanden tar det timmar att rekonstruera en kunds historik, och samordningen per telefon äter upp en del av dagen som kunde ha vunnits tillbaka.',
        },
        {
          h2: 'Så hanterar du arbetsorder och uppdrag utan telefonsamtal',
          body: 'Ett digitalt system för uppdragshantering låter dig tilldela arbetsorder direkt till teknikerns smartphone, med prioritet, instruktioner och kundens historik redan med. Teknikern arbetar med appen GeoTapp TimeTracker: stämplar, tar bevisfoton och skriver anteckningar, och rapporten sammanställs av sig själv. Från kontoret tilldelar GeoTapp Flow uppdragen, tar emot stämplingarna så fort de kommer in och skickar kunden den förseglade rapporten.',
          productLink: true,
        },
        {
          h2: 'Vad programvara för installatörer och tekniker i fält bör klara',
          body: 'Kontrollera innan du väljer ett verktyg för ditt teknikerteam att det stöder:',
          listItems: [
            'Tilldelning och ändring av uppdrag på distans',
            'Position som registreras bara vid stämplingarna, aldrig löpande',
            'Bevisfoton kopplade till uppdraget',
            'Automatisk rapportering för varje avslutat uppdrag',
            'Fullständig historik över uppdragen per kund',
          ],
        },
      ],
      nl: [
        {
          h2: 'Het coördinatieprobleem bij bedrijven met monteurs in het veld',
          body: 'Wanneer een monteur een klus afsluit en het kantoor dat pas aan het eind van de dag ontdekt, weet het niet of er versterking moet komen of het dossier kan worden gesloten. Wanneer de documentatie op papier of per bericht gaat, kost het uren om de historie van een klant te reconstrueren, en de telefonische coördinatie vreet een deel van de dag op dat terug te winnen is.',
        },
        {
          h2: 'Hoe u opdrachten en klussen beheert zonder telefoontjes',
          body: 'Met een digitaal systeem voor klusbeheer kunt u opdrachten rechtstreeks aan de smartphone van de monteur toewijzen, met prioriteit, instructies en historie van de klant er al bij. De monteur werkt met de GeoTapp TimeTracker-app: hij registreert, maakt de bewijsfoto\'s en schrijft de notities, en het rapport stelt zichzelf samen. Vanaf kantoor wijst GeoTapp Flow de klussen toe, ontvangt de registraties zodra ze binnenkomen en stuurt de klant het verzegelde rapport.',
          productLink: true,
        },
        {
          h2: 'Wat software voor installateurs en monteurs in het veld moet kunnen',
          body: 'Controleer voordat u een beheerhulpmiddel voor uw team van monteurs kiest dat het het volgende ondersteunt:',
          listItems: [
            'Klussen op afstand toewijzen en wijzigen',
            'Locatie alleen bij de registraties, nooit doorlopend',
            'Bewijsfoto\'s gekoppeld aan de klus',
            'Automatische rapportage voor elke afgesloten klus',
            'Volledige historie van de klussen per klant',
          ],
        },
      ],
      fr: [
        {
          h2: 'Le problème de coordination dans les entreprises avec des techniciens sur le terrain',
          body: 'Quand un technicien clôt une intervention et que le bureau ne l\'apprend qu\'en fin de journée, il ne sait pas s\'il faut envoyer du renfort ou clôturer le dossier. Quand la documentation est sur papier ou par message, reconstituer l\'historique d\'un client prend des heures, et la coordination par téléphone mange une partie de la journée qu\'on pourrait récupérer.',
        },
        {
          h2: 'Comment gérer les ordres de travail et les interventions sans appels',
          body: 'Un système numérique de gestion des interventions permet d\'assigner les ordres de travail directement au smartphone du technicien, avec priorité, consignes et historique du client déjà inclus. Le technicien travaille avec l\'app GeoTapp TimeTracker : il pointe, prend les photos de preuve et écrit ses notes, et le rapport se compose tout seul. Depuis le bureau, GeoTapp Flow assigne les interventions, reçoit les pointages dès qu\'ils arrivent et envoie au client le rapport scellé.',
          productLink: true,
        },
        {
          h2: 'Ce que doit savoir faire un logiciel pour installateurs et techniciens de terrain',
          body: 'Avant de choisir un outil de gestion pour votre équipe de techniciens, vérifiez qu\'il prend en charge :',
          listItems: [
            'L\'assignation et la modification des interventions à distance',
            'Une position enregistrée uniquement aux pointages, jamais en continu',
            'Des photos de preuve liées à l\'intervention',
            'Un rapport automatique pour chaque intervention clôturée',
            'L\'historique complet des interventions par client',
          ],
        },
      ],
      es: [
        {
          h2: 'El problema de coordinación en las empresas con técnicos de campo',
          body: 'Cuando un técnico cierra una intervención y la oficina se entera solo al final del día, no sabe si enviar refuerzos o cerrar el expediente. Cuando la documentación es en papel o por mensaje, reconstruir el historial de un cliente lleva horas, y la coordinación por teléfono se come una parte de la jornada que se podría recuperar.',
        },
        {
          h2: 'Cómo gestionar órdenes de trabajo e intervenciones sin llamadas',
          body: 'Un sistema digital de gestión de intervenciones permite asignar órdenes de trabajo directamente al smartphone del técnico, con prioridad, instrucciones e historial del cliente ya incluidos. El técnico trabaja con la app GeoTapp TimeTracker: ficha, hace las fotos de prueba y escribe las notas, y el informe se compone solo. Desde la oficina, GeoTapp Flow asigna las intervenciones, recibe los fichajes en cuanto llegan y envía al cliente el informe sellado.',
          productLink: true,
        },
        {
          h2: 'Qué debe saber hacer un software para instaladores y técnicos de campo',
          body: 'Antes de elegir una herramienta de gestión para tu equipo de técnicos, comprueba que admita:',
          listItems: [
            'La asignación y la modificación de las intervenciones a distancia',
            'Una posición registrada solo en los fichajes, nunca de forma continua',
            'Fotos de prueba vinculadas a la intervención',
            'Un informe automático por cada intervención cerrada',
            'El historial completo de intervenciones por cliente',
          ],
        },
      ],
      pt: [
        {
          h2: 'O problema de coordenação nas empresas com técnicos no terreno',
          body: 'Quando um técnico encerra uma intervenção e o escritório só o descobre no fim do dia, não sabe se deve enviar reforços ou fechar o processo. Quando a documentação é em papel ou por mensagem, reconstruir o histórico de um cliente demora horas, e a coordenação por telefone consome uma parte do dia que se poderia recuperar.',
        },
        {
          h2: 'Como gerir ordens de trabalho e intervenções sem telefonemas',
          body: 'Um sistema digital de gestão de intervenções permite atribuir ordens de trabalho diretamente ao smartphone do técnico, com prioridade, instruções e histórico do cliente já incluídos. O técnico trabalha com a app GeoTapp TimeTracker: pica o ponto, tira as fotos de prova e escreve as notas, e o relatório compõe-se sozinho. A partir do escritório, o GeoTapp Flow atribui as intervenções, recebe as picagens assim que chegam e envia ao cliente o relatório selado.',
          productLink: true,
        },
        {
          h2: 'O que deve saber fazer um programa para instaladores e técnicos no terreno',
          body: 'Antes de escolher uma ferramenta de gestão para a sua equipa de técnicos, verifique se suporta:',
          listItems: [
            'A atribuição e a alteração das intervenções à distância',
            'Uma posição registada só nas picagens, nunca de forma contínua',
            'Fotos de prova ligadas à intervenção',
            'Um relatório automático por cada intervenção encerrada',
            'O histórico completo de intervenções por cliente',
          ],
        },
      ],
    },
    product: {
      name: 'GeoTapp Flow',
      slug: 'geotapp-flow',
      ctaLabel: CTA_LABELS,
    },
  },
  sicurezza: {
    categoryId: 9,
    labels: {
      it: { title: 'Gestione presenze e documentazione per servizi di sicurezza - GeoTapp', description: 'Come documentare presenze, controlli e anomalie nei servizi di sicurezza, con la posizione solo alle timbrature.', heading: 'Gestione presenze e documentazione nei servizi di sicurezza' },
      en: { title: 'Attendance and documentation for security services - GeoTapp', description: 'How to document attendance, checks and incidents in security services, with position recorded only at clock-in.', heading: 'Attendance and documentation in security services' },
      de: { title: 'Anwesenheit und Dokumentation für Sicherheitsdienste - GeoTapp', description: 'Wie Sie Anwesenheit, Kontrollen und Vorfälle in Sicherheitsdiensten dokumentieren, mit der Position nur bei den Stempelungen.', heading: 'Anwesenheit und Dokumentation bei Sicherheitsdiensten' },
      fr: { title: 'Présences et documentation pour les services de sécurité - GeoTapp', description: 'Comment documenter présences, contrôles et incidents dans les services de sécurité, avec la position enregistrée uniquement aux pointages.', heading: 'Présences et documentation dans les services de sécurité' },
      es: { title: 'Presencias y documentación en seguridad privada - GeoTapp', description: 'Cómo documentar presencias, controles e incidencias en servicios de seguridad, con la posición registrada solo al fichar.', heading: 'Presencias y documentación en los servicios de seguridad' },
      pt: { title: 'Presenças e documentação em serviços de segurança - GeoTapp', description: 'Como documentar presenças, controlos e anomalias em serviços de segurança, com a posição registada só nas picagens.', heading: 'Presenças e documentação nos serviços de segurança' },
      nl: { title: 'Aanwezigheid en documentatie voor beveiligingsdiensten - GeoTapp', description: 'Hoe u aanwezigheid, controles en afwijkingen bij beveiligingsdiensten documenteert, met de locatie alleen bij de registraties.', heading: 'Aanwezigheidsbeheer en documentatie bij beveiligingsdiensten' },
      da: { title: 'Fremmøde og dokumentation for vagttjenester - GeoTapp', description: 'Sådan dokumenterer du fremmøde, kontroller og afvigelser i vagttjenester, med positionen kun ved stemplingerne.', heading: 'Fremmøde og dokumentation i vagttjenester' },
      sv: { title: 'Närvaro och dokumentation i bevakning - GeoTapp', description: 'Så dokumenterar du närvaro, kontroller och avvikelser i bevakningstjänster, med positionen bara vid stämplingarna.', heading: 'Närvaro och dokumentation i bevakningstjänster' },
      nb: { title: 'Oppmøte og dokumentasjon for vektertjenester - GeoTapp', description: 'Slik dokumenterer du oppmøte, kontroller og avvik i vektertjenester, med posisjonen bare ved stemplingene.', heading: 'Oppmøte og dokumentasjon i vektertjenester' },
      ru: { title: 'Ресурсы для служб безопасности - GeoTapp', description: 'Статьи и руководства для охранных предприятий и служб наблюдения.', heading: 'Ресурсы для служб безопасности' },
      el: { title: 'Διαχείριση παρουσιών και τεκμηρίωση για υπηρεσίες ασφαλείας - GeoTapp', description: 'Πώς να τεκμηριώνεις παρουσίες, ελέγχους και ανωμαλίες στις υπηρεσίες ασφαλείας, με την τοποθεσία μόνο στα χτυπήματα κάρτας.', heading: 'Διαχείριση παρουσιών και τεκμηρίωση στις υπηρεσίες ασφαλείας' },
    },
    intro: {
      it: 'Nelle aziende di sicurezza ogni turno e ogni controllo vanno documentati, e ogni anomalia va segnalata subito. Con telefonate e report cartacei, la centrale operativa ha sempre un quadro parziale e in ritardo. Questi articoli affrontano i temi operativi più rilevanti per responsabili di servizi di sicurezza.',
      en: 'In security companies every shift and every check must be documented, and every incident must be reported straight away. With phone calls and paper reports, the control room always has a partial and delayed picture. These guides cover the most relevant operational topics for security service managers.',
      de: 'In Sicherheitsunternehmen müssen jede Schicht und jede Kontrolle dokumentiert und jede Auffälligkeit sofort gemeldet werden. Mit Anrufen und Berichten auf Papier hat die Einsatzzentrale immer ein unvollständiges und verspätetes Bild. Diese Leitfäden behandeln die wichtigsten operativen Themen für Leiter von Sicherheitsdiensten.',
      fr: 'Dans les entreprises de sécurité, chaque vacation et chaque contrôle doivent être documentés, et chaque anomalie signalée tout de suite. Avec des appels et des rapports sur papier, la centrale a toujours une vision partielle et tardive. Ces guides couvrent les thèmes opérationnels essentiels pour les responsables de services de sécurité.',
      es: 'En las empresas de seguridad cada turno y cada control deben documentarse, y cada incidencia debe comunicarse enseguida. Con llamadas e informes en papel, la central siempre tiene un panorama parcial y tardío. Estas guías abordan los temas operativos más relevantes para responsables de servicios de seguridad.',
      pt: 'Nas empresas de segurança cada turno e cada controlo têm de ser documentados, e cada anomalia tem de ser comunicada logo. Com telefonemas e relatórios em papel, a central tem sempre um quadro parcial e tardio. Estes guias abordam os temas operacionais mais relevantes para responsáveis de serviços de segurança.',
      nl: 'Bij beveiligingsbedrijven moeten elke dienst en elke controle worden gedocumenteerd, en elke afwijking moet meteen worden gemeld. Met telefoontjes en papieren rapporten heeft de meldkamer altijd een onvolledig en vertraagd beeld. Deze artikelen behandelen de meest relevante operationele onderwerpen voor verantwoordelijken van beveiligingsdiensten.',
      da: 'I vagtselskaber skal hver vagt og hver kontrol dokumenteres, og enhver afvigelse skal meldes med det samme. Med telefonopkald og rapporter på papir har vagtcentralen altid et ufuldstændigt og forsinket billede. Disse artikler tager de mest relevante driftsemner op for ledere af vagttjenester.',
      sv: 'I bevakningsföretag måste varje pass och varje kontroll dokumenteras, och varje avvikelse måste rapporteras direkt. Med telefonsamtal och rapporter på papper har larmcentralen alltid en ofullständig och försenad bild. De här artiklarna tar upp de mest relevanta driftfrågorna för chefer inom bevakningstjänster.',
      nb: 'I vekterselskaper skal hver vakt og hver kontroll dokumenteres, og ethvert avvik skal meldes med en gang. Med telefonsamtaler og rapporter på papir har vaktsentralen alltid et ufullstendig og forsinket bilde. Disse artiklene tar opp de mest relevante driftstemaene for ledere av vektertjenester.',
      ru: 'В охранных предприятиях каждый обход должен быть задокументирован, каждый сотрудник должен быть отслеживаемым, а каждый инцидент должен быть зафиксирован немедленно. Эти руководства охватывают наиболее актуальные операционные темы для руководителей охранных служб.',
      el: 'Στις εταιρείες ασφαλείας κάθε βάρδια και κάθε έλεγχος πρέπει να τεκμηριώνονται και κάθε ανωμαλία πρέπει να αναφέρεται αμέσως. Με τηλεφωνήματα και χάρτινες αναφορές, το κέντρο επιχειρήσεων έχει πάντα μια μερική εικόνα και με καθυστέρηση. Τα άρθρα αυτά καλύπτουν τα πιο σημαντικά επιχειρησιακά θέματα για υπευθύνους υπηρεσιών ασφαλείας.',
    },
    sections: {
      it: [
        {
          h2: 'Le sfide operative dei servizi di sicurezza e vigilanza',
          body: 'Senza un sistema digitale, la centrale non sa se un agente ha preso servizio al posto giusto, se un controllo è stato fatto o se c\'è stata un\'anomalia, finché qualcuno non telefona. Il cliente finale non ha prove concrete del servizio, e in caso di contestazione non c\'è nulla da mostrare. Per un\'azienda di sicurezza, poter documentare il servizio fa parte del servizio stesso.',
        },
        {
          h2: 'Come si documenta il servizio senza sorvegliare gli agenti',
          body: 'Gli agenti timbrano presa e fine servizio dallo smartphone e, ai punti di controllo, scattano la foto di prova: ogni gesto registra ora e posizione, e fra un gesto e l\'altro non si registra nulla in automatico. La centrale vede le timbrature appena arrivano e riceve le segnalazioni con foto. GeoTapp TimeTracker è progettato per questo: presenze con la posizione alla timbratura, foto dei controlli e messaggi con la centrale.',
          productLink: true,
        },
        {
          h2: 'Cosa deve garantire il software per servizi di sicurezza',
          body: 'Nella scelta di uno strumento per la gestione operativa dei servizi di sicurezza, verifica che supporti:',
          listItems: [
            'Presa e fine servizio con posizione e ora registrate',
            'Foto di prova con ora e posizione ai punti di controllo',
            'Segnalazione anomalie con foto e geolocalizzazione',
            'Reportistica sigillata esportabile per il cliente finale',
            'Avviso se un turno resta aperto',
          ],
        },
      ],
      ru: [
        {
          h2: 'Операционные вызовы охранных и наблюдательных служб',
          body: 'Без цифровой системы диспетчерская не знает, заступил ли охранник на пост вовремя, выполнен ли обход или произошло ли происшествие, — пока кто-то не позвонит. У конечного клиента нет конкретного подтверждения услуги, а в случае спора показать нечего. Для охранного предприятия возможность задокументировать услугу — часть самой услуги.',
        },
        {
          h2: 'Как документировать услугу, не устанавливая слежку за охранниками',
          body: 'Охранники отмечают начало и конец смены со смартфона и на контрольных точках делают фото подтверждения: каждое действие фиксирует время и позицию, а между действиями ничего не записывается автоматически. Диспетчерская видит отметки сразу по мере поступления и получает сообщения с фото. GeoTapp TimeTracker создан именно для этого: присутствие с позицией при отметке, фото обходов и переписка с диспетчерской.',
          productLink: true,
        },
        {
          h2: 'Что должна гарантировать программа для охранных служб',
          body: 'При выборе инструмента для операционного управления охранными службами убедитесь, что он поддерживает:',
          listItems: [
            'Начало и конец смены с зафиксированными позицией и временем',
            'Фото подтверждения с временем и позицией на контрольных точках',
            'Сообщение о происшествиях с фото и позицией в этот момент',
            'Запечатанные отчёты, которые можно выгрузить для конечного клиента',
            'Уведомление, если смена остаётся незакрытой',
          ],
        },
      ],
      el: [
        {
          h2: 'Οι καθημερινές προκλήσεις των υπηρεσιών ασφαλείας και φύλαξης',
          body: 'Χωρίς ψηφιακό σύστημα, το κέντρο δεν ξέρει αν ένας φύλακας ανέλαβε υπηρεσία στο σωστό σημείο, αν έγινε ένας έλεγχος ή αν υπήρξε κάποια ανωμαλία, μέχρι να τηλεφωνήσει κάποιος. Ο τελικός πελάτης δεν έχει χειροπιαστές αποδείξεις της υπηρεσίας και σε περίπτωση αμφισβήτησης δεν υπάρχει τίποτα να δείξεις. Για μια εταιρεία ασφαλείας, η δυνατότητα να τεκμηριώνει την υπηρεσία είναι μέρος της ίδιας της υπηρεσίας.',
        },
        {
          h2: 'Πώς τεκμηριώνεται η υπηρεσία χωρίς να παρακολουθείς τους φύλακες',
          body: 'Οι φύλακες καταγράφουν έναρξη και λήξη υπηρεσίας από το smartphone και, στα σημεία ελέγχου, τραβούν τη φωτογραφία απόδειξης: κάθε ενέργεια καταγράφει ώρα και τοποθεσία και ανάμεσα στη μία ενέργεια και την άλλη δεν καταγράφεται τίποτα αυτόματα. Το κέντρο βλέπει τις καταγραφές μόλις φτάνουν και λαμβάνει τις αναφορές με φωτογραφία. Το GeoTapp TimeTracker έχει σχεδιαστεί γι\' αυτό: παρουσίες με την τοποθεσία τη στιγμή του χτυπήματος κάρτας, φωτογραφίες των ελέγχων και μηνύματα με το κέντρο.',
          productLink: true,
        },
        {
          h2: 'Τι πρέπει να εξασφαλίζει το λογισμικό για υπηρεσίες ασφαλείας',
          body: 'Όταν επιλέγεις ένα εργαλείο για τη λειτουργική διαχείριση των υπηρεσιών ασφαλείας, έλεγξε ότι υποστηρίζει:',
          listItems: [
            'Έναρξη και λήξη υπηρεσίας με καταγεγραμμένες τοποθεσία και ώρα',
            'Φωτογραφίες απόδειξης με ώρα και τοποθεσία στα σημεία ελέγχου',
            'Αναφορά ανωμαλιών με φωτογραφία και γεωεντοπισμό',
            'Σφραγισμένες αναφορές που εξάγονται για τον τελικό πελάτη',
            'Ειδοποίηση αν μια βάρδια παραμένει ανοιχτή',
          ],
        },
      ],
      en: [
        {
          h2: 'The operational challenges of security and surveillance services',
          body: 'Without a digital system, the control room does not know whether a guard has started the shift at the right post, whether a check has been done or whether an incident has occurred, until someone phones in. The end client has no concrete proof of service, and in case of dispute there is nothing to show. For a security company, being able to document the service is part of the service itself.',
        },
        {
          h2: 'How to document the service without watching the guards',
          body: 'Guards clock in and out of their post from their smartphone and, at the checkpoints, take a proof photo: each action records the time and position, and nothing is recorded automatically between one action and the next. The control room sees clock-ins as they arrive and receives reports with photos. GeoTapp TimeTracker is built for this: attendance with the position at clock-in, photos at the checkpoints and messages with the control room.',
          productLink: true,
        },
        {
          h2: 'What security service management software must guarantee',
          body: 'When choosing an operational management tool for security services, check that it supports:',
          listItems: [
            'Clock-in and clock-out with position and time recorded',
            'Proof photos with time and position at the checkpoints',
            'Incident reporting with photos and the position at that moment',
            'Exportable sealed reports for end clients',
            'An alert if a shift is left open',
          ],
        },
      ],
      de: [
        {
          h2: 'Die Herausforderungen im Alltag von Sicherheits- und Wachdiensten',
          body: 'Ohne digitales System weiß die Leitstelle nicht, ob ein Mitarbeiter den Dienst am richtigen Posten angetreten hat, ob eine Kontrolle erfolgt ist oder ob es eine Auffälligkeit gab, bis jemand anruft. Der Endkunde hat keinen konkreten Nachweis über den Dienst, und im Streitfall gibt es nichts zu zeigen. Für ein Sicherheitsunternehmen gehört die Dokumentation des Dienstes zum Dienst selbst.',
        },
        {
          h2: 'So dokumentieren Sie den Dienst, ohne die Mitarbeitenden zu überwachen',
          body: 'Die Mitarbeitenden stempeln Dienstbeginn und Dienstende mit dem Smartphone und machen an den Kontrollpunkten ein Nachweisfoto: Jede Handlung erfasst Uhrzeit und Standort, und zwischen zwei Handlungen wird automatisch nichts aufgezeichnet. Die Leitstelle sieht die Buchungen, sobald sie eintreffen, und erhält Meldungen mit Fotos. GeoTapp TimeTracker ist dafür gebaut: Anwesenheit mit dem Standort bei der Buchung, Fotos an den Kontrollpunkten und Nachrichten an die Leitstelle.',
          productLink: true,
        },
        {
          h2: 'Was eine Software für Sicherheitsdienste leisten muss',
          body: 'Wenn Sie ein Werkzeug für die Einsatzverwaltung von Sicherheitsdiensten wählen, prüfen Sie, ob es Folgendes kann:',
          listItems: [
            'Dienstbeginn und Dienstende mit erfasstem Standort und erfasster Uhrzeit',
            'Nachweisfotos mit Uhrzeit und Standort an den Kontrollpunkten',
            'Meldung von Auffälligkeiten mit Fotos und dem Standort in diesem Moment',
            'Exportierbare, versiegelte Berichte für den Endkunden',
            'Ein Hinweis, wenn eine Schicht offen bleibt',
          ],
        },
      ],
      da: [
        {
          h2: 'De driftsmæssige udfordringer i vagt- og sikkerhedstjenester',
          body: 'Uden et digitalt system ved vagtcentralen ikke, om en vagt er mødt ind på den rigtige post, om en kontrol er udført, eller om der har været en afvigelse, før nogen ringer. Slutkunden har ingen konkret dokumentation for tjenesten, og ved en indsigelse er der intet at vise. For et vagtselskab er det at kunne dokumentere tjenesten en del af selve tjenesten.',
        },
        {
          h2: 'Sådan dokumenterer du tjenesten uden at overvåge vagterne',
          body: 'Vagterne stempler ind og ud fra smartphonen og tager bevisfoto ved kontrolpunkterne: hver handling registrerer tidspunkt og position, og mellem to handlinger registreres der intet automatisk. Vagtcentralen ser stemplingerne, så snart de kommer ind, og modtager meldinger med foto. GeoTapp TimeTracker er lavet til det: tilstedeværelse med position ved stemplingen, fotos af kontrollerne og beskeder til vagtcentralen.',
          productLink: true,
        },
        {
          h2: 'Hvad softwaren til vagttjenester skal sikre',
          body: 'Tjek, når du vælger et værktøj til den daglige drift af vagttjenester, at det understøtter:',
          listItems: [
            'Indstempling og udstempling med registreret position og tidspunkt',
            'Bevisfotos med tidspunkt og position ved kontrolpunkterne',
            'Melding af afvigelser med foto og geolokalisering',
            'Forseglede rapporter, der kan eksporteres til slutkunden',
            'Besked, hvis en vagt står åben',
          ],
        },
      ],
      nb: [
        {
          h2: 'De operative utfordringene i vekter- og sikkerhetstjenester',
          body: 'Uten et digitalt system vet ikke vaktsentralen om en vekter har møtt opp på riktig post, om en kontroll er utført, eller om det har vært et avvik, før noen ringer. Sluttkunden har ingen konkret dokumentasjon på tjenesten, og ved en innvending er det ingenting å vise. For et vekterselskap er det å kunne dokumentere tjenesten en del av selve tjenesten.',
        },
        {
          h2: 'Slik dokumenterer du tjenesten uten å overvåke vekterne',
          body: 'Vekterne stempler inn og ut fra smarttelefonen og tar bevisbilde ved kontrollpunktene: hver handling registrerer tidspunkt og posisjon, og mellom to handlinger registreres ingenting automatisk. Vaktsentralen ser stemplingene så snart de kommer inn, og mottar meldinger med bilde. GeoTapp TimeTracker er laget for det: tilstedeværelse med posisjon ved stemplingen, bilder av kontrollene og meldinger til vaktsentralen.',
          productLink: true,
        },
        {
          h2: 'Hva programvaren for vektertjenester må sikre',
          body: 'Sjekk når du velger et verktøy for den daglige driften av vektertjenester at det støtter:',
          listItems: [
            'Innstempling og utstempling med registrert posisjon og tidspunkt',
            'Bevisbilder med tidspunkt og posisjon ved kontrollpunktene',
            'Melding av avvik med bilde og geolokalisering',
            'Forseglede rapporter som kan eksporteres til sluttkunden',
            'Beskjed hvis en vakt står åpen',
          ],
        },
      ],
      sv: [
        {
          h2: 'De operativa utmaningarna i bevaknings- och säkerhetstjänster',
          body: 'Utan ett digitalt system vet larmcentralen inte om en väktare har kommit till rätt post, om en kontroll har genomförts eller om det har skett en avvikelse förrän någon ringer. Slutkunden har ingen konkret dokumentation av tjänsten, och vid en invändning finns inget att visa. För ett bevakningsföretag är det att kunna dokumentera tjänsten en del av själva tjänsten.',
        },
        {
          h2: 'Så dokumenterar du tjänsten utan att övervaka väktarna',
          body: 'Väktarna stämplar in och ut från smartphonen och tar bevisfoto vid kontrollpunkterna: varje handling registrerar tid och position, och mellan två handlingar registreras ingenting automatiskt. Larmcentralen ser stämplingarna så fort de kommer in och tar emot rapporter med foto. GeoTapp TimeTracker är gjort för det: närvaro med position vid stämplingen, foton av kontrollerna och meddelanden till larmcentralen.',
          productLink: true,
        },
        {
          h2: 'Vad programvaran för bevakningstjänster bör säkerställa',
          body: 'Kontrollera när du väljer ett verktyg för den dagliga driften av bevakningstjänster att det stöder:',
          listItems: [
            'Instämpling och utstämpling med registrerad position och tid',
            'Bevisfoton med tid och position vid kontrollpunkterna',
            'Rapportering av avvikelser med foto och geolokalisering',
            'Förseglade rapporter som kan exporteras till slutkunden',
            'Avisering om ett pass blir kvar öppet',
          ],
        },
      ],
      nl: [
        {
          h2: 'De operationele uitdagingen van beveiligings- en bewakingsdiensten',
          body: 'Zonder digitaal systeem weet de meldkamer niet of een bewaker op de juiste plek zijn dienst is begonnen, of een controle is gedaan of dat er een afwijking is geweest, totdat iemand belt. De eindklant heeft geen concreet bewijs van de dienst, en bij een betwisting is er niets om te tonen. Voor een beveiligingsbedrijf maakt het kunnen documenteren van de dienst deel uit van de dienst zelf.',
        },
        {
          h2: 'Hoe u de dienst documenteert zonder de bewakers te bewaken',
          body: 'De bewakers registreren begin en einde van de dienst met hun smartphone en maken bij de controlepunten de bewijsfoto: elk gebaar legt tijd en locatie vast, en tussen twee gebaren in wordt niets automatisch vastgelegd. De meldkamer ziet de registraties zodra ze binnenkomen en ontvangt de meldingen met foto\'s. GeoTapp TimeTracker is hiervoor ontworpen: aanwezigheid met de locatie bij de registratie, foto\'s van de controles en berichten met de meldkamer.',
          productLink: true,
        },
        {
          h2: 'Wat software voor beveiligingsdiensten moet garanderen',
          body: 'Controleer bij de keuze van een hulpmiddel voor het operationele beheer van beveiligingsdiensten dat het het volgende ondersteunt:',
          listItems: [
            'Begin en einde van de dienst met vastgelegde locatie en tijd',
            'Bewijsfoto\'s met tijd en locatie bij de controlepunten',
            'Melding van afwijkingen met foto en locatie',
            'Verzegelde rapportage, exporteerbaar voor de eindklant',
            'Melding als een dienst open blijft staan',
          ],
        },
      ],
      fr: [
        {
          h2: 'Les défis opérationnels des services de sécurité et de surveillance',
          body: 'Sans système numérique, la centrale ne sait pas si un agent a pris son service au bon poste, si un contrôle a été fait ou s\'il y a eu une anomalie, tant que quelqu\'un n\'appelle pas. Le client final n\'a aucune preuve concrète du service, et en cas de contestation il n\'y a rien à montrer. Pour une société de sécurité, pouvoir documenter le service fait partie du service lui-même.',
        },
        {
          h2: 'Comment documenter le service sans surveiller les agents',
          body: 'Les agents pointent la prise et la fin de service depuis leur smartphone et, aux points de contrôle, prennent la photo de preuve : chaque geste enregistre l\'heure et la position, et entre deux gestes rien n\'est enregistré automatiquement. La centrale voit les pointages dès qu\'ils arrivent et reçoit les signalements avec photos. GeoTapp TimeTracker est conçu pour cela : présences avec la position au pointage, photos des contrôles et messages avec la centrale.',
          productLink: true,
        },
        {
          h2: 'Ce que doit garantir le logiciel pour les services de sécurité',
          body: 'Pour choisir un outil de gestion opérationnelle des services de sécurité, vérifiez qu\'il prend en charge :',
          listItems: [
            'La prise et la fin de service avec position et heure enregistrées',
            'Des photos de preuve avec heure et position aux points de contrôle',
            'Le signalement d\'anomalies avec photo et géolocalisation',
            'Des rapports scellés exportables pour le client final',
            'Une alerte si une vacation reste ouverte',
          ],
        },
      ],
      es: [
        {
          h2: 'Los retos operativos de los servicios de seguridad y vigilancia',
          body: 'Sin un sistema digital, la central no sabe si un vigilante ha empezado el servicio en el puesto correcto, si se ha hecho un control o si ha habido una incidencia, hasta que alguien llama. El cliente final no tiene pruebas concretas del servicio y, en caso de disputa, no hay nada que mostrar. Para una empresa de seguridad, poder documentar el servicio forma parte del propio servicio.',
        },
        {
          h2: 'Cómo se documenta el servicio sin vigilar a los vigilantes',
          body: 'Los vigilantes fichan el inicio y el fin del servicio desde el smartphone y, en los puntos de control, hacen la foto de prueba: cada gesto registra hora y posición, y entre un gesto y otro no se registra nada de forma automática. La central ve los fichajes en cuanto llegan y recibe los avisos con fotos. GeoTapp TimeTracker está pensado para esto: presencias con la posición al fichar, fotos de los controles y mensajes con la central.',
          productLink: true,
        },
        {
          h2: 'Qué debe garantizar el software para servicios de seguridad',
          body: 'Para elegir una herramienta de gestión operativa de servicios de seguridad, comprueba que admita:',
          listItems: [
            'Inicio y fin de servicio con posición y hora registradas',
            'Fotos de prueba con hora y posición en los puntos de control',
            'Aviso de incidencias con foto y la posición en ese momento',
            'Informes sellados exportables para el cliente final',
            'Una alerta si un servicio queda abierto',
          ],
        },
      ],
      pt: [
        {
          h2: 'Os desafios operacionais dos serviços de segurança e vigilância',
          body: 'Sem um sistema digital, a central não sabe se um vigilante iniciou o serviço no posto certo, se foi feito um controlo ou se houve uma anomalia, até alguém telefonar. O cliente final não tem provas concretas do serviço e, em caso de contestação, não há nada para mostrar. Para uma empresa de segurança, poder documentar o serviço faz parte do próprio serviço.',
        },
        {
          h2: 'Como se documenta o serviço sem vigiar os vigilantes',
          body: 'Os vigilantes picam o início e o fim do serviço a partir do smartphone e, nos pontos de controlo, tiram a foto de prova: cada gesto regista hora e posição, e entre um gesto e outro não se regista nada automaticamente. A central vê as picagens assim que chegam e recebe os avisos com fotos. O GeoTapp TimeTracker foi pensado para isto: presenças com a posição na picagem, fotos dos controlos e mensagens com a central.',
          productLink: true,
        },
        {
          h2: 'O que deve garantir o programa para serviços de segurança',
          body: 'Para escolher uma ferramenta de gestão operacional de serviços de segurança, verifique se suporta:',
          listItems: [
            'Início e fim de serviço com posição e hora registadas',
            'Fotos de prova com hora e posição nos pontos de controlo',
            'Aviso de anomalias com foto e a posição nesse momento',
            'Relatórios selados exportáveis para o cliente final',
            'Um alerta se um serviço ficar aberto',
          ],
        },
      ],
    },
    product: {
      name: 'GeoTapp TimeTracker',
      slug: 'geotapp-timetracker',
      ctaLabel: CTA_LABELS,
    },
  },
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#8217;/g, '\u2019').replace(/&#8220;/g, '\u201C').replace(/&#8221;/g, '\u201D').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).trim();
}

/** Taglia all'ultima parola intera entro `max` caratteri e chiude con i puntini. */
function cutAtWord(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd().replace(/[,;:.\-–]$/, '')}…`;
}

// ?categories= sul blog risponde sempre vuoto e la categoria qui e' quella ITALIANA:
// getPostsInCategory traduce la categoria nella lingua della pagina e filtra sull'indice.
async function fetchAllPostsForCategory(locale: string, categoryId: number) {
  const posts = await getPostsInCategory(categoryId, locale);
  return posts.map((p) => ({
    id: p.id,
    title: stripHtml(p.title?.rendered ?? ''),
    excerpt: cutAtWord(stripHtml(p.excerpt?.rendered ?? ''), 180),
    url: blogPostPath(p.link, p.slug),
    date: p.date,
  }));
}

type Params = { locale: string; settore: string };

export async function generateStaticParams(): Promise<Params[]> {
  /* Guardia di build: SETTORI_CON_RISORSE decide quali settori mostrano il pulsante
   * "Guide e articoli" nell'hero (SettorePageLayout). Se qualcuno ci aggiunge un
   * settore che qui non ha una voce in SETTORE_CONFIG, la build si ferma invece di
   * pubblicare un pulsante che porta in 404, com'e' successo il 13/08/2026 (96 URL
   * rotte, 6 settori x 16 lingue). Un controllo a livello di tipi qui non serve:
   * SETTORE_CONFIG e' dichiarato Record<string, ...> e quindi accetta ogni chiave. */
  const senzaContenuto = SETTORI_CON_RISORSE.filter((s) => !SETTORE_CONFIG[s]);
  if (senzaContenuto.length > 0) {
    throw new Error(
      `SETTORI_CON_RISORSE elenca settori senza voce in SETTORE_CONFIG: ${senzaContenuto.join(', ')}. ` +
        'Aggiungi il contenuto qui oppure toglili da src/content/settori/risorse-disponibili.ts.'
    );
  }

  const settori = Object.keys(SETTORE_CONFIG);
  return SUPPORTED_LOCALES.flatMap((locale) =>
    settori.map((settore) => ({ locale, settore }))
  );
}

async function generateMetadataBase({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, settore } = await params;
  const config = SETTORE_CONFIG[settore];
  if (!config) return {};
  const resolvedLocale = (locale ?? DEFAULT_LOCALE) as AppLocale;
  const label = config.labels[resolvedLocale] ?? config.labels['en'];
  return {
    title: { absolute: label.title },
    description: label.description,
    alternates: buildLocaleAlternates(resolvedLocale, `/settori/${settore}/risorse/`),
  };
}

const BACK_LABELS: Record<string, string> = {
  it: '← Torna al settore', en: '← Back to sector', de: '← Zurück zur Branche',
  fr: '← Retour au secteur', es: '← Volver al sector', pt: '← Voltar ao setor',
  nl: '← Terug naar sector', da: '← Tilbage til sektor', sv: '← Tillbaka till sektor',
  nb: '← Tilbake til sektor', ru: '← Назад к разделу',
  el: '← Πίσω στον κλάδο',
};

const READ_LABELS: Record<string, string> = {
  it: 'Leggi →', en: 'Read →', de: 'Lesen →', fr: 'Lire →',
  es: 'Leer →', pt: 'Ler →', nl: 'Lees →', da: 'Læs →',
  sv: 'Läs →', nb: 'Les →', ru: 'Читать →',
  el: 'Διάβασε →',
};

const EMPTY_LABELS: Record<string, string> = {
  it: 'Nessun articolo disponibile al momento.',
  en: 'No articles available at the moment.',
  de: 'Derzeit keine Artikel verfügbar.',
  fr: 'Aucun article disponible pour le moment.',
  es: 'No hay artículos disponibles por el momento.',
  pt: 'Nenhum artigo disponível no momento.',
  nl: 'Momenteel geen artikelen beschikbaar.',
  da: 'Ingen artikler tilgængelige i øjeblikket.',
  sv: 'Inga artiklar tillgängliga för tillfället.',
  nb: 'Ingen artikler tilgjengelige for øyeblikket.',
  ru: 'Статьи временно отсутствуют.',
  el: 'Προς το παρόν δεν υπάρχουν διαθέσιμα άρθρα.',
};

const PRODUCT_PAGE_LABELS: Record<string, string> = {
  it: 'Strumento consigliato per questo settore',
  en: 'Recommended tool for this sector',
  de: 'Empfohlenes Werkzeug für diese Branche',
  fr: 'Outil recommandé pour ce secteur',
  es: 'Herramienta recomendada para este sector',
  pt: 'Ferramenta recomendada para este setor',
  nl: 'Aanbevolen tool voor deze sector',
  da: 'Anbefalet værktøj til denne sektor',
  sv: 'Rekommenderat verktyg för denna sektor',
  nb: 'Anbefalt verktøy for denne sektoren',
  ru: 'Рекомендуемый инструмент для этого сектора',
  el: 'Προτεινόμενο εργαλείο για αυτόν τον κλάδο',
};

// Box "strumento gratuito": collega le pagine settore-risorse alla risorsa
// GPS lavoratori UE (asset linkabile, rilevante per ogni settore che manda
// squadre fuori sede / all'estero).
const GPS_CALLOUT: Record<string, { text: string; cta: string }> = {
  it: { text: 'Mandi squadre all’estero? Lo strumento gratuito GPS lavoratori UE ti dice cosa serve per essere in regola, Paese per Paese.', cta: 'Apri la guida →' },
  en: { text: 'Sending crews abroad? The free GPS on workers in the EU tool shows what you need to be compliant, country by country.', cta: 'Open the guide →' },
  de: { text: 'Schicken Sie Teams ins Ausland? Das kostenlose Werkzeug zu GPS bei Beschäftigten in der EU zeigt Ihnen Land für Land, was Sie brauchen, um auf der sicheren Seite zu sein.', cta: 'Zum Leitfaden →' },
  fr: { text: 'Vous envoyez des équipes à l’étranger ? L’outil gratuit GPS sur les travailleurs en UE indique ce qu’il faut, pays par pays.', cta: 'Ouvrir le guide →' },
  es: { text: '¿Envías equipos al extranjero? La herramienta gratuita GPS para trabajadores en la UE indica qué necesitas, país por país.', cta: 'Abrir la guía →' },
  pt: { text: 'Envia equipas para o estrangeiro? A ferramenta gratuita GPS dos trabalhadores na UE mostra o que é preciso, país a país.', cta: 'Abrir o guia →' },
  nl: { text: 'Stuurt u teams naar het buitenland? Met het gratis hulpmiddel gps bij werknemers in de EU ziet u per land wat nodig is om in orde te zijn.', cta: 'Open de gids →' },
  da: { text: 'Sender du hold til udlandet? Det gratis værktøj GPS på medarbejdere i EU viser, hvad der kræves, land for land.', cta: 'Åbn guiden →' },
  sv: { text: 'Skickar du team utomlands? Det gratis verktyget GPS på anställda i EU visar vad som krävs, land för land.', cta: 'Öppna guiden →' },
  nb: { text: 'Sender du team til utlandet? Det gratis verktøyet GPS på ansatte i EU viser hva som kreves, land for land.', cta: 'Åpne veiledningen →' },
  ru: { text: 'Отправляете бригады за рубеж? Бесплатный инструмент «GPS сотрудников в ЕС» показывает, что нужно, страна за страной.', cta: 'Открыть гид →' },
  el: { text: 'Στέλνεις ομάδες στο εξωτερικό; Το δωρεάν εργαλείο «GPS εργαζομένων στην ΕΕ» σου δείχνει τι χρειάζεται για να είσαι εντάξει, χώρα προς χώρα.', cta: 'Άνοιξε τον οδηγό →' },
};

// Foto di testata come nel prototipo v8 (public/v8/shared/img).
const FOTO: Record<string, { img: string; pos: string }> = {
  pulizie: { img: '/v8/shared/img/03-pulizie-scale.webp', pos: '70% 50%' },
  installatori: { img: '/v8/shared/img/11-furgone-mattino.webp', pos: '80% 50%' },
  sicurezza: { img: '/v8/shared/img/05-vigilanza-evento.webp', pos: '42% 50%' },
};

export default async function RisorseSettorePage({ params }: { params: Promise<Params> }) {
  const { locale, settore } = await params;
  const config = SETTORE_CONFIG[settore];
  if (!config) return notFound();

  const resolvedLocale = (locale ?? DEFAULT_LOCALE) as AppLocale;
  const label = config.labels[resolvedLocale] ?? config.labels['en'];
  const posts = await fetchAllPostsForCategory(resolvedLocale, config.categoryId);
  const backLabel = BACK_LABELS[resolvedLocale] ?? BACK_LABELS['en'];
  const readLabel = READ_LABELS[resolvedLocale] ?? READ_LABELS['en'];
  const intro = config.intro[resolvedLocale] ?? config.intro['en'];
  const ctaLabel = config.product.ctaLabel[resolvedLocale] ?? config.product.ctaLabel['en'];
  const productPageLabel = PRODUCT_PAGE_LABELS[resolvedLocale] ?? PRODUCT_PAGE_LABELS['en'];
  const emptyLabel = EMPTY_LABELS[resolvedLocale] ?? EMPTY_LABELS['en'];
  const sections = config.sections[resolvedLocale] ?? config.sections['en'] ?? [];
  const productHref = `/${resolvedLocale}/products/${config.product.slug}/`;
  const pageUrl = `https://geotapp.com/${resolvedLocale}/settori/${settore}/risorse/`;
  const gpsHref = localizePath('/risorse/gps-lavoratori-ue/', resolvedLocale);
  const gpsCallout = GPS_CALLOUT[resolvedLocale] ?? GPS_CALLOUT['en'];
  const homeHref = `/${resolvedLocale}/`;
  const settoreHref = `/${resolvedLocale}/settori/${settore}/`;
  const guideLabel = (RISORSE_LABELS[resolvedLocale] ?? RISORSE_LABELS[resolvedLocale.split('-')[0]] ?? RISORSE_LABELS.en).replace(/\s*→$/, '');
  const foto = FOTO[settore] ?? FOTO.pulizie;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GeoTapp', item: 'https://geotapp.com' },
      { '@type': 'ListItem', position: 2, name: label.heading, item: pageUrl },
    ],
  };

  const itemListJsonLd = posts.length > 0
    ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: label.heading,
        mainEntityOfPage: pageUrl,
        numberOfItems: posts.length,
        itemListElement: posts.map((post, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `https://geotapp.com${post.url}`,
          name: post.title,
        })),
      }
    : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      <V8Css href="pagine-confronti.css" />
      <section className="pc-top pc-top--ris" data-hero="">
        <div className="wrap">
          <nav className="pc-crumb" aria-label={pcUi(resolvedLocale).crumbAria}>
            <Link href={homeHref}>GeoTapp</Link><i>/</i><Link href={settoreHref}>{backLabel.replace(/^[←\s]+/, '')}</Link><i>/</i><span aria-current="page">{label.heading}</span>
          </nav>
          <PcFolioTop locale={resolvedLocale} section={guideLabel} page={1} />
          <div className="pc-ris">
            <div className="pc-ris__t">
              <h1 className="pc-h1 pc-h1--s" aria-label={label.heading}><span className="mask"><span className="ln">{label.heading}</span></span></h1>
              <p className="pc-ris__l hero__fade">{intro}</p>
              <p className="pc-ris__b hero__fade"><Link className="btn btn--line" href={settoreHref}>{backLabel}</Link></p>
            </div>
            <figure className="pc-fig" data-reveal-photo="">
              <div className="ph">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={foto.img} {...srcsetV8(foto.img)} alt={label.heading} width={1920} height={1080} style={{ objectPosition: foto.pos }} />
              </div>
            </figure>
          </div>
        </div>
      </section>

      <section className="sec pc-gps">
        <div className="wrap">
          <div className="pc-callout" data-rv="">
            <p>{gpsCallout.text}</p>
            <Link className="btn btn--ink" href={gpsHref}>{gpsCallout.cta} {ARROW}</Link>
          </div>
        </div>
      </section>

      {sections.length > 0 && (
        <section className="sec pc-rss">
          <div className="wrap">
            <PcFolio locale={resolvedLocale} section={guideLabel} page={2} />
            <div className="pc-rss__l">
              {sections.map((section, i) => (
                <article className="pc-rs" data-rv="" key={i}>
                  <span className="pc-rs__n">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h2 className="pc-rs__h">{section.h2}</h2>
                    <p>
                      {section.body}{section.productLink && (
                        <>{' '}<Link className="pc-prod" href={productHref}>{config.product.name}&nbsp;&rarr;</Link></>
                      )}
                    </p>
                    {section.listItems && (
                      <ol className="pc-list pc-list--c" data-rv="">
                        {section.listItems.map((item, j) => (
                          <li key={j}><b>{String(j + 1).padStart(2, '0')}</b><span>{item}</span></li>
                        ))}
                      </ol>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec pc-posts">
        <div className="wrap">
          <PcFolio locale={resolvedLocale} section={guideLabel} page={3} />
          {posts.length === 0 ? (
            <p>{emptyLabel}</p>
          ) : (
            <div className="pc-posts__g">
              {posts.map((post, i) => (
                <Link key={post.id} href={post.url} className="pc-post" data-rv="">
                  <span className="pc-card__n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <span className="pc-card__go">{readLabel.replace(/\s*→$/, '')} {ARROW}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="sec pc-end">
        <div className="wrap pc-end__g">
          <p className="kicker" data-rv="">{productPageLabel}</p>
          <h2 className="h2" data-rv="">{ctaLabel.discover} {config.product.name}</h2>
          <p data-rv=""><Link className="btn btn--terra" href={productHref}>{ctaLabel.cta.replace(/\s*→$/, '')} {ARROW}</Link></p>
        </div>
      </section>

      <V8PressBar locale={resolvedLocale} />
      <V8Js src="pagine-confronti.js" />
      <RegionalNote block={isRegionLocale(resolvedLocale) ? regionalSectorGuidesBlock(settore, resolvedLocale) : null} />
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generateMetadataBase>[0],
): Promise<Awaited<ReturnType<typeof generateMetadataBase>>> {
  const md = await generateMetadataBase(props);
  const { locale } = await (props.params as Promise<{ locale: string }>);
  return applyRegionalMeta(md, locale);
}
