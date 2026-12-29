/**
 * Scheda-paese Finlandia per la risorsa "GPS sui lavoratori in UE".
 *
 * Contenuti basati su fonti primarie verificate e citate nella sezione "Fonti":
 * Legge sulla protezione della privacy nella vita lavorativa (759/2004), FAQ del
 * Garante finlandese (Tietosuojavaltuutettu) sulla vita lavorativa, lista del
 * Garante dei trattamenti che richiedono una DPIA, pagina del Garante per
 * segnalare una violazione, sanzione del Garante sui dati di localizzazione usati
 * per la rilevazione orario (2021) e GDPR.
 *
 * La Finlandia non e' uno Stato federale: ha un'unica autorita' nazionale, il
 * Garante (Tietosuojavaltuutettu), senza ripartizione regionale.
 * Nessun numero, URL o autorita' e' inventato qui.
 */

import type { SchedaPaese } from '../types';

// URL delle fonti primarie citate.
const FONTE_LEGGE_759 = {
  titolo:
    'Legge sulla protezione della privacy nella vita lavorativa (759/2004) - testo consolidato in finlandese (Finlex)',
  url: 'https://www.finlex.fi/fi/lainsaadanto/2004/759',
};
const FONTE_LEGGE_1333 = {
  titolo:
    'Legge sulla cooperazione nelle imprese (yhteistoimintalaki 1333/2021), testo consolidato in finlandese (Finlex)',
  url: 'https://www.finlex.fi/fi/lainsaadanto/2021/1333',
};
const FONTE_GARANTE_FAQ = {
  titolo:
    'Garante finlandese (Tietosuojavaltuutettu), FAQ sulla vita lavorativa',
  url: 'https://tietosuoja.fi/en/faq-working-life',
};
const FONTE_GARANTE_DPIA = {
  titolo:
    'Garante finlandese, lista dei trattamenti che richiedono una DPIA',
  url: 'https://tietosuoja.fi/en/list-of-processing-operations-which-require-dpia',
};
const FONTE_GARANTE_SEGNALAZIONE = {
  titolo: 'Garante finlandese, segnalare una violazione',
  url: 'https://tietosuoja.fi/en/report-of-fault-in-personal-data-processing',
};
const FONTE_GARANTE_SANZIONE = {
  titolo:
    'Garante finlandese, sanzione per dati di localizzazione usati per la rilevazione orario (2021)',
  url: 'https://finlex.fi/fi/viranomaiset/tsv/2021/20210943',
};
const FONTE_GDPR = {
  titolo: 'Regolamento UE 2016/679 (GDPR)',
  url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
};

