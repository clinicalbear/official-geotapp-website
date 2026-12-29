/**
 * Template informativa privacy GPS per i lavoratori. La struttura sono i 7
 * elementi obbligatori dell'art. 13 GDPR (uguali in tutta la UE): qui non c'è
 * nulla di inventato per-paese, solo la cornice GDPR compilata coi dati che
 * l'utente inserisce + l'autorità di controllo del Paese scelto (dai dossier).
 *
 * Disclaimer obbligatorio in pagina: è una bozza, non consulenza legale.
 */

export type InfLocale = 'it' | 'en' | 'de' | 'fr' | 'es' | 'nl' | 'pt' | 'da' | 'sv' | 'nb' | 'el' | 'ru';

export interface InfInputs {
  azienda: string;
  paese: string; // nome localizzato
  finalita: string;
  quando: string;
  conservazione: string;
  dpo?: string;
  autorita: string; // ente autorità di controllo
  /**
   * true se il sistema esegue controlli tecnici anti-manomissione (rilevazione
   * di dispositivo modificato/root o di posizione simulata). Opzionale perché
   * questo generatore è aperto a chiunque: non tutti i sistemi li fanno, e
   * dichiarare una categoria di dati non trattata sarebbe scorretto quanto
   * ometterla. Chi li fa DEVE dichiararli: sono dati sul dispositivo del
   * lavoratore, non solo la sua posizione.
   */
  integritaDispositivo?: boolean;
}

interface Sezione {
  titolo: string;
  testo: string; // con placeholder {azienda} {paese} {finalita} {quando} {conservazione} {autorita}
}

interface Template {
  titolo: string;
  intro: string;
  sezioni: Sezione[];
  dpoLine: string; // {dpo}
  chiusura: string;
}

