'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import NewsletterInline from '@/components/blog/NewsletterInline';
import V8Closing from '@/components/v8/V8Closing';
import { V8Css, V8Js } from '@/components/v8/V8Js';
import { MDial, ARROW_EXT, bu } from '@/components/blog/v8';
import BlogTrialTrack from '@/components/blog/BlogTrialTrack';
import { v8DefaultVars } from '@/lib/v8/render';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { AppLocale } from '@/lib/i18n/config';
import { britishToVariant } from '@/lib/i18n/en-spelling';

const POSTS_PER_PAGE = 13; // 1 in evidenza + 12 in griglia

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  url: string;
  image: string | null;
  categories: Array<{ slug: string; name: string }>;
  readingTime: number;
};

/** Nome della categoria come si mostra sul sito (le categorie vere stanno su WordPress). */
const ALIAS_CATEGORIE: Record<string, Record<string, string>> = {
  it: {
    'dimostrazione certificata lavoro svolto': 'Prova del lavoro svolto',
    'guide': 'Guide pratiche',
    'guide pratiche': 'Guide pratiche',
    'geotapp-flow': 'GeoTapp Flow',
    'field service': 'Lavoro sul campo',
  },
  en: {
    'digitalizzazione aziendale': 'Business digitalisation',
    'gestione presenze': 'Attendance management',
    'normativa gdpr': 'GDPR rules',
    'controllo costi': 'Cost control',
    'controllo di gestione': 'Management accounting',
    'gestione team': 'Team management',
    'amministrazione': 'Administration',
    'organizzazione aziendale': 'Business organisation',
    'geotapp-flow': 'GeoTapp Flow',
    'field service': 'Field service',
    'app': 'Apps',
  },
  de: {
    'amministrazione': 'Verwaltung',
    'app': 'Apps',
    'controllo costi': 'Kostenkontrolle',
    'controllo di gestione': 'Controlling',
    'digitalizzazione aziendale': 'Digitalisierung im Unternehmen',
    'dimostrazione certificata lavoro svolto': 'Nachweis der geleisteten Arbeit',
    'field service': 'Außendienst',
    'geotapp-flow': 'GeoTapp Flow',
    'gestione presenze': 'Anwesenheitsverwaltung',
    'gestione team': 'Teamführung',
    'gestione aziendale': 'Unternehmensführung',
    'guide': 'Praxisleitfäden',
    'guide pratiche': 'Praxisleitfäden',
    'praktische leitfäden': 'Praxisleitfäden',
    'normativa gdpr': 'DSGVO-Vorschriften',
    'organizzazione aziendale': 'Betriebsorganisation',
    'produttività': 'Produktivität',
    'soluzioni per pmi': 'Lösungen für KMU',
    'software gestionale': 'Verwaltungssoftware',
    'timbratura digitale': 'Digitale Zeiterfassung',
    'senza categoria': 'Allgemein',
    'novità': 'Neuigkeiten',
    'prodotti': 'Produkte',
    'risorse': 'Ressourcen',
    'gestione flotte': 'Flottenmanagement',
    'imprese di pulizie': 'Reinigungsunternehmen',
    'sicurezza privata': 'Sicherheitsdienste',
    'edilizia': 'Bauwirtschaft',
    'confronti': 'Vergleiche',
    'cleaning': 'Reinigung',
    'zeit-tracker': 'TimeTracker',
  },
  fr: {
    'actualités': 'Actualités',
    'amministrazione': 'Administration',
    'app': 'Applications',
    'confronti': 'Comparatifs',
    'controllo costi': 'Maîtrise des coûts',
    'controllo di gestione': 'Contrôle de gestion',
    'digitalizzazione aziendale': 'Numérique en entreprise',
    'dimostrazione certificata lavoro svolto': 'Preuve du travail réalisé',
    'field service': 'Travail sur le terrain',
    'field service fr': 'Travail sur le terrain',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Gestion des présences',
    'gestione team': 'Gestion d’équipe',
    'gestione aziendale': 'Gestion d’entreprise',
    'guide': 'Guides pratiques',
    'guide pratiche': 'Guides pratiques',
    'normativa gdpr': 'Réglementation RGPD',
    'organizzazione aziendale': 'Organisation de l’entreprise',
    'produttività': 'Productivité',
    'soluzioni per pmi': 'Solutions pour les PME',
    'software gestionale': 'Logiciels de gestion',
    'timbratura digitale': 'Pointage numérique',
    'senza categoria': 'Général',
    'novità': 'Actualités',
    'prodotti': 'Produits',
    'risorse': 'Ressources',
    'gestione flotte': 'Gestion de flotte',
    'imprese di pulizie': 'Entreprises de nettoyage',
    'sicurezza privata': 'Sécurité privée',
    'edilizia': 'BTP',
    'cleaning': 'Nettoyage',
  },
  es: {
    'amministrazione': 'Administración',
    'app': 'Aplicaciones',
    'confronti': 'Comparativas',
    'controllo costi': 'Control de costes',
    'controllo di gestione': 'Control de gestión',
    'digitalizzazione aziendale': 'Digitalización de la empresa',
    'dimostrazione certificata lavoro svolto': 'Prueba del trabajo realizado',
    'field service': 'Trabajo en campo',
    'field service es': 'Trabajo en campo',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Gestión de fichajes',
    'gestione team': 'Gestión de equipos',
    'gestione aziendale': 'Gestión empresarial',
    'guide': 'Guías prácticas',
    'guide pratiche': 'Guías prácticas',
    'normativa gdpr': 'Normativa RGPD',
    'organizzazione aziendale': 'Organización de la empresa',
    'produttività': 'Productividad',
    'soluzioni per pmi': 'Soluciones para pymes',
    'software gestionale': 'Software de gestión',
    'timbratura digitale': 'Fichaje digital',
    'senza categoria': 'General',
    'novità': 'Novedades',
    'noticias': 'Noticias',
    'prodotti': 'Productos',
    'risorse': 'Recursos',
    'gestione flotte': 'Gestión de flotas',
    'imprese di pulizie': 'Empresas de limpieza',
    'sicurezza privata': 'Seguridad privada',
    'edilizia': 'Construcción',
    'cleaning': 'Limpieza',
  },
  pt: {
    'amministrazione': 'Administração',
    'aplicativo': 'Aplicações',
    'app': 'Aplicações',
    'confronti': 'Comparações',
    'controllo costi': 'Controlo de custos',
    'controllo di gestione': 'Controlo de gestão',
    'digitalizzazione aziendale': 'Digitalização da empresa',
    'dimostrazione certificata lavoro svolto': 'Prova do trabalho realizado',
    'field service': 'Trabalho no terreno',
    'field service pt': 'Trabalho no terreno',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Gestão de assiduidade',
    'gestione team': 'Gestão de equipas',
    'gestione aziendale': 'Gestão empresarial',
    'gestão de negócios': 'Gestão empresarial',
    'gestão de frotas': 'Gestão de frotas',
    'guide': 'Guias práticos',
    'guide pratiche': 'Guias práticos',
    'normativa gdpr': 'Normas RGPD',
    'organizzazione aziendale': 'Organização da empresa',
    'produttività': 'Produtividade',
    'soluzioni per pmi': 'Soluções para PME',
    'software gestionale': 'Software de gestão',
    'timbratura digitale': 'Picagem digital',
    'senza categoria': 'Geral',
    'novità': 'Novidades',
    'notícias': 'Notícias',
    'prodotti': 'Produtos',
    'risorse': 'Recursos',
    'gestione flotte': 'Gestão de frotas',
    'imprese di pulizie': 'Empresas de limpeza',
    'sicurezza privata': 'Segurança privada',
    'edilizia': 'Construção',
    'cleaning': 'Limpeza',
  },
  da: {
    'amministrazione': 'Administration',
    'app': 'Apps',
    'confronti': 'Sammenligninger',
    'controllo costi': 'Omkostningskontrol',
    'controllo di gestione': 'Økonomistyring',
    'digitalizzazione aziendale': 'Digitalisering af virksomheden',
    'dimostrazione certificata lavoro svolto': 'Dokumentation af udført arbejde',
    'field service': 'Arbejde i marken',
    'field service da': 'Arbejde i marken',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Fremmøderegistrering',
    'gestione team': 'Teamledelse',
    'gestione aziendale': 'Virksomhedsstyring',
    'guide': 'Praktiske vejledninger',
    'guide pratiche': 'Praktiske vejledninger',
    'normativa gdpr': 'Regler og GDPR',
    'organizzazione aziendale': 'Virksomhedens organisation',
    'produttività': 'Produktivitet',
    'soluzioni per pmi': 'Løsninger til SMV',
    'software gestionale': 'Styringssoftware',
    'timbratura digitale': 'Digital stempling',
    'senza categoria': 'Generelt',
    'novità': 'Nyheder',
    'prodotti': 'Produkter',
    'risorse': 'Ressourcer',
    'gestione flotte': 'Flådestyring',
    'imprese di pulizie': 'Rengøringsfirmaer',
    'sicurezza privata': 'Private vagtselskaber',
    'edilizia': 'Byggeri',
    'cleaning': 'Rengøring',
  },
  nb: {
    'amministrazione': 'Administrasjon',
    'app': 'Apper',
    'confronti': 'Sammenligninger',
    'controllo costi': 'Kostnadskontroll',
    'controllo di gestione': 'Økonomistyring',
    'digitalizzazione aziendale': 'Digitalisering av bedriften',
    'dimostrazione certificata lavoro svolto': 'Dokumentasjon av utført arbeid',
    'field service': 'Arbeid ute i felt',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Oppmøteregistrering',
    'gestione team': 'Teamledelse',
    'gestione aziendale': 'Bedriftsstyring',
    'guide': 'Praktiske veiledninger',
    'guide pratiche': 'Praktiske veiledninger',
    'normativa gdpr': 'Regler og GDPR',
    'organizzazione aziendale': 'Organisering av bedriften',
    'produttività': 'Produktivitet',
    'soluzioni per pmi': 'Løsninger for små og mellomstore bedrifter',
    'software gestionale': 'Styringsprogramvare',
    'timbratura digitale': 'Digital stempling',
    'senza categoria': 'Generelt',
    'novità': 'Nyheter',
    'prodotti': 'Produkter',
    'risorse': 'Ressurser',
    'gestione flotte': 'Flåtestyring',
    'imprese di pulizie': 'Renholdsbedrifter',
    'sicurezza privata': 'Private vaktselskaper',
    'edilizia': 'Bygg og anlegg',
    'cleaning': 'Renhold',
  },
  el: {
    'amministrazione': 'Διοίκηση',
    'app': 'Εφαρμογές',
    'confronti': 'Συγκρίσεις',
    'controllo costi': 'Έλεγχος κόστους',
    'controllo di gestione': 'Λογιστική διαχείρισης',
    'digitalizzazione aziendale': 'Ψηφιοποίηση της εταιρείας',
    'dimostrazione certificata lavoro svolto': 'Τεκμηρίωση της εργασίας που έγινε',
    'field service': 'Εργασία πεδίου',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Καταγραφή παρουσιών',
    'gestione team': 'Διαχείριση ομάδας',
    'gestione aziendale': 'Διαχείριση εταιρείας',
    'guide': 'Πρακτικοί οδηγοί',
    'guide pratiche': 'Πρακτικοί οδηγοί',
    'normativa gdpr': 'Κανόνες και ΓΚΠΔ',
    'organizzazione aziendale': 'Οργάνωση της εταιρείας',
    'produttività': 'Παραγωγικότητα',
    'soluzioni per pmi': 'Λύσεις για μικρομεσαίες επιχειρήσεις',
    'software gestionale': 'Λογισμικό διαχείρισης',
    'timbratura digitale': 'Ψηφιακό χτύπημα κάρτας',
    'senza categoria': 'Γενικά',
    'novità': 'Νέα',
    'prodotti': 'Προϊόντα',
    'risorse': 'Πόροι',
    'gestione flotte': 'Διαχείριση στόλου',
    'imprese di pulizie': 'Εταιρείες καθαρισμού',
    'sicurezza privata': 'Ιδιωτική ασφάλεια',
    'edilizia': 'Κατασκευές',
    'cleaning': 'Καθαρισμός',
  },
  ru: {
    'amministrazione': 'Администрирование',
    'app': 'Приложения',
    'confronti': 'Сравнения',
    'controllo costi': 'Контроль затрат',
    'controllo di gestione': 'Управленческий учёт',
    'digitalizzazione aziendale': 'Цифровизация компании',
    'dimostrazione certificata lavoro svolto': 'Доказательство выполненной работы',
    'field service': 'Работа в поле',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Учёт присутствия',
    'gestione team': 'Управление командой',
    'gestione aziendale': 'Управление компанией',
    'guide': 'Практические руководства',
    'guide pratiche': 'Практические руководства',
    'normativa gdpr': 'Законодательство и GDPR',
    'organizzazione aziendale': 'Организация компании',
    'produttività': 'Продуктивность',
    'soluzioni per pmi': 'Решения для малого и среднего бизнеса',
    'software gestionale': 'Программное обеспечение для управления',
    'timbratura digitale': 'Цифровая отметка времени',
    'senza categoria': 'Без категории',
    'novità': 'Новости',
    'prodotti': 'Продукты',
    'risorse': 'Ресурсы',
    'gestione flotte': 'Управление автопарком',
    'imprese di pulizie': 'Клининговые компании',
    'sicurezza privata': 'Частная охрана',
    'edilizia': 'Строительство',
    'cleaning': 'Клининг',
  },
  sv: {
    'amministrazione': 'Administration',
    'app': 'Appar',
    'confronti': 'Jämförelser',
    'controllo costi': 'Kostnadskontroll',
    'controllo di gestione': 'Ekonomistyrning',
    'digitalizzazione aziendale': 'Digitalisering av företaget',
    'dimostrazione certificata lavoro svolto': 'Dokumentation av utfört arbete',
    'field service': 'Arbete i fält',
    'field service sv': 'Arbete i fält',
    'geotapp-flow': 'GeoTapp Flow',
    'geotapp-timetracker': 'TimeTracker',
    'geotapp timetracker': 'TimeTracker',
    'gestione presenze': 'Närvaroregistrering',
    'gestione team': 'Teamledning',
    'gestione aziendale': 'Företagsledning',
    'företagsledning': 'Företagsledning',
    'guide': 'Praktiska guider',
    'guide pratiche': 'Praktiska guider',
    'praktiska guider': 'Praktiska guider',
    'normativa gdpr': 'Regler och GDPR',
    'organizzazione aziendale': 'Företagets organisation',
    'produttività': 'Produktivitet',
    'soluzioni per pmi': 'Lösningar för småföretag',
    'software gestionale': 'Verksamhetssystem',
    'timbratura digitale': 'Digital stämpling',
    'senza categoria': 'Allmänt',
    'novità': 'Nyheter',
    'nyheter': 'Nyheter',
    'prodotti': 'Produkter',
    'produkter': 'Produkter',
    'risorse': 'Resurser',
    'gestione flotte': 'Fordonshantering',
    'vagnparkshantering': 'Fordonshantering',
    'imprese di pulizie': 'Städföretag',
    'sicurezza privata': 'Bevakningsföretag',
    'edilizia': 'Bygg',
    'cleaning': 'Städning',
  },
  nl: {
    'amministrazione': 'Administratie',
    'app': 'Apps',
    'controllo costi': 'Kostenbeheersing',
    'controllo di gestione': 'Bedrijfsbeheer',
    'digitalizzazione aziendale': 'Digitalisering van het bedrijf',
    'dimostrazione certificata lavoro svolto': 'Bewijs van het uitgevoerde werk',
    'field service': 'Werk in het veld',
    'field service nl': 'Werk in het veld',
    'geotapp-flow': 'GeoTapp Flow',
    'gestione presenze': 'Aanwezigheidsbeheer',
    'gestione team': 'Teambeheer',
    'gestione aziendale': 'Bedrijfsvoering',
    'guide': 'Praktijkgidsen',
    'guide pratiche': 'Praktijkgidsen',
    'normativa gdpr': 'AVG-regels',
    'organizzazione aziendale': 'Bedrijfsorganisatie',
    'produttività': 'Productiviteit',
    'soluzioni per pmi': 'Oplossingen voor het MKB',
    'software gestionale': 'Beheersoftware',
    'timbratura digitale': 'Digitale tijdregistratie',
    'senza categoria': 'Algemeen',
    'novità': 'Nieuws',
    'nieuws': 'Nieuws',
    'prodotti': 'Producten',
    'risorse': 'Bronnen',
    'gestione flotte': 'Wagenparkbeheer',
    'imprese di pulizie': 'Schoonmaakbedrijven',
    'sicurezza privata': 'Particuliere beveiliging',
    'edilizia': 'Bouw',
    'confronti': 'Vergelijkingen',
    'cleaning': 'Schoonmaak',
  },
};
function nomeCategoria(nome: string, locale: string): string {
  const pulito = nome.replace(/&amp;/g, '&').trim();
  const alias = (ALIAS_CATEGORIE[locale] ?? ALIAS_CATEGORIE[locale.split('-')[0]])?.[pulito.toLowerCase()];
  return britishToVariant(alias ?? pulito, locale);
}

