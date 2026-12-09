/**
 * Etichette della veste v8 ("Rivista + Quadrante") che il sito vecchio non aveva:
 * menu mobile, selettore lingue, voci in piu' del piede. Le altre etichette
 * della testata e del piede restano nei dizionari (navbar, footer).
 * Il russo e' sospeso: ricade sull'inglese.
 */
export type V8Ui = {
  menu: string;
  close: string;
  home: string;
  language: string;
  languageAria: string;
  navAria: string;
  footerAria: string;
  socialAria: string;
  listedOn: string;
  resourcesHub: string;
  verifyReport: string;
  disputes: string;
  survey: string;
  newsletter: string;
  allLinks: string;
  deleteAccount: string;
  vat: string;
};

export const V8_UI: Record<string, V8Ui> = {
  it: { menu: 'Menu', close: 'Chiudi', home: 'Home', language: 'Lingua', languageAria: 'Lingua: italiano', navAria: 'Principale', footerAria: 'Piè di pagina', socialAria: 'GeoTapp sui social', listedOn: 'Ci trovi su', resourcesHub: 'Guide e strumenti', verifyReport: 'Verifica un rapportino', disputes: 'Quando qualcuno contesta', survey: 'Sondaggio', newsletter: 'Newsletter', allLinks: 'Tutti i link', deleteAccount: 'Cancella account', vat: 'P.IVA' },
  en: { menu: 'Menu', close: 'Close', home: 'Home', language: 'Language', languageAria: 'Language: English', navAria: 'Main', footerAria: 'Footer', socialAria: 'GeoTapp on social media', listedOn: 'Find us on', resourcesHub: 'Guides and tools', verifyReport: 'Verify a report', disputes: 'When someone disputes the work', survey: 'Survey', newsletter: 'Newsletter', allLinks: 'All links', deleteAccount: 'Delete account', vat: 'VAT no.' },
  de: { menu: 'Menü', close: 'Schließen', home: 'Startseite', language: 'Sprache', languageAria: 'Sprache: Deutsch', navAria: 'Hauptnavigation', footerAria: 'Fußzeile', socialAria: 'GeoTapp in den sozialen Medien', listedOn: 'Sie finden uns auf', resourcesHub: 'Leitfäden und Werkzeuge', verifyReport: 'Einen Bericht prüfen', disputes: 'Wenn jemand die Arbeit bestreitet', survey: 'Umfrage', newsletter: 'Newsletter', allLinks: 'Alle Links', deleteAccount: 'Konto löschen', vat: 'USt-IdNr.' },
  fr: { menu: 'Menu', close: 'Fermer', home: 'Accueil', language: 'Langue', languageAria: 'Langue : français', navAria: 'Navigation principale', footerAria: 'Pied de page', socialAria: 'GeoTapp sur les réseaux sociaux', listedOn: 'Retrouvez-nous sur', resourcesHub: 'Guides et outils', verifyReport: 'Vérifier un rapport', disputes: 'Quand quelqu’un conteste le travail', survey: 'Enquête', newsletter: 'Newsletter', allLinks: 'Tous les liens', deleteAccount: 'Supprimer le compte', vat: 'N° TVA' },
  es: { menu: 'Menú', close: 'Cerrar', home: 'Inicio', language: 'Idioma', languageAria: 'Idioma: español', navAria: 'Principal', footerAria: 'Pie de página', socialAria: 'GeoTapp en redes sociales', listedOn: 'Estamos en', resourcesHub: 'Guías y herramientas', verifyReport: 'Verificar un parte de trabajo', disputes: 'Cuando alguien impugna el trabajo', survey: 'Encuesta', newsletter: 'Newsletter', allLinks: 'Todos los enlaces', deleteAccount: 'Eliminar cuenta', vat: 'NIF/CIF' },
  pt: { menu: 'Menu', close: 'Fechar', home: 'Início', language: 'Idioma', languageAria: 'Idioma: português', navAria: 'Principal', footerAria: 'Rodapé', socialAria: 'GeoTapp nas redes sociais', listedOn: 'Encontre-nos em', resourcesHub: 'Guias e ferramentas', verifyReport: 'Verificar um relatório', disputes: 'Quando alguém contesta o trabalho', survey: 'Inquérito', newsletter: 'Newsletter', allLinks: 'Todos os links', deleteAccount: 'Eliminar conta', vat: 'NIF' },
  nl: { menu: 'Menu', close: 'Sluiten', home: 'Home', language: 'Taal', languageAria: 'Taal: Nederlands', navAria: 'Hoofdmenu', footerAria: 'Voettekst', socialAria: 'GeoTapp op sociale media', listedOn: 'Je vindt ons op', resourcesHub: 'Gidsen en tools', verifyReport: 'Een werkbon controleren', disputes: 'Als iemand het werk betwist', survey: 'Enquête', newsletter: 'Nieuwsbrief', allLinks: 'Alle links', deleteAccount: 'Account verwijderen', vat: 'BTW-nr.' },
  da: { menu: 'Menu', close: 'Luk', home: 'Forside', language: 'Sprog', languageAria: 'Sprog: dansk', navAria: 'Hovedmenu', footerAria: 'Sidefod', socialAria: 'GeoTapp på sociale medier', listedOn: 'Find os på', resourcesHub: 'Guides og værktøjer', verifyReport: 'Kontrollér en rapport', disputes: 'Når nogen bestrider arbejdet', survey: 'Spørgeskema', newsletter: 'Nyhedsbrev', allLinks: 'Alle links', deleteAccount: 'Slet konto', vat: 'Momsnr.' },
  sv: { menu: 'Meny', close: 'Stäng', home: 'Startsida', language: 'Språk', languageAria: 'Språk: svenska', navAria: 'Huvudmeny', footerAria: 'Sidfot', socialAria: 'GeoTapp i sociala medier', listedOn: 'Hitta oss på', resourcesHub: 'Guider och verktyg', verifyReport: 'Kontrollera en rapport', disputes: 'När någon ifrågasätter arbetet', survey: 'Enkät', newsletter: 'Nyhetsbrev', allLinks: 'Alla länkar', deleteAccount: 'Radera konto', vat: 'VAT-nummer' },
  nb: { menu: 'Meny', close: 'Lukk', home: 'Forside', language: 'Språk', languageAria: 'Språk: norsk', navAria: 'Hovedmeny', footerAria: 'Bunntekst', socialAria: 'GeoTapp i sosiale medier', listedOn: 'Finn oss på', resourcesHub: 'Veiledninger og verktøy', verifyReport: 'Kontroller en rapport', disputes: 'Når noen bestrider arbeidet', survey: 'Spørreundersøkelse', newsletter: 'Nyhetsbrev', allLinks: 'Alle lenker', deleteAccount: 'Slett konto', vat: 'MVA-nummer' },
  el: { menu: 'Μενού', close: 'Κλείσιμο', home: 'Αρχική', language: 'Γλώσσα', languageAria: 'Γλώσσα: ελληνικά', navAria: 'Κύριο μενού', footerAria: 'Υποσέλιδο', socialAria: 'Το GeoTapp στα social media', listedOn: 'Θα μας βρεις στα', resourcesHub: 'Οδηγοί και εργαλεία', verifyReport: 'Επαλήθευσε μια αναφορά', disputes: 'Όταν κάποιος αμφισβητεί την εργασία', survey: 'Έρευνα', newsletter: 'Newsletter', allLinks: 'Όλοι οι σύνδεσμοι', deleteAccount: 'Διαγραφή λογαριασμού', vat: 'Αρ. ΦΠΑ (P.IVA)' },
};