const T: Record<InfLocale, Template> = {
  it: {
    titolo: 'Informativa sul trattamento dei dati di geolocalizzazione dei lavoratori',
    intro: 'Ai sensi degli artt. 13 e 14 del Regolamento (UE) 2016/679 (GDPR), {azienda} fornisce le seguenti informazioni sul trattamento dei dati di geolocalizzazione del personale.',
    sezioni: [
      { titolo: '1. Titolare del trattamento', testo: 'Il titolare del trattamento è {azienda}.' },
      { titolo: '2. Finalità e base giuridica', testo: 'I dati sono trattati per la seguente finalità: {finalita}. {baseGiuridica}' },
      { titolo: '3. Categorie di dati', testo: 'Vengono trattati dati di geolocalizzazione (posizione del dispositivo o del veicolo) associati al lavoratore.{integritaDispositivo}' },
      { titolo: '4. Quando e come', testo: 'La posizione è rilevata {quando}. Il trattamento è proporzionato alla finalità e non comporta un controllo a distanza continuativo dei lavoratori.' },
      { titolo: '5. Destinatari', testo: 'I dati sono accessibili al personale autorizzato e ai responsabili del trattamento (ad es. il fornitore del software), che li trattano per conto del titolare.' },
      { titolo: '6. Conservazione', testo: 'I dati sono conservati per {conservazione} e poi cancellati o anonimizzati.{conservazioneLegale}' },
      { titolo: '7. Diritti dell’interessato', testo: 'Il lavoratore può esercitare i diritti di accesso, rettifica, cancellazione, limitazione, opposizione e portabilità, e proporre reclamo all’autorità di controllo.' },
      { titolo: '8. Autorità di controllo', testo: 'Autorità di controllo competente per reclami: {autorita} ({paese}).' },
    ],
    dpoLine: 'Responsabile della protezione dei dati (DPO): {dpo}.',
    chiusura: 'La presente informativa è una bozza generata automaticamente e non costituisce consulenza legale. Verificarne i contenuti con un professionista prima dell’uso.',
  },
  en: {
    titolo: 'Privacy notice on the processing of workers’ geolocation data',
    intro: 'Pursuant to Articles 13 and 14 of Regulation (EU) 2016/679 (GDPR), {azienda} provides the following information on the processing of staff geolocation data.',
    sezioni: [
      { titolo: '1. Data controller', testo: 'The data controller is {azienda}.' },
      { titolo: '2. Purpose and legal basis', testo: 'Data is processed for the following purpose: {finalita}. {baseGiuridica}' },
      { titolo: '3. Categories of data', testo: 'Geolocation data (device or vehicle position) linked to the worker is processed.{integritaDispositivo}' },
      { titolo: '4. When and how', testo: 'Position is recorded {quando}. The processing is proportionate to its purpose and does not amount to continuous remote monitoring of workers.' },
      { titolo: '5. Recipients', testo: 'Data is accessible to authorised staff and to processors (e.g. the software provider), who process it on the controller’s behalf.' },
      { titolo: '6. Retention', testo: 'Data is kept for {conservazione} and then deleted or anonymised.{conservazioneLegale}' },
      { titolo: '7. Data subject rights', testo: 'The worker may exercise the rights of access, rectification, erasure, restriction, objection and portability, and lodge a complaint with the supervisory authority.' },
      { titolo: '8. Supervisory authority', testo: 'Supervisory authority competent for complaints: {autorita} ({paese}).' },
    ],
    dpoLine: 'Data Protection Officer (DPO): {dpo}.',
    chiusura: 'This notice is an automatically generated draft and does not constitute legal advice. Have it reviewed by a professional before use.',
  },
  de: {
    titolo: 'Datenschutzhinweis zur Verarbeitung von Standortdaten der Mitarbeiter',
    intro: 'Gemäß Art. 13 und 14 der Verordnung (EU) 2016/679 (DSGVO) informiert {azienda} über die Verarbeitung der Standortdaten der Mitarbeiter.',
    sezioni: [
      { titolo: '1. Verantwortlicher', testo: 'Verantwortlicher ist {azienda}.' },
      { titolo: '2. Zweck und Rechtsgrundlage', testo: 'Die Daten werden zu folgendem Zweck verarbeitet: {finalita}. {baseGiuridica}' },
      { titolo: '3. Datenkategorien', testo: 'Verarbeitet werden Standortdaten (Position des Geräts oder Fahrzeugs), die dem Mitarbeiter zugeordnet sind.{integritaDispositivo}' },
      { titolo: '4. Wann und wie', testo: 'Die Position wird {quando} erfasst. Die Verarbeitung ist verhältnismäßig und stellt keine kontinuierliche Fernüberwachung dar.' },
      { titolo: '5. Empfänger', testo: 'Zugriff haben befugte Mitarbeiter und Auftragsverarbeiter (z. B. der Softwareanbieter), die im Auftrag des Verantwortlichen handeln.' },
      { titolo: '6. Speicherdauer', testo: 'Die Daten werden für {conservazione} gespeichert und danach gelöscht oder anonymisiert.{conservazioneLegale}' },
      { titolo: '7. Rechte der betroffenen Person', testo: 'Der Mitarbeiter hat das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Widerspruch und Übertragbarkeit sowie auf Beschwerde bei der Aufsichtsbehörde.' },
      { titolo: '8. Aufsichtsbehörde', testo: 'Zuständige Aufsichtsbehörde für Beschwerden: {autorita} ({paese}).' },
    ],
    dpoLine: 'Datenschutzbeauftragter (DSB): {dpo}.',
    chiusura: 'Dieser Hinweis ist ein automatisch erstellter Entwurf und stellt keine Rechtsberatung dar. Vor der Verwendung von einer Fachperson prüfen lassen.',
  },
  fr: {
    titolo: 'Information sur le traitement des données de géolocalisation des salariés',
    intro: 'Conformément aux articles 13 et 14 du Règlement (UE) 2016/679 (RGPD), {azienda} fournit les informations suivantes sur le traitement des données de géolocalisation du personnel.',
    sezioni: [
      { titolo: '1. Responsable du traitement', testo: 'Le responsable du traitement est {azienda}.' },
      { titolo: '2. Finalité et base légale', testo: 'Les données sont traitées pour la finalité suivante : {finalita}. {baseGiuridica}' },
      { titolo: '3. Catégories de données', testo: 'Sont traitées des données de géolocalisation (position de l’appareil ou du véhicule) liées au salarié.{integritaDispositivo}' },
      { titolo: '4. Quand et comment', testo: 'La position est enregistrée {quando}. Le traitement est proportionné à sa finalité et ne constitue pas une surveillance permanente.' },
      { titolo: '5. Destinataires', testo: 'Les données sont accessibles au personnel autorisé et aux sous-traitants (par ex. le fournisseur du logiciel), agissant pour le compte du responsable.' },
      { titolo: '6. Conservation', testo: 'Les données sont conservées pendant {conservazione} puis supprimées ou anonymisées.{conservazioneLegale}' },
      { titolo: '7. Droits de la personne concernée', testo: 'Le salarié peut exercer ses droits d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité, et introduire une réclamation auprès de l’autorité de contrôle.' },
      { titolo: '8. Autorité de contrôle', testo: 'Autorité de contrôle compétente pour les réclamations : {autorita} ({paese}).' },
    ],
    dpoLine: 'Délégué à la protection des données (DPO) : {dpo}.',
    chiusura: 'Cette information est un projet généré automatiquement et ne constitue pas un conseil juridique. À faire vérifier par un professionnel avant utilisation.',
  },
  es: {
    titolo: 'Información sobre el tratamiento de datos de geolocalización de los trabajadores',
    intro: 'Conforme a los artículos 13 y 14 del Reglamento (UE) 2016/679 (RGPD), {azienda} facilita la siguiente información sobre el tratamiento de los datos de geolocalización del personal.',
    sezioni: [
      { titolo: '1. Responsable del tratamiento', testo: 'El responsable del tratamiento es {azienda}.' },
      { titolo: '2. Finalidad y base jurídica', testo: 'Los datos se tratan para la siguiente finalidad: {finalita}. {baseGiuridica}' },
      { titolo: '3. Categorías de datos', testo: 'Se tratan datos de geolocalización (posición del dispositivo o del vehículo) vinculados al trabajador.{integritaDispositivo}' },
      { titolo: '4. Cuándo y cómo', testo: 'La posición se registra {quando}. El tratamiento es proporcionado a su finalidad y no supone una vigilancia continua a distancia.' },
      { titolo: '5. Destinatarios', testo: 'Los datos son accesibles al personal autorizado y a los encargados del tratamiento (p. ej. el proveedor del software), que actúan por cuenta del responsable.' },
      { titolo: '6. Conservación', testo: 'Los datos se conservan durante {conservazione} y después se suprimen o anonimizan.{conservazioneLegale}' },
      { titolo: '7. Derechos del interesado', testo: 'El trabajador puede ejercer los derechos de acceso, rectificación, supresión, limitación, oposición y portabilidad, y presentar una reclamación ante la autoridad de control.' },
      { titolo: '8. Autoridad de control', testo: 'Autoridad de control competente para reclamaciones: {autorita} ({paese}).' },
    ],
    dpoLine: 'Delegado de Protección de Datos (DPO): {dpo}.',
    chiusura: 'Esta información es un borrador generado automáticamente y no constituye asesoramiento legal. Revísala con un profesional antes de usarla.',
  },
  nl: {
    titolo: 'Privacyverklaring over de verwerking van locatiegegevens van werknemers',
    intro: 'Overeenkomstig de artikelen 13 en 14 van Verordening (EU) 2016/679 (AVG) verstrekt {azienda} de volgende informatie over de verwerking van locatiegegevens van het personeel.',
    sezioni: [
      { titolo: '1. Verwerkingsverantwoordelijke', testo: 'De verwerkingsverantwoordelijke is {azienda}.' },
      { titolo: '2. Doel en rechtsgrond', testo: 'De gegevens worden verwerkt voor het volgende doel: {finalita}. {baseGiuridica}' },
      { titolo: '3. Categorieën gegevens', testo: 'Er worden locatiegegevens (positie van het apparaat of voertuig) verwerkt die aan de werknemer zijn gekoppeld.{integritaDispositivo}' },
      { titolo: '4. Wanneer en hoe', testo: 'De positie wordt {quando} vastgelegd. De verwerking is evenredig aan het doel en vormt geen continue controle op afstand.' },
      { titolo: '5. Ontvangers', testo: 'De gegevens zijn toegankelijk voor bevoegd personeel en verwerkers (bijv. de softwareleverancier), die namens de verantwoordelijke handelen.' },
      { titolo: '6. Bewaring', testo: 'De gegevens worden {conservazione} bewaard en daarna verwijderd of geanonimiseerd.{conservazioneLegale}' },
      { titolo: '7. Rechten van de betrokkene', testo: 'De werknemer kan de rechten op inzage, rectificatie, wissing, beperking, bezwaar en overdraagbaarheid uitoefenen en een klacht indienen bij de toezichthoudende autoriteit.' },
      { titolo: '8. Toezichthoudende autoriteit', testo: 'Bevoegde toezichthoudende autoriteit voor klachten: {autorita} ({paese}).' },
    ],
    dpoLine: 'Functionaris voor gegevensbescherming (FG): {dpo}.',
    chiusura: 'Deze verklaring is een automatisch gegenereerd concept en vormt geen juridisch advies. Laat het vóór gebruik door een professional controleren.',
  },
  pt: {
    titolo: "Informação sobre o tratamento dos dados de geolocalização dos trabalhadores",
    intro: "Nos termos dos artigos 13.º e 14.º do Regulamento (UE) 2016/679 (RGPD), {azienda} presta as seguintes informações sobre o tratamento dos dados de geolocalização do pessoal.",
    sezioni: [
      { titolo: "1. Responsável pelo tratamento", testo: "O responsável pelo tratamento é {azienda}." },
      { titolo: "2. Finalidade e fundamento jurídico", testo: "Os dados são tratados para a seguinte finalidade: {finalita}. {baseGiuridica}" },
      { titolo: "3. Categorias de dados", testo: "São tratados dados de geolocalização (posição do dispositivo ou do veículo) associados ao trabalhador.{integritaDispositivo}" },
      { titolo: "4. Quando e como", testo: "A posição é recolhida {quando}. O tratamento é proporcional à finalidade e não implica um controlo à distância contínuo dos trabalhadores." },
      { titolo: "5. Destinatários", testo: "Os dados são acessíveis ao pessoal autorizado e aos subcontratantes (por exemplo, o fornecedor do software), que os tratam por conta do responsável pelo tratamento." },
      { titolo: "6. Conservação", testo: "Os dados são conservados durante {conservazione} e, em seguida, eliminados ou anonimizados.{conservazioneLegale}" },
      { titolo: "7. Direitos do titular dos dados", testo: "O trabalhador pode exercer os direitos de acesso, retificação, apagamento, limitação, oposição e portabilidade, bem como apresentar reclamação à autoridade de controlo." },
      { titolo: "8. Autoridade de controlo", testo: "Autoridade de controlo competente para reclamações: {autorita} ({paese})." },
    ],
    dpoLine: "Encarregado da proteção de dados (EPD): {dpo}.",
    chiusura: "A presente informação é um rascunho gerado automaticamente e não constitui aconselhamento jurídico. Verifique o seu conteúdo com um profissional antes de a utilizar.",
  },
  da: {
    titolo: "Oplysninger om behandling af medarbejderes geolokaliseringsdata",
    intro: "I henhold til artikel 13 og 14 i forordning (EU) 2016/679 (Databeskyttelsesforordningen, GDPR) giver {azienda} hermed følgende oplysninger om behandlingen af personalets geolokaliseringsdata.",
    sezioni: [
      { titolo: "1. Dataansvarlig", testo: "Den dataansvarlige er {azienda}." },
      { titolo: "2. Formål og retsgrundlag", testo: "Dataene behandles til følgende formål: {finalita}. {baseGiuridica}" },
      { titolo: "3. Kategorier af data", testo: "Der behandles geolokaliseringsdata (enhedens eller køretøjets position) knyttet til medarbejderen.{integritaDispositivo}" },
      { titolo: "4. Hvornår og hvordan", testo: "Positionen registreres {quando}. Behandlingen står i rimeligt forhold til formålet og indebærer ikke en vedvarende fjernovervågning af medarbejderne." },
      { titolo: "5. Modtagere", testo: "Dataene er tilgængelige for autoriseret personale og for databehandlere (f.eks. softwareleverandøren), som behandler dem på vegne af den dataansvarlige." },
      { titolo: "6. Opbevaring", testo: "Dataene opbevares i {conservazione} og slettes eller anonymiseres derefter.{conservazioneLegale}" },
      { titolo: "7. Den registreredes rettigheder", testo: "Medarbejderen kan udøve retten til indsigt, berigtigelse, sletning, begrænsning, indsigelse og dataportabilitet samt indgive klage til tilsynsmyndigheden." },
      { titolo: "8. Tilsynsmyndighed", testo: "Kompetent tilsynsmyndighed for klager: {autorita} ({paese})." },
    ],
    dpoLine: "Databeskyttelsesrådgiver (DPO): {dpo}.",
    chiusura: "Disse oplysninger er et automatisk genereret udkast og udgør ikke juridisk rådgivning. Få indholdet kontrolleret af en fagperson inden brug.",
  },
  sv: {
    titolo: "Information om behandling av anställdas geolokaliseringsuppgifter",
    intro: "I enlighet med artiklarna 13 och 14 i förordning (EU) 2016/679 (dataskyddsförordningen, GDPR) lämnar {azienda} följande information om behandlingen av personalens geolokaliseringsuppgifter.",
    sezioni: [
      { titolo: "1. Personuppgiftsansvarig", testo: "Personuppgiftsansvarig är {azienda}." },
      { titolo: "2. Ändamål och rättslig grund", testo: "Uppgifterna behandlas för följande ändamål: {finalita}. {baseGiuridica}" },
      { titolo: "3. Kategorier av uppgifter", testo: "Geolokaliseringsuppgifter behandlas (positionen för enheten eller fordonet) kopplade till arbetstagaren.{integritaDispositivo}" },
      { titolo: "4. När och hur", testo: "Positionen registreras {quando}. Behandlingen står i proportion till ändamålet och innebär inte en fortlöpande kontroll på distans av arbetstagarna." },
      { titolo: "5. Mottagare", testo: "Uppgifterna är tillgängliga för behörig personal och för personuppgiftsbiträden (till exempel programvaruleverantören), som behandlar dem för den personuppgiftsansvariges räkning." },
      { titolo: "6. Lagring", testo: "Uppgifterna lagras under {conservazione} och raderas eller anonymiseras därefter.{conservazioneLegale}" },
      { titolo: "7. Den registrerades rättigheter", testo: "Arbetstagaren kan utöva rätten till tillgång, rättelse, radering, begränsning, invändning och dataportabilitet samt lämna in klagomål till tillsynsmyndigheten." },
      { titolo: "8. Tillsynsmyndighet", testo: "Behörig tillsynsmyndighet för klagomål: {autorita} ({paese})." },
    ],
    dpoLine: "Dataskyddsombud (DPO): {dpo}.",
    chiusura: "Denna information är ett automatiskt genererat utkast och utgör inte juridisk rådgivning. Kontrollera innehållet med en yrkesverksam innan användning.",
  },
  nb: {
    titolo: "Personvernerklæring om behandling av geolokaliseringsdata for arbeidstakere",
    intro: "I henhold til artikkel 13 og 14 i forordning (EU) 2016/679 (personvernforordningen / GDPR) gir {azienda} følgende informasjon om behandlingen av geolokaliseringsdata for de ansatte.",
    sezioni: [
      { titolo: "1. Behandlingsansvarlig", testo: "Behandlingsansvarlig er {azienda}." },
      { titolo: "2. Formål og rettslig grunnlag", testo: "Dataene behandles for følgende formål: {finalita}. {baseGiuridica}" },
      { titolo: "3. Kategorier av personopplysninger", testo: "Det behandles geolokaliseringsdata (posisjonen til enheten eller kjøretøyet) knyttet til arbeidstakeren.{integritaDispositivo}" },
      { titolo: "4. Når og hvordan", testo: "Posisjonen registreres {quando}. Behandlingen står i forhold til formålet og innebærer ikke en kontinuerlig fjernkontroll av arbeidstakerne." },
      { titolo: "5. Mottakere", testo: "Dataene er tilgjengelige for autorisert personell og for databehandlere (for eksempel programvareleverandøren), som behandler dem på vegne av den behandlingsansvarlige." },
      { titolo: "6. Lagring", testo: "Dataene lagres i {conservazione} og deretter slettes eller anonymiseres.{conservazioneLegale}" },
      { titolo: "7. Den registrertes rettigheter", testo: "Arbeidstakeren kan utøve retten til innsyn, retting, sletting, begrensning, innsigelse og dataportabilitet, samt klage til tilsynsmyndigheten." },
      { titolo: "8. Tilsynsmyndighet", testo: "Tilsynsmyndighet med ansvar for klager: {autorita} ({paese})." },
    ],
    dpoLine: "Personvernombud (DPO): {dpo}.",
    chiusura: "Denne personvernerklæringen er et automatisk generert utkast og utgjør ikke juridisk rådgivning. Få innholdet kontrollert av en fagperson før bruk.",
  },
  el: {
    titolo: "Ενημέρωση για την επεξεργασία δεδομένων γεωεντοπισμού των εργαζομένων",
    intro: "Σύμφωνα με τα άρθρα 13 και 14 του Κανονισμού (ΕΕ) 2016/679 (ΓΚΠΔ), η εταιρεία {azienda} παρέχει τις ακόλουθες πληροφορίες για την επεξεργασία των δεδομένων γεωεντοπισμού του προσωπικού.",
    sezioni: [
      { titolo: "1. Υπεύθυνος επεξεργασίας", testo: "Υπεύθυνος επεξεργασίας είναι η εταιρεία {azienda}." },
      { titolo: "2. Σκοπός και νομική βάση", testo: "Τα δεδομένα υποβάλλονται σε επεξεργασία για τον ακόλουθο σκοπό: {finalita}. {baseGiuridica}" },
      { titolo: "3. Κατηγορίες δεδομένων", testo: "Υποβάλλονται σε επεξεργασία δεδομένα γεωεντοπισμού (τοποθεσία της συσκευής ή του οχήματος) που συνδέονται με τον εργαζόμενο.{integritaDispositivo}" },
      { titolo: "4. Πότε και πώς", testo: "Η τοποθεσία καταγράφεται {quando}. Η επεξεργασία είναι ανάλογη προς τον σκοπό και δεν συνεπάγεται συνεχή εξ αποστάσεως έλεγχο των εργαζομένων." },
      { titolo: "5. Αποδέκτες", testo: "Τα δεδομένα είναι προσβάσιμα στο εξουσιοδοτημένο προσωπικό και στους εκτελούντες την επεξεργασία (π.χ. τον πάροχο του λογισμικού), οι οποίοι τα επεξεργάζονται για λογαριασμό του υπευθύνου επεξεργασίας." },
      { titolo: "6. Διατήρηση", testo: "Τα δεδομένα διατηρούνται για {conservazione} και στη συνέχεια διαγράφονται ή ανωνυμοποιούνται.{conservazioneLegale}" },
      { titolo: "7. Δικαιώματα του υποκειμένου των δεδομένων", testo: "Ο εργαζόμενος μπορεί να ασκήσει τα δικαιώματα πρόσβασης, διόρθωσης, διαγραφής, περιορισμού, εναντίωσης και φορητότητας, καθώς και να υποβάλει καταγγελία στην εποπτική αρχή." },
      { titolo: "8. Εποπτική αρχή", testo: "Αρμόδια εποπτική αρχή για καταγγελίες: {autorita} ({paese})." },
    ],
    dpoLine: "Υπεύθυνος Προστασίας Δεδομένων (DPO): {dpo}.",
    chiusura: "Η παρούσα ενημέρωση είναι ένα αυτόματα παραγόμενο προσχέδιο και δεν αποτελεί νομική συμβουλή. Έλεγξε το περιεχόμενό της με έναν επαγγελματία πριν τη χρησιμοποιήσεις.",
  },
  ru: {
    titolo: "Уведомление об обработке данных о геолокации работников",
    intro: "В соответствии со статьями 13 и 14 Регламента (ЕС) 2016/679 (GDPR) компания {azienda} предоставляет следующую информацию об обработке данных о геолокации персонала.",
    sezioni: [
      { titolo: "1. Контролёр данных", testo: "Контролёром обработки данных является {azienda}." },
      { titolo: "2. Цели и правовое основание", testo: "Данные обрабатываются в следующих целях: {finalita}. {baseGiuridica}" },
      { titolo: "3. Категории данных", testo: "Обрабатываются данные о геолокации (местоположение устройства или транспортного средства), связанные с работником.{integritaDispositivo}" },
      { titolo: "4. Когда и как", testo: "Местоположение фиксируется {quando}. Обработка соразмерна цели и не предполагает непрерывного дистанционного контроля за работниками." },
      { titolo: "5. Получатели данных", testo: "Доступ к данным имеют уполномоченный персонал и обработчики данных (например, поставщик программного обеспечения), которые обрабатывают их по поручению контролёра." },
      { titolo: "6. Хранение", testo: "Данные хранятся в течение {conservazione}, после чего удаляются или анонимизируются.{conservazioneLegale}" },
      { titolo: "7. Права субъекта данных", testo: "Работник вправе осуществлять права на доступ, исправление, удаление, ограничение обработки, возражение и переносимость данных, а также подать жалобу в надзорный орган." },
      { titolo: "8. Надзорный орган", testo: "Надзорный орган, компетентный рассматривать жалобы: {autorita} ({paese})." },
    ],
    dpoLine: "Должностное лицо по защите данных (DPO): {dpo}.",
    chiusura: "Настоящее уведомление является автоматически сгенерированным черновиком и не представляет собой юридическую консультацию. Перед использованием проверьте его содержание у специалиста.",
  },
};

