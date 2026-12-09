import type { Metadata } from 'next';
import Link from 'next/link';
import { TrialCTALink } from '@/components/analytics/TrialCTALink';
import { buildLocaleAlternates, buildCanonicalUrl } from '@/lib/i18n/locale-metadata';
import { translatePath } from '@/lib/i18n/slug-map';
import type { AppLocale } from '@/lib/i18n/config';
import { HOME_LABEL } from '@/lib/seo/comparisonSchema';
import { V8Css, V8Js } from '@/components/v8/V8Js';
import { PcFolio, PcFolioTop } from '@/components/v8/PcFolio';
import PcNastro from '@/components/v8/PcNastro';
import V8PressBar from '@/components/v8/V8PressBar';
import PcClosing, { ArrowIcon } from '@/components/v8/PcClosing';
import { pcUi } from '@/lib/v8/pc-ui';
export { generateLocaleStaticParams as generateStaticParams } from '@/lib/i18n/static-params';

import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalPageBlock } from '@/content/regional-pages';
import { applyRegionalMeta } from '@/content/regional-pages';
const PATHNAME = '/confronto/';

const META: Record<string, { title: string; description: string }> = {
  it: {
    title: 'GeoTapp a confronto con le alternative | GeoTapp',
    description: 'Confronta GeoTapp con Connecteam, Clockify, Hubstaff, Zucchetti e altri: cosa registra ciascuno, e chi produce una prova del lavoro che il committente verifica da solo.',
  },
  en: {
    title: 'GeoTapp compared with the alternatives | GeoTapp',
    description: 'Compare GeoTapp with Connecteam, Clockify, Hubstaff, Zucchetti and others: what each one records, and which ones produce proof of work that the client can check alone.',
  },
  de: {
    title: 'GeoTapp im Vergleich mit den Alternativen | GeoTapp',
    description: 'Vergleichen Sie GeoTapp mit Connecteam, Clockify, Hubstaff, Zucchetti und anderen: was jeder erfasst und wer einen Arbeitsnachweis liefert, den der Auftraggeber selbst überprüft.',
  },
  fr: {
    title: 'GeoTapp face aux alternatives | GeoTapp',
    description: 'Comparez GeoTapp à Connecteam, Clockify, Hubstaff, Zucchetti et d\'autres : ce que chacun enregistre, et qui produit une preuve que le client vérifie seul.',
  },
  es: {
    title: 'GeoTapp frente a las alternativas | GeoTapp',
    description: 'Compara GeoTapp con Connecteam, Clockify, Hubstaff, Zucchetti y otros: qué registra cada uno y quién produce una prueba del trabajo que el cliente verifica por sí mismo.',
  },
  nl: {
    title: 'GeoTapp vergeleken met de alternatieven | GeoTapp',
    description: 'Vergelijk GeoTapp met Connecteam, Clockify, Hubstaff, Zucchetti en andere: wat elk van hen vastlegt, en wie een bewijs van het werk levert dat de opdrachtgever zelf controleert.',
  },
  pt: {
    title: 'GeoTapp face às alternativas | GeoTapp',
    description: 'Compare a GeoTapp com Connecteam, Clockify, Hubstaff, Zucchetti e outros: o que cada um regista e quem produz uma prova do trabalho que o cliente verifica sozinho.',
  },
  da: {
    title: 'GeoTapp sammenlignet med alternativerne | GeoTapp',
    description: 'Sammenlign GeoTapp med Connecteam, Clockify, Hubstaff, Zucchetti og andre: hvad hver enkelt registrerer, og hvem der dokumenterer arbejdet.',
  },
  sv: {
    title: 'GeoTapp jämfört med alternativen | GeoTapp',
    description: 'Jämför GeoTapp med Connecteam, Clockify, Hubstaff, Zucchetti och andra: vad var och en registrerar, och vem som tar fram ett arbetsbevis som kunden själv verifierar.',
  },
  nb: {
    title: 'GeoTapp sammenlignet med alternativene | GeoTapp',
    description: 'Sammenlign GeoTapp med Connecteam, Clockify, Hubstaff, Zucchetti og andre: hva hver enkelt registrerer, og hvem som dokumenterer arbeidet.',
  },
  el: {
    title: 'Το GeoTapp σε σύγκριση με τις εναλλακτικές | GeoTapp',
    description: 'Σύγκρινε το GeoTapp με τα Connecteam, Clockify, Hubstaff, Zucchetti και άλλα: τι καταγράφει το καθένα, και ποιο παράγει απόδειξη εργασίας που ο πελάτης επαληθεύει μόνος του.',
  },
  ru: {
    title: 'GeoTapp и альтернативы - полные сравнения | GeoTapp',
    description: 'Сравните GeoTapp с Connecteam, Clockify, Hubstaff, Zucchetti и другими: что фиксирует каждый из них и кто создаёт доказательство работы, которое клиент проверяет сам.',
  },
};