export function v8Ui(locale: string): V8Ui {
  return V8_UI[locale] ?? V8_UI[locale.split('-')[0]] ?? V8_UI.en;
}

/** Le 11 lingue del selettore, con la bandiera della v8. */
export const V8_LANGS: ReadonlyArray<{ code: string; flag: string; label: string; short: string }> = [
  { code: 'it', flag: 'it', label: 'Italiano', short: 'IT' },
  { code: 'en', flag: 'gb', label: 'English', short: 'EN' },
  { code: 'de', flag: 'de', label: 'Deutsch', short: 'DE' },
  { code: 'fr', flag: 'fr', label: 'Français', short: 'FR' },
  { code: 'es', flag: 'es', label: 'Español', short: 'ES' },
  { code: 'pt', flag: 'pt', label: 'Português', short: 'PT' },
  { code: 'nl', flag: 'nl', label: 'Nederlands', short: 'NL' },
  { code: 'da', flag: 'dk', label: 'Dansk', short: 'DA' },
  { code: 'sv', flag: 'se', label: 'Svenska', short: 'SV' },
  { code: 'nb', flag: 'no', label: 'Norsk', short: 'NB' },
  { code: 'el', flag: 'gr', label: 'Ελληνικά', short: 'EL' },
];

/**
 * Etichette che main.js scrive dentro le animazioni (telefono di TimeTracker,
 * finestra di Flow): window.V8L. Pausa e voci di menu sono quelle vere delle app
 * (strings.xml di TimeTracker Android, app_<lingua>.arb di Flow).
 */