const FILTRI_PRINCIPALI = 6;

const PAROLE_ELENCO: Record<string, { altri: string; prima: string; dopo: string }> = {
  it: { altri: 'Altri', prima: 'Pagina precedente', dopo: 'Pagina successiva' },
  en: { altri: 'More', prima: 'Previous page', dopo: 'Next page' },
  de: { altri: 'Weitere', prima: 'Vorherige Seite', dopo: 'Nächste Seite' },
  fr: { altri: 'Autres', prima: 'Page précédente', dopo: 'Page suivante' },
  es: { altri: 'Otros', prima: 'Página anterior', dopo: 'Página siguiente' },
  pt: { altri: 'Outros', prima: 'Página anterior', dopo: 'Página seguinte' },
  nl: { altri: 'Meer', prima: 'Vorige pagina', dopo: 'Volgende pagina' },
  da: { altri: 'Flere', prima: 'Forrige side', dopo: 'Næste side' },
  sv: { altri: 'Fler', prima: 'Föregående sida', dopo: 'Nästa sida' },
  nb: { altri: 'Flere', prima: 'Forrige side', dopo: 'Neste side' },
  el: { altri: 'Περισσότερα', prima: 'Προηγούμενη σελίδα', dopo: 'Επόμενη σελίδα' },
  ru: { altri: 'Ещё', prima: 'Предыдущая страница', dopo: 'Следующая страница' },
};