const COPY: Record<string, Record<string, string>> = {
  it: { badge: 'Confronti', title_suffix: 'le alternative', intro: 'Non tutte le app fanno la stessa cosa. Molte registrano ore e posizione; GeoTapp chiude ogni intervento in un report sigillato che il committente verifica da solo.', cta_title: 'La prova migliore è provarlo.', cta_desc: 'Provalo su un intervento vero: 14 giorni gratis, senza carta di credito.', cta_btn: 'Inizia la prova gratuita', breadcrumb: 'Confronti' },
  en: { badge: 'Comparisons', title_suffix: 'the alternatives', intro: 'Not all apps do the same thing. Many record hours and location; GeoTapp closes every job in a sealed report that the client verifies alone.', cta_title: 'The best proof is to try it.', cta_desc: 'Try it on a real job: 14 days free, no credit card.', cta_btn: 'Start the free trial', breadcrumb: 'Comparisons' },
  de: { badge: 'Vergleiche', title_suffix: 'die Alternativen', intro: 'Nicht alle Apps leisten dasselbe. Viele erfassen Stunden und Standort; GeoTapp schließt jeden Einsatz in einem versiegelten Bericht ab, den der Auftraggeber selbst überprüft.', cta_title: 'Der beste Beweis ist das Ausprobieren.', cta_desc: 'Testen Sie es an einem echten Einsatz: 14 Tage kostenlos, keine Kreditkarte.', cta_btn: 'Kostenlos testen', breadcrumb: 'Vergleiche' },
  fr: { badge: 'Comparaisons', title_suffix: 'les alternatives', intro: 'Toutes les applications ne font pas la même chose. Beaucoup enregistrent les heures et la position ; GeoTapp clôt chaque intervention dans un rapport scellé que le client vérifie lui-même.', cta_title: 'La meilleure preuve, c\'est de l\'essayer.', cta_desc: 'Essayez-le sur une intervention réelle : 14 jours gratuits, sans carte bancaire.', cta_btn: 'Commencer l\'essai gratuit', breadcrumb: 'Comparaisons' },
  es: { badge: 'Comparativas', title_suffix: 'las alternativas', intro: 'No todas las apps hacen lo mismo. Muchas registran horas y posición; GeoTapp cierra cada intervención en un informe sellado que el cliente verifica por sí mismo.', cta_title: 'La mejor prueba es probarlo.', cta_desc: 'Pruébalo en una intervención real: 14 días gratis, sin tarjeta de crédito.', cta_btn: 'Empezar prueba gratuita', breadcrumb: 'Comparativas' },
  nl: { badge: 'Vergelijkingen', title_suffix: 'de alternatieven', intro: 'Niet alle apps doen hetzelfde. Veel apps leggen uren en locatie vast; GeoTapp sluit elke klus af in een verzegeld rapport dat de opdrachtgever zelf controleert.', cta_title: 'Het beste bewijs is het uitproberen.', cta_desc: 'Probeer het op een echte klus: 14 dagen gratis, zonder creditcard.', cta_btn: 'Start de gratis proefperiode', breadcrumb: 'Vergelijkingen' },
  pt: { badge: 'Comparações', title_suffix: 'as alternativas', intro: 'Nem todas as apps fazem o mesmo. Muitas registam horas e posição; a GeoTapp fecha cada intervenção num relatório selado que o cliente verifica sozinho.', cta_title: 'A melhor prova é experimentar.', cta_desc: 'Experimente numa intervenção real: 14 dias grátis, sem cartão de crédito.', cta_btn: 'Começar teste gratuito', breadcrumb: 'Comparações' },
  da: { badge: 'Sammenligninger', title_suffix: 'alternativerne', intro: 'Ikke alle apps gør det samme. Mange registrerer timer og position; GeoTapp lukker hver opgave i en forseglet rapport, som kunden selv verificerer.', cta_title: 'Det bedste bevis er at prøve det.', cta_desc: 'Prøv det på en rigtig opgave: 14 dage gratis, uden kreditkort.', cta_btn: 'Start gratis prøveperiode', breadcrumb: 'Sammenligninger' },
  sv: { badge: 'Jämförelser', title_suffix: 'alternativen', intro: 'Alla appar gör inte samma sak. Många registrerar timmar och position; GeoTapp avslutar varje uppdrag i en förseglad rapport som kunden själv verifierar.', cta_title: 'Det bästa beviset är att prova.', cta_desc: 'Prova på ett riktigt uppdrag: 14 dagar gratis, utan kreditkort.', cta_btn: 'Starta den kostnadsfria provperioden', breadcrumb: 'Jämförelser' },
  nb: { badge: 'Sammenligninger', title_suffix: 'alternativene', intro: 'Ikke alle apper gjør det samme. Mange registrerer timer og posisjon; GeoTapp avslutter hvert oppdrag i en forseglet rapport som kunden selv verifiserer.', cta_title: 'Det beste beviset er å prøve det.', cta_desc: 'Prøv det på et ekte oppdrag: 14 dager gratis, uten kredittkort.', cta_btn: 'Start gratis prøveperiode', breadcrumb: 'Sammenligninger' },
  el: { badge: 'Συγκρίσεις', title_suffix: 'τις εναλλακτικές', intro: 'Δεν κάνουν όλες οι εφαρμογές το ίδιο πράγμα. Πολλές καταγράφουν ώρες και τοποθεσία· το GeoTapp κλείνει κάθε παρέμβαση σε μια σφραγισμένη αναφορά που ο πελάτης επαληθεύει μόνος του.', cta_title: 'Η καλύτερη απόδειξη είναι να το δοκιμάσεις.', cta_desc: 'Δοκίμασέ το σε μια πραγματική παρέμβαση: 14 ημέρες δωρεάν, χωρίς πιστωτική κάρτα.', cta_btn: 'Ξεκίνα τη δωρεάν δοκιμή', breadcrumb: 'Συγκρίσεις' },
  ru: { badge: 'Сравнения', title_suffix: 'альтернативы', intro: 'Не все приложения делают одно и то же. Многие фиксируют только часы и местоположение; GeoTapp закрывает каждую работу запечатанным отчётом, который клиент проверяет сам.', cta_title: 'Лучшее доказательство — попробовать самому.', cta_desc: 'Попробуйте на реальной работе: 14 дней бесплатно, без банковской карты.', cta_btn: 'Начать бесплатную пробную версию', breadcrumb: 'Сравнения' },
};