export const V8_JS_LABELS: Record<string, Record<string, string>> = {
  it: { pauseEnd: 'Termina pausa', pauseStart: 'Inizia pausa', pausedSince: 'In pausa dalle ', openSince: 'Turno aperto dalle ', navCald: 'Controlli caldaie', navFgas: 'Registro F-gas', navRep: 'Report & Prove' },
  en: { pauseEnd: 'End break', pauseStart: 'Start break', pausedSince: 'On break since ', openSince: 'Shift open since ', navCald: 'Boiler checks', navFgas: 'F-gas register', navRep: 'Reports & Proof' },
  de: { pauseEnd: 'Pause beenden', pauseStart: 'Pause beginnen', pausedSince: 'In Pause seit ', openSince: 'Schicht offen seit ', navCald: 'Heizkesselkontrollen', navFgas: 'F-Gas-Register', navRep: 'Berichte & Nachweise' },
  fr: { pauseEnd: 'Terminer la pause', pauseStart: 'Commencer la pause', pausedSince: 'En pause depuis ', openSince: 'Service ouvert depuis ', navCald: 'Contrôles de chaudières', navFgas: 'Registre F-gaz', navRep: 'Rapports & Preuves' },
  es: { pauseEnd: 'Terminar pausa', pauseStart: 'Iniciar pausa', pausedSince: 'En pausa desde las ', openSince: 'Turno abierto desde las ', navCald: 'Revisiones de calderas', navFgas: 'Registro de gases fluorados', navRep: 'Informes y pruebas' },
  pt: { pauseEnd: 'Terminar pausa', pauseStart: 'Iniciar pausa', pausedSince: 'Em pausa desde as ', openSince: 'Turno aberto desde as ', navCald: 'Controlos de caldeiras', navFgas: 'Registo de gases fluorados', navRep: 'Relatórios e provas' },
  nl: { pauseEnd: 'Pauze beëindigen', pauseStart: 'Pauze starten', pausedSince: 'Pauze sinds ', openSince: 'Dienst open sinds ', navCald: 'Ketelcontroles', navFgas: 'F-gasregister', navRep: 'Rapporten & Bewijs' },
  da: { pauseEnd: 'Afslut pause', pauseStart: 'Start pause', pausedSince: 'På pause siden ', openSince: 'Vagt åben siden ', navCald: 'Kedelkontroller', navFgas: 'Register over F-gas', navRep: 'Rapporter & bevis' },
  sv: { pauseEnd: 'Avsluta rast', pauseStart: 'Starta rast', pausedSince: 'På rast sedan ', openSince: 'Pass öppet sedan ', navCald: 'Pannkontroller', navFgas: 'Register för F-gas', navRep: 'Rapporter & bevis' },
  nb: { pauseEnd: 'Avslutt pause', pauseStart: 'Start pause', pausedSince: 'På pause siden ', openSince: 'Vakt åpen siden ', navCald: 'Kjelkontroller', navFgas: 'F-gassregister', navRep: 'Rapporter & bevis' },
  el: { pauseEnd: 'Λήξη διαλείμματος', pauseStart: 'Έναρξη διαλείμματος', pausedSince: 'Σε διάλειμμα από ', openSince: 'Βάρδια ανοιχτή από ', navCald: 'Έλεγχοι λεβήτων', navFgas: 'Μητρώο F-gas', navRep: 'Αναφορές και αποδείξεις' },
};