// ── Cogestione / rappresentanza dei lavoratori (diritto del lavoro nazionale) ──
// Dove la legge prevede la co-decisione della rappresentanza dei lavoratori,
// l'introduzione di un sistema OGGETTIVAMENTE IDONEO al controllo va concertata
// PRIMA dell'attivazione, a prescindere dalla finalità (la "objektive Eignung"
// del § 87 Abs. 1 Nr. 6 BetrVG). Il riferimento normativo è per-Paese, il testo è
// localizzato per lingua UI. Elenco verificato ed estendibile: regimi di
// co-determinazione/consultazione del consiglio aziendale o sindacale per i
// principali mercati UE/SEE in cui operiamo.
const CODETERM_REF: Record<string, string> = {
  DE: '§ 87 Abs. 1 Nr. 6 BetrVG',
  AT: '§ 96 Abs. 1 Z 3 ArbVG',
  NL: 'art. 27 WOR',
  FR: 'art. L2312-38 Code du travail (CSE)',
  IT: 'art. 4 L. 300/1970 (Statuto dei lavoratori)',
  ES: 'art. 64 Estatuto de los Trabajadores, art. 90 LOPDGDD',
  PT: 'Código do Trabalho (comissão de trabalhadores)',
  SE: 'MBL (lag 1976:580)',
  NO: 'aml § 9-2',
  DK: 'DA/LO-aftalen om kontrolforanstaltninger',
  FI: 'yhteistoimintalaki (1333/2021)',
};

const CODETERM_SECTION: Record<InfLocale, { titolo: string; testo: string }> = {
  it: { titolo: '10. Cogestione e rappresentanza dei lavoratori', testo: "L'introduzione e l'utilizzo di questo sistema possono essere soggetti ai diritti di cogestione o consultazione della rappresentanza dei lavoratori (ad es. il consiglio aziendale) ai sensi di {ref}, poiché il sistema è oggettivamente idoneo al controllo del comportamento e della prestazione, a prescindere dalla finalità dichiarata. Dove tale rappresentanza esiste, va coinvolta e, ove previsto, occorre stipulare un accordo (ad es. un accordo aziendale) prima dell'attivazione del sistema in {paese}." },
  en: { titolo: '10. Employee co-determination and representation', testo: 'The introduction and use of this system may be subject to the co-determination or consultation rights of employee representation (e.g. the works council) under {ref}, because the system is objectively capable of monitoring behaviour and performance, regardless of its stated purpose. Where such representation exists, it must be involved and, where applicable, an agreement (e.g. a works agreement) must be concluded before the system is activated in {paese}.' },
  de: { titolo: '10. Mitbestimmung und Arbeitnehmervertretung', testo: 'Die Einführung und Anwendung dieses Systems kann der Mitbestimmung bzw. Beteiligung der Arbeitnehmervertretung (z. B. des Betriebsrats) gemäß {ref} unterliegen, da das System objektiv zur Verhaltens- und Leistungskontrolle geeignet ist, unabhängig von seinem erklärten Zweck. Wo eine solche Vertretung besteht, ist sie zu beteiligen; vor der Aktivierung des Systems in {paese} ist, soweit vorgesehen, eine Vereinbarung (z. B. eine Betriebsvereinbarung) abzuschließen.' },
  fr: { titolo: '10. Cogestion et représentation du personnel', testo: "L’introduction et l’utilisation de ce système peuvent être soumises aux droits de cogestion ou de consultation de la représentation du personnel (par ex. le comité social et économique) sur le fondement suivant : {ref}, car le système est objectivement de nature à contrôler le comportement et la performance, indépendamment de sa finalité déclarée. Lorsqu’une telle représentation existe, elle doit être associée et, le cas échéant, un accord (par ex. un accord d’entreprise) doit être conclu avant l’activation du système en {paese}." },
  es: { titolo: '10. Cogestión y representación de los trabajadores', testo: 'La introducción y el uso de este sistema pueden estar sujetos a los derechos de cogestión o consulta de la representación de los trabajadores (p. ej. el comité de empresa) conforme a {ref}, ya que el sistema es objetivamente idóneo para controlar el comportamiento y el rendimiento, con independencia de su finalidad declarada. Cuando exista dicha representación, debe implicársela y, en su caso, celebrar un acuerdo (p. ej. un convenio de empresa) antes de activar el sistema en {paese}.' },
  nl: { titolo: '10. Medezeggenschap en werknemersvertegenwoordiging', testo: 'De invoering en het gebruik van dit systeem kunnen onderworpen zijn aan de medezeggenschaps- of instemmingsrechten van de werknemersvertegenwoordiging (bijv. de ondernemingsraad) op grond van {ref}, omdat het systeem objectief geschikt is om gedrag en prestaties te controleren, ongeacht het verklaarde doel. Waar een dergelijke vertegenwoordiging bestaat, moet zij worden betrokken en moet, indien van toepassing, vóór de activering van het systeem in {paese} een overeenkomst (bijv. een ondernemingsovereenkomst) worden gesloten.' },
  pt: { titolo: '10. Cogestão e representação dos trabalhadores', testo: 'A introdução e a utilização deste sistema podem estar sujeitas aos direitos de cogestão ou consulta da representação dos trabalhadores (por ex. a comissão de trabalhadores) nos termos da seguinte norma: {ref}, uma vez que o sistema é objetivamente idóneo para controlar o comportamento e o desempenho, independentemente da finalidade declarada. Onde exista tal representação, deve ser envolvida e, se aplicável, deve ser celebrado um acordo (por ex. um acordo de empresa) antes da ativação do sistema em {paese}.' },
  da: { titolo: '10. Medbestemmelse og medarbejderrepræsentation', testo: 'Indførelsen og brugen af dette system kan være underlagt medbestemmelses- eller høringsrettigheder for medarbejderrepræsentationen (f.eks. samarbejdsudvalget) i henhold til {ref}, da systemet objektivt er egnet til at kontrollere adfærd og præstation, uanset det erklærede formål. Hvor en sådan repræsentation findes, skal den inddrages, og der skal, hvor det er relevant, indgås en aftale (f.eks. en virksomhedsaftale), før systemet aktiveres i {paese}.' },
  sv: { titolo: '10. Medbestämmande och arbetstagarrepresentation', testo: 'Införandet och användningen av detta system kan omfattas av arbetstagarrepresentationens (t.ex. företagsrådets) rätt till medbestämmande eller samråd enligt {ref}, eftersom systemet objektivt är ägnat att kontrollera beteende och prestation, oavsett det uppgivna syftet. Där sådan representation finns ska den involveras, och i förekommande fall ska ett avtal (t.ex. ett lokalt kollektivavtal) ingås innan systemet aktiveras i {paese}.' },
  nb: { titolo: '10. Medbestemmelse og arbeidstakerrepresentasjon', testo: 'Innføringen og bruken av dette systemet kan være underlagt arbeidstakerrepresentasjonens (f.eks. arbeidsmiljøutvalgets) rett til medbestemmelse eller drøfting i henhold til {ref}, fordi systemet objektivt er egnet til å kontrollere atferd og ytelse, uavhengig av det oppgitte formålet. Der slik representasjon finnes, skal den involveres, og det skal om nødvendig inngås en avtale (f.eks. en virksomhetsavtale) før systemet aktiveres i {paese}.' },
  el: { titolo: '10. Συναπόφαση και εκπροσώπηση των εργαζομένων', testo: 'Η εισαγωγή και η χρήση αυτού του συστήματος μπορεί να υπόκεινται στα δικαιώματα συναπόφασης ή διαβούλευσης της εκπροσώπησης των εργαζομένων (π.χ. του εργοστασιακού συμβουλίου) σύμφωνα με {ref}, επειδή το σύστημα είναι αντικειμενικά πρόσφορο για τον έλεγχο της συμπεριφοράς και της απόδοσης, ανεξάρτητα από τον δηλωμένο σκοπό. Όπου υπάρχει τέτοια εκπροσώπηση, πρέπει να συμμετέχει και, όπου προβλέπεται, πρέπει να συναφθεί συμφωνία (π.χ. επιχειρησιακή συμφωνία) πριν από την ενεργοποίηση του συστήματος στη χώρα: {paese}.' },
  ru: { titolo: '10. Соучастие и представительство работников', testo: 'Внедрение и использование этой системы могут подпадать под права работников на соучастие или консультации через их представительство (например, производственный совет) согласно {ref}, поскольку система объективно пригодна для контроля поведения и результативности независимо от заявленной цели. При наличии такого представительства его необходимо привлечь и, при необходимости, заключить соглашение (например, производственное соглашение) до активации системы в {paese}.' },
};