// Prima, ultima e le vicine a quella aperta: null e' il salto con i puntini.
function numeriPagina(pagina: number, totale: number): Array<number | null> {
  if (totale <= 7) return Array.from({ length: totale }, (_, i) => i);
  const scelte = new Set([0, totale - 1, pagina - 1, pagina, pagina + 1]);
  const ordinate = [...scelte].filter((n) => n >= 0 && n < totale).sort((a, b) => a - b);
  const risultato: Array<number | null> = [];
  ordinate.forEach((n, i) => {
    if (i > 0 && n - ordinate[i - 1] > 1) risultato.push(null);
    risultato.push(n);
  });
  return risultato;
}

export default function BlogClient({ locale, posts }: { locale: AppLocale; posts: Post[] }) {
  const dict = getDictionary(locale);
  const b = dict.blog;
  const [page, setPage] = useState(0);
  const [activeCat, setActiveCat] = useState<string>('all');
  const [tuttiFiltri, setTuttiFiltri] = useState(false);
  const elenco = useRef<HTMLDivElement>(null);
  const paroleElenco = PAROLE_ELENCO[locale.split('-')[0]] ?? PAROLE_ELENCO.en;
  const minSuffix = (b as any).reading_time_suffix ?? 'min';

  // Le categorie arrivano da WordPress, con doppioni («GeoTapp» due volte, «guide» e
  // «Guide Pratiche») e nomi che promettono troppo («certificata»). Qui si mostrano con
  // il nome ripulito, si uniscono quelle che hanno lo stesso nome e si tengono solo quelle
  // con almeno due articoli: il filtro deve aiutare a scegliere, non elencare tutto.
  const categories = useMemo(() => {
    const byName = new Map<string, { name: string; slugs: Set<string>; count: number }>();
    for (const p of posts) {
      const seen = new Set<string>();
      for (const c of p.categories ?? []) {
        const name = nomeCategoria(c.name, locale);
        const key = name.toLocaleLowerCase(locale);
        const prev = byName.get(key) ?? { name, slugs: new Set<string>(), count: 0 };
        prev.slugs.add(c.slug);
        if (!seen.has(key)) prev.count += 1;
        seen.add(key);
        byName.set(key, prev);
      }
    }
    return Array.from(byName.entries())
      .map(([key, v]) => ({ slug: key, name: v.name, slugs: v.slugs, count: v.count }))
      .filter((c) => c.count >= 2)
      .sort((a, c) => c.count - a.count);
  }, [posts, locale]);

  const filtered = useMemo(() => {
    if (activeCat === 'all') return posts;
    const scelta = categories.find((c) => c.slug === activeCat);
    if (!scelta) return posts;
    return posts.filter((p) => (p.categories ?? []).some((c) => scelta.slugs.has(c.slug)));
  }, [posts, activeCat, categories]);

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE);
  const visible = filtered.slice(page * POSTS_PER_PAGE, (page + 1) * POSTS_PER_PAGE);

  // Pagina impaginata come una rivista: un pezzo in apertura, due "spalle",
  // un blocco a tutta pagina con la foto, poi la griglia a filo con il resto.
  const lead = visible[0] ?? null;
  const side = visible.slice(1, 3);
  const band = visible[3] && visible[3].image ? visible[3] : null;
  const rest = visible.slice(band ? 4 : 3);

  // Si torna in cima all'elenco: i numeri stanno in fondo e la pagina nuova comincia sopra.
  function vaiAPagina(i: number) {
    setPage(i);
    elenco.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  // I filtri piu' usati restano in vista, gli altri sotto "Altri": erano fino a 22 pulsanti.
  const filtriVisibili = tuttiFiltri ? categories : categories.slice(0, FILTRI_PRINCIPALI);
  const altriFiltri = categories.length - FILTRI_PRINCIPALI;

  function handleCatClick(slug: string) {
    setActiveCat(slug);
    setPage(0);
  }

  const trialHref = `/${locale}/trial/`;
  const vars = v8DefaultVars(locale);
  const meta = (p: Post) => (
    <p className="bl-meta">
      <span>{formatDate(p.date, locale)}</span>
      {p.readingTime > 0 && <span>{p.readingTime} {minSuffix}</span>}
    </p>
  );
  const cover = (p: Post, cls: string, wrapCls = 'mg-fig mg-fig--e') =>
    p.image ? (
      <figure className={wrapCls}>
        <Link className={cls} href={p.url} tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt={p.title} width={768} height={430} loading="lazy" decoding="async" />
        </Link>
      </figure>
    ) : null;

  return (
    <div className="page-blog lp-blog">
      <V8Css href="blog.css" />
      <V8Css href="next-blog.css" />
      <V8Js src="blog.js" />
      <BlogTrialTrack source="blog_bottom" locale={locale} />
      <section className="bl-top">
        <div className="wrap">
          <div className="folio bl-folio">
            <MDial />
            <span>GeoTapp · {dict.navbar.blog}</span>
            <span>{vars.issue}</span>
            <span>{bu(locale, 'page')} 01</span>
          </div>
          <div className="bl-mast">
            {/* "Pensieri e Scintille" resta come firma nell'occhiello: l'H1 del
                blog dice di cosa parliamo, non come ci sentiamo quando scriviamo. */}
            <h1 className="bl-title bl-title--long">{b.hero_title}</h1>
            <p className="bl-sub">{b.hero_desc}</p>
            {categories.length > 0 && (
              <ul className="bl-sum" aria-label={bu(locale, 'browse')}>
                {categories.slice(0, 4).map((c) => (
                  <li key={c.slug}><span>{c.name}</span><b>{c.count}</b></li>
                ))}
              </ul>
            )}
          </div>

          {categories.length > 0 && (
            <div className="bl-bar bl-bar--top">
              <p className="bl-bar__l">{bu(locale, 'browse')}</p>
              <div className="bl-pills" role="group" aria-label={bu(locale, 'browse')}>
                <button type="button" className={`bl-pill${activeCat === 'all' ? ' is-on' : ''}`} onClick={() => handleCatClick('all')}>
                  {b.cat_all}
                </button>
                {filtriVisibili.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    className={`bl-pill${activeCat === cat.slug ? ' is-on' : ''}`}
                    onClick={() => handleCatClick(cat.slug)}
                  >
                    {cat.name}
                  </button>
                ))}
                {altriFiltri > 0 && !tuttiFiltri && (
                  <button type="button" className="bl-pill" onClick={() => setTuttiFiltri(true)}>
                    {paroleElenco.altri} ({altriFiltri})
                  </button>
                )}
              </div>
              <p className="bl-bar__r">{bu(locale, 'count', { n: filtered.length })}</p>
            </div>
          )}

          <div className="bl-mag elenco-blog" ref={elenco}>
            {posts.length === 0 ? (
              <p>{b.no_posts}</p>
            ) : (
              <>
                {lead && (
                  <section className="mg-open">
                    <article className="mg-lead">
                      <p className="mg-occ">
                        {lead.categories[0] && <span>{nomeCategoria(lead.categories[0].name, locale)}</span>}
                        <em>{bu(locale, 'inFront')}</em>
                      </p>
                      <h2 className="mg-h1"><Link href={lead.url}>{lead.title}</Link></h2>
                      {lead.excerpt && <p className="mg-cat mg-cat--lead">{lead.excerpt}</p>}
                      {cover(lead, 'mg-ph')}
                      <div className="mg-lead__f">
                        {meta(lead)}
                        <Link className="bl-ext" href={lead.url}>{b.read_post} {ARROW_EXT}</Link>
                      </div>
                    </article>
                    {side.length > 0 && (
                      <div className="mg-side">
                        <p className="mg-sh">{bu(locale, 'also')}</p>
                        {side.map((p) => (
                          <article key={p.id} className="mg-pc mg-pc--s mg-pc--e">
                            {p.categories[0] && <p className="mg-occ"><span>{nomeCategoria(p.categories[0].name, locale)}</span></p>}
                            <h3 className="mg-t mg-t--l"><Link href={p.url}>{p.title}</Link></h3>
                            {p.excerpt && <p className="mg-cat">{p.excerpt}</p>}
                            {cover(p, 'mg-ph', 'mg-fig mg-fig--e mg-fig--s')}
                            {meta(p)}
                            <Link className="bl-ext" href={p.url}>{b.read_post} {ARROW_EXT}</Link>
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {band && (
                  <section className="ov ov--r" aria-label={band.title} data-ov style={{ ['--pd' as string]: '78% 45%', ['--pm' as string]: '24% 50%' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="ov__img" src={band.image!} alt={band.title} width={768} height={430} loading="lazy" decoding="async" />
                    <div className="ov__sh" aria-hidden="true" />
                    <div className="ov__tx" data-ovt>
                      <p className="mg-occ mg-occ--l">
                        {band.categories[0] && <span>{nomeCategoria(band.categories[0].name, locale)}</span>}
                        <em>{formatDate(band.date, locale)}</em>
                      </p>
                      <h2 className="ov__h"><Link href={band.url}>{band.title}</Link></h2>
                      {band.excerpt && <p className="ov__c">{band.excerpt}</p>}
                      <p className="ov__m">
                        <span>{formatDate(band.date, locale)}</span>
                        {band.readingTime > 0 && <span>{band.readingTime} {minSuffix}</span>}
                      </p>
                      <Link className="btn btn--terra" href={band.url}>{b.read_post} {ARROW_EXT}</Link>
                    </div>
                  </section>
                )}

                {rest.length > 0 && (
                  <div className="bl-grid bl-grid--3 bl-grid--res">
                    {rest.map((post) => (
                      <article key={post.id} className="bl-it bl-card">
                        {post.image && (
                          <Link className="bl-ph" href={post.url} tabIndex={-1} aria-hidden="true">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={post.image} alt={post.title} width={768} height={430} loading="lazy" decoding="async" />
                          </Link>
                        )}
                        <div className="bl-bd">
                          {post.categories[0] && <span className="bl-occ">{nomeCategoria(post.categories[0].name, locale)}</span>}
                          <h3 className="bl-h3"><Link href={post.url}>{post.title}</Link></h3>
                          {meta(post)}
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {totalPages > 1 && (
                  <nav className="bl-pag" aria-label={b.meta_title}>
                    {page > 0 && (
                      <button type="button" aria-label={paroleElenco.prima} onClick={() => vaiAPagina(page - 1)}>&larr;</button>
                    )}
                    {numeriPagina(page, totalPages).map((n, i) =>
                      n === null ? (
                        <span key={`gap-${i}`} aria-hidden="true">&hellip;</span>
                      ) : (
                        <button
                          key={n}
                          type="button"
                          className={n === page ? 'on' : ''}
                          aria-current={n === page ? 'page' : undefined}
                          onClick={() => vaiAPagina(n)}
                        >
                          {n + 1}
                        </button>
                      ),
                    )}
                    {page < totalPages - 1 && (
                      <button type="button" aria-label={paroleElenco.dopo} onClick={() => vaiAPagina(page + 1)}>&rarr;</button>
                    )}
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="sec bl-news-s">
        <div className="wrap">
          <NewsletterInline locale={locale} variant="band" />
        </div>
      </section>

      <V8Closing
        title={b.cta_title}
        text={b.cta_desc}
        cta={b.cta_btn}
        href={trialHref}
      />
    </div>
  );
}

function formatDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}
