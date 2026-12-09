// Dati condivisi dalle pagine di settore v8: copiati identici da SettorePageLayout.tsx (vecchio layout, ancora usato da impianti).
import type { SettoreSlug } from '@/content/settori/types';

export const DEEPEN_LABEL: Record<string, string> = {
  it: 'Approfondisci', en: 'Go deeper', de: 'Mehr dazu', fr: 'Approfondir', es: 'Profundizar',
  pt: 'Aprofundar', nl: 'Lees verder', sv: 'Läs vidare', da: 'Gå mere i dybden', nb: 'Gå dypere',
  el: 'Μάθε περισσότερα', ru: 'Подробнее',
};

export const OTHER_SETTORI: Record<string, Record<SettoreSlug, string>> = {
  it: { pulizie: 'Imprese di pulizie', installatori: 'Installatori', sicurezza: 'Aziende di sicurezza', elettricisti: 'Elettricisti', idraulici: 'Idraulici', termoidraulici: 'Termoidraulici', edilizia: 'Edilizia', impianti: 'Impianti', manutenzione: 'Manutenzione', 'impresa-di-pulizie': 'Impresa di pulizie' },
  en: { pulizie: 'Cleaning companies', installatori: 'Installers', sicurezza: 'Security services', elettricisti: 'Electricians', idraulici: 'Plumbers', termoidraulici: 'Heating engineers', edilizia: 'Construction', impianti: 'Mechanical & Electrical', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Cleaning company' },
  'en-us': { pulizie: 'Cleaning companies', installatori: 'Installers', sicurezza: 'Security services', elettricisti: 'Electricians', idraulici: 'Plumbers', termoidraulici: 'Heating engineers', edilizia: 'Construction', impianti: 'Mechanical & Electrical', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Cleaning company' },
  'en-gb': { pulizie: 'Cleaning companies', installatori: 'Installers', sicurezza: 'Security services', elettricisti: 'Electricians', idraulici: 'Plumbers', termoidraulici: 'Heating engineers', edilizia: 'Construction', impianti: 'Mechanical & Electrical', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Cleaning company' },
  'en-au': { pulizie: 'Cleaning companies', installatori: 'Installers', sicurezza: 'Security services', elettricisti: 'Electricians', idraulici: 'Plumbers', termoidraulici: 'Heating engineers', edilizia: 'Construction', impianti: 'Mechanical & Electrical', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Cleaning company' },
  'en-ie': { pulizie: 'Cleaning companies', installatori: 'Installers', sicurezza: 'Security services', elettricisti: 'Electricians', idraulici: 'Plumbers', termoidraulici: 'Heating engineers', edilizia: 'Construction', impianti: 'Mechanical & Electrical', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Cleaning company' },
  'en-ca': { pulizie: 'Cleaning companies', installatori: 'Installers', sicurezza: 'Security services', elettricisti: 'Electricians', idraulici: 'Plumbers', termoidraulici: 'Heating engineers', edilizia: 'Construction', impianti: 'Mechanical & Electrical', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Cleaning company' },
  de: { pulizie: 'Reinigungsunternehmen', installatori: 'Installateure', sicurezza: 'Sicherheitsdienste', elettricisti: 'Elektriker', idraulici: 'Klempner', termoidraulici: 'Heizungsinstallateure', edilizia: 'Bauwesen', impianti: 'Anlagenbau', manutenzione: 'Wartung', 'impresa-di-pulizie': 'Reinigungsunternehmen' },
  fr: { pulizie: 'Entreprises de nettoyage', installatori: 'Installateurs', sicurezza: 'Services de sécurité', elettricisti: 'Électriciens', idraulici: 'Plombiers', termoidraulici: 'Plombiers-chauffagistes', edilizia: 'BTP', impianti: 'Installations', manutenzione: 'Maintenance', 'impresa-di-pulizie': 'Entreprise de nettoyage' },
  es: { pulizie: 'Empresas de limpieza', installatori: 'Instaladores', sicurezza: 'Servicios de seguridad', elettricisti: 'Electricistas', idraulici: 'Fontaneros', termoidraulici: 'Fontaneros y calefactores', edilizia: 'Construcción', impianti: 'Instalaciones', manutenzione: 'Mantenimiento', 'impresa-di-pulizie': 'Empresa de limpieza' },
  pt: { pulizie: 'Empresas de limpeza', installatori: 'Instaladores', sicurezza: 'Serviços de segurança', elettricisti: 'Eletricistas', idraulici: 'Canalizadores', termoidraulici: 'Técnicos de aquecimento', edilizia: 'Construção', impianti: 'Instalações', manutenzione: 'Manutenção', 'impresa-di-pulizie': 'Empresa de limpeza' },
  nl: { pulizie: 'Schoonmaakbedrijven', installatori: 'Installateurs', sicurezza: 'Beveiligingsdiensten', elettricisti: 'Elektriciens', idraulici: 'Loodgieters', termoidraulici: 'CV-monteurs', edilizia: 'Bouw', impianti: 'Installaties', manutenzione: 'Onderhoud', 'impresa-di-pulizie': 'Schoonmaakbedrijf' },
  da: { pulizie: 'Rengøringsvirksomheder', installatori: 'Installatører', sicurezza: 'Sikkerhedstjenester', elettricisti: 'Elektrikere', idraulici: 'VVS-installatører', termoidraulici: 'Varmeinstallatører', edilizia: 'Byggeri', impianti: 'Installationer', manutenzione: 'Vedligeholdelse', 'impresa-di-pulizie': 'Rengøringsfirma' },
  sv: { pulizie: 'Städföretag', installatori: 'Installatörer', sicurezza: 'Säkerhetstjänster', elettricisti: 'Elektriker', idraulici: 'Rörmokare', termoidraulici: 'VVS-tekniker', edilizia: 'Byggnation', impianti: 'Installationer', manutenzione: 'Underhåll', 'impresa-di-pulizie': 'Städföretag' },
  nb: { pulizie: 'Renholdsbedrifter', installatori: 'Installatører', sicurezza: 'Sikkerhetstjenester', elettricisti: 'Elektrikere', idraulici: 'Rørleggere', termoidraulici: 'VVS-teknikere', edilizia: 'Bygg', impianti: 'Installasjoner', manutenzione: 'Vedlikehold', 'impresa-di-pulizie': 'Rengjøringsfirma' },
  el: { pulizie: 'Εταιρείες καθαρισμού', installatori: 'Εγκαταστάτες', sicurezza: 'Υπηρεσίες ασφάλειας', elettricisti: 'Ηλεκτρολόγοι', idraulici: 'Υδραυλικοί', termoidraulici: 'Τεχνικοί θέρμανσης', edilizia: 'Κατασκευές', impianti: 'Εγκαταστάσεις', manutenzione: 'Συντήρηση', 'impresa-di-pulizie': 'Εταιρεία καθαρισμού' },
  ru: { pulizie: 'Клининговые компании', installatori: 'Монтажники', sicurezza: 'Охранные службы', elettricisti: 'Электрики', idraulici: 'Сантехники', termoidraulici: 'Теплотехники', edilizia: 'Строительство', impianti: 'Инженерные системы', manutenzione: 'Техобслуживание', 'impresa-di-pulizie': 'Клининговая компания' },
};
export const CROSS_TITLE: Record<string, string> = {
  it: 'Altri settori', en: 'Other sectors', de: 'Weitere Branchen',
  fr: 'Autres secteurs', es: 'Otros sectores', pt: 'Outros setores',
  nl: 'Andere sectoren', da: 'Andre sektorer', sv: 'Andra sektorer',
  nb: 'Andre sektorer',    el: 'Άλλοι κλάδοι', ru: 'Другие отрасли',
};

export const NORM_TITLE: Record<string, string> = {
  it: 'Approfondisci la normativa',
  en: 'Compliance deep-dive',
  de: 'Compliance vertiefen',
  fr: 'Approfondir la conformité',
  es: 'Profundizar en el cumplimiento',
  pt: 'Aprofundar a conformidade',
  nl: 'Verdiep u in de regelgeving',
  da: 'Læs mere om reglerne',
  sv: 'Läs mer om reglerna',
  nb: 'Les mer om reglene',
  el: 'Μάθε περισσότερα για τους κανόνες',
  ru: 'Углублённый анализ нормативов',
};
export const NORM_LINKS: Record<string, { href: string; label: string }[]> = {
  it: [
    { href: '/blog/2025/11/20/geolocalizzazione-dipendenti-gdpr-guida-legale/',
      label: 'Geolocalizzazione dipendenti e GDPR: cosa è permesso e cosa no' },
    { href: '/blog/2026/04/22/fac-simile-informativa-gps-dipendenti-2026/',
      label: 'Fac-simile informativa GPS dipendenti 2026' },
    { href: '/blog/2026/09/18/accordo-sindacale-art-4-statuto-lavoratori/',
      label: 'Accordo sindacale art. 4: cosa scrivere davvero' },
  ],
  en: [
    { href: '/blog/en/2026/04/13/ico-employee-gps-tracking-uk-gdpr-2026/',
      label: 'UK GDPR and employee GPS tracking: what the ICO actually allows' },
  ],
  de: [
    { href: '/blog/de/2026/04/22/muster-datenschutzerklaerung-gps-mitarbeiterortung-2026/',
      label: 'DSGVO-Muster-Datenschutzerklärung: GPS-Mitarbeiterortung 2026' },
  ],
  fr: [
    { href: '/blog/fr/2026/06/04/geolocalisation-salaries-cnil/',
      label: 'Géolocalisation des salariés : ce que la CNIL autorise vraiment' },
    { href: '/blog/fr/2026/07/03/modele-information-geolocalisation-salaries-gps/',
      label: 'Modèle d’information géolocalisation salariés GPS 2026' },
    { href: '/blog/fr/2026/06/17/gps-salaries-cse-information-ne-suffit-pas/',
      label: 'GPS et CSE : informer les représentants ne suffit pas' },
  ],
  nl: [
    { href: '/blog/nl/2026/06/03/gps-tracking-medewerkers-avg/',
      label: 'GPS-tracking van medewerkers: de AVG-grenzen volgens de AP' },
    { href: '/blog/nl/2026/07/03/voorbeeld-privacyverklaring-gps-werknemers/',
      label: 'Voorbeeld privacyverklaring GPS werknemers, model 2026' },
    { href: '/blog/nl/2026/09/14/or-instemmingsrecht-personeelsvolgsysteem/',
      label: 'Wanneer moet de OR instemmen met een personeelsvolgsysteem' },
  ],
  // Spagnolo: nessun articolo sulle norme in produzione (i due sul RGPD/LOPDGDD sono fuori vetrina).
  // Lista vuota = il blocco non esce, invece di linkare l'articolo inglese sull'ICO.
  es: [],
  // Portoghese: i due articoli sulle norme (RGPD/CNPD) sono fuori vetrina. Lista vuota = il blocco non esce,
  // invece di linkare l'articolo inglese sull'ICO.
  pt: [],
  // Danese: la fonte giusta e' il Datatilsynet (non l'articolo inglese sull'ICO). URL gia' nella scheda Paese dk.ts,
  // verificato il 01/10/2026 (PDF, HTTP 200).
  da: [
    { href: 'https://www.datatilsynet.dk/Media/638348919997326341/Kontrol%20af%20medarbejdere.pdf',
      label: 'Datatilsynet: vejledning om kontrol af medarbejdere (PDF)' },
  ],
  // Svedese: la fonte giusta e' l'IMY (non l'articolo inglese sull'ICO). URL gia' nella scheda Paese se.ts (FONTE_IMY_GPS).
  // Nota: la chiave sv serve anche la Finlandia svedese, ma il link e' quello svedese.
  sv: [
    { href: 'https://www.imy.se/verksamhet/dataskydd/vi-guidar-dig/integritet-pa-jobbet/sa-far-du-som-arbetsgivare-anvanda-platstjanster-gps/',
      label: 'IMY: så får du som arbetsgivare använda platstjänster (GPS)' },
  ],
  // Norvegese: la fonte giusta e' il Datatilsynet (non l'articolo inglese sull'ICO). URL gia' nella scheda Paese no.ts
  // (FONTE_DATATILSYNET_VEICOLI). La chiave nb serve la Norvegia.
  nb: [
    { href: 'https://www.datatilsynet.no/personvern-pa-ulike-omrader/personvern-pa-arbeidsplassen/overvaking-kjoretoy/',
      label: 'Datatilsynet: overvåking av kjøretøy og GPS' },
  ],
  // Greco: nessun articolo del blog in greco e nessuna fonte normativa greca verificata qui.
  // Lista vuota = il blocco non esce, invece di linkare l'articolo inglese sull'ICO
  // (che per un lettore greco non ha rilevanza).
  el: [],
  // Russo: nessuna fonte normativa russa specifica e verificabile in produzione.
  // Lista vuota = il blocco non esce, invece di linkare l'articolo inglese sull'ICO
  // (che non ha alcuna rilevanza per un lettore russo/bielorusso/kazako).
  ru: [],
};
// Le 6 locale che NON hanno articoli normative tradotti ricadono su EN.

export const RISORSE_LABELS: Record<string, string> = {
  it: 'Guide e articoli →', en: 'Guides & articles →', de: 'Leitfäden & Artikel →',
  fr: 'Guides et articles →', es: 'Guías y artículos →', pt: 'Guias e artigos →',
  nl: 'Gidsen en artikelen →', da: 'Vejledninger og artikler →',
  sv: 'Guider och artiklar →', nb: 'Guider & artikler →', el: 'Οδηγοί και άρθρα →', ru: 'Руководства и статьи →',
};