const COMPARISONS: Record<string, { tagline: string; highlight: string }>[] = [
  {
    slug: 'geotapp-vs-connecteam', competitor: 'Connecteam',
    it: { tagline: 'Comunicazione del team o prova degli interventi', highlight: 'Connecteam gestisce la comunicazione. GeoTapp produce prove verificabili del lavoro.' },
    en: { tagline: 'Team communication or proof of the jobs done', highlight: 'Connecteam manages communication. GeoTapp produces verifiable proof of work.' },
    de: { tagline: 'Teamkommunikation oder Einsatznachweis', highlight: 'Connecteam verwaltet die Kommunikation. GeoTapp liefert überprüfbare Arbeitsnachweise.' },
    fr: { tagline: 'Communication d\'équipe ou preuve des interventions', highlight: 'Connecteam gère la communication. GeoTapp produit des preuves vérifiables du travail.' },
    es: { tagline: 'Comunicación del equipo o prueba de las intervenciones', highlight: 'Connecteam gestiona la comunicación. GeoTapp produce pruebas verificables del trabajo.' },
    pt: { tagline: 'Comunicação da equipa ou prova das intervenções', highlight: 'A Connecteam gere a comunicação. A GeoTapp produz provas verificáveis do trabalho.' },
    nl: { tagline: 'Teamcommunicatie of bewijs van de klussen', highlight: 'Connecteam beheert de communicatie. GeoTapp maakt controleerbaar bewijs van het werk.' },
    da: { tagline: 'Teamkommunikation eller dokumentation af opgaverne', highlight: 'Connecteam styrer kommunikationen. GeoTapp laver verificerbar dokumentation af arbejdet.' },
    sv: { tagline: 'Teamkommunikation eller bevis på utförda uppdrag', highlight: 'Connecteam hanterar kommunikationen. GeoTapp tar fram verifierbara arbetsbevis.' },
    nb: { tagline: 'Teamkommunikasjon eller dokumentasjon av oppdragene', highlight: 'Connecteam håndterer kommunikasjonen. GeoTapp lager verifiserbar dokumentasjon av arbeidet.' },
    el: { tagline: 'Επικοινωνία ομάδας ή απόδειξη των παρεμβάσεων', highlight: 'Το Connecteam διαχειρίζεται την επικοινωνία. Το GeoTapp παράγει επαληθεύσιμες αποδείξεις της εργασίας.' },
    ru: { tagline: 'Командное общение или доказательство выполненной работы', highlight: 'Connecteam управляет общением. GeoTapp создаёт проверяемые доказательства работы.' },
  } as any,
  {
    slug: 'geotapp-vs-clockify', competitor: 'Clockify',
    it: { tagline: 'Registrare il tempo o provare il lavoro', highlight: 'Clockify registra le ore. GeoTapp sigilla ogni intervento con posizione, ora e foto.' },
    en: { tagline: 'Recording time or proving the work', highlight: 'Clockify records hours. GeoTapp seals every job with location, time and photos.' },
    de: { tagline: 'Zeit erfassen oder Arbeit nachweisen', highlight: 'Clockify erfasst Stunden. GeoTapp versiegelt jeden Einsatz mit Position, Uhrzeit und Fotos.' },
    fr: { tagline: 'Suivre le temps ou prouver le travail', highlight: 'Clockify suit les heures. GeoTapp scelle chaque intervention avec la position, l\'heure et les photos.' },
    es: { tagline: 'Registrar el tiempo o probar el trabajo', highlight: 'Clockify registra las horas. GeoTapp sella cada intervención con posición, hora y fotos.' },
    pt: { tagline: 'Registar o tempo ou provar o trabalho', highlight: 'A Clockify regista as horas. A GeoTapp sela cada intervenção com posição, hora e fotos.' },
    nl: { tagline: 'Tijd registreren of het werk bewijzen', highlight: 'Clockify registreert uren. GeoTapp verzegelt elke klus met locatie, tijd en foto\'s.' },
    da: { tagline: 'Registrere tiden eller dokumentere arbejdet', highlight: 'Clockify registrerer timerne. GeoTapp forsegler hver opgave med position, tid og fotos.' },
    sv: { tagline: 'Registrera tid eller bevisa arbetet', highlight: 'Clockify registrerar timmar. GeoTapp förseglar varje uppdrag med plats, tid och foton.' },
    nb: { tagline: 'Registrere tiden eller dokumentere arbeidet', highlight: 'Clockify registrerer timene. GeoTapp forsegler hvert oppdrag med posisjon, tid og bilder.' },
    el: { tagline: 'Καταγραφή χρόνου ή απόδειξη της εργασίας', highlight: 'Το Clockify καταγράφει τις ώρες. Το GeoTapp σφραγίζει κάθε παρέμβαση με τοποθεσία, ώρα και φωτογραφίες.' },
    ru: { tagline: 'Учёт времени или доказательство выполненной работы', highlight: 'Clockify учитывает часы. GeoTapp запечатывает каждую работу с местоположением, временем и фото.' },
  } as any,
  {
    slug: 'geotapp-vs-jibble', competitor: 'Jibble',
    it: { tagline: 'Rilevare le presenze o provare il lavoro', highlight: 'Jibble conta le presenze con volto e GPS di base. GeoTapp prova ogni intervento con posizione, ora e foto sigillate.' },
    en: { tagline: 'Recording attendance or proving the work', highlight: 'Jibble logs attendance with face and basic GPS. GeoTapp proves every job with sealed location, time and photos.' },
    de: { tagline: 'Anwesenheit erfassen oder Arbeit nachweisen', highlight: 'Jibble zählt Anwesenheit mit Gesicht und einfachem GPS. GeoTapp belegt jeden Einsatz mit versiegelter Position, Uhrzeit und Fotos.' },
    fr: { tagline: 'Suivre les présences ou prouver le travail', highlight: 'Jibble compte les présences avec reconnaissance faciale et GPS de base. GeoTapp prouve chaque intervention avec position, heure et photos scellées.' },
    es: { tagline: 'Controlar la asistencia o probar el trabajo', highlight: 'Jibble cuenta la asistencia con rostro y GPS básico. GeoTapp prueba cada intervención con posición, hora y fotos selladas.' },
    pt: { tagline: 'Registar as presenças ou provar o trabalho', highlight: 'A Jibble conta as presenças com rosto e GPS básico. A GeoTapp prova cada intervenção com posição, hora e fotos seladas.' },
    nl: { tagline: 'Aanwezigheid vastleggen of het werk bewijzen', highlight: 'Jibble telt de aanwezigheid met gezicht en eenvoudige gps. GeoTapp bewijst elke klus met verzegelde locatie, tijd en foto\'s.' },
    da: { tagline: 'Tælle fremmøde eller dokumentere arbejdet', highlight: 'Jibble tæller fremmøde med ansigt og basis-GPS. GeoTapp dokumenterer hver opgave med forseglet position, tid og fotos.' },
    sv: { tagline: 'Registrera närvaro eller bevisa arbetet', highlight: 'Jibble loggar närvaro med ansikte och enkel GPS. GeoTapp bevisar varje uppdrag med förseglad plats, tid och foton.' },
    nb: { tagline: 'Registrere oppmøte eller dokumentere arbeidet', highlight: 'Jibble registrerer oppmøte med ansikt og enkel GPS. GeoTapp dokumenterer hvert oppdrag med forseglet posisjon, tid og bilder.' },
    el: { tagline: 'Καταγραφή παρουσιών ή απόδειξη της εργασίας', highlight: 'Το Jibble μετράει τις παρουσίες με πρόσωπο και βασικό GPS. Το GeoTapp αποδεικνύει κάθε παρέμβαση με σφραγισμένες τοποθεσία, ώρα και φωτογραφίες.' },
    ru: { tagline: 'Учёт присутствия или доказательство работы', highlight: 'Jibble отмечает присутствие по лицу и базовому GPS. GeoTapp доказывает каждую работу запечатанными местоположением, временем и фото.' },
  } as any,
  {
    slug: 'geotapp-vs-personio', competitor: 'Personio',
    it: { tagline: 'Gestire il personale o provare il lavoro sul campo', highlight: 'Personio gestisce personale, ferie e paghe. GeoTapp prova il lavoro sul campo con posizione, ora e foto sigillate. Si affiancano.' },
    en: { tagline: 'Managing staff or proving field work', highlight: 'Personio manages staff, leave and payroll. GeoTapp proves field work with sealed location, time and photos. They work side by side.' },
    de: { tagline: 'Personal verwalten oder Arbeit im Außendienst nachweisen', highlight: 'Personio verwaltet Personal, Urlaub und Lohn. GeoTapp belegt die Arbeit im Außendienst mit versiegelter Position, Uhrzeit und Fotos. Sie ergänzen sich.' },
    fr: { tagline: 'Gérer le personnel ou prouver le travail sur le terrain', highlight: 'Personio gère le personnel, les congés et la paie. GeoTapp prouve le travail sur le terrain avec position, heure et photos scellées. Les deux se complètent.' },
    es: { tagline: 'Gestionar el personal o probar el trabajo en campo', highlight: 'Personio gestiona personal, vacaciones y nóminas. GeoTapp prueba el trabajo en campo con posición, hora y fotos selladas. Se complementan.' },
    pt: { tagline: 'Gerir o pessoal ou provar o trabalho no terreno', highlight: 'A Personio gere pessoal, férias e salários. A GeoTapp prova o trabalho no terreno com posição, hora e fotos seladas. Complementam-se.' },
    nl: { tagline: 'Personeel beheren of veldwerk bewijzen', highlight: 'Personio beheert personeel, verlof en salaris. GeoTapp bewijst het werk in het veld met verzegelde locatie, tijd en foto\'s. Ze vullen elkaar aan.' },
    da: { tagline: 'Styre personalet eller dokumentere arbejdet i marken', highlight: 'Personio styrer personale, ferie og løn. GeoTapp dokumenterer arbejdet i marken med forseglet position, tid og fotos. De supplerer hinanden.' },
    sv: { tagline: 'Hantera personal eller bevisa fältarbete', highlight: 'Personio hanterar personal, ledighet och lön. GeoTapp bevisar fältarbete med förseglad plats, tid och foton. De fungerar sida vid sida.' },
    nb: { tagline: 'Administrere personalet eller dokumentere arbeidet ute i felt', highlight: 'Personio styrer personal, ferie og lønn. GeoTapp dokumenterer arbeidet ute i felt med forseglet posisjon, tid og bilder. De utfyller hverandre.' },
    el: { tagline: 'Διαχείριση προσωπικού ή απόδειξη της εργασίας στο πεδίο', highlight: 'Το Personio διαχειρίζεται προσωπικό, άδειες και μισθοδοσία. Το GeoTapp αποδεικνύει την εργασία στο πεδίο με σφραγισμένες τοποθεσία, ώρα και φωτογραφίες. Συμπληρώνουν το ένα το άλλο.' },
    ru: { tagline: 'Управление персоналом или доказательство работы в поле', highlight: 'Personio ведёт кадры, отсутствия и зарплату. GeoTapp доказывает работу в поле запечатанными местоположением, временем и фото. Дополняют друг друга.' },
  } as any,
  {
    slug: 'geotapp-vs-sage', competitor: 'Sage',
    it: { tagline: 'Gestionale e paghe o prova del lavoro', highlight: 'Sage gestisce contabilità e paghe. GeoTapp prova il lavoro sul campo con posizione, ora e foto sigillate. Si affiancano.' },
    en: { tagline: 'Business suite and payroll or proof of work', highlight: 'Sage manages accounting and payroll. GeoTapp proves field work with sealed location, time and photos. They work side by side.' },
    de: { tagline: 'Verwaltungssoftware und Lohn oder Arbeitsnachweis', highlight: 'Sage verwaltet Buchhaltung und Lohn. GeoTapp belegt die Arbeit im Außendienst mit versiegelter Position, Uhrzeit und Fotos. Sie ergänzen sich.' },
    fr: { tagline: 'Gestion et paie ou preuve du travail', highlight: 'Sage gère la comptabilité et la paie. GeoTapp prouve le travail sur le terrain avec position, heure et photos scellées. Les deux se complètent.' },
    es: { tagline: 'Gestión y nóminas o prueba del trabajo', highlight: 'Sage gestiona contabilidad y nóminas. GeoTapp prueba el trabajo en campo con posición, hora y fotos selladas. Se complementan.' },
    pt: { tagline: 'Gestão e salários ou prova do trabalho', highlight: 'A Sage gere contabilidade e salários. A GeoTapp prova o trabalho no terreno com posição, hora e fotos seladas. Complementam-se.' },
    nl: { tagline: 'Bedrijfssoftware en salaris of bewijs van het werk', highlight: 'Sage beheert boekhouding en salaris. GeoTapp bewijst het werk in het veld met verzegelde locatie, tijd en foto\'s. Ze vullen elkaar aan.' },
    da: { tagline: 'Virksomhedssystem og løn eller dokumentation af arbejdet', highlight: 'Sage styrer bogføring og løn. GeoTapp dokumenterer arbejdet i marken med forseglet position, tid og fotos. De supplerer hinanden.' },
    sv: { tagline: 'Affärssvit och lön eller arbetsbevis', highlight: 'Sage hanterar bokföring och lön. GeoTapp bevisar fältarbete med förseglad plats, tid och foton. De fungerar sida vid sida.' },
    nb: { tagline: 'Forretningssystem og lønn eller dokumentasjon av arbeidet', highlight: 'Sage styrer regnskap og lønn. GeoTapp dokumenterer arbeidet ute i felt med forseglet posisjon, tid og bilder. De utfyller hverandre.' },
    el: { tagline: 'Λογισμικό διαχείρισης και μισθοδοσίας ή απόδειξη της εργασίας', highlight: 'Το Sage διαχειρίζεται λογιστική και μισθοδοσία. Το GeoTapp αποδεικνύει την εργασία στο πεδίο με σφραγισμένες τοποθεσία, ώρα και φωτογραφίες. Συμπληρώνουν το ένα το άλλο.' },
    ru: { tagline: 'Бизнес-система и зарплата или доказательство работы', highlight: 'Sage ведёт бухгалтерию и зарплату. GeoTapp доказывает работу в поле запечатанными местоположением, временем и фото. Дополняют друг друга.' },
  } as any,
  {
    slug: 'geotapp-vs-hubstaff', competitor: 'Hubstaff',
    it: { tagline: 'Monitorare le persone o provare il lavoro', highlight: 'Hubstaff monitora i lavoratori remoti. GeoTapp sigilla gli interventi sul campo, senza tracciamento continuo.' },
    en: { tagline: 'Monitoring people or proving the work', highlight: 'Hubstaff monitors remote workers. GeoTapp seals field jobs, with no continuous tracking.' },
    de: { tagline: 'Menschen überwachen oder Arbeit nachweisen', highlight: 'Hubstaff überwacht Remote-Mitarbeiter. GeoTapp versiegelt Einsätze im Außendienst, ohne durchgehende Verfolgung.' },
    fr: { tagline: 'Surveiller les personnes ou prouver le travail', highlight: 'Hubstaff surveille les télétravailleurs. GeoTapp scelle les interventions sur le terrain, sans suivi continu.' },
    es: { tagline: 'Monitorizar a las personas o probar el trabajo', highlight: 'Hubstaff monitoriza a los trabajadores remotos. GeoTapp sella las intervenciones en campo, sin seguimiento continuo.' },
    pt: { tagline: 'Monitorizar as pessoas ou provar o trabalho', highlight: 'A Hubstaff monitoriza os trabalhadores remotos. A GeoTapp sela as intervenções no terreno, sem seguimento contínuo.' },
    nl: { tagline: 'Mensen monitoren of het werk bewijzen', highlight: 'Hubstaff monitort medewerkers op afstand. GeoTapp verzegelt klussen in het veld, zonder doorlopende tracking.' },
    da: { tagline: 'Overvåge folk eller dokumentere arbejdet', highlight: 'Hubstaff overvåger fjernarbejdere. GeoTapp forsegler opgaverne i marken, uden løbende sporing.' },
    sv: { tagline: 'Övervaka människor eller bevisa arbetet', highlight: 'Hubstaff övervakar distansarbetare. GeoTapp förseglar uppdrag i fält, utan löpande spårning.' },
    nb: { tagline: 'Overvåke folk eller dokumentere arbeidet', highlight: 'Hubstaff overvåker fjernarbeidere. GeoTapp forsegler oppdragene ute i felt, uten løpende sporing.' },
    el: { tagline: 'Παρακολούθηση ανθρώπων ή απόδειξη της εργασίας', highlight: 'Το Hubstaff παρακολουθεί τους απομακρυσμένους εργαζόμενους. Το GeoTapp σφραγίζει τις παρεμβάσεις στο πεδίο, χωρίς συνεχή παρακολούθηση.' },
    ru: { tagline: 'Удалённый мониторинг или доказательство работы', highlight: 'Hubstaff следит за удалёнными сотрудниками. GeoTapp запечатывает работу на выезде, без непрерывного отслеживания.' },
  } as any,
  {
    slug: 'geotapp-vs-nobadge', competitor: 'NoBadge',
    it: { tagline: 'Timbrare le presenze o provare gli interventi', highlight: 'NoBadge registra le presenze. GeoTapp controlla la posizione alla timbratura e sigilla il lavoro in report verificabili.' },
    en: { tagline: 'Clocking in or proving the jobs', highlight: 'NoBadge records attendance. GeoTapp checks the position at clock-in and seals the work in verifiable reports.' },
    de: { tagline: 'Stempeln oder Einsätze nachweisen', highlight: 'NoBadge erfasst die Anwesenheit. GeoTapp prüft die Position beim Stempeln und versiegelt die Arbeit in überprüfbaren Berichten.' },
    fr: { tagline: 'Pointer les présences ou prouver les interventions', highlight: 'NoBadge enregistre les présences. GeoTapp contrôle la position au pointage et scelle le travail dans des rapports vérifiables.' },
    es: { tagline: 'Fichar la asistencia o probar las intervenciones', highlight: 'NoBadge registra la asistencia. GeoTapp comprueba la posición al fichar y sella el trabajo en informes verificables.' },
    pt: { tagline: 'Picar o ponto ou provar as intervenções', highlight: 'A NoBadge regista as presenças. A GeoTapp controla a posição ao picar o ponto e sela o trabalho em relatórios verificáveis.' },
    nl: { tagline: 'Aanwezigheid registreren of klussen bewijzen', highlight: 'NoBadge registreert aanwezigheid. GeoTapp controleert de locatie bij de registratie en verzegelt het werk in controleerbare rapporten.' },
    da: { tagline: 'Stemple fremmøde eller dokumentere opgaverne', highlight: 'NoBadge registrerer fremmøde. GeoTapp kontrollerer positionen ved stempling og forsegler arbejdet i verificerbare rapporter.' },
    sv: { tagline: 'Stämpla in eller bevisa uppdragen', highlight: 'NoBadge registrerar närvaro. GeoTapp kontrollerar positionen vid instämpling och förseglar arbetet i verifierbara rapporter.' },
    nb: { tagline: 'Stemple oppmøte eller dokumentere oppdragene', highlight: 'NoBadge registrerer oppmøte. GeoTapp kontrollerer posisjonen ved stempling og forsegler arbeidet i verifiserbare rapporter.' },
    el: { tagline: 'Χτύπημα κάρτας παρουσιών ή απόδειξη των παρεμβάσεων', highlight: 'Το NoBadge καταγράφει τις παρουσίες. Το GeoTapp ελέγχει την τοποθεσία στο χτύπημα κάρτας και σφραγίζει την εργασία σε επαληθεύσιμες αναφορές.' },
    ru: { tagline: 'Учёт присутствия или доказательство работы', highlight: 'NoBadge фиксирует присутствие. GeoTapp проверяет местоположение при отметке и запечатывает работу в проверяемых отчётах.' },
  } as any,
  {
    slug: 'geotapp-vs-libemax', competitor: 'Libemax',
    it: { tagline: 'Geofence o controllo della posizione falsa', highlight: 'Libemax usa il geofence per la timbratura. GeoTapp alla timbratura rifiuta anche le posizioni simulate: due controlli diversi.' },
    en: { tagline: 'Geofence or fake-location check', highlight: 'Libemax uses a geofence for clock-in. GeoTapp also rejects simulated positions at clock-in: two different checks.' },
    de: { tagline: 'Geofence oder Prüfung auf gefälschte Positionen', highlight: 'Libemax nutzt einen Geofence fürs Stempeln. GeoTapp weist beim Stempeln auch simulierte Positionen ab: zwei verschiedene Prüfungen.' },
    fr: { tagline: 'Géorepérage ou contrôle de la fausse position', highlight: 'Libemax utilise le géorepérage pour le pointage. GeoTapp refuse en plus les positions simulées au pointage : deux contrôles différents.' },
    es: { tagline: 'Geofence o control de la posición falsa', highlight: 'Libemax usa el geofence para el fichaje. GeoTapp, al fichar, rechaza también las posiciones simuladas: dos controles distintos.' },
    pt: { tagline: 'Geofence ou controlo da posição falsa', highlight: 'A Libemax usa o geofence para a picagem. A GeoTapp, ao picar o ponto, rejeita também as posições simuladas: dois controlos diferentes.' },
    nl: { tagline: 'Geofence of controle op valse locaties', highlight: 'Libemax gebruikt geofence voor de registratie. GeoTapp weigert bij de registratie ook gesimuleerde locaties: twee verschillende controles.' },
    da: { tagline: 'Geofence eller kontrol af falsk position', highlight: 'Libemax bruger geofence til stempling. GeoTapp afviser ved stempling også simulerede positioner: to forskellige kontroller.' },
    sv: { tagline: 'Geofence eller kontroll av falsk position', highlight: 'Libemax använder en geofence för instämpling. GeoTapp avvisar vid instämpling också simulerade positioner: två olika kontroller.' },
    nb: { tagline: 'Geofence eller kontroll av falsk posisjon', highlight: 'Libemax bruker geofence til stempling. GeoTapp avviser ved stempling også simulerte posisjoner: to ulike kontroller.' },
    el: { tagline: 'Geofence ή έλεγχος πλαστής τοποθεσίας', highlight: 'Το Libemax χρησιμοποιεί geofence για το χτύπημα κάρτας. Το GeoTapp στο χτύπημα κάρτας απορρίπτει και τις προσομοιωμένες τοποθεσίες: δύο διαφορετικοί έλεγχοι.' },
    ru: { tagline: 'Геозона или проверка подлинности GPS', highlight: 'Libemax использует геозону для отметки. GeoTapp при отметке также отклоняет смоделированные координаты: два разных вида проверки.' },
  } as any,
  {
    slug: 'geotapp-vs-picaponto', competitor: 'PicaPonto',
    it: { tagline: 'Registrare o dimostrare', highlight: 'PicaPonto registra le presenze a basso costo con molti metodi di timbratura. GeoTapp produce un report sigillato che il committente verifica da solo.' },
    en: { tagline: 'Recording or proving', highlight: 'PicaPonto records attendance cheaply with many clock-in methods. GeoTapp produces a sealed report that the client verifies alone.' },
    de: { tagline: 'Erfassen oder belegen', highlight: 'PicaPonto erfasst die Anwesenheit günstig mit vielen Stempelmethoden. GeoTapp erstellt einen versiegelten Bericht, den der Auftraggeber selbst überprüft.' },
    fr: { tagline: 'Enregistrer ou démontrer', highlight: 'PicaPonto enregistre les présences à bas coût, avec de nombreux modes de pointage. GeoTapp produit un rapport scellé que le client vérifie lui-même.' },
    es: { tagline: 'Registrar o demostrar', highlight: 'PicaPonto registra la asistencia a bajo coste con muchos métodos de fichaje. GeoTapp produce un informe sellado que el cliente verifica por su cuenta.' },
    pt: { tagline: 'Registar ou demonstrar', highlight: 'O PicaPonto regista as presenças a baixo custo, com muitos métodos de picagem. A GeoTapp produz um relatório selado que o cliente verifica sozinho.' },
    nl: { tagline: 'Registreren of aantonen', highlight: 'PicaPonto legt aanwezigheid goedkoop vast met veel registratiemethoden. GeoTapp maakt een verzegeld rapport dat de opdrachtgever zelf controleert.' },
    da: { tagline: 'Registrere eller dokumentere', highlight: 'PicaPonto registrerer fremmøde billigt med mange stemplingsmetoder. GeoTapp laver en forseglet rapport, som kunden selv verificerer.' },
    sv: { tagline: 'Registrera eller bevisa', highlight: 'PicaPonto registrerar närvaro billigt med många instämplingsmetoder. GeoTapp tar fram en förseglad rapport som kunden själv verifierar.' },
    nb: { tagline: 'Registrere eller dokumentere', highlight: 'PicaPonto registrerer oppmøte rimelig med mange stemplingsmåter. GeoTapp lager en forseglet rapport som kunden selv verifiserer.' },
    el: { tagline: 'Να καταγράψεις ή να αποδείξεις', highlight: 'Το PicaPonto καταγράφει τις παρουσίες με χαμηλό κόστος και πολλούς τρόπους χτυπήματος κάρτας. Το GeoTapp παράγει μια σφραγισμένη αναφορά που ο πελάτης επαληθεύει μόνος του.' },
    ru: { tagline: 'Учитывать или доказывать', highlight: 'PicaPonto дёшево учитывает присутствие многими методами. GeoTapp создаёт запечатанный отчёт, который клиент проверяет сам.' },
  } as any,
  {
    slug: 'geotapp-vs-blink', competitor: 'Blink',
    it: { tagline: 'Software tedesco per le pulizie o prova sul campo', highlight: 'Blink è molto diffuso tra le pulizie in Germania. GeoTapp aggiunge il controllo della posizione alla timbratura e report verificabili.' },
    en: { tagline: 'German cleaning software or proof in the field', highlight: 'Blink is widely used for cleaning in Germany. GeoTapp adds a position check at clock-in and verifiable reports.' },
    de: { tagline: 'Deutsche Reinigungssoftware oder Nachweis im Außendienst', highlight: 'Blink ist in der Gebäudereinigung in Deutschland weit verbreitet. GeoTapp ergänzt die Positionsprüfung beim Stempeln und überprüfbare Berichte.' },
    fr: { tagline: 'Logiciel allemand de nettoyage ou preuve sur le terrain', highlight: 'Blink est très répandu dans le nettoyage en Allemagne. GeoTapp ajoute le contrôle de la position au pointage et des rapports vérifiables.' },
    es: { tagline: 'Software alemán de limpieza o prueba en campo', highlight: 'Blink está muy extendido en la limpieza en Alemania. GeoTapp añade la comprobación de la posición al fichar e informes verificables.' },
    pt: { tagline: 'Software alemão de limpeza ou prova no terreno', highlight: 'A Blink é muito difundida na limpeza na Alemanha. A GeoTapp acrescenta o controlo da posição ao picar o ponto e relatórios verificáveis.' },
    nl: { tagline: 'Duitse software voor schoonmaak of bewijs in het veld', highlight: 'Blink wordt veel gebruikt in de schoonmaak in Duitsland. GeoTapp voegt de controle van de locatie bij de registratie en controleerbare rapporten toe.' },
    da: { tagline: 'Tysk rengøringssoftware eller dokumentation i marken', highlight: 'Blink er meget udbredt inden for rengøring i Tyskland. GeoTapp tilføjer positionskontrol ved stempling og verificerbare rapporter.' },
    sv: { tagline: 'Tysk städprogramvara eller bevis i fält', highlight: 'Blink är mycket utbrett inom städning i Tyskland. GeoTapp lägger till positionskontroll vid instämpling och verifierbara rapporter.' },
    nb: { tagline: 'Tysk renholdsprogramvare eller dokumentasjon ute i felt', highlight: 'Blink er svært utbredt innen renhold i Tyskland. GeoTapp legger til kontroll av posisjonen ved stempling og verifiserbare rapporter.' },
    el: { tagline: 'Γερμανικό λογισμικό καθαρισμού ή απόδειξη στο πεδίο', highlight: 'Το Blink είναι πολύ διαδεδομένο στον καθαρισμό στη Γερμανία. Το GeoTapp προσθέτει τον έλεγχο της τοποθεσίας στο χτύπημα κάρτας και επαληθεύσιμες αναφορές.' },
    ru: { tagline: 'Немецкое ПО для клининга или доказательство на месте', highlight: 'Blink широко распространён в клининге в Германии. GeoTapp добавляет проверку местоположения при отметке и проверяемые отчёты.' },
  } as any,
  {
    slug: 'geotapp-vs-zucchetti', competitor: 'Zucchetti',
    it: { tagline: 'Gestionale del personale o prova del lavoro', highlight: 'Zucchetti copre tutto il personale, dalle presenze al cedolino. GeoTapp produce la prova che il committente verifica da solo.' },
    en: { tagline: 'Staff management suite or proof of work', highlight: 'Zucchetti covers all staff, from attendance to payslip. GeoTapp produces the proof that the client verifies alone.' },
    de: { tagline: 'Personalverwaltung oder Arbeitsnachweis', highlight: 'Zucchetti deckt die gesamte Personalverwaltung ab, von der Anwesenheit bis zur Lohnabrechnung. GeoTapp liefert den Nachweis, den der Auftraggeber selbst prüft.' },
    fr: { tagline: 'Suite RH ou preuve du travail', highlight: 'Zucchetti couvre tout le personnel, du pointage à la fiche de paie. GeoTapp produit la preuve que le client vérifie lui-même.' },
    es: { tagline: 'Suite de personal o prueba del trabajo', highlight: 'Zucchetti cubre todo el personal, del fichaje a la nómina. GeoTapp produce la prueba que el cliente verifica por su cuenta.' },
    pt: { tagline: 'Suite de gestão do pessoal ou prova do trabalho', highlight: 'A Zucchetti cobre todo o pessoal, das presenças ao recibo de vencimento. A GeoTapp produz a prova que o cliente verifica sozinho.' },
    nl: { tagline: 'Personeelsbeheersysteem of bewijs van het werk', highlight: 'Zucchetti dekt het hele personeelsbeheer, van aanwezigheid tot loonstrook. GeoTapp levert het bewijs dat de opdrachtgever zelf controleert.' },
    da: { tagline: 'Personalesystem eller dokumentation af arbejdet', highlight: 'Zucchetti dækker hele personaleadministrationen, fra fremmøde til lønseddel. GeoTapp laver dokumentationen, som kunden selv verificerer.' },
    sv: { tagline: 'Personalsvit eller arbetsbevis', highlight: 'Zucchetti täcker hela personaladministrationen, från närvaro till lönespecifikation. GeoTapp tar fram beviset som kunden själv verifierar.' },
    nb: { tagline: 'Personalsystem eller dokumentasjon av arbeidet', highlight: 'Zucchetti dekker hele personaladministrasjonen, fra oppmøte til lønnsslipp. GeoTapp lager dokumentasjonen som kunden selv verifiserer.' },
    el: { tagline: 'Σύστημα διαχείρισης προσωπικού ή απόδειξη της εργασίας', highlight: 'Το Zucchetti καλύπτει όλο το προσωπικό, από τις παρουσίες ως τη μισθοδοτική κατάσταση. Το GeoTapp παράγει την απόδειξη που ο πελάτης επαληθεύει μόνος του.' },
    ru: { tagline: 'HR-система или доказательство работы', highlight: 'Zucchetti закрывает весь персонал, от табеля до расчётного листка. GeoTapp даёт доказательство, которое заказчик проверяет сам.' },
  } as any,
  {
    slug: 'geotapp-vs-factorial', competitor: 'Factorial',
    it: { tagline: 'Gestione del personale o prova verificabile sul campo', highlight: 'Factorial tiene in ordine ferie, assenze e cedolini. GeoTapp documenta l\'intervento quando il committente contesta il servizio.' },
    en: { tagline: 'Staff management or verifiable proof in the field', highlight: 'Factorial keeps leave, absences and payslips in order. GeoTapp documents the job when the client disputes the service.' },
    de: { tagline: 'Personalverwaltung oder überprüfbarer Nachweis im Außendienst', highlight: 'Factorial hält Urlaub, Abwesenheiten und Lohnabrechnungen in Ordnung. GeoTapp dokumentiert den Einsatz, wenn der Auftraggeber die Leistung beanstandet.' },
    fr: { tagline: 'Gestion du personnel ou preuve vérifiable sur le terrain', highlight: 'Factorial tient les congés, les absences et les fiches de paie en ordre. GeoTapp documente l\'intervention quand le client conteste la prestation.' },
    es: { tagline: 'Gestión de personal o prueba verificable en campo', highlight: 'Factorial mantiene en orden vacaciones, ausencias y nóminas. GeoTapp documenta la intervención cuando el cliente discute el servicio.' },
    pt: { tagline: 'Gestão do pessoal ou prova verificável no terreno', highlight: 'A Factorial mantém em ordem férias, ausências e recibos de vencimento. A GeoTapp documenta a intervenção quando o cliente contesta o serviço.' },
    nl: { tagline: 'Personeelsbeheer of controleerbaar bewijs in het veld', highlight: 'Factorial houdt verlof, afwezigheid en loonstroken op orde. GeoTapp documenteert de klus wanneer de opdrachtgever de dienst betwist.' },
    da: { tagline: 'Personalestyring eller verificerbar dokumentation i marken', highlight: 'Factorial holder styr på ferie, fravær og lønsedler. GeoTapp dokumenterer opgaven, når kunden bestrider ydelsen.' },
    sv: { tagline: 'Personalhantering eller verifierbart bevis i fält', highlight: 'Factorial håller ordning på semester, frånvaro och lönespecifikationer. GeoTapp dokumenterar uppdraget när kunden ifrågasätter tjänsten.' },
    nb: { tagline: 'Personaladministrasjon eller verifiserbar dokumentasjon ute i felt', highlight: 'Factorial holder orden på ferie, fravær og lønnsslipper. GeoTapp dokumenterer oppdraget når kunden bestrider tjenesten.' },
    el: { tagline: 'Διαχείριση προσωπικού ή επαληθεύσιμη απόδειξη στο πεδίο', highlight: 'Το Factorial κρατά σε τάξη άδειες, απουσίες και μισθοδοτικές καταστάσεις. Το GeoTapp τεκμηριώνει την παρέμβαση όταν ο πελάτης αμφισβητεί την υπηρεσία.' },
    ru: { tagline: 'Управление персоналом или проверяемое доказательство на месте', highlight: 'Factorial держит в порядке отпуска, отсутствия и расчётные листки. GeoTapp документирует работу, когда заказчик оспаривает услугу.' },
  } as any,
];