export const finlandia: SchedaPaese = {
  codiceISO: 'FI',
  slugCanonico: 'finlandia',
  nome: 'Finlandia',
  nomi: {
    it: 'Finlandia',
    en: 'Finland',
    'en-us': 'Finland',
    'en-gb': 'Finland',
    'en-au': 'Finland',
    'en-ie': 'Finland',
    'en-ca': 'Finland',
    de: 'Finnland',
    nl: 'Finland',
    fr: 'Finlande',
    es: 'Finlandia',
    pt: 'Finlândia',
    da: 'Finland',
    sv: 'Finland',
    nb: 'Finland',
    ru: 'Финляндия',
    el: "Φινλανδία",
  },
  bandiera: '🇫🇮',
  federale: false,
  stato: 'scheda-senza-pdf',

  autoritaCompetente: {
    ente: {
      it: 'Ufficio del Garante per la protezione dei dati (Tietosuojavaltuutetun toimisto)',
      en: 'Office of the Data Protection Ombudsman (Tietosuojavaltuutetun toimisto)',
      de: 'Büro des Datenschutzbeauftragten (Tietosuojavaltuutetun toimisto)',
      fr: 'Bureau du Médiateur à la protection des données (Tietosuojavaltuutetun toimisto)',
      es: 'Oficina del Defensor de la Protección de Datos (Tietosuojavaltuutetun toimisto)',
      nl: 'Bureau van de ombudsman voor gegevensbescherming (Tietosuojavaltuutetun toimisto)',
      pt: 'Gabinete do Provedor de Proteção de Dados (Tietosuojavaltuutetun toimisto)',
      da: 'Databeskyttelsesombudsmandens kontor (Tietosuojavaltuutetun toimisto)',
      sv: 'Dataombudsmannens byrå (Tietosuojavaltuutetun toimisto)',
      nb: 'Kontoret til datatilsynsombudsmannen (Tietosuojavaltuutetun toimisto)',
      ru: 'Аппарат уполномоченного по защите данных (Tietosuojavaltuutetun toimisto)',
      el: "Γραφείο του Επιτρόπου Προστασίας Δεδομένων (Tietosuojavaltuutetun toimisto)",
    },
    portale: FONTE_GARANTE_SEGNALAZIONE.url,
    urlFonte: FONTE_GARANTE_SEGNALAZIONE.url,
    verificatoIl: '2026-06-15',
    note: {
      it: "La Finlandia ha un'unica autorità nazionale, il Garante (Tietosuojavaltuutettu); nessuna ripartizione regionale.",
      en: 'Finland has a single national authority, the Data Protection Ombudsman (Tietosuojavaltuutettu); there is no regional subdivision.',
      de: 'Finnland hat eine einzige nationale Behörde, den Datenschutzbeauftragten (Tietosuojavaltuutettu); es gibt keine regionale Untergliederung.',
      fr: 'La Finlande dispose d’une seule autorité nationale, le Médiateur à la protection des données (Tietosuojavaltuutettu) ; il n’existe aucune subdivision régionale.',
      es: 'Finlandia cuenta con una única autoridad nacional, el Defensor de la Protección de Datos (Tietosuojavaltuutettu); no existe división regional.',
      pt: "A Finlândia tem uma única autoridade nacional, o Comissário (Tietosuojavaltuutettu); sem repartição regional.",
      da: 'Finland har én national myndighed, Databeskyttelsesombudsmanden (Tietosuojavaltuutettu); der er ingen regional opdeling.',
      sv: 'Finland har en enda nationell myndighet, dataombudsmannen (Tietosuojavaltuutettu); det finns ingen regional uppdelning.',
      nb: 'Finland har én nasjonal myndighet, datatilsynsombudsmannen (Tietosuojavaltuutettu); det finnes ingen regional inndeling.',
      nl: 'Finland heeft een enkele nationale autoriteit, de Ombudsman voor gegevensbescherming (Tietosuojavaltuutettu); er is geen regionale onderverdeling.',
      ru: "В Финляндии один национальный орган, Уполномоченный по защите данных (Tietosuojavaltuutettu); регионального разделения нет.",
      el: "Η Φινλανδία έχει μία ενιαία εθνική αρχή, τον Επίτροπο (Tietosuojavaltuutettu)· δεν υπάρχει περιφερειακός διαχωρισμός.",
    },
  },

  checklist: [
    {
      voce: {
        it: 'Procedura di cooperazione coi rappresentanti prima di introdurre il monitoraggio tecnico, inclusa la localizzazione',
        en: 'Cooperation procedure with employee representatives before introducing technical monitoring, including location tracking',
        de: 'Kooperationsverfahren mit den Arbeitnehmervertretern vor der Einführung einer technischen Überwachung, einschließlich der Standortbestimmung',
        fr: 'Procédure de coopération avec les représentants du personnel avant la mise en place de la surveillance technique, y compris la géolocalisation',
        es: 'Procedimiento de cooperación con los representantes de los trabajadores antes de introducir la supervisión técnica, incluida la localización',
        pt: "Procedimento de cooperação com os representantes antes de introduzir a monitorização técnica, incluindo a localização",
        da: 'Samarbejdsprocedure med medarbejderrepræsentanterne, før teknisk overvågning indføres, herunder lokalisering',
        sv: 'Samarbetsförfarande med arbetstagarnas företrädare innan teknisk övervakning införs, inklusive lokalisering',
        nb: 'Samarbeidsprosedyre med de ansattes representanter før teknisk overvåking innføres, inkludert lokalisering',
        nl: 'Overlegprocedure met de werknemersvertegenwoordigers voordat technische monitoring, waaronder locatiebepaling, wordt ingevoerd',
        ru: "Процедура сотрудничества с представителями до введения технического мониторинга, включая геолокацию",
        el: "Διαδικασία συνεργασίας με τους εκπροσώπους πριν από την εισαγωγή της τεχνικής παρακολούθησης, συμπεριλαμβανομένου του εντοπισμού τοποθεσίας",
      },
      risposta: 'dipende',
      dettaglio: {
        it: "La determinazione della posizione dei dipendenti è una forma di sorveglianza tecnica che va trattata nella procedura di cooperazione sul luogo di lavoro prima dell'adozione. Nelle imprese con almeno 20 dipendenti il tema va trattato nel dialogo previsto dalla legge sulla cooperazione (per la fascia 20-49 nella forma semplificata del § 7 a); sotto i 20 il datore deve comunque dare ai lavoratori o ai loro rappresentanti la possibilità di essere sentiti prima di decidere.",
        en: 'Determining the location of employees is a form of technical monitoring that must be addressed in the workplace cooperation procedure before it is adopted. In companies with at least 20 employees the matter must be handled in the dialogue provided for by the Cooperation Act (for 20-49 employees in the simplified form of section 7 a); below 20 the employer must still give the employees or their representatives the opportunity to be heard before deciding.',
        de: 'Die Standortbestimmung von Beschäftigten ist eine Form der technischen Überwachung, die vor ihrer Einführung im betrieblichen Kooperationsverfahren behandelt werden muss. In Unternehmen mit mindestens 20 Beschäftigten ist das Thema in dem vom Kooperationsgesetz vorgesehenen Dialog zu behandeln (bei 20 bis 49 Beschäftigten in der vereinfachten Form des § 7 a); unter 20 muss der Arbeitgeber den Beschäftigten oder ihren Vertretern dennoch vor der Entscheidung Gelegenheit geben, gehört zu werden.',
        fr: 'La détermination de la position des salariés est une forme de surveillance technique qui doit être traitée dans la procédure de coopération sur le lieu de travail avant son adoption. Dans les entreprises d’au moins 20 salariés, le sujet doit être traité dans le dialogue prévu par la loi sur la coopération (de 20 à 49 salariés, sous la forme simplifiée du § 7 a) ; en dessous de 20, l’employeur doit tout de même donner aux salariés ou à leurs représentants la possibilité d’être entendus avant de décider.',
        es: 'La determinación de la posición de los empleados es una forma de vigilancia técnica que debe tratarse en el procedimiento de cooperación en el centro de trabajo antes de su adopción. En las empresas con al menos 20 empleados el asunto debe tratarse en el diálogo previsto por la ley de cooperación (entre 20 y 49, en la forma simplificada del § 7 a); por debajo de 20, el empleador debe dar igualmente a los trabajadores o a sus representantes la posibilidad de ser oídos antes de decidir.',
        pt: "A determinação da posição dos trabalhadores é uma forma de vigilância técnica que deve ser tratada no procedimento de cooperação no local de trabalho antes da adoção. Nas empresas com pelo menos 20 trabalhadores, o tema deve ser tratado no diálogo previsto pela lei da cooperação (entre 20 e 49, na forma simplificada do § 7 a); abaixo de 20, a entidade empregadora deve, ainda assim, dar aos trabalhadores ou aos seus representantes a possibilidade de serem ouvidos antes de decidir.",
        da: 'Fastlæggelse af medarbejdernes position er en form for teknisk overvågning, som skal behandles i samarbejdsproceduren på arbejdspladsen, før den tages i brug. I virksomheder med mindst 20 ansatte skal spørgsmålet behandles i den dialog, der er fastsat i samarbejdsloven (ved 20-49 ansatte i den forenklede form i § 7 a); under 20 skal arbejdsgiveren stadig give medarbejderne eller deres repræsentanter mulighed for at blive hørt, før der træffes beslutning.',
        sv: 'Att fastställa de anställdas position är en form av teknisk övervakning som måste behandlas i samarbetsförfarandet på arbetsplatsen innan den tas i bruk. I företag med minst 20 anställda ska frågan behandlas i den dialog som föreskrivs i samarbetslagen (för 20-49 anställda i den förenklade formen enligt 7 a §); under 20 måste arbetsgivaren ändå ge arbetstagarna eller deras företrädare möjlighet att bli hörda före beslutet.',
        nb: 'Fastsettelse av de ansattes posisjon er en form for teknisk overvåking som må behandles i samarbeidsprosedyren på arbeidsplassen før den tas i bruk. I virksomheter med minst 20 ansatte skal saken behandles i den dialogen som samarbeidsloven fastsetter (ved 20-49 ansatte i den forenklede formen i § 7 a); under 20 må arbeidsgiveren likevel gi de ansatte eller representantene deres mulighet til å bli hørt før det tas en beslutning.',
        nl: 'Het bepalen van de locatie van werknemers is een vorm van technische monitoring die in de overlegprocedure op de werkplek moet worden behandeld voordat deze wordt ingevoerd. In ondernemingen met ten minste 20 werknemers moet het onderwerp worden behandeld in de dialoog die de samenwerkingswet voorschrijft (bij 20-49 werknemers in de vereenvoudigde vorm van § 7 a); onder de 20 moet de werkgever de werknemers of hun vertegenwoordigers toch de gelegenheid geven om te worden gehoord voordat hij beslist.',
        ru: "Определение местоположения сотрудников является формой технического наблюдения, которую необходимо рассмотреть в процедуре сотрудничества на рабочем месте до внедрения. На предприятиях с численностью не менее 20 работников вопрос рассматривается в диалоге, предусмотренном законом о сотрудничестве (при 20-49 работниках — в упрощённой форме по § 7 a); при численности менее 20 работодатель всё равно обязан до принятия решения дать работникам или их представителям возможность быть выслушанными.",
        el: "Ο προσδιορισμός της τοποθεσίας των εργαζομένων είναι μορφή τεχνικής επιτήρησης που πρέπει να εξεταστεί στη διαδικασία συνεργασίας στον χώρο εργασίας πριν από την υιοθέτησή της. Στις επιχειρήσεις με τουλάχιστον 20 εργαζομένους το θέμα εξετάζεται στον διάλογο που προβλέπει ο νόμος για τη συνεργασία (για 20-49 εργαζομένους, στην απλοποιημένη μορφή του § 7 a)· κάτω από τους 20, ο εργοδότης πρέπει και πάλι να δώσει στους εργαζομένους ή στους εκπροσώπους τους τη δυνατότητα να ακουστούν πριν αποφασίσει.",
      },
      fonte: FONTE_LEGGE_759,
    },
    {
      voce: {
        it: 'Solo dati direttamente necessari al rapporto di lavoro; il requisito di necessità non si deroga col consenso (Legge 759/2004)',
        en: 'Only data directly necessary for the employment relationship; the necessity requirement cannot be waived by consent (Act 759/2004)',
        de: 'Nur Daten, die für das Arbeitsverhältnis unmittelbar erforderlich sind; das Erforderlichkeitsgebot kann nicht durch Einwilligung umgangen werden (Gesetz 759/2004)',
        fr: 'Uniquement les données directement nécessaires à la relation de travail ; l’exigence de nécessité ne peut être écartée par le consentement (Loi 759/2004)',
        es: 'Solo datos directamente necesarios para la relación laboral; el requisito de necesidad no puede excepcionarse mediante el consentimiento (Ley 759/2004)',
        pt: "Apenas dados diretamente necessários à relação laboral; o requisito da necessidade não pode ser afastado pelo consentimento (Lei 759/2004)",
        da: 'Kun data, der er direkte nødvendige for ansættelsesforholdet; nødvendighedskravet kan ikke fraviges med samtykke (lov 759/2004)',
        sv: 'Endast uppgifter som är direkt nödvändiga för anställningsförhållandet; nödvändighetskravet kan inte frångås genom samtycke (lag 759/2004)',
        nb: 'Bare data som er direkte nødvendige for arbeidsforholdet; nødvendighetskravet kan ikke fravikes med samtykke (lov 759/2004)',
        nl: 'Alleen gegevens die rechtstreeks noodzakelijk zijn voor de arbeidsrelatie; de noodzaakvereiste kan niet met toestemming worden omzeild (Wet 759/2004)',
        ru: "Только данные, непосредственно необходимые для трудовых отношений; требование необходимости не отменяется согласием (Закон 759/2004)",
        el: "Μόνο δεδομένα άμεσα αναγκαία για την εργασιακή σχέση· η απαίτηση αναγκαιότητας δεν παρακάμπτεται με τη συγκατάθεση (Νόμος 759/2004)",
      },
      risposta: 'si',
      dettaglio: {
        it: "Il datore può trattare solo i dati direttamente necessari al rapporto di lavoro; nemmeno il consenso del lavoratore autorizza il trattamento di dati che non soddisfano questo requisito.",
        en: 'The employer may process only data directly necessary for the employment relationship; not even the employee\'s consent authorises the processing of data that does not meet this requirement.',
        de: 'Der Arbeitgeber darf nur Daten verarbeiten, die für das Arbeitsverhältnis unmittelbar erforderlich sind; auch die Einwilligung des Arbeitnehmers berechtigt nicht zur Verarbeitung von Daten, die diese Anforderung nicht erfüllen.',
        fr: 'L’employeur ne peut traiter que les données directement nécessaires à la relation de travail ; même le consentement du salarié n’autorise pas le traitement de données qui ne remplissent pas cette exigence.',
        es: 'El empleador solo puede tratar datos directamente necesarios para la relación laboral; ni siquiera el consentimiento del trabajador autoriza el tratamiento de datos que no cumplan este requisito.',
        pt: "A entidade empregadora só pode tratar os dados diretamente necessários à relação laboral; nem o consentimento do trabalhador autoriza o tratamento de dados que não cumpram este requisito.",
        da: 'Arbejdsgiveren må kun behandle data, der er direkte nødvendige for ansættelsesforholdet; heller ikke medarbejderens samtykke giver hjemmel til at behandle data, der ikke opfylder dette krav.',
        sv: 'Arbetsgivaren får endast behandla uppgifter som är direkt nödvändiga för anställningsförhållandet; inte ens den anställdes samtycke ger rätt att behandla uppgifter som inte uppfyller detta krav.',
        nb: 'Arbeidsgiveren kan bare behandle data som er direkte nødvendige for arbeidsforholdet; heller ikke den ansattes samtykke gir hjemmel til å behandle data som ikke oppfyller dette kravet.',
        nl: 'De werkgever mag alleen gegevens verwerken die rechtstreeks noodzakelijk zijn voor de arbeidsrelatie; zelfs de toestemming van de werknemer machtigt niet tot de verwerking van gegevens die niet aan deze vereiste voldoen.',
        ru: "Работодатель может обрабатывать только данные, непосредственно необходимые для трудовых отношений; даже согласие работника не делает допустимой обработку данных, не отвечающих этому требованию.",
        el: "Ο εργοδότης μπορεί να επεξεργάζεται μόνο δεδομένα άμεσα αναγκαία για την εργασιακή σχέση· ούτε η συγκατάθεση του εργαζομένου επιτρέπει την επεξεργασία δεδομένων που δεν πληρούν αυτή την απαίτηση.",
      },
      fonte: FONTE_LEGGE_759,
    },
    {
      voce: {
        it: "Autorizzazione preventiva di un'autorità prima di installare",
        en: 'Prior authorisation from an authority before installation',
        de: 'Vorherige Genehmigung durch eine Behörde vor der Installation',
        fr: 'Autorisation préalable d’une autorité avant l’installation',
        es: 'Autorización previa de una autoridad antes de instalar',
        pt: "Autorização prévia de uma autoridade antes de instalar",
        da: 'Forudgående tilladelse fra en myndighed før installation',
        sv: 'Förhandstillstånd från en myndighet innan installation',
        nb: 'Forhåndstillatelse fra en myndighet før installasjon',
        nl: 'Voorafgaande toestemming van een autoriteit voor de installatie',
        ru: "Предварительное разрешение органа до установки",
        el: "Προηγούμενη άδεια από κάποια αρχή πριν από την εγκατάσταση",
      },
      risposta: 'no',
      dettaglio: {
        it: "Non serve un'autorizzazione preventiva del Garante; la vigilanza è successiva.",
        en: 'No prior authorisation from the Ombudsman is required; oversight is carried out afterwards.',
        de: 'Eine vorherige Genehmigung des Datenschutzbeauftragten ist nicht erforderlich; die Aufsicht erfolgt nachgelagert.',
        fr: 'Aucune autorisation préalable du Médiateur n’est requise ; le contrôle s’exerce a posteriori.',
        es: 'No se requiere autorización previa del Defensor; la supervisión se ejerce a posteriori.',
        pt: "Não é necessária autorização prévia do Comissário; a fiscalização é posterior.",
        da: 'Der kræves ingen forudgående tilladelse fra Ombudsmanden; tilsynet sker efterfølgende.',
        sv: 'Något förhandstillstånd från ombudsmannen krävs inte; tillsynen sker i efterhand.',
        nb: 'Det kreves ingen forhåndstillatelse fra ombudsmannen; tilsynet skjer i etterkant.',
        nl: 'Er is geen voorafgaande toestemming van de Ombudsman vereist; het toezicht vindt achteraf plaats.',
        ru: "Предварительное разрешение Уполномоченного не требуется; надзор осуществляется последующим порядком.",
        el: "Δεν απαιτείται προηγούμενη άδεια από τον Επίτροπο· η εποπτεία είναι εκ των υστέρων.",
      },
      fonte: FONTE_GARANTE_FAQ,
    },
    {
      voce: {
        it: 'La localizzazione non va usata per il controllo dell\'orario salvo casi limitati; proporzionalità',
        en: 'Location tracking should not be used for working-time control except in limited cases; proportionality',
        de: 'Die Standortbestimmung sollte außer in begrenzten Fällen nicht zur Arbeitszeitkontrolle verwendet werden; Verhältnismäßigkeit',
        fr: 'La géolocalisation ne doit pas servir au contrôle du temps de travail, sauf cas limites ; proportionnalité',
        es: 'La localización no debe utilizarse para el control del horario salvo en casos limitados; proporcionalidad',
        pt: "A localização não deve ser usada para o controlo do horário, salvo casos limitados; proporcionalidade",
        da: 'Lokalisering må ikke bruges til kontrol af arbejdstiden undtagen i begrænsede tilfælde; proportionalitet',
        sv: 'Lokalisering ska inte användas för att kontrollera arbetstiden, utom i begränsade fall; proportionalitet',
        nb: 'Lokalisering skal ikke brukes til kontroll av arbeidstiden unntatt i begrensede tilfeller; proporsjonalitet',
        nl: 'Locatiebepaling mag, behoudens beperkte gevallen, niet worden gebruikt voor de controle van de arbeidstijd; evenredigheid',
        ru: "Геолокацию не следует использовать для контроля рабочего времени, кроме ограниченных случаев; соразмерность",
        el: "Ο εντοπισμός τοποθεσίας δεν χρησιμοποιείται για τον έλεγχο του ωραρίου, εκτός από περιορισμένες περιπτώσεις· αναλογικότητα",
      },
      risposta: 'si',
      dettaglio: {
        it: "Per il Garante i dati di posizione non vanno usati di norma per monitorare l'orario di lavoro, salvo casi limitati (es. il dipendente lavora da casa o per lo più fuori dai locali del datore e non ci sono mezzi di controllo meno invasivi), e solo con una base e una necessità adeguate; la finalità va indicata in anticipo e trattata nella procedura di cooperazione, altrimenti i dati non si possono usare per controllare il rispetto del rapporto di lavoro.",
        en: "According to the Ombudsman, location data should not as a rule be used to monitor working time, except in limited cases (e.g. the employee works at home or mostly away from the employer's premises and no less intrusive means of monitoring are available), and only with an adequate legal basis and necessity; the purpose must be specified in advance and dealt with in the cooperation procedure, otherwise the data may not be used to monitor compliance with the terms of employment.",
        de: 'Nach Auffassung des Datenschutzbeauftragten sollten Standortdaten in der Regel nicht zur Überwachung der Arbeitszeit verwendet werden, außer in begrenzten Fällen (z. B. wenn der Beschäftigte zu Hause oder überwiegend außerhalb der Betriebsräume des Arbeitgebers arbeitet und keine weniger eingriffsintensiven Kontrollmittel zur Verfügung stehen) und nur mit einer angemessenen Rechtsgrundlage und Erforderlichkeit; der Zweck muss vorab festgelegt und im Kooperationsverfahren behandelt werden, sonst dürfen die Daten nicht zur Kontrolle der Einhaltung des Arbeitsverhältnisses verwendet werden.',
        fr: 'Selon le Médiateur, les données de localisation ne doivent en principe pas servir à surveiller le temps de travail, sauf cas limites (par exemple lorsque le salarié travaille chez lui ou surtout hors des locaux de l’employeur et qu’aucun moyen de contrôle moins intrusif n’existe), et uniquement avec une base et une nécessité adéquates ; la finalité doit être précisée à l’avance et traitée dans la procédure de coopération, faute de quoi les données ne peuvent pas servir à contrôler le respect des conditions d’emploi.',
        es: 'Según el Defensor, los datos de localización no deben usarse por regla general para controlar el horario de trabajo, salvo en casos limitados (p. ej. el trabajador trabaja desde casa o sobre todo fuera de los locales del empleador y no hay medios de control menos intrusivos), y solo con una base y una necesidad adecuadas; la finalidad debe especificarse de antemano y tratarse en el procedimiento de cooperación, de lo contrario los datos no pueden usarse para controlar el cumplimiento de las condiciones de empleo.',
        pt: "Para o Comissário, os dados de posição não devem ser usados, em regra, para monitorizar o horário de trabalho, salvo casos limitados (por exemplo, o trabalhador trabalha a partir de casa ou sobretudo fora das instalações da entidade empregadora e não existem meios de controlo menos intrusivos), e apenas com uma base e uma necessidade adequadas; a finalidade deve ser indicada antecipadamente e tratada no procedimento de cooperação, caso contrário os dados não podem ser usados para verificar o cumprimento da relação laboral.",
        da: 'Ifølge Ombudsmanden bør positionsdata som hovedregel ikke bruges til at overvåge arbejdstiden, undtagen i begrænsede tilfælde (f.eks. når medarbejderen arbejder hjemmefra eller mest uden for arbejdsgiverens lokaler, og der ikke findes mindre indgribende kontrolmidler), og kun med et tilstrækkeligt grundlag og en tilstrækkelig nødvendighed; formålet skal angives på forhånd og behandles i samarbejdsproceduren, ellers må dataene ikke bruges til at kontrollere, om ansættelsesvilkårene overholdes.',
        sv: 'Enligt ombudsmannen ska positionsuppgifter som regel inte användas för att övervaka arbetstiden, utom i begränsade fall (till exempel när den anställde arbetar hemifrån eller mestadels utanför arbetsgivarens lokaler och det inte finns mindre ingripande kontrollmedel), och endast med en tillräcklig grund och nödvändighet; syftet ska anges i förväg och behandlas i samarbetsförfarandet, annars får uppgifterna inte användas för att kontrollera att anställningsvillkoren följs.',
        nb: 'Ifølge ombudsmannen bør posisjonsdata som hovedregel ikke brukes til å overvåke arbeidstiden, unntatt i begrensede tilfeller (f.eks. når den ansatte arbeider hjemmefra eller for det meste utenfor arbeidsgiverens lokaler, og det ikke finnes mindre inngripende kontrollmidler), og bare med et tilstrekkelig grunnlag og en tilstrekkelig nødvendighet; formålet må oppgis på forhånd og behandles i samarbeidsprosedyren, ellers kan dataene ikke brukes til å kontrollere om arbeidsforholdet overholdes.',
        nl: 'Volgens de Ombudsman mogen locatiegegevens in de regel niet worden gebruikt om de arbeidstijd te monitoren, behoudens beperkte gevallen (bijvoorbeeld wanneer de werknemer thuis of grotendeels buiten de bedrijfsruimten van de werkgever werkt en er geen minder ingrijpende controlemiddelen zijn), en alleen met een passende grondslag en noodzaak; het doel moet vooraf worden vastgelegd en in de overlegprocedure worden behandeld, anders mogen de gegevens niet worden gebruikt om de naleving van de arbeidsvoorwaarden te controleren.',
        ru: "По мнению Уполномоченного, данные о местоположении, как правило, не следует использовать для мониторинга рабочего времени, кроме ограниченных случаев (например, сотрудник работает из дома или преимущественно вне помещений работодателя и нет менее обременительных средств контроля), и только при наличии надлежащего основания и необходимости; цель необходимо указать заранее и рассмотреть в процедуре сотрудничества, иначе данные нельзя использовать для проверки соблюдения трудовых отношений.",
        el: "Για τον Επίτροπο τα δεδομένα τοποθεσίας κατά κανόνα δεν πρέπει να χρησιμοποιούνται για την παρακολούθηση του ωραρίου εργασίας, εκτός από περιορισμένες περιπτώσεις (π.χ. ο εργαζόμενος εργάζεται από το σπίτι ή κυρίως εκτός των χώρων του εργοδότη και δεν υπάρχουν λιγότερο παρεμβατικά μέσα ελέγχου), και μόνο με κατάλληλη βάση και αναγκαιότητα· ο σκοπός πρέπει να δηλώνεται εκ των προτέρων και να εξετάζεται στη διαδικασία συνεργασίας, διαφορετικά τα δεδομένα δεν μπορούν να χρησιμοποιηθούν για τον έλεγχο της τήρησης της εργασιακής σχέσης.",
      },
      fonte: FONTE_GARANTE_FAQ,
    },
    {
      voce: {
        it: "Valutazione d'impatto (DPIA) per i dati di localizzazione usati per il monitoraggio sistematico",
        en: 'Impact assessment (DPIA) for location data used for systematic monitoring',
        de: 'Datenschutz-Folgenabschätzung (DSFA) für Standortdaten, die zur systematischen Überwachung verwendet werden',
        fr: 'Analyse d’impact (AIPD) pour les données de localisation utilisées à des fins de surveillance systématique',
        es: 'Evaluación de impacto (EIPD) para los datos de localización usados para la supervisión sistemática',
        pt: "Avaliação de impacto (AIPD) para dados de localização usados para a monitorização sistemática",
        da: 'Konsekvensanalyse (DPIA) for lokaliseringsdata, der bruges til systematisk overvågning',
        sv: 'Konsekvensbedömning (DPIA) för lokaliseringsuppgifter som används för systematisk övervakning',
        nb: 'Personvernkonsekvensvurdering (DPIA) for lokaliseringsdata som brukes til systematisk overvåking',
        nl: 'Gegevensbeschermingseffectbeoordeling (DPIA) voor locatiegegevens die worden gebruikt voor systematische monitoring',
        ru: "Оценка воздействия (DPIA) для данных о местоположении, используемых для систематического мониторинга",
        el: "Εκτίμηση αντικτύπου (DPIA) για δεδομένα τοποθεσίας που χρησιμοποιούνται για συστηματική παρακολούθηση",
      },
      risposta: 'si',
      dettaglio: {
        it: "La lista del Garante richiede una valutazione d'impatto quando i dati di localizzazione sono trattati insieme ad almeno un altro criterio, tra cui il monitoraggio sistematico delle persone o il trattamento su larga scala.",
        en: 'The Ombudsman list requires an impact assessment where location data is processed together with at least one other criterion, including the systematic monitoring of individuals or processing on a large scale.',
        de: 'Die Liste des Datenschutzbeauftragten verlangt eine Folgenabschätzung, wenn Standortdaten zusammen mit mindestens einem weiteren Kriterium verarbeitet werden, darunter die systematische Überwachung von Personen oder die Verarbeitung in großem Umfang.',
        fr: 'La liste du Médiateur exige une analyse d’impact lorsque les données de localisation sont traitées avec au moins un autre critère, dont la surveillance systématique des personnes ou le traitement à grande échelle.',
        es: 'La lista del Defensor exige una evaluación de impacto cuando los datos de localización se tratan junto con al menos otro criterio, entre ellos la supervisión sistemática de las personas o el tratamiento a gran escala.',
        pt: "A lista do Comissário exige uma avaliação de impacto quando os dados de localização são tratados juntamente com pelo menos outro critério, entre os quais a monitorização sistemática das pessoas ou o tratamento em grande escala.",
        da: 'Ombudsmandens liste kræver en konsekvensanalyse, når lokaliseringsdata behandles sammen med mindst ét andet kriterium, blandt andet systematisk overvågning af personer eller behandling i stor skala.',
        sv: 'Ombudsmannens lista kräver en konsekvensbedömning när lokaliseringsuppgifter behandlas tillsammans med minst ett annat kriterium, bland annat systematisk övervakning av personer eller behandling i stor omfattning.',
        nb: 'Ombudsmannens liste krever en personvernkonsekvensvurdering når lokaliseringsdata behandles sammen med minst ett annet kriterium, blant annet systematisk overvåking av personer eller behandling i stor skala.',
        nl: 'De lijst van de Ombudsman vereist een effectbeoordeling wanneer locatiegegevens samen met minstens één ander criterium worden verwerkt, waaronder systematische monitoring van personen of verwerking op grote schaal.',
        ru: "Перечень Уполномоченного требует оценки воздействия, когда данные о местоположении обрабатываются вместе как минимум с одним другим критерием, среди которых систематический мониторинг людей или обработка в больших масштабах.",
        el: "Ο κατάλογος του Επιτρόπου απαιτεί εκτίμηση αντικτύπου όταν τα δεδομένα τοποθεσίας υποβάλλονται σε επεξεργασία μαζί με τουλάχιστον ένα ακόμη κριτήριο, μεταξύ των οποίων η συστηματική παρακολούθηση προσώπων ή η επεξεργασία μεγάλης κλίμακας.",
      },
      fonte: FONTE_GARANTE_DPIA,
    },
  ],

  procedura: [
    {
      passo: 1,
      descrizione: {
        it: 'Tratta scopo, adozione e metodi del monitoraggio nella procedura di cooperazione coi rappresentanti (o garantisci ai lavoratori il diritto di essere sentiti).',
        en: 'Address the purpose, adoption and methods of the monitoring in the cooperation procedure with employee representatives (or ensure employees the right to be heard).',
        de: 'Behandeln Sie Zweck, Einführung und Methoden der Überwachung im Kooperationsverfahren mit den Arbeitnehmervertretern (oder gewährleisten Sie den Beschäftigten das Recht, angehört zu werden).',
        fr: 'Traitez la finalité, la mise en place et les méthodes de la surveillance dans la procédure de coopération avec les représentants du personnel (ou garantissez aux salariés le droit d’être entendus).',
        es: 'Trata la finalidad, la implantación y los métodos de la supervisión en el procedimiento de cooperación con los representantes de los trabajadores (o garantiza a los trabajadores el derecho a ser oídos).',
        pt: "Trate a finalidade, a adoção e os métodos da monitorização no procedimento de cooperação com os representantes (ou garanta aos trabalhadores o direito de serem ouvidos).",
        da: 'Behandl formål, indførelse og metoder for overvågningen i samarbejdsproceduren med repræsentanterne (eller sørg for, at medarbejderne har ret til at blive hørt).',
        sv: 'Behandla syftet med, införandet av och metoderna för övervakningen i samarbetsförfarandet med företrädarna (eller se till att de anställda har rätt att bli hörda).',
        nb: 'Behandle formål, innføring og metoder for overvåkingen i samarbeidsprosedyren med representantene (eller sørg for at de ansatte har rett til å bli hørt).',
        nl: 'Behandel het doel, de invoering en de methoden van de monitoring in de overlegprocedure met de werknemersvertegenwoordigers (of waarborg het recht van werknemers om te worden gehoord).',
        ru: "Рассмотрите цель, внедрение и методы мониторинга в процедуре сотрудничества с представителями (или обеспечьте работникам право быть выслушанными).",
        el: "Εξέτασε τον σκοπό, την υιοθέτηση και τις μεθόδους της παρακολούθησης στη διαδικασία συνεργασίας με τους εκπροσώπους (ή εξασφάλισε στους εργαζόμενους το δικαίωμα να ακουστούν).",
      },
    },
    {
      passo: 2,
      descrizione: {
        it: 'Limita la raccolta ai dati direttamente necessari al rapporto di lavoro.',
        en: 'Limit the collection to data directly necessary for the employment relationship.',
        de: 'Beschränken Sie die Erhebung auf Daten, die für das Arbeitsverhältnis unmittelbar erforderlich sind.',
        fr: 'Limitez la collecte aux données directement nécessaires à la relation de travail.',
        es: 'Limita la recogida a los datos directamente necesarios para la relación laboral.',
        pt: "Limite a recolha aos dados diretamente necessários à relação laboral.",
        da: 'Begræns indsamlingen til data, der er direkte nødvendige for ansættelsesforholdet.',
        sv: 'Begränsa insamlingen till uppgifter som är direkt nödvändiga för anställningsförhållandet.',
        nb: 'Begrens innsamlingen til data som er direkte nødvendige for arbeidsforholdet.',
        nl: 'Beperk de verzameling tot gegevens die rechtstreeks noodzakelijk zijn voor de arbeidsrelatie.',
        ru: "Ограничьте сбор данными, непосредственно необходимыми для трудовых отношений.",
        el: "Περιόρισε τη συλλογή στα δεδομένα που είναι άμεσα αναγκαία για την εργασιακή σχέση.",
      },
    },
    {
      passo: 3,
      descrizione: {
        it: "Svolgi la valutazione d'impatto (DPIA) per i dati di localizzazione usati per il monitoraggio sistematico.",
        en: 'Carry out the impact assessment (DPIA) for location data used for systematic monitoring.',
        de: 'Führen Sie die Datenschutz-Folgenabschätzung (DSFA) für Standortdaten durch, die zur systematischen Überwachung verwendet werden.',
        fr: 'Réalisez l’analyse d’impact (AIPD) pour les données de localisation utilisées à des fins de surveillance systématique.',
        es: 'Realiza la evaluación de impacto (EIPD) para los datos de localización usados para la supervisión sistemática.',
        pt: "Realize a avaliação de impacto (AIPD) para os dados de localização usados para a monitorização sistemática.",
        da: 'Gennemfør konsekvensanalysen (DPIA) for lokaliseringsdata, der bruges til systematisk overvågning.',
        sv: 'Genomför konsekvensbedömningen (DPIA) för lokaliseringsuppgifter som används för systematisk övervakning.',
        nb: 'Gjennomfør personvernkonsekvensvurderingen (DPIA) for lokaliseringsdata som brukes til systematisk overvåking.',
        nl: 'Voer de gegevensbeschermingseffectbeoordeling (DPIA) uit voor locatiegegevens die worden gebruikt voor systematische monitoring.',
        ru: "Проведите оценку воздействия (DPIA) для данных о местоположении, используемых для систематического мониторинга.",
        el: "Πραγματοποίησε την εκτίμηση αντικτύπου (DPIA) για τα δεδομένα τοποθεσίας που χρησιμοποιούνται για συστηματική παρακολούθηση.",
      },
    },
    {
      passo: 4,
      descrizione: {
        it: 'Informa i lavoratori del contenuto della decisione e delle modalità di sorveglianza.',
        en: 'Inform employees of the content of the decision and of the monitoring methods.',
        de: 'Informieren Sie die Beschäftigten über den Inhalt der Entscheidung und die Überwachungsmethoden.',
        fr: 'Informez les salariés du contenu de la décision et des modalités de surveillance.',
        es: 'Informa a los trabajadores del contenido de la decisión y de las modalidades de vigilancia.',
        pt: "Informe os trabalhadores do conteúdo da decisão e das modalidades de vigilância.",
        da: 'Informér medarbejderne om afgørelsens indhold og om overvågningsmetoderne.',
        sv: 'Informera de anställda om beslutets innehåll och om övervakningsmetoderna.',
        nb: 'Informer de ansatte om innholdet i avgjørelsen og om overvåkingsmetodene.',
        nl: 'Informeer de werknemers over de inhoud van het besluit en de monitoringmethoden.',
        ru: "Информируйте работников о содержании решения и способах наблюдения.",
        el: "Ενημέρωσε τους εργαζόμενους για το περιεχόμενο της απόφασης και για τους τρόπους επιτήρησης.",
      },
    },
    {
      passo: 5,
      descrizione: {
        it: "Non usare la localizzazione per il controllo dell'orario salvo casi limitati e giustificati.",
        en: 'Do not use location tracking for working-time control except in limited and justified cases.',
        de: 'Verwenden Sie die Standortbestimmung nur in begrenzten und gerechtfertigten Fällen zur Arbeitszeitkontrolle.',
        fr: 'N’utilisez pas la géolocalisation pour le contrôle du temps de travail, sauf dans des cas limites et justifiés.',
        es: 'No uses la localización para el control del horario salvo en casos limitados y justificados.',
        pt: "Não use a localização para o controlo do horário, salvo casos limitados e justificados.",
        da: 'Brug ikke lokalisering til kontrol af arbejdstiden, undtagen i begrænsede og begrundede tilfælde.',
        sv: 'Använd inte lokalisering för att kontrollera arbetstiden, utom i begränsade och motiverade fall.',
        nb: 'Ikke bruk lokalisering til kontroll av arbeidstiden, unntatt i begrensede og begrunnede tilfeller.',
        nl: 'Gebruik locatiebepaling niet voor de controle van de arbeidstijd, behoudens beperkte en gerechtvaardigde gevallen.',
        ru: "Не используйте геолокацию для контроля рабочего времени, кроме ограниченных и обоснованных случаев.",
        el: "Μη χρησιμοποιείς τον εντοπισμό τοποθεσίας για τον έλεγχο του ωραρίου, εκτός από περιορισμένες και δικαιολογημένες περιπτώσεις.",
      },
    },
    {
      passo: 6,
      descrizione: {
        it: 'Se cambi sistema o software di monitoraggio, aggiorna e riconsegna l’informativa, e verifica se devi di nuovo informare o consultare i rappresentanti dei lavoratori, dove la legge lo prevede. Spesso cambiano fornitore (responsabile del trattamento), dati raccolti e modalità: l’informativa consegnata prima non basta.',
        en: 'If you switch systems: when you change your monitoring system or software, update and re-issue the privacy notice, and check whether you must inform or consult the workers\' representatives again, where the law requires it. The provider (data processor), the data collected and the methods often change: the one provided earlier is not enough.',
        de: 'Bei Systemwechsel: Wenn Sie Ihr Überwachungssystem oder Ihre Software wechseln, aktualisieren Sie die Datenschutzinformation und händigen Sie sie erneut aus, und prüfen Sie, ob Sie die Arbeitnehmervertretung erneut informieren oder beteiligen müssen, wo das Gesetz es vorsieht. Anbieter (Auftragsverarbeiter), erhobene Daten und Modalitäten ändern sich oft: die zuvor ausgehändigte genügt nicht.',
        fr: 'En cas de changement de système : si vous changez de système ou de logiciel de surveillance, mettez à jour et remettez l’information, et vérifiez si vous devez de nouveau informer ou consulter les représentants du personnel, lorsque la loi le prévoit. Le fournisseur (sous-traitant), les données collectées et les modalités changent souvent : celle remise auparavant ne suffit pas.',
        es: 'Si cambias de sistema o software de monitorización, actualiza y vuelve a entregar la información, y comprueba si debes volver a informar o consultar a los representantes de los trabajadores, cuando la ley lo prevé. A menudo cambian el proveedor (encargado del tratamiento), los datos recogidos y las modalidades: la información entregada antes no basta.',
        pt: "Se mudar de sistema ou de software de monitorização, atualize e entregue de novo a informação, e verifique se tem de voltar a informar ou a consultar os representantes dos trabalhadores, onde a lei o preveja. Muitas vezes mudam o fornecedor (subcontratante), os dados recolhidos e as modalidades: a informação entregue antes não basta.",
        da: 'Hvis du skifter system eller overvågningssoftware, skal du opdatere og udlevere privatlivsoplysningerne igen og undersøge, om du på ny skal informere eller høre medarbejdernes repræsentanter, hvor loven kræver det. Ofte ændrer leverandøren (databehandleren), de indsamlede oplysninger og metoderne sig: de oplysninger, der blev udleveret tidligere, er ikke nok.',
        sv: 'Om du byter system eller övervakningsprogram ska du uppdatera och lämna ut integritetsinformationen på nytt och kontrollera om du på nytt måste informera eller höra de anställdas företrädare, där lagen kräver det. Ofta ändras leverantören (personuppgiftsbiträdet), de insamlade uppgifterna och metoderna: den information som lämnades tidigare räcker inte.',
        nb: 'Hvis du bytter system eller overvåkingsprogramvare, oppdater og utlever personvernerklæringen på nytt, og kontroller om du på nytt må informere eller konsultere de ansattes representanter, der loven krever det. Leverandøren (databehandleren), de innsamlede opplysningene og fremgangsmåtene endrer seg ofte: den informasjonen som ble gitt tidligere, er ikke nok.',
        nl: 'Bij een systeemwissel: als u van monitoringsysteem of -software verandert, werkt u de privacyverklaring bij en verstrekt u deze opnieuw, en controleert u of u de werknemersvertegenwoordiging opnieuw moet informeren of raadplegen, waar de wet dat voorschrijft. Leverancier (verwerker), verzamelde gegevens en methoden veranderen vaak: de eerder verstrekte volstaat niet.',
        ru: "Если вы меняете систему или программное обеспечение для мониторинга, обновите и повторно вручите информирование, а также проверьте, нужно ли снова информировать или консультировать представителей работников, где это предусмотрено законом. Часто меняются поставщик (обработчик данных), собираемые данные и способы обработки: ранее вручённого информирования недостаточно.",
        el: "Αν αλλάξεις σύστημα ή λογισμικό παρακολούθησης, ενημέρωσε και παράδωσε ξανά την ενημέρωση απορρήτου και έλεγξε αν πρέπει να ενημερώσεις ή να συμβουλευτείς ξανά τους εκπροσώπους των εργαζομένων, εκεί όπου το προβλέπει ο νόμος. Συχνά αλλάζουν ο πάροχος (εκτελών την επεξεργασία), τα δεδομένα που συλλέγονται και οι τρόποι: η ενημέρωση που δόθηκε νωρίτερα δεν αρκεί.",
      },
    },
  ],

  contatti: [
    {
      ente: 'Garante, segnalazioni',
      portale: FONTE_GARANTE_SEGNALAZIONE.url,
      urlFonte: FONTE_GARANTE_SEGNALAZIONE.url,
      verificatoIl: '2026-06-15',
    },
  ],

  modelloPdf: null,

  sanzioneMax: {
    importo: {
      it: '25.000 €',
      en: 'EUR 25,000',
      de: '25.000 EUR',
      fr: '25 000 EUR',
      es: '25.000 €',
      pt: "25.000 €",
      da: '25.000 €',
      sv: '25 000 €',
      nb: '25 000 €',
      nl: 'EUR 25.000',
      ru: "25.000 €",
      el: "25.000 €",
    },
    casoCitato: {
      it: "Garante finlandese (collegio sanzioni), 2021: a un istituto di istruzione superiore è stata inflitta una multa di 25.000 euro per aver trattato i dati di localizzazione dei dipendenti senza necessità e senza base giuridica, tramite un'app destinata alla registrazione dell'orario di lavoro; ordinata anche la cessazione del trattamento.",
      en: 'Finnish Data Protection Ombudsman (sanctions board), 2021: a higher education institution was fined 25,000 euro for processing employees\' location data without necessity and without a legal basis, through an app intended for recording working time; the processing was also ordered to cease.',
      de: 'Finnischer Datenschutzbeauftragter (Sanktionskollegium), 2021: Gegen eine Hochschule wurde ein Bußgeld von 25.000 Euro verhängt, weil sie die Standortdaten der Beschäftigten ohne Erforderlichkeit und ohne Rechtsgrundlage über eine zur Arbeitszeiterfassung bestimmte App verarbeitet hatte; zudem wurde die Einstellung der Verarbeitung angeordnet.',
      fr: 'Médiateur finlandais à la protection des données (collège des sanctions), 2021 : un établissement d’enseignement supérieur s’est vu infliger une amende de 25 000 euros pour avoir traité les données de localisation de ses salariés sans nécessité et sans base juridique, au moyen d’une application destinée à l’enregistrement du temps de travail ; la cessation du traitement a également été ordonnée.',
      es: 'Defensor finlandés de la protección de datos (colegio de sanciones), 2021: a un centro de enseñanza superior se le impuso una multa de 25.000 euros por tratar los datos de localización de los empleados sin necesidad y sin base jurídica, mediante una app destinada al registro del horario de trabajo; se ordenó asimismo el cese del tratamiento.',
      pt: "Comissário finlandês (colégio sancionatório), 2021: a um estabelecimento de ensino superior foi aplicada uma coima de 25.000 euros por ter tratado os dados de localização dos trabalhadores sem necessidade e sem base jurídica, através de uma aplicação destinada ao registo do horário de trabalho; foi também ordenada a cessação do tratamento.",
      da: 'Finlands databeskyttelsesombudsmand (sanktionsudvalget), 2021: en videregående uddannelsesinstitution fik en bøde på 25.000 euro for at have behandlet medarbejdernes lokaliseringsdata uden nødvendighed og uden retsgrundlag via en app til registrering af arbejdstid; behandlingen blev desuden pålagt at ophøre.',
      sv: 'Finlands dataombudsman (sanktionsnämnden), 2021: en högre utbildningsinstitution fick en sanktionsavgift på 25 000 euro för att ha behandlat de anställdas lokaliseringsuppgifter utan nödvändighet och utan rättslig grund via en app för registrering av arbetstid; behandlingen förelades dessutom att upphöra.',
      nb: 'Finlands datatilsynsombud (sanksjonsutvalget), 2021: en høyere utdanningsinstitusjon fikk en bot på 25 000 euro for å ha behandlet de ansattes lokaliseringsdata uten nødvendighet og uten rettslig grunnlag via en app for registrering av arbeidstid; behandlingen ble dessuten pålagt å opphøre.',
      nl: 'Finse Ombudsman voor gegevensbescherming (sanctiecollege), 2021: aan een instelling voor hoger onderwijs werd een boete van 25.000 euro opgelegd voor het verwerken van de locatiegegevens van werknemers zonder noodzaak en zonder rechtsgrondslag, via een app bedoeld voor de registratie van de arbeidstijd; tevens werd de beeindiging van de verwerking gelast.',
      ru: "Финский надзорный орган (коллегия по санкциям), 2021 год: высшему учебному заведению назначен штраф 25.000 евро за обработку данных о местоположении сотрудников без необходимости и без правового основания с помощью приложения, предназначенного для учёта рабочего времени; также предписано прекратить обработку.",
      el: "Επίτροπος της Φινλανδίας (επιτροπή κυρώσεων), 2021: σε ίδρυμα τριτοβάθμιας εκπαίδευσης επιβλήθηκε πρόστιμο 25.000 ευρώ επειδή επεξεργάστηκε δεδομένα τοποθεσίας των εργαζομένων χωρίς αναγκαιότητα και χωρίς νομική βάση, μέσω εφαρμογής που προοριζόταν για την καταγραφή του ωραρίου εργασίας· διατάχθηκε επίσης η παύση της επεξεργασίας.",
    },
    urlFonte: FONTE_GARANTE_SANZIONE.url,
    tipoImporto: 'caso-gps',
  },

  fonti: [
    FONTE_LEGGE_1333,
    FONTE_LEGGE_759,
    FONTE_GARANTE_FAQ,
    FONTE_GARANTE_DPIA,
    FONTE_GARANTE_SEGNALAZIONE,
    FONTE_GARANTE_SANZIONE,
    FONTE_GDPR,
  ],

  aggiornatoIl: '2026-09-30',
};