// Override per-Paese della sezione 9, dove il regime nazionale non ammette il
// condizionale del testo pan-UE. In Germania la cogestione non e' eventuale:
// § 87 Abs. 1 Nr. 6 BetrVG guarda alla sola idoneita' oggettiva al controllo,
// quindi il sistema e' mitbestimmungspflichtig e, dove esiste un Betriebsrat,
// senza Betriebsvereinbarung non puo' essere attivato (revisore legale DE).
const CODETERM_OVERRIDE: Record<string, Partial<Record<InfLocale, string>>> = {
  DE: {
    it: "L'introduzione e l'utilizzo di questo sistema sono soggetti alla cogestione del consiglio aziendale (Betriebsrat) ai sensi del § 87 Abs. 1 Nr. 6 BetrVG. Rileva la sola idoneità oggettiva del sistema al controllo del comportamento e della prestazione, non la finalità perseguita: vi rientra anche la rilevazione puntuale alla timbratura di entrata e uscita. Dove esiste un Betriebsrat, prima dell'attivazione del sistema va stipulata una Betriebsvereinbarung: senza di essa il sistema non può essere impiegato. In assenza di Betriebsrat viene meno la cogestione, non gli altri obblighi in materia di protezione dei dati.",
    en: 'The introduction and use of this system are subject to the co-determination of the works council (Betriebsrat) under § 87 Abs. 1 Nr. 6 BetrVG. What matters is solely the system’s objective capability of monitoring behaviour and performance, not the purpose pursued: point-in-time recording at clock-in and clock-out is covered as well. Where a works council exists, a works agreement (Betriebsvereinbarung) must be concluded before the system is activated; without it the system may not be used. Where no works council exists, co-determination does not apply, but the remaining data protection obligations do.',
    de: 'Die Einführung und Anwendung dieses Systems unterliegen der Mitbestimmung des Betriebsrats nach § 87 Abs. 1 Nr. 6 BetrVG. Maßgeblich ist allein die objektive Eignung des Systems zur Überwachung von Verhalten und Leistung, nicht der verfolgte Zweck: Erfasst ist damit auch die punktuelle Erhebung beim Ein- und Ausstempeln. Besteht ein Betriebsrat, ist vor der Aktivierung des Systems eine Betriebsvereinbarung abzuschließen; ohne diese darf das System nicht eingesetzt werden. Besteht kein Betriebsrat, entfällt die Mitbestimmung, nicht jedoch die übrigen datenschutzrechtlichen Pflichten.',
    fr: 'L’introduction et l’utilisation de ce système sont soumises à la cogestion du conseil d’établissement (Betriebsrat) au titre du § 87 Abs. 1 Nr. 6 BetrVG. Seule compte l’aptitude objective du système à contrôler le comportement et la performance, non la finalité poursuivie : le relevé ponctuel au pointage d’entrée et de sortie en relève également. Lorsqu’un conseil d’établissement existe, un accord d’entreprise (Betriebsvereinbarung) doit être conclu avant l’activation du système ; sans cet accord, le système ne peut pas être utilisé. En l’absence de conseil d’établissement, la cogestion ne s’applique pas, mais les autres obligations en matière de protection des données demeurent.',
    es: 'La introducción y el uso de este sistema están sujetos a la cogestión del comité de empresa (Betriebsrat) conforme al § 87 Abs. 1 Nr. 6 BetrVG. Lo determinante es únicamente la idoneidad objetiva del sistema para controlar el comportamiento y el rendimiento, no la finalidad perseguida: también queda incluido el registro puntual al fichar la entrada y la salida. Cuando existe un comité de empresa, antes de activar el sistema debe celebrarse un convenio de empresa (Betriebsvereinbarung); sin él, el sistema no puede emplearse. Si no existe comité de empresa, decae la cogestión, pero no las demás obligaciones de protección de datos.',
    nl: 'De invoering en het gebruik van dit systeem zijn onderworpen aan de medezeggenschap van de ondernemingsraad (Betriebsrat) op grond van § 87 Abs. 1 Nr. 6 BetrVG. Bepalend is uitsluitend de objectieve geschiktheid van het systeem om gedrag en prestaties te controleren, niet het nagestreefde doel: ook de puntsgewijze registratie bij het in- en uitklokken valt eronder. Bestaat er een ondernemingsraad, dan moet vóór de activering van het systeem een ondernemingsovereenkomst (Betriebsvereinbarung) worden gesloten; zonder die overeenkomst mag het systeem niet worden ingezet. Bestaat er geen ondernemingsraad, dan vervalt de medezeggenschap, maar niet de overige verplichtingen inzake gegevensbescherming.',
    pt: 'A introdução e a utilização deste sistema estão sujeitas à cogestão da comissão de trabalhadores (Betriebsrat) nos termos do § 87 Abs. 1 Nr. 6 BetrVG. Releva apenas a idoneidade objetiva do sistema para controlar o comportamento e o desempenho, não a finalidade prosseguida: abrange também o registo pontual na marcação de entrada e de saída. Existindo uma comissão de trabalhadores, deve ser celebrado um acordo de empresa (Betriebsvereinbarung) antes da ativação do sistema; sem ele, o sistema não pode ser utilizado. Não existindo comissão de trabalhadores, cessa a cogestão, mas não as restantes obrigações em matéria de proteção de dados.',
    da: 'Indførelsen og brugen af dette system er underlagt Betriebsrats medbestemmelse i henhold til § 87 Abs. 1 Nr. 6 BetrVG. Afgørende er alene systemets objektive egnethed til at kontrollere adfærd og præstation, ikke det forfulgte formål: også den punktvise registrering ved ind- og udstempling er omfattet. Findes der et Betriebsrat, skal der indgås en virksomhedsaftale (Betriebsvereinbarung), før systemet aktiveres; uden den må systemet ikke anvendes. Findes der intet Betriebsrat, bortfalder medbestemmelsen, men ikke de øvrige databeskyttelsesretlige forpligtelser.',
    sv: 'Införandet och användningen av detta system omfattas av företagsrådets (Betriebsrat) medbestämmande enligt § 87 Abs. 1 Nr. 6 BetrVG. Avgörande är enbart systemets objektiva lämplighet att kontrollera beteende och prestation, inte det eftersträvade syftet: även den punktvisa registreringen vid in- och utstämpling omfattas. Finns ett företagsråd ska ett företagsavtal (Betriebsvereinbarung) ingås innan systemet aktiveras; utan ett sådant får systemet inte användas. Finns inget företagsråd bortfaller medbestämmandet, men inte övriga skyldigheter enligt dataskyddslagstiftningen.',
    nb: 'Innføringen og bruken av dette systemet er underlagt medbestemmelsen til Betriebsrat etter § 87 Abs. 1 Nr. 6 BetrVG. Avgjørende er utelukkende systemets objektive egnethet til å kontrollere atferd og ytelse, ikke det formålet som forfølges: også den punktvise registreringen ved inn- og utstempling omfattes. Finnes det et Betriebsrat, skal det inngås en virksomhetsavtale (Betriebsvereinbarung) før systemet aktiveres; uten en slik avtale kan systemet ikke tas i bruk. Finnes det ikke noe Betriebsrat, faller medbestemmelsen bort, men ikke de øvrige pliktene etter personvernlovgivningen.',
    el: 'Η εισαγωγή και η χρήση αυτού του συστήματος υπόκεινται στη συναπόφαση του εργοστασιακού συμβουλίου (Betriebsrat) κατά το § 87 Abs. 1 Nr. 6 BetrVG. Κρίσιμη είναι μόνο η αντικειμενική καταλληλότητα του συστήματος για τον έλεγχο της συμπεριφοράς και της απόδοσης, όχι ο σκοπός που επιδιώκεται: περιλαμβάνεται και η μεμονωμένη καταγραφή κατά την έναρξη και τη λήξη της εργασίας. Όπου υπάρχει Betriebsrat, πριν από την ενεργοποίηση του συστήματος πρέπει να συναφθεί Betriebsvereinbarung (επιχειρησιακή συμφωνία): χωρίς αυτήν το σύστημα δεν μπορεί να χρησιμοποιηθεί. Όπου δεν υπάρχει Betriebsrat, η συναπόφαση δεν ισχύει, αλλά δεν παύουν οι λοιπές υποχρεώσεις περί προστασίας δεδομένων.',
    ru: 'Внедрение и использование этой системы подлежат соучастию производственного совета (Betriebsrat) согласно § 87 Abs. 1 Nr. 6 BetrVG. Решающей является исключительно объективная пригодность системы для контроля поведения и результативности, а не преследуемая цель: сюда относится и разовая фиксация при отметке прихода и ухода. При наличии производственного совета до активации системы должно быть заключено производственное соглашение (Betriebsvereinbarung); без него система не может применяться. При отсутствии производственного совета соучастие отпадает, но остальные обязанности по защите данных сохраняются.',
  },
  DK: {
 "it": "Dove si applica l’accordo DA/LO sulle misure di controllo, il datore di lavoro può introdurle in forza del potere direttivo, se giustificate da ragioni operative e proporzionate. I lavoratori vanno avvisati almeno 6 settimane prima, salvo che il preavviso vanifichi lo scopo o lo impediscano esigenze operative inderogabili. Se il contratto collettivo ha regole proprie, valgono quelle.",
 "en": "Where the DA/LO agreement on control measures applies, the employer may introduce measures under its managerial prerogative, provided they are objectively justified by operational reasons and proportionate. Employees must be informed at least 6 weeks beforehand, unless this would defeat the purpose or compelling operational reasons prevent it. Where a collective agreement has its own rules, those apply.",
 "de": "Soweit die DA/LO-Vereinbarung über Kontrollmaßnahmen gilt, kann der Arbeitgeber Maßnahmen kraft seines Direktionsrechts einführen, wenn sie betrieblich sachlich begründet und verhältnismäßig sind. Die Beschäftigten sind mindestens 6 Wochen vorher zu unterrichten, es sei denn, dies würde den Zweck vereiteln oder zwingende betriebliche Gründe stehen entgegen. Enthält ein Tarifvertrag eigene Regeln, gelten diese.",
 "fr": "Lorsque l’accord DA/LO sur les mesures de contrôle s’applique, l’employeur peut les mettre en place en vertu de son pouvoir de direction, si elles sont justifiées par des raisons opérationnelles et proportionnées. Les salariés doivent être informés au moins 6 semaines à l’avance, sauf si cela compromet le but recherché ou si des raisons opérationnelles impérieuses s’y opposent. Si une convention collective a ses propres règles, elles s’appliquent.",
 "es": "Cuando se aplica el acuerdo DA/LO sobre medidas de control, el empleador puede introducirlas en virtud de su poder de dirección, si están justificadas por razones operativas y son proporcionadas. Hay que informar a los trabajadores al menos 6 semanas antes, salvo que ello frustre la finalidad o lo impidan razones operativas imperiosas. Si un convenio colectivo tiene reglas propias, rigen estas.",
 "nl": "Waar de DA/LO-overeenkomst over controlemaatregelen geldt, kan de werkgever die invoeren op grond van zijn gezagsrecht, mits ze om bedrijfsredenen gerechtvaardigd en evenredig zijn. Werknemers moeten ten minste 6 weken vooraf worden ingelicht, tenzij dit het doel zou ondermijnen of dwingende bedrijfsredenen zich ertegen verzetten. Heeft een cao eigen regels, dan gelden die.",
 "pt": "Quando se aplica o acordo DA/LO sobre medidas de controlo, o empregador pode introduzi-las ao abrigo do seu poder de direção, desde que justificadas por razões operacionais e proporcionais. Os trabalhadores devem ser informados com pelo menos 6 semanas de antecedência, salvo se isso frustrar o objetivo ou razões operacionais imperiosas o impedirem. Se uma convenção coletiva tiver regras próprias, aplicam-se essas.",
 "da": "Hvor DA/LO-aftalen om kontrolforanstaltninger gælder, kan arbejdsgiveren i medfør af ledelsesretten iværksætte kontrolforanstaltninger, der er sagligt begrundede i driftsmæssige årsager og proportionale. Medarbejderne skal underrettes senest 6 uger inden iværksættelsen, medmindre formålet derved forspildes, eller tvingende driftsmæssige grunde er til hinder. Har en kollektiv overenskomst egne regler, gælder de.",
 "sv": "När DA/LO-avtalet om kontrollåtgärder gäller får arbetsgivaren införa åtgärder med stöd av arbetsledningsrätten, om de är sakligt motiverade av driftsskäl och proportionerliga. De anställda ska informeras minst 6 veckor i förväg, om inte syftet då går förlorat eller tvingande driftsskäl hindrar det. Har ett kollektivavtal egna regler gäller de.",
 "nb": "Der DA/LO-avtalen om kontrolltiltak gjelder, kan arbeidsgiveren iverksette tiltak i kraft av styringsretten, når de er saklig begrunnet i driften og forholdsmessige. De ansatte skal varsles minst 6 uker før iverksettelsen, med mindre formålet da forspilles eller tvingende driftsmessige grunner er til hinder. Har en tariffavtale egne regler, gjelder de.",
 "el": "Όπου εφαρμόζεται η συμφωνία DA/LO για τα μέτρα ελέγχου, ο εργοδότης μπορεί να τα εισαγάγει με βάση το διευθυντικό του δικαίωμα, εφόσον δικαιολογούνται από λειτουργικούς λόγους και είναι αναλογικά. Οι εργαζόμενοι ενημερώνονται τουλάχιστον 6 εβδομάδες νωρίτερα, εκτός αν έτσι ματαιώνεται ο σκοπός ή το εμποδίζουν επιτακτικοί λειτουργικοί λόγοι. Αν μια συλλογική σύμβαση έχει δικούς της κανόνες, ισχύουν εκείνοι.",
 "ru": "Если применяется соглашение DA/LO о мерах контроля, работодатель может вводить их в силу права на руководство, если они обоснованы производственными причинами и соразмерны. Работников нужно уведомить не менее чем за 6 недель, если только это не лишает меру смысла или этому не препятствуют настоятельные производственные причины. Если в коллективном договоре есть свои правила, действуют они."
},
};