async function generateMetadataBase({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const m = META[locale] ?? META.en;
  return {
    title: { absolute: m.title },
    description: m.description,
    alternates: buildLocaleAlternates(locale, PATHNAME),
    openGraph: { url: buildCanonicalUrl(locale, PATHNAME), type: 'website', title: m.title, description: m.description, images: [{ url: '/og-default.png', width: 1200, height: 630, alt: m.title }] },
    twitter: { card: 'summary_large_image', title: m.title, description: m.description },
  };
}

export default async function ConfrontoIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = COPY[locale] ?? COPY.en;

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'GeoTapp', item: 'https://geotapp.com' },
      { '@type': 'ListItem', position: 2, name: c.breadcrumb, item: `https://geotapp.com/${locale}${PATHNAME}` },
    ],
  };

  const homeLabel = HOME_LABEL[locale] ?? HOME_LABEL.en;

  const dynamicTitle = {
    it: '🆕 Confronto dinamico: tutti i concorrenti in una pagina',
    en: '🆕 Dynamic comparison: all competitors on one page',
    de: '🆕 Dynamischer Vergleich: alle Mitbewerber auf einer Seite',
    fr: '🆕 Comparatif dynamique : tous les concurrents sur une page',
    es: '🆕 Comparativa dinámica: todos los competidores en una página',
    nl: '🆕 Dynamische vergelijking: alle concurrenten op één pagina',
    pt: '🆕 Comparação dinâmica: todos os concorrentes numa página',
    da: '🆕 Dynamisk sammenligning: alle konkurrenter på én side',
    sv: '🆕 Dynamisk jämförelse: alla konkurrenter på en sida',
    nb: '🆕 Dynamisk sammenligning: alle konkurrenter på én side',
    el: '🆕 Δυναμική σύγκριση: όλοι οι ανταγωνιστές σε μία σελίδα',
    ru: '🆕 Динамическое сравнение: все конкуренты на одной странице',
  }[locale.startsWith('en-') ? 'en' : locale] ?? '🆕 Dynamic comparison: all competitors on one page';

  const dynamicSubtitle = {
    it: 'Scegli un concorrente e vedi la tabella con 12 funzioni. Tutte le alternative confrontate in un solo posto.',
    en: 'Pick a competitor and see a table of 12 features. All the alternatives compared in one place.',
    de: 'Wählen Sie einen Mitbewerber und sehen Sie die Tabelle mit 12 Funktionen. Alle Alternativen an einem Ort verglichen.',
    fr: 'Choisissez un concurrent et consultez le tableau de 12 fonctionnalités. Toutes les alternatives comparées au même endroit.',
    es: 'Elige un competidor y consulta la tabla de 12 funciones. Todas las alternativas comparadas en un solo lugar.',
    nl: 'Kies een concurrent en zie de tabel met 12 functies. Alle alternatieven op één plek.',
    pt: 'Escolha um concorrente e veja a tabela com 12 funcionalidades. Todas as alternativas comparadas num só lugar.',
    da: 'Vælg en konkurrent og se tabellen med 12 funktioner. Alle alternativerne sammenlignet ét sted.',
    sv: 'Välj en konkurrent och se tabellen med 12 funktioner. Alla alternativen jämförda på ett ställe.',
    nb: 'Velg en konkurrent og se tabellen med 12 funksjoner. Alle alternativene sammenlignet på ett sted.',
    el: 'Διάλεξε έναν ανταγωνιστή και δες τον πίνακα με 12 λειτουργίες. Όλες οι εναλλακτικές συγκρίνονται σε ένα μέρος.',
    ru: 'Выберите конкурента и посмотрите таблицу из 12 функций. Все альтернативы сравнены в одном месте.',
  }[locale.startsWith('en-') ? 'en' : locale] ?? 'Pick a competitor and see a table of 12 features.';

  const u = pcUi(locale);
  const dynTitle = dynamicTitle.replace(/^🆕\s*/, '');
  const trialHref = `/${locale}/trial/`;
  const arrow = <ArrowIcon />;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <div className="pc pc-index">
        <V8Css href="pagine-confronti.css" />
      <V8Css href="next-confronti.css" />
        <V8Js src="pagine-confronti.js" />

        <section className="pc-top" data-hero>
          <div className="wrap">
            <nav className="pc-crumb" aria-label={u.crumbAria}>
              <Link href={`/${locale}/`}>{homeLabel}</Link><i>/</i>
              <span aria-current="page">{c.breadcrumb}</span>
            </nav>
            <PcFolioTop locale={locale} section={c.breadcrumb} page={1} />
            <div className="pc-mast">
              <p className="kicker pc-badge hero__fade">{c.badge}</p>
              <h1 className="pc-h1" aria-label={`GeoTapp vs ${c.title_suffix}`}>
                <span className="mask"><span className="ln">GeoTapp</span></span>{' '}
                <span className="mask"><span className="ln">vs&nbsp;<em>{c.title_suffix}</em></span></span>
              </h1>
              <div className="pc-lede hero__fade">
                <p>{c.intro}</p>
                <div className="hero__fade">
                  <TrialCTALink href={trialHref} source="confronto_index" className="btn btn--terra">{c.cta_btn} {arrow}</TrialCTALink>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec pc-idx">
          <div className="wrap">
            <PcFolio locale={locale} section={u.secIndex} page={2} />
            <h2 className="sr">GeoTapp vs {c.title_suffix}</h2>
            <div className="pc-cards">
              <Link href={`/${locale}/confronto/dinamico/`} className="pc-card pc-card--hi" data-rv>
                <span className="pc-card__n">{u.newTag}</span>
                <h3>{dynTitle}</h3>
                <p>{dynamicSubtitle}</p>
                <span className="pc-card__go">{u.openTool} {arrow}</span>
              </Link>
              {COMPARISONS.map((item: any, i: number) => {
                const loc = item[locale] ?? item.en;
                return (
                  <Link
                    key={item.slug}
                    href={`/${locale}${translatePath(`/confronto/${item.slug}/`, locale as AppLocale)}`}
                    className="pc-card"
                    data-rv
                  >
                    <span className="pc-card__n">{String(i + 1).padStart(2, '0')}</span>
                    <h3>GeoTapp vs <em>{item.competitor}</em></h3>
                    <p className="pc-card__t">{loc.tagline}</p>
                    <p>{loc.highlight}</p>
                    <span className="pc-card__go">{u.readCompare} {arrow}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <PcNastro locale={locale} />
        <V8PressBar locale={locale} />
        <RegionalNote variant="v8" block={isRegionLocale(locale) ? regionalPageBlock('compare-index', locale) : null} />

        <PcClosing title={c.cta_title} text={c.cta_desc}>
          <TrialCTALink href={trialHref} source="confronto_index" className="btn btn--terra">{c.cta_btn} {arrow}</TrialCTALink>
        </PcClosing>
      </div>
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