// ── Base giuridica (sezione 2) ──
// Default pan-UE (il generico legittimo interesse / esecuzione del contratto) +
// override per-Paese dove la base corretta differisce. Per la Germania, dopo
// CGUE C-34/21 e su indicazione del revisore legale DE, la base è la
// Betriebsvereinbarung (Art. 88 DSGVO + § 26 Abs. 4 BDSG) solo come complemento;
// la base è Art. 6 Abs. 1 lit. b, in via integrativa lit. f. Il § 26 Abs. 1 NON si
// cita: BAG 8.5.2025, 8 AZR 209/21; mai il consenso (non liberamente prestabile nel rapporto
// di lavoro). Il testo è localizzato per lingua UI; i riferimenti normativi DE
// restano in forma di legge tedesca, come per la sezione 9 (cogestione).
const BASEGIURIDICA_DEFAULT: Record<InfLocale, string> = {
  it: 'La base giuridica è il legittimo interesse del datore di lavoro e/o l’esecuzione del rapporto di lavoro (art. 6 GDPR), nel rispetto della normativa nazionale sul controllo a distanza.',
  en: 'The legal basis is the employer’s legitimate interest and/or performance of the employment relationship (Art. 6 GDPR), in compliance with national rules on remote monitoring.',
  de: 'Rechtsgrundlage ist das berechtigte Interesse des Arbeitgebers und/oder die Durchführung des Arbeitsverhältnisses (Art. 6 DSGVO), unter Beachtung der nationalen Vorschriften zur Verhaltens- und Leistungskontrolle.',
  fr: 'La base légale est l’intérêt légitime de l’employeur et/ou l’exécution de la relation de travail (art. 6 RGPD), dans le respect des règles nationales sur le contrôle à distance.',
  es: 'La base jurídica es el interés legítimo del empleador y/o la ejecución de la relación laboral (art. 6 RGPD), respetando la normativa nacional sobre control a distancia.',
  nl: 'De rechtsgrond is het gerechtvaardigd belang van de werkgever en/of de uitvoering van de arbeidsrelatie (art. 6 AVG), met inachtneming van de nationale regels over controle op afstand.',
  pt: 'O fundamento jurídico é o interesse legítimo do empregador e/ou a execução da relação de trabalho (art. 6.º do RGPD), no respeito da legislação nacional sobre o controlo à distância.',
  da: 'Retsgrundlaget er arbejdsgiverens legitime interesse og/eller opfyldelsen af ansættelsesforholdet (artikel 6 i Databeskyttelsesforordningen) under overholdelse af den nationale lovgivning om fjernovervågning.',
  sv: 'Den rättsliga grunden är arbetsgivarens berättigade intresse och/eller fullgörandet av anställningsförhållandet (artikel 6 i GDPR), med iakttagande av nationell lagstiftning om kontroll på distans.',
  nb: 'Det rettslige grunnlaget er arbeidsgiverens berettigede interesse og/eller oppfyllelse av arbeidsforholdet (artikkel 6 i personvernforordningen), i samsvar med nasjonal lovgivning om fjernkontroll av arbeidstakere.',
  el: 'Η νομική βάση είναι το έννομο συμφέρον του εργοδότη και/ή η εκτέλεση της εργασιακής σχέσης (άρθρο 6 ΓΚΠΔ), με τήρηση της εθνικής νομοθεσίας για τον εξ αποστάσεως έλεγχο.',
  ru: 'Правовым основанием является законный интерес работодателя и/или исполнение трудовых отношений (ст. 6 GDPR) при соблюдении национального законодательства о дистанционном контроле.',
};

const LEGALBASIS_OVERRIDE: Record<string, Partial<Record<InfLocale, string>>> = {
  CH: {
 "it": "I dati sono trattati solo in quanto necessari all’esecuzione del contratto di lavoro (art. 328b CO), nel rispetto dei principi dell’art. 6 LPD. Il sistema non è destinato a sorvegliare il comportamento dei lavoratori (art. 26 OLL 3).",
 "en": "Data is processed only as far as necessary to perform the employment contract (Art. 328b CO), in line with the principles of Art. 6 FADP. The system is not intended to monitor employee behaviour (Art. 26 of Ordinance 3 to the Employment Act).",
 "de": "Die Daten werden nur bearbeitet, soweit dies zur Durchführung des Arbeitsvertrags erforderlich ist (Art. 328b OR), unter Beachtung der Grundsätze von Art. 6 DSG. Das System dient nicht der Überwachung des Verhaltens der Arbeitnehmenden (Art. 26 ArGV 3).",
 "fr": "Les données ne sont traitées que dans la mesure nécessaire à l’exécution du contrat de travail (art. 328b CO), dans le respect des principes de l’art. 6 LPD. Le système n’est pas destiné à surveiller le comportement des travailleurs (art. 26 OLT 3).",
 "es": "Los datos solo se tratan en la medida necesaria para ejecutar el contrato de trabajo (art. 328b CO), respetando los principios del art. 6 LPD. El sistema no está destinado a vigilar el comportamiento de los trabajadores (art. 26 OLT 3).",
 "nl": "De gegevens worden alleen verwerkt voor zover nodig voor de uitvoering van de arbeidsovereenkomst (art. 328b CO), met inachtneming van de beginselen van art. 6 FADP. Het systeem is niet bedoeld om het gedrag van werknemers te controleren (art. 26 OLT 3).",
 "pt": "Os dados só são tratados na medida necessária à execução do contrato de trabalho (art. 328b CO), no respeito dos princípios do art. 6.º FADP. O sistema não se destina a vigiar o comportamento dos trabalhadores (art. 26 OLT 3).",
 "da": "Oplysningerne behandles kun, i det omfang det er nødvendigt for at opfylde ansættelseskontrakten (art. 328b CO), i overensstemmelse med principperne i art. 6 FADP. Systemet er ikke beregnet til at overvåge medarbejdernes adfærd (art. 26 OLT 3).",
 "sv": "Uppgifterna behandlas bara i den utsträckning det behövs för att fullgöra anställningsavtalet (art. 328b CO), i enlighet med principerna i art. 6 FADP. Systemet är inte avsett att övervaka de anställdas beteende (art. 26 OLT 3).",
 "nb": "Opplysningene behandles bare så langt det er nødvendig for å oppfylle arbeidsavtalen (art. 328b CO), i samsvar med prinsippene i art. 6 FADP. Systemet er ikke ment for å overvåke de ansattes atferd (art. 26 OLT 3).",
 "el": "Τα δεδομένα υφίστανται επεξεργασία μόνο στον βαθμό που είναι αναγκαία για την εκτέλεση της σύμβασης εργασίας (άρθρο 328b CO), σύμφωνα με τις αρχές του άρθρου 6 FADP. Το σύστημα δεν προορίζεται για την παρακολούθηση της συμπεριφοράς των εργαζομένων (άρθρο 26 OLT 3).",
 "ru": "Данные обрабатываются только в объёме, необходимом для исполнения трудового договора (ст. 328b CO), с соблюдением принципов ст. 6 FADP. Система не предназначена для наблюдения за поведением работников (ст. 26 OLT 3)."
},
  DE: {
    it: "La base giuridica è l’esecuzione del rapporto di lavoro (art. 6, par. 1, lett. b, GDPR) e, in via integrativa, il legittimo interesse a un riscontro della corretta esecuzione della prestazione (lett. f). L’eventuale Betriebsvereinbarung (art. 88 GDPR, § 26, c. 4, BDSG) deve rispettare anche gli artt. 5, 6, par. 1, e 9 GDPR. Non ci si fonda sul consenso, poiché nel rapporto di lavoro di regola non può essere prestato liberamente.",
    en: "The legal basis is performance of the employment relationship (Art. 6(1)(b) GDPR), supplemented by the legitimate interest in evidence of proper performance of the work (Art. 6(1)(f)). Any works agreement (Betriebsvereinbarung, Art. 88 GDPR, section 26(4) BDSG) must also comply with Arts. 5, 6(1) and 9 GDPR. Consent is not relied upon, since in an employment relationship it generally cannot be given freely.",
    de: "Rechtsgrundlage ist die Durchführung des Beschäftigungsverhältnisses (Art. 6 Abs. 1 lit. b DSGVO), ergänzend die Wahrung berechtigter Interessen an einem Nachweis ordnungsgemäßer Leistungserbringung (Art. 6 Abs. 1 lit. f DSGVO). Soweit eine Betriebsvereinbarung besteht (Art. 88 DSGVO, § 26 Abs. 4 BDSG), muss sie auch Art. 5, Art. 6 Abs. 1 und Art. 9 DSGVO einhalten. Auf eine Einwilligung wird nicht abgestellt, da diese im Arbeitsverhältnis regelmäßig nicht freiwillig erteilt werden kann.",
    fr: "La base légale est l’exécution de la relation de travail (art. 6, par. 1, point b) du RGPD), complétée par l’intérêt légitime à disposer d’une preuve de la bonne exécution du travail (point f). Un éventuel accord d’entreprise (Betriebsvereinbarung, art. 88 RGPD, § 26, al. 4, BDSG) doit aussi respecter les art. 5, 6, par. 1, et 9 du RGPD. Le consentement n’est pas retenu, car dans la relation de travail il ne peut, en règle générale, pas être donné librement.",
    es: "La base jurídica es la ejecución de la relación laboral (art. 6, apdo. 1, letra b, RGPD) y, de forma complementaria, el interés legítimo en acreditar la correcta ejecución del trabajo (letra f). El posible convenio de empresa (Betriebsvereinbarung, art. 88 RGPD, § 26, apdo. 4, BDSG) debe respetar también los arts. 5, 6, apdo. 1, y 9 RGPD. No se recurre al consentimiento, ya que en la relación laboral por lo general no puede prestarse libremente.",
    nl: "De rechtsgrond is de uitvoering van de arbeidsrelatie (art. 6, lid 1, onder b, AVG), aangevuld met het gerechtvaardigd belang bij een bewijs van behoorlijke uitvoering van het werk (onder f). Een eventuele ondernemingsovereenkomst (Betriebsvereinbarung, art. 88 AVG, § 26, lid 4, BDSG) moet ook voldoen aan de art. 5, 6, lid 1, en 9 AVG. Er wordt geen beroep gedaan op toestemming, omdat die in een arbeidsrelatie doorgaans niet vrij kan worden gegeven.",
    pt: "O fundamento jurídico é a execução da relação de trabalho (art. 6.º, n.º 1, alínea b), do RGPD) e, complementarmente, o interesse legítimo na prova da correta execução do trabalho (alínea f)). Um eventual acordo de empresa (Betriebsvereinbarung, art. 88.º do RGPD, § 26, n.º 4, BDSG) deve respeitar também os arts. 5.º, 6.º, n.º 1, e 9.º do RGPD. Não se recorre ao consentimento, pois na relação de trabalho, em regra, não pode ser dado livremente.",
    da: "Retsgrundlaget er opfyldelse af ansættelsesforholdet (artikel 6, stk. 1, litra b, i GDPR), suppleret af den legitime interesse i dokumentation for korrekt udført arbejde (litra f). En eventuel virksomhedsaftale (Betriebsvereinbarung, artikel 88 i GDPR, § 26, stk. 4, BDSG) skal også overholde artikel 5, artikel 6, stk. 1, og artikel 9. Der støttes ikke på samtykke, da det i et ansættelsesforhold som regel ikke kan gives frivilligt.",
    sv: "Den rättsliga grunden är fullgörandet av anställningsförhållandet (artikel 6.1 b i GDPR), kompletterad av det berättigade intresset av bevis på korrekt utfört arbete (artikel 6.1 f). Ett eventuellt företagsavtal (Betriebsvereinbarung, artikel 88 i GDPR, § 26.4 BDSG) måste också följa artiklarna 5, 6.1 och 9. Samtycke åberopas inte, eftersom det i ett anställningsförhållande i regel inte kan lämnas frivilligt.",
    nb: "Det rettslige grunnlaget er oppfyllelse av arbeidsforholdet (artikkel 6 nr. 1 bokstav b i GDPR), supplert av den berettigede interessen i dokumentasjon av korrekt utført arbeid (bokstav f). En eventuell virksomhetsavtale (Betriebsvereinbarung, artikkel 88 i GDPR, § 26 nr. 4 BDSG) må også overholde artikkel 5, artikkel 6 nr. 1 og artikkel 9. Det bygges ikke på samtykke, ettersom det i et arbeidsforhold som regel ikke kan gis frivillig.",
    el: "Η νομική βάση είναι η εκτέλεση της εργασιακής σχέσης (άρθρο 6 παρ. 1 στοιχ. β ΓΚΠΔ) και συμπληρωματικά το έννομο συμφέρον στην απόδειξη της ορθής εκτέλεσης της εργασίας (στοιχ. στ). Τυχόν Betriebsvereinbarung (άρθρο 88 ΓΚΠΔ, § 26 παρ. 4 BDSG) πρέπει να τηρεί και τα άρθρα 5, 6 παρ. 1 και 9 ΓΚΠΔ. Δεν στηριζόμαστε στη συγκατάθεση, επειδή στην εργασιακή σχέση, κατά κανόνα, δεν μπορεί να δοθεί ελεύθερα.",
    ru: "Правовым основанием является исполнение трудовых отношений (ст. 6(1)(b) GDPR) и дополнительно законный интерес в подтверждении надлежащего выполнения работы (ст. 6(1)(f)). Возможное производственное соглашение (Betriebsvereinbarung, ст. 88 GDPR, § 26(4) BDSG) должно соблюдать также ст. 5, 6(1) и 9 GDPR. Согласие не используется, поскольку в трудовых отношениях оно, как правило, не может быть дано свободно.",
  },
};

function resolveBaseGiuridica(locale: InfLocale, codiceISO?: string): string {
  const ov = codiceISO ? LEGALBASIS_OVERRIDE[codiceISO.toUpperCase()] : undefined;
  return ov?.[locale] ?? ov?.en ?? BASEGIURIDICA_DEFAULT[locale] ?? BASEGIURIDICA_DEFAULT.en;
}

// ── Assenza di decisioni automatizzate (sezione 9) ──
// Indicazione obbligatoria ex art. 13, par. 2, lett. f, GDPR (uguale in tutta la
// UE): dichiarare se vi sono decisioni basate unicamente su trattamento
// automatizzato / profilazione ai sensi dell'art. 22. Nel nostro caso NON ce ne
// sono, quindi la clausola è la stessa per ogni Paese; solo il testo è
// localizzato per lingua UI. Voce sollecitata dal revisore legale DE come
// "Pflichtangabe nach Art. 13".
const ART22_SECTION: Record<InfLocale, { titolo: string; testo: string }> = {
  it: { titolo: '9. Assenza di decisioni automatizzate', testo: "Non vengono adottate decisioni basate unicamente su un trattamento automatizzato, compresa la profilazione, che producano effetti giuridici o incidano in modo analogo sul lavoratore ai sensi dell'art. 22 del GDPR." },
  en: { titolo: '9. No automated decision-making', testo: 'No decision based solely on automated processing, including profiling, producing legal effects or similarly significantly affecting the worker within the meaning of Art. 22 GDPR is taken.' },
  de: { titolo: '9. Keine automatisierte Entscheidungsfindung', testo: 'Eine ausschließlich auf einer automatisierten Verarbeitung beruhende Entscheidung einschließlich Profiling, die rechtliche Wirkung entfaltet oder den Mitarbeiter in ähnlicher Weise erheblich beeinträchtigt, im Sinne von Art. 22 DSGVO findet nicht statt.' },
  fr: { titolo: '9. Absence de décision automatisée', testo: "Aucune décision fondée exclusivement sur un traitement automatisé, y compris le profilage, produisant des effets juridiques ou affectant de manière significative le salarié au sens de l’art. 22 du RGPD n’est prise." },
  es: { titolo: '9. Ausencia de decisiones automatizadas', testo: 'No se adopta ninguna decisión basada únicamente en un tratamiento automatizado, incluida la elaboración de perfiles, que produzca efectos jurídicos o afecte significativamente al trabajador de modo similar en el sentido del art. 22 del RGPD.' },
  nl: { titolo: '9. Geen geautomatiseerde besluitvorming', testo: 'Er worden geen besluiten genomen die uitsluitend zijn gebaseerd op geautomatiseerde verwerking, met inbegrip van profilering, waaraan voor de werknemer rechtsgevolgen zijn verbonden of die hem anderszins in aanmerkelijke mate treffen in de zin van art. 22 AVG.' },
  pt: { titolo: '9. Ausência de decisões automatizadas', testo: 'Não é tomada qualquer decisão baseada unicamente no tratamento automatizado, incluindo a definição de perfis, que produza efeitos jurídicos ou afete significativamente o trabalhador de forma similar na aceção do art. 22.º do RGPD.' },
  da: { titolo: '9. Ingen automatiske afgørelser', testo: 'Der træffes ingen afgørelse, der alene er baseret på automatisk behandling, herunder profilering, som har retsvirkning eller på tilsvarende vis betydeligt påvirker medarbejderen, jf. artikel 22 i databeskyttelsesforordningen.' },
  sv: { titolo: '9. Inget automatiserat beslutsfattande', testo: 'Inga beslut fattas som enbart grundas på automatiserad behandling, inbegripet profilering, och som har rättsliga följder eller på liknande sätt i betydande grad påverkar arbetstagaren, i den mening som avses i artikel 22 i GDPR.' },
  nb: { titolo: '9. Ingen automatiserte avgjørelser', testo: 'Det treffes ingen avgjørelse som utelukkende er basert på automatisert behandling, herunder profilering, og som har rettsvirkning eller på tilsvarende måte i betydelig grad påvirker arbeidstakeren, i henhold til artikkel 22 i personvernforordningen.' },
  el: { titolo: '9. Καμία αυτοματοποιημένη λήψη αποφάσεων', testo: 'Δεν λαμβάνονται αποφάσεις που βασίζονται αποκλειστικά σε αυτοματοποιημένη επεξεργασία, συμπεριλαμβανομένης της κατάρτισης προφίλ, και που παράγουν έννομα αποτελέσματα ή επηρεάζουν με παρόμοιο τρόπο σημαντικά τον εργαζόμενο, κατά το άρθρο 22 ΓΚΠΔ.' },
  ru: { titolo: '9. Отсутствие автоматизированного принятия решений', testo: 'Решения, основанные исключительно на автоматизированной обработке, включая профилирование, которые порождают юридические последствия или аналогичным образом существенно затрагивают работника по смыслу ст. 22 GDPR, не принимаются.' },
};

// ── Conservazione: riferimento legale per-Paese (suffisso della sezione 6) ──
// Default vuoto: la conservazione resta il periodo indicato dall'utente. Per la
// Germania si aggiunge, su indicazione del revisore legale DE, che il solo dato
// dell'orario di lavoro SENZA riferimento di posizione segue le scadenze di
// legge (§ 257 HGB / § 147 AO), distinte dalla conservazione dei dati di
// posizione. Testo localizzato per lingua UI; riferimenti in forma di legge DE.
const RETENTION_LEGAL_OVERRIDE: Record<string, Partial<Record<InfLocale, string>>> = {
  DE: {
    it: " Il solo dato dell'orario di lavoro, privo del riferimento di posizione, è conservato nei termini di legge previsti in Germania (§ 257 HGB, § 147 AO).",
    en: ' The plain working-time record, without any location reference, is retained for the statutory periods applicable in Germany (§ 257 HGB, § 147 AO).',
    de: ' Die reine Arbeitszeitangabe ohne Standortbezug wird im Rahmen der gesetzlichen Aufbewahrungsfristen (§ 257 HGB, § 147 AO) aufbewahrt.',
    fr: " La seule donnée de temps de travail, sans référence de localisation, est conservée pendant les durées légales applicables en Allemagne (§ 257 HGB, § 147 AO).",
    es: ' El mero dato del tiempo de trabajo, sin referencia de localización, se conserva durante los plazos legales aplicables en Alemania (§ 257 HGB, § 147 AO).',
    nl: ' Het loutere arbeidstijdgegeven, zonder locatiereferentie, wordt bewaard gedurende de in Duitsland geldende wettelijke termijnen (§ 257 HGB, § 147 AO).',
    pt: ' O simples dado do tempo de trabalho, sem referência de localização, é conservado durante os prazos legais aplicáveis na Alemanha (§ 257 HGB, § 147 AO).',
    da: ' Den blotte arbejdstidsangivelse uden stedreference opbevares i de lovbestemte perioder, der gælder i Tyskland (§ 257 HGB, § 147 AO).',
    sv: ' Enbart arbetstidsuppgiften, utan positionsreferens, lagras under de lagstadgade tider som gäller i Tyskland (§ 257 HGB, § 147 AO).',
    nb: ' Selve arbeidstidsangivelsen, uten stedsreferanse, oppbevares i de lovbestemte fristene som gjelder i Tyskland (§ 257 HGB, § 147 AO).',
    el: ' Μόνο το στοιχείο του ωραρίου εργασίας, χωρίς αναφορά τοποθεσίας, διατηρείται για τις νόμιμες προθεσμίες που ισχύουν στη Γερμανία (§ 257 HGB, § 147 AO).',
    ru: ' Сами сведения о рабочем времени, без привязки к местоположению, хранятся в течение установленных законом сроков, применимых в Германии (§ 257 HGB, § 147 AO).',
  },
};

// ── Integrita' del dispositivo (suffisso della sezione 3) ──
// Compare SOLO se chi compila dichiara che il sistema esegue controlli
// anti-manomissione. Sono dati sul DISPOSITIVO del lavoratore, non sulla sola
// posizione: se si raccolgono, l'art. 13 impone di dichiararli tra le
// categorie di dati. La formulazione dice anche a che cosa NON servono, perche'
// un dato raccolto "per sicurezza" e poi usato per valutare la persona sarebbe
// un trattamento diverso da quello dichiarato.
// In Germania un simile indicatore e' oggettivamente idoneo al controllo del
// comportamento: ricade nella cogestione ex § 87 Abs. 1 Nr. 6 BetrVG, gia'
// richiamata nella base giuridica per DE.
const INTEGRITA_DISPOSITIVO: Record<InfLocale, string> = {
  it: " Sono inoltre trattati dati tecnici sull'integrità del dispositivo (ad esempio l'indicazione che il dispositivo è modificato o che la posizione è simulata), al solo fine di verificare l'attendibilità della rilevazione e non per valutare il lavoratore.",
  en: ' Technical data on the integrity of the device is also processed (for example an indication that the device has been modified or that the position is simulated), for the sole purpose of verifying the reliability of the record and not to assess the worker.',
  de: ' Zusätzlich werden technische Daten zur Integrität des Geräts verarbeitet (etwa der Hinweis, dass das Gerät verändert wurde oder die Position simuliert ist), ausschließlich zur Überprüfung der Verlässlichkeit der Erfassung und nicht zur Bewertung des Mitarbeiters.',
  fr: " Sont également traitées des données techniques sur l’intégrité de l’appareil (par exemple l’indication que l’appareil est modifié ou que la position est simulée), aux seules fins de vérifier la fiabilité du relevé et non pour évaluer le salarié.",
  es: ' Se tratan además datos técnicos sobre la integridad del dispositivo (por ejemplo la indicación de que el dispositivo está modificado o de que la posición está simulada), con la única finalidad de verificar la fiabilidad del registro y no para evaluar al trabajador.',
  nl: ' Daarnaast worden technische gegevens over de integriteit van het apparaat verwerkt (bijvoorbeeld de aanduiding dat het apparaat is gewijzigd of dat de locatie wordt gesimuleerd), uitsluitend om de betrouwbaarheid van de registratie te controleren en niet om de werknemer te beoordelen.',
  pt: ' São ainda tratados dados técnicos sobre a integridade do dispositivo (por exemplo a indicação de que o dispositivo foi modificado ou de que a posição é simulada), com a única finalidade de verificar a fiabilidade do registo e não para avaliar o trabalhador.',
  da: ' Der behandles desuden tekniske data om enhedens integritet (for eksempel angivelse af, at enheden er ændret, eller at positionen er simuleret), alene med det formål at kontrollere registreringens pålidelighed og ikke for at vurdere medarbejderen.',
  sv: ' Dessutom behandlas tekniska uppgifter om enhetens integritet (till exempel uppgift om att enheten har ändrats eller att positionen simuleras), uteslutande för att kontrollera registreringens tillförlitlighet och inte för att bedöma arbetstagaren.',
  nb: ' I tillegg behandles tekniske data om enhetens integritet (for eksempel angivelse av at enheten er endret, eller at posisjonen er simulert), utelukkende for å kontrollere påliteligheten av registreringen og ikke for å vurdere arbeidstakeren.',
  el: ' Επεξεργάζονται επίσης τεχνικά δεδομένα για την ακεραιότητα της συσκευής (για παράδειγμα η ένδειξη ότι η συσκευή έχει τροποποιηθεί ή ότι η τοποθεσία προσομοιώνεται), αποκλειστικά για τον έλεγχο της αξιοπιστίας της καταγραφής και όχι για την αξιολόγηση του εργαζομένου.',
  ru: ' Кроме того, обрабатываются технические данные о целостности устройства (например, признак того, что устройство изменено или местоположение имитируется), исключительно для проверки достоверности записи, а не для оценки работника.',
};

function resolveIntegritaDispositivo(
  locale: InfLocale, attiva?: boolean,
): string {
  if (!attiva) return '';
  return INTEGRITA_DISPOSITIVO[locale] ?? INTEGRITA_DISPOSITIVO.en;
}

function resolveRetentionLegal(locale: InfLocale, codiceISO?: string): string {
  const ov = codiceISO ? RETENTION_LEGAL_OVERRIDE[codiceISO.toUpperCase()] : undefined;
  return ov?.[locale] ?? ov?.en ?? '';
}

// ── Paesi fuori dal Regolamento UE ──
// La Svizzera ha una legge sua (LPD/DSG, RS 235.1), il Regno Unito lo UK GDPR:
// cornice, base giuridica e diritti cambiano. Verificato su fedlex il 29/12/2026.
const INTRO_OVERRIDE: Record<string, Record<InfLocale, string>> = {
  CH: {
 "it": "Ai sensi dell’art. 19 della legge federale sulla protezione dei dati (LPD, RS 235.1), {azienda} fornisce le seguenti informazioni sul trattamento dei dati di geolocalizzazione del personale.",
 "en": "Pursuant to Art. 19 of the Swiss Federal Act on Data Protection (FADP, SR 235.1), {azienda} provides the following information on the processing of staff geolocation data.",
 "de": "Gemäss Art. 19 des Datenschutzgesetzes (DSG, SR 235.1) informiert {azienda} über die Bearbeitung der Standortdaten der Mitarbeitenden.",
 "fr": "Conformément à l’art. 19 de la loi fédérale sur la protection des données (LPD, RS 235.1), {azienda} fournit les informations suivantes sur le traitement des données de géolocalisation du personnel.",
 "es": "Conforme al art. 19 de la ley federal suiza de protección de datos (LPD, RS 235.1), {azienda} facilita la siguiente información sobre el tratamiento de los datos de geolocalización del personal.",
 "nl": "Op grond van art. 19 van de Zwitserse federale wet op de gegevensbescherming (FADP, SR 235.1) verstrekt {azienda} de volgende informatie over de verwerking van geolocatiegegevens van het personeel.",
 "pt": "Nos termos do art. 19.º da lei federal suíça de proteção de dados (FADP, SR 235.1), {azienda} presta as seguintes informações sobre o tratamento dos dados de geolocalização do pessoal.",
 "da": "I henhold til art. 19 i den schweiziske databeskyttelseslov (FADP, SR 235.1) giver {azienda} følgende oplysninger om behandlingen af medarbejdernes geolokationsdata.",
 "sv": "Enligt art. 19 i den schweiziska dataskyddslagen (FADP, SR 235.1) lämnar {azienda} följande information om behandlingen av personalens positionsuppgifter.",
 "nb": "I henhold til art. 19 i den sveitsiske personvernloven (FADP, SR 235.1) gir {azienda} følgende informasjon om behandlingen av de ansattes posisjonsdata.",
 "el": "Σύμφωνα με το άρθρο 19 του ελβετικού ομοσπονδιακού νόμου για την προστασία δεδομένων (FADP, SR 235.1), η {azienda} παρέχει τις ακόλουθες πληροφορίες για την επεξεργασία των δεδομένων γεωεντοπισμού του προσωπικού.",
 "ru": "В соответствии со ст. 19 Федерального закона Швейцарии о защите данных (FADP, SR 235.1) {azienda} предоставляет следующую информацию об обработке данных геолокации персонала."
},
  GB: {
 "it": "Ai sensi degli artt. 13 e 14 dello UK GDPR, {azienda} fornisce le seguenti informazioni sul trattamento dei dati di geolocalizzazione del personale.",
 "en": "Pursuant to Articles 13 and 14 of the UK GDPR, {azienda} provides the following information on the processing of staff geolocation data.",
 "de": "Gemäss Art. 13 und 14 der UK GDPR informiert {azienda} über die Verarbeitung der Standortdaten der Beschäftigten.",
 "fr": "Conformément aux art. 13 et 14 du UK GDPR, {azienda} fournit les informations suivantes sur le traitement des données de géolocalisation du personnel.",
 "es": "Conforme a los arts. 13 y 14 del UK GDPR, {azienda} facilita la siguiente información sobre el tratamiento de los datos de geolocalización del personal.",
 "nl": "Op grond van art. 13 en 14 van de UK GDPR verstrekt {azienda} de volgende informatie over de verwerking van geolocatiegegevens van het personeel.",
 "pt": "Nos termos dos arts. 13.º e 14.º do UK GDPR, {azienda} presta as seguintes informações sobre o tratamento dos dados de geolocalização do pessoal.",
 "da": "I henhold til artikel 13 og 14 i UK GDPR giver {azienda} følgende oplysninger om behandlingen af medarbejdernes geolokationsdata.",
 "sv": "Enligt artiklarna 13 och 14 i UK GDPR lämnar {azienda} följande information om behandlingen av personalens positionsuppgifter.",
 "nb": "I henhold til artikkel 13 og 14 i UK GDPR gir {azienda} følgende informasjon om behandlingen av de ansattes posisjonsdata.",
 "el": "Σύμφωνα με τα άρθρα 13 και 14 του UK GDPR, η {azienda} παρέχει τις ακόλουθες πληροφορίες για την επεξεργασία των δεδομένων γεωεντοπισμού του προσωπικού.",
 "ru": "В соответствии со ст. 13 и 14 UK GDPR {azienda} предоставляет следующую информацию об обработке данных геолокации персонала."
},
};

const CH_DIRITTI: Record<InfLocale, string> = {
 "it": "Il lavoratore può chiedere l’accesso (art. 25 LPD), la consegna o trasmissione dei dati (art. 28) e la rettifica (art. 32), opporsi al trattamento e agire a tutela della personalità (artt. 30 e 32), e segnalare una violazione all’IFPDT (art. 49). Se i dati sono comunicati all’estero: Stato ______ e garanzie ______.",
 "en": "The employee may request access (Art. 25 FADP), data release or portability (Art. 28) and rectification (Art. 32), object to processing and bring a personality-rights action (Arts. 30 and 32), and report a breach to the FDPIC (Art. 49). If data is disclosed abroad: country ______ and safeguards ______.",
 "de": "Die betroffene Person kann Auskunft (Art. 25 DSG), Datenherausgabe oder -übertragung (Art. 28) und Berichtigung (Art. 32) verlangen, der Bearbeitung widersprechen und zum Schutz der Persönlichkeit klagen (Art. 30 und 32) sowie beim EDÖB Anzeige erstatten (Art. 49). Bei Bekanntgabe ins Ausland: Staat ______ und Garantien ______.",
 "fr": "La personne concernée peut demander l’accès (art. 25 LPD), la remise ou la transmission de ses données (art. 28) et leur rectification (art. 32), s’opposer au traitement et agir pour la protection de sa personnalité (art. 30 et 32), et dénoncer une violation au PFPDT (art. 49). En cas de communication à l’étranger : État ______ et garanties ______.",
 "es": "El trabajador puede solicitar el acceso (art. 25 LPD), la entrega o transmisión de sus datos (art. 28) y la rectificación (art. 32), oponerse al tratamiento y actuar en defensa de su personalidad (arts. 30 y 32), y denunciar una infracción ante el PFPDT (art. 49). Si los datos se comunican al extranjero: país ______ y garantías ______.",
 "nl": "De werknemer kan inzage vragen (art. 25 FADP), afgifte of overdracht van gegevens (art. 28) en rectificatie (art. 32), bezwaar maken en een vordering instellen ter bescherming van zijn persoonlijkheid (art. 30 en 32), en een schending melden bij de FDPIC (art. 49). Bij doorgifte naar het buitenland: land ______ en waarborgen ______.",
 "pt": "O trabalhador pode pedir o acesso (art. 25.º FADP), a entrega ou transmissão dos dados (art. 28.º) e a retificação (art. 32.º), opor-se ao tratamento e agir em defesa da sua personalidade (arts. 30.º e 32.º), e denunciar uma violação ao FDPIC (art. 49.º). Se os dados forem comunicados para o estrangeiro: país ______ e garantias ______.",
 "da": "Medarbejderen kan anmode om indsigt (art. 25 FADP), udlevering eller overførsel af oplysninger (art. 28) og berigtigelse (art. 32), gøre indsigelse og anlægge sag til beskyttelse af sin personlighed (art. 30 og 32) samt anmelde en overtrædelse til FDPIC (art. 49). Ved videregivelse til udlandet: land ______ og garantier ______.",
 "sv": "Den anställde kan begära tillgång (art. 25 FADP), utlämnande eller överföring av uppgifter (art. 28) och rättelse (art. 32), invända mot behandlingen och föra talan till skydd för sin personlighet (art. 30 och 32) samt anmäla en överträdelse till FDPIC (art. 49). Vid utlämnande till utlandet: land ______ och skyddsåtgärder ______.",
 "nb": "Arbeidstakeren kan be om innsyn (art. 25 FADP), utlevering eller overføring av opplysninger (art. 28) og retting (art. 32), protestere mot behandlingen og reise sak til vern av sin personlighet (art. 30 og 32) samt melde et brudd til FDPIC (art. 49). Ved utlevering til utlandet: land ______ og garantier ______.",
 "el": "Ο εργαζόμενος μπορεί να ζητήσει πρόσβαση (άρθρο 25 FADP), παράδοση ή διαβίβαση των δεδομένων (άρθρο 28) και διόρθωση (άρθρο 32), να αντιταχθεί στην επεξεργασία και να ασκήσει αγωγή για την προστασία της προσωπικότητάς του (άρθρα 30 και 32) και να καταγγείλει παραβίαση στον FDPIC (άρθρο 49). Αν τα δεδομένα διαβιβάζονται στο εξωτερικό: χώρα ______ και εγγυήσεις ______.",
 "ru": "Работник может запросить доступ (ст. 25 FADP), выдачу или передачу данных (ст. 28) и исправление (ст. 32), возразить против обработки и подать иск о защите личности (ст. 30 и 32), а также сообщить о нарушении в FDPIC (ст. 49). При передаче данных за границу: государство ______ и гарантии ______."
};

/** Le sezioni comuni, adattate al paese quando il Regolamento UE non è la cornice. */
function sezioniPerPaese(t: Template, locale: InfLocale, codiceISO?: string): Sezione[] {
  if (codiceISO?.toUpperCase() !== 'CH') return t.sezioni;
  return t.sezioni.map((s, n) => (n === 6 ? { ...s, testo: CH_DIRITTI[locale] ?? CH_DIRITTI.en } : s));
}

function art22Sezione(locale: InfLocale, codiceISO?: string): { titolo: string; testo: string } {
  const sec = ART22_SECTION[locale] ?? ART22_SECTION.en;
  if (codiceISO?.toUpperCase() !== 'CH') return sec;
  const ch = (v: string) => v.replace(/(art\.?|Art\.?|artikel|artikkel|άρθρο|ст\.)\s*22([^0-9]{0,8})(GDPR|DSGVO|RGPD|AVG|ΓΚΠΔ|Databeskyttelsesforordningen|personvernforordningen|dataskyddsförordningen)/i, '$1 21 FADP');
  return { titolo: sec.titolo, testo: ch(sec.testo) };
}

function fill(s: string, i: InfInputs): string {
  return s
    .replace(/\{azienda\}/g, i.azienda || '-')
    .replace(/\{paese\}/g, i.paese)
    .replace(/\{finalita\}/g, i.finalita)
    .replace(/\{quando\}/g, i.quando)
    .replace(/\{conservazione\}/g, i.conservazione || '-')
    .replace(/\{autorita\}/g, i.autorita);
}

/** Sezione cogestione per il Paese scelto (null se il Paese non ha co-determinazione mappata). */
function codetermSezione(locale: InfLocale, i: InfInputs, codiceISO?: string): { titolo: string; testo: string } | null {
  const ref = codiceISO ? CODETERM_REF[codiceISO.toUpperCase()] : undefined;
  if (!ref) return null;
  const sec = CODETERM_SECTION[locale] ?? CODETERM_SECTION.en;
  const iso = codiceISO!.toUpperCase();
  const ov = CODETERM_OVERRIDE[iso];
  const testo = ov?.[locale] ?? ov?.en ?? sec.testo;
  return { titolo: sec.titolo, testo: testo.replace(/\{ref\}/g, ref).replace(/\{paese\}/g, i.paese) };
}

/** Genera il testo completo dell'informativa per la lingua data. */
export function buildInformativa(locale: InfLocale, i: InfInputs, codiceISO?: string): string {
  const t = T[locale] ?? T.en;
  const baseGiuridica = resolveBaseGiuridica(locale, codiceISO);
  const conservazioneLegale = resolveRetentionLegal(locale, codiceISO);
  const integrita = resolveIntegritaDispositivo(locale, i.integritaDispositivo);
  const intro = fill(INTRO_OVERRIDE[codiceISO?.toUpperCase() ?? '']?.[locale] ?? t.intro, i);
  const parts: string[] = [t.titolo, '', intro, ''];
  if (i.dpo && i.dpo.trim()) parts.push(fill(t.dpoLine.replace(/\{dpo\}/g, i.dpo), i), '');
  for (const sez of sezioniPerPaese(t, locale, codiceISO)) {
    const testo = sez.testo
      .replace(/\{baseGiuridica\}/g, baseGiuridica)
      .replace(/\{conservazioneLegale\}/g, conservazioneLegale)
      .replace(/\{integritaDispositivo\}/g, integrita);
    parts.push(sez.titolo, fill(testo, i), '');
  }
  const art22 = art22Sezione(locale, codiceISO);
  parts.push(art22.titolo, art22.testo, '');
  const cod = codetermSezione(locale, i, codiceISO);
  if (cod) parts.push(cod.titolo, cod.testo, '');
  parts.push(t.chiusura);
  return parts.join('\n');
}

export function infLocale(locale: string): InfLocale {
  return (['it', 'en', 'de', 'fr', 'es', 'nl', 'pt', 'da', 'sv', 'nb', 'el', 'ru'] as const).includes(locale as InfLocale)
    ? (locale as InfLocale)
    : 'en';
}

export interface InformativaDoc {
  titolo: string;
  intro: string;
  dpo?: string;       // riga DPO già compilata, se presente
  sezioni: { titolo: string; testo: string }[];
  chiusura: string;
}

/** Versione strutturata (per il rendering HTML/PDF del generatore). */
export function buildInformativaDoc(locale: InfLocale, i: InfInputs, codiceISO?: string): InformativaDoc {
  const t = T[locale] ?? T.en;
  const baseGiuridica = resolveBaseGiuridica(locale, codiceISO);
  const conservazioneLegale = resolveRetentionLegal(locale, codiceISO);
  const integrita = resolveIntegritaDispositivo(locale, i.integritaDispositivo);
  const sezioni = sezioniPerPaese(t, locale, codiceISO).map((s) => ({
    titolo: s.titolo,
    testo: fill(
      s.testo
        .replace(/\{baseGiuridica\}/g, baseGiuridica)
        .replace(/\{conservazioneLegale\}/g, conservazioneLegale)
        .replace(/\{integritaDispositivo\}/g, integrita),
      i,
    ),
  }));
  const art22 = art22Sezione(locale, codiceISO);
  sezioni.push(art22);
  const cod = codetermSezione(locale, i, codiceISO);
  if (cod) sezioni.push(cod);
  return {
    titolo: t.titolo,
    intro: fill(INTRO_OVERRIDE[codiceISO?.toUpperCase() ?? '']?.[locale] ?? t.intro, i),
    dpo: i.dpo && i.dpo.trim() ? fill(t.dpoLine.replace(/\{dpo\}/g, i.dpo), i) : undefined,
    sezioni,
    chiusura: t.chiusura,
  };
}

/** Riempimento visibile dei campi da completare a mano nel fac-simile. */
const FACSIMILE_BLANK = '____________________';

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * HTML stampabile del FAC-SIMILE (bozza da compilare) dell'informativa GPS per
 * un Paese, nella lingua data: azienda/finalità/quando/conservazione restano
 * blank da completare a mano. Riusa [buildInformativaDoc] (cornice GDPR art.
 * 13/14 + base giuridica e autorità del Paese) — nessun contenuto legale
 * inventato per-paese. Usato dal download gratuito sulle schede-paese, in tutte
 * le lingue e per tutti i Paesi; l'HTML si auto-stampa (salva come PDF).
 */
export function buildFacsimilePrintHtml(args: {
  locale: InfLocale;
  countryName: string;
  authority: string;
  countryISO: string;
  footer: string;
}): string {
  const doc = buildInformativaDoc(
    args.locale,
    {
      azienda: FACSIMILE_BLANK,
      paese: args.countryName,
      finalita: FACSIMILE_BLANK,
      quando: FACSIMILE_BLANK,
      conservazione: FACSIMILE_BLANK,
      autorita: args.authority,
    },
    args.countryISO,
  );
  const sezioni = doc.sezioni
    .map((s) => `<h2>${escHtml(s.titolo)}</h2><p>${escHtml(s.testo)}</p>`)
    .join('');
  return `<!doctype html><html lang="${escHtml(args.locale)}"><head><meta charset="utf-8"><title>${escHtml(doc.titolo)}</title>
<style>@page{size:A4;margin:22mm 20mm}*{box-sizing:border-box}body{font-family:Georgia,'Times New Roman',serif;color:#1e293b;line-height:1.55;font-size:12pt;margin:0}.head{border-bottom:2px solid #8FC436;padding-bottom:14px;margin-bottom:22px}h1{font-size:17pt;margin:0;color:#0f172a}h2{font-size:12.5pt;margin:18px 0 4px;color:#0f172a}p{margin:0 0 8px}.disc{margin-top:18px;font-size:9.5pt;color:#64748b;background:#f8fafc;border-left:3px solid #cbd5e1;padding:8px 12px}.foot{margin-top:26px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:9pt;color:#94a3b8}.foot a{color:#0A7C97}</style>
</head><body onload="window.print()">
<div class="head"><h1>${escHtml(doc.titolo)}</h1></div>
<p>${escHtml(doc.intro)}</p>
${sezioni}
<p class="disc">${escHtml(doc.chiusura)}</p>
<p class="foot">${escHtml(args.footer)} · <a href="https://geotapp.com/${escHtml(args.locale)}/?utm_source=pdf&amp;utm_medium=fac-simile&amp;utm_campaign=informativa-gps">geotapp.com</a></p>
</body></html>`;
}
