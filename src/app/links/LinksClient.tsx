'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, MapPin, Camera, FileCheck, Zap, Sparkles, Wrench, Shield, Brush, ClipboardList, Award } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { translatePath } from '@/lib/i18n/slug-map';
import type { AppLocale } from '@/lib/i18n/config';
import { V8Css } from '@/components/v8/V8Js';
import { AzClosing, Folio } from '@/components/v8/azienda/parts';
import { az } from '@/lib/v8/azienda';
import { SOCIAL_ICONS, socialProfiles } from '@/components/v8/social-icons';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Sector = 'pulizie' | 'installatori' | 'sicurezza';

export type Article = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  url: string;
  image: string | null;
  sector?: Sector | null;
};

// variant 'l': usato SOLO da /[locale]/links (registro "direzione L", con il CSS
// del sito caricato dal layout locale). Il default resta quello di sempre, usato
// da /links senza locale (bio Instagram, layout separato, minimale, invariato).
export type SectorLink = { slug: string; label: string; desc: string };
type Props = { articles: Article[]; locale?: string; variant?: 'legacy' | 'l'; sectorList?: SectorLink[] };

// ─── Localized UI texts (11 languages) ───────────────────────────────────────

type UIStrings = {
  badge: string;
  h1a: string; h1b: string; sub: string;
  ctaPrimary: string; ctaPrimaryNote: string; ctaSecondary: string;
  trust1: string; trust2: string; trust3: string;
  sectorEyebrow: string; sectorTitle: string;
  sectorPulizie: string; sectorPulizieDesc: string;
  sectorInstallatori: string; sectorInstallatoriDesc: string;
  sectorSicurezza: string; sectorSicurezzaDesc: string;
  sectorFallback: string;
  sectorBadgePulizie: string; sectorBadgeInstallatori: string; sectorBadgeSicurezza: string;
  blogLabel: string; blogTitle: string; blogAll: string; blogEmpty: string;
  bottomEyebrow: string; bottomTitle: string; bottomSub: string; bottomCta: string;
  quickLabel: string; pricing: string; contact: string; mainSite: string;
  followUs: string; privacy: string; terms: string;
};

const UI: Record<string, UIStrings> = {
  it: {
    badge: 'Verifica lavoro sul campo',
    h1a: 'Prove GPS, foto e report', h1b: 'verificabili. Sul campo.',
    sub: 'Ogni intervento diventa un report sigillato che il cliente verifica da solo. Niente carta, niente dubbi.',
    ctaPrimary: 'Prova GeoTapp gratis',
    ctaPrimaryNote: 'Solo email · Nessuna carta · Pronto in 2 minuti',
    ctaSecondary: 'Scrivici',
    trust1: 'Posizione alla timbratura', trust2: "Foto con l'ora", trust3: 'Report sigillati',
    sectorEyebrow: 'Per il tuo settore', sectorTitle: 'Soluzioni dedicate',
    sectorPulizie: 'Imprese di pulizia', sectorPulizieDesc: 'Interventi e turni documentati',
    sectorInstallatori: 'Installatori e tecnici', sectorInstallatoriDesc: 'Report verificabili per ogni intervento',
    sectorSicurezza: 'Sicurezza e vigilanza', sectorSicurezzaDesc: 'Ronde, presidi e prove operative',
    sectorFallback: 'Non trovi il tuo settore? Provalo gratis →',
    sectorBadgePulizie: 'Pulizie', sectorBadgeInstallatori: 'Installatori', sectorBadgeSicurezza: 'Sicurezza',
    blogLabel: 'Dal blog', blogTitle: 'Risorse e approfondimenti', blogAll: 'Tutti →', blogEmpty: 'Articoli in arrivo.',
    bottomEyebrow: 'Pronto a iniziare?',
    bottomTitle: 'Provalo sul campo oggi stesso',
    bottomSub: 'Crea l\'account in 2 minuti · Senza carta di credito',
    bottomCta: 'Inizia la prova gratis',
    quickLabel: 'Link utili',
    pricing: 'Prezzi e piani', contact: 'Richiedi informazioni', mainSite: 'Vai al sito principale',
    followUs: 'Seguici', privacy: 'Privacy', terms: 'Termini',
  },
  en: {
    badge: 'Verify field work',
    h1a: 'GPS proof, photos and reports', h1b: 'verifiable. On the field.',
    sub: 'Every job becomes a sealed report the client verifies alone. No paper, no doubts.',
    ctaPrimary: 'Try GeoTapp free',
    ctaPrimaryNote: 'Email only · No credit card · Ready in 2 minutes',
    ctaSecondary: 'Write to us',
    trust1: 'Location at clock-in', trust2: 'Photos with the time', trust3: 'Sealed reports',
    sectorEyebrow: 'For your industry', sectorTitle: 'Tailored solutions',
    sectorPulizie: 'Cleaning companies', sectorPulizieDesc: 'Jobs and shifts documented',
    sectorInstallatori: 'Installers and technicians', sectorInstallatoriDesc: 'Verifiable reports for every job',
    sectorSicurezza: 'Security and patrols', sectorSicurezzaDesc: 'Rounds, posts and operational proof',
    sectorFallback: 'Not your industry? Try it free →',
    sectorBadgePulizie: 'Cleaning', sectorBadgeInstallatori: 'Field service', sectorBadgeSicurezza: 'Security',
    blogLabel: 'From the blog', blogTitle: 'Resources and insights', blogAll: 'All →', blogEmpty: 'Articles coming soon.',
    bottomEyebrow: 'Ready to start?',
    bottomTitle: 'Try it in the field today',
    bottomSub: 'Create your account in 2 minutes · No credit card',
    bottomCta: 'Start free trial',
    quickLabel: 'Useful links',
    pricing: 'Pricing and plans', contact: 'Get in touch', mainSite: 'Visit main website',
    followUs: 'Follow us', privacy: 'Privacy', terms: 'Terms',
  },
  de: {
    badge: 'Arbeit im Außendienst belegen',
    h1a: 'Standortnachweis, Fotos und Berichte', h1b: 'prüfbar. Vor Ort.',
    sub: 'Jeder Einsatz wird zu einem versiegelten Bericht, den der Kunde selbst prüft. Kein Papier, keine Zweifel.',
    ctaPrimary: 'GeoTapp kostenlos testen',
    ctaPrimaryNote: 'Nur E-Mail · Keine Kreditkarte · In 2 Minuten startklar',
    ctaSecondary: 'Schreiben Sie uns',
    trust1: 'Standort beim Stempeln', trust2: 'Fotos mit Uhrzeit', trust3: 'Versiegelte Berichte',
    sectorEyebrow: 'Für Ihre Branche', sectorTitle: 'Branchenlösungen',
    sectorPulizie: 'Reinigungsunternehmen', sectorPulizieDesc: 'Einsätze und Schichten dokumentiert',
    sectorInstallatori: 'Installateure und Techniker', sectorInstallatoriDesc: 'Prüfbare Berichte für jeden Einsatz',
    sectorSicurezza: 'Sicherheit und Wachdienst', sectorSicurezzaDesc: 'Kontrollgänge, Posten und Nachweise im Dienst',
    sectorFallback: 'Andere Branche? Jetzt kostenlos testen →',
    sectorBadgePulizie: 'Reinigung', sectorBadgeInstallatori: 'Außendienst', sectorBadgeSicurezza: 'Sicherheit',
    blogLabel: 'Aus dem Blog', blogTitle: 'Ressourcen und Einblicke', blogAll: 'Alle →', blogEmpty: 'Artikel folgen.',
    bottomEyebrow: 'Bereit für den Start?',
    bottomTitle: 'Heute noch im Einsatz testen',
    bottomSub: 'Konto in 2 Minuten erstellen · Ohne Kreditkarte',
    bottomCta: 'Kostenlos starten',
    quickLabel: 'Nützliche Links',
    pricing: 'Preise und Tarife', contact: 'Kontakt aufnehmen', mainSite: 'Zur Hauptseite',
    followUs: 'Folgen Sie uns', privacy: 'Datenschutz', terms: 'Nutzungsbedingungen',
  },
  fr: {
    badge: 'Justifiez le travail sur le terrain',
    h1a: 'Positions, photos et rapports', h1b: 'vérifiables. Sur le terrain.',
    sub: 'Chaque intervention devient un rapport scellé que le client vérifie lui-même. Pas de papier, pas de doute.',
    ctaPrimary: 'Essayer GeoTapp gratuitement',
    ctaPrimaryNote: 'E-mail seul · Sans carte bancaire · Prêt en 2 minutes',
    ctaSecondary: 'Écrivez-nous',
    trust1: 'Position au pointage', trust2: 'Photos horodatées', trust3: 'Rapports scellés',
    sectorEyebrow: 'Pour votre secteur', sectorTitle: 'Solutions dédiées',
    sectorPulizie: 'Entreprises de nettoyage', sectorPulizieDesc: 'Interventions et plannings documentés',
    sectorInstallatori: 'Installateurs et techniciens', sectorInstallatoriDesc: 'Rapports vérifiables pour chaque intervention',
    sectorSicurezza: 'Sécurité et gardiennage', sectorSicurezzaDesc: 'Rondes, postes et preuves de service',
    sectorFallback: 'Pas votre secteur ? Essayez-le gratuitement →',
    sectorBadgePulizie: 'Nettoyage', sectorBadgeInstallatori: 'Terrain', sectorBadgeSicurezza: 'Sécurité',
    blogLabel: 'Du blog', blogTitle: 'Ressources et articles', blogAll: 'Tous →', blogEmpty: 'Articles à venir.',
    bottomEyebrow: 'Prêt à commencer ?',
    bottomTitle: 'Testez-le sur le terrain dès aujourd\'hui',
    bottomSub: 'Créez votre compte en 2 minutes · Sans carte bancaire',
    bottomCta: 'Démarrer l\'essai gratuit',
    quickLabel: 'Liens utiles',
    pricing: 'Tarifs et formules', contact: 'Nous contacter', mainSite: 'Visiter le site principal',
    followUs: 'Suivez-nous', privacy: 'Confidentialité', terms: 'Conditions d\'utilisation',
  },
  es: {
    badge: 'Verifica el trabajo de campo',
    h1a: 'Pruebas GPS, fotos e informes', h1b: 'verificables. En el campo.',
    sub: 'Cada intervención se convierte en un informe sellado que el cliente verifica por sí mismo. Sin papel, sin dudas.',
    ctaPrimary: 'Prueba GeoTapp gratis',
    ctaPrimaryNote: 'Solo correo · Sin tarjeta · Listo en 2 minutos',
    ctaSecondary: 'Escríbenos',
    trust1: 'Ubicación al fichar', trust2: 'Fotos con la hora', trust3: 'Informes sellados',
    sectorEyebrow: 'Para tu sector', sectorTitle: 'Soluciones dedicadas',
    sectorPulizie: 'Empresas de limpieza', sectorPulizieDesc: 'Intervenciones y turnos documentados',
    sectorInstallatori: 'Instaladores y técnicos', sectorInstallatoriDesc: 'Informes verificables para cada trabajo',
    sectorSicurezza: 'Seguridad y vigilancia', sectorSicurezzaDesc: 'Rondas, puestos y pruebas de servicio',
    sectorFallback: '¿No es tu sector? Pruébalo gratis →',
    sectorBadgePulizie: 'Limpieza', sectorBadgeInstallatori: 'Campo', sectorBadgeSicurezza: 'Seguridad',
    blogLabel: 'Del blog', blogTitle: 'Recursos y artículos', blogAll: 'Todos →', blogEmpty: 'Artículos próximamente.',
    bottomEyebrow: '¿Listo para empezar?',
    bottomTitle: 'Pruébalo hoy mismo en el campo',
    bottomSub: 'Crea tu cuenta en 2 minutos · Sin tarjeta de crédito',
    bottomCta: 'Empezar la prueba gratis',
    quickLabel: 'Enlaces útiles',
    pricing: 'Precios y planes', contact: 'Solicita información', mainSite: 'Visitar el sitio principal',
    followUs: 'Síguenos', privacy: 'Privacidad', terms: 'Condiciones',
  },
  pt: {
    badge: 'Verifique o trabalho no terreno',
    h1a: 'Provas GPS, fotografias e relatórios', h1b: 'verificáveis. No terreno.',
    sub: 'Cada intervenção transforma-se num relatório selado que o cliente verifica sozinho. Sem papel, sem dúvidas.',
    ctaPrimary: 'Experimente o GeoTapp grátis',
    ctaPrimaryNote: 'Só e-mail · Sem cartão · Pronto em 2 minutos',
    ctaSecondary: 'Escreva-nos',
    trust1: 'Localização ao picar o ponto', trust2: 'Fotografias com hora', trust3: 'Relatórios selados',
    sectorEyebrow: 'Para o seu setor', sectorTitle: 'Soluções dedicadas',
    sectorPulizie: 'Empresas de limpeza', sectorPulizieDesc: 'Intervenções e turnos documentados',
    sectorInstallatori: 'Instaladores e técnicos', sectorInstallatoriDesc: 'Relatórios verificáveis para cada trabalho',
    sectorSicurezza: 'Segurança e vigilância', sectorSicurezzaDesc: 'Rondas, postos e provas do serviço',
    sectorFallback: 'Não é o seu setor? Experimente grátis →',
    sectorBadgePulizie: 'Limpeza', sectorBadgeInstallatori: 'Terreno', sectorBadgeSicurezza: 'Segurança',
    blogLabel: 'Do blog', blogTitle: 'Recursos e artigos', blogAll: 'Todos →', blogEmpty: 'Artigos em breve.',
    bottomEyebrow: 'Pronto para começar?',
    bottomTitle: 'Experimente hoje mesmo no terreno',
    bottomSub: 'Crie a sua conta em 2 minutos · Sem cartão de crédito',
    bottomCta: 'Começar o teste gratuito',
    quickLabel: 'Ligações úteis',
    pricing: 'Preços e planos', contact: 'Peça informações', mainSite: 'Ir para o sítio principal',
    followUs: 'Siga-nos', privacy: 'Privacidade', terms: 'Condições',
  },
  nl: {
    badge: 'Controle van werk in het veld',
    h1a: 'Bewijs met locatie, foto\'s en rapporten', h1b: 'te controleren. In het veld.',
    sub: 'Elke klus wordt een verzegeld rapport dat de klant zelf controleert. Geen papier, geen twijfels.',
    ctaPrimary: 'Probeer GeoTapp gratis',
    ctaPrimaryNote: 'Alleen e-mail · Geen creditcard · Klaar in 2 minuten',
    ctaSecondary: 'Schrijf ons',
    trust1: 'Locatie bij de registratie', trust2: 'Foto\'s met de tijd', trust3: 'Verzegelde rapporten',
    sectorEyebrow: 'Voor uw sector', sectorTitle: 'Gerichte oplossingen',
    sectorPulizie: 'Schoonmaakbedrijven', sectorPulizieDesc: 'Klussen en diensten gedocumenteerd',
    sectorInstallatori: 'Installateurs en monteurs', sectorInstallatoriDesc: 'Controleerbare rapporten voor elke klus',
    sectorSicurezza: 'Beveiliging en bewaking', sectorSicurezzaDesc: 'Rondes, posten en bewijs van het werk',
    sectorFallback: 'Uw sector niet gevonden? Probeer het gratis →',
    sectorBadgePulizie: 'Schoonmaak', sectorBadgeInstallatori: 'Installateurs', sectorBadgeSicurezza: 'Beveiliging',
    blogLabel: 'Uit de blog', blogTitle: 'Bronnen en verdieping', blogAll: 'Alle →', blogEmpty: 'Artikelen komen eraan.',
    bottomEyebrow: 'Klaar om te beginnen?',
    bottomTitle: 'Probeer het vandaag nog in het veld',
    bottomSub: 'Maak het account in 2 minuten aan · Zonder creditcard',
    bottomCta: 'Start de gratis proefperiode',
    quickLabel: 'Handige links',
    pricing: 'Prijzen en abonnementen', contact: 'Vraag informatie aan', mainSite: 'Naar de hoofdsite',
    followUs: 'Volg ons', privacy: 'Privacy', terms: 'Voorwaarden',
  },
  da: {
    badge: 'Verificér arbejdet i marken',
    h1a: 'Positioner, fotos og rapporter', h1b: 'der kan verificeres. I marken.',
    sub: 'Hver opgave bliver til en forseglet rapport, som kunden selv verificerer. Intet papir, ingen tvivl.',
    ctaPrimary: 'Prøv GeoTapp gratis',
    ctaPrimaryNote: 'Kun e-mail · Intet kort · Klar på 2 minutter',
    ctaSecondary: 'Skriv til os',
    trust1: 'Position ved stempling', trust2: 'Fotos med klokkeslæt', trust3: 'Forseglede rapporter',
    sectorEyebrow: 'Til din branche', sectorTitle: 'Løsninger til din branche',
    sectorPulizie: 'Rengøringsfirmaer', sectorPulizieDesc: 'Opgaver og vagter dokumenteret',
    sectorInstallatori: 'Installatører og teknikere', sectorInstallatoriDesc: 'Verificerbare rapporter for hver opgave',
    sectorSicurezza: 'Sikkerhed og vagtservice', sectorSicurezzaDesc: 'Runder, poster og dokumentation af tjenesten',
    sectorFallback: 'Anden branche? Prøv det gratis →',
    sectorBadgePulizie: 'Rengøring', sectorBadgeInstallatori: 'Feltservice', sectorBadgeSicurezza: 'Sikkerhed',
    blogLabel: 'Fra bloggen', blogTitle: 'Ressourcer og artikler', blogAll: 'Alle →', blogEmpty: 'Artikler kommer snart.',
    bottomEyebrow: 'Klar til at starte?',
    bottomTitle: 'Prøv det i marken i dag',
    bottomSub: 'Opret en konto på 2 minutter · Intet kreditkort',
    bottomCta: 'Start gratis prøveperiode',
    quickLabel: 'Nyttige links',
    pricing: 'Priser og planer', contact: 'Kontakt os', mainSite: 'Til hovedsiden',
    followUs: 'Følg os', privacy: 'Privatliv', terms: 'Vilkår',
  },
  sv: {
    badge: 'Verifiera arbetet på fältet',
    h1a: 'Positioner, foton och rapporter', h1b: 'som går att verifiera. På fältet.',
    sub: 'Varje uppdrag blir en förseglad rapport som kunden själv kontrollerar. Inget papper, inga tvivel.',
    ctaPrimary: 'Prova GeoTapp gratis',
    ctaPrimaryNote: 'Bara e-post · Inget kort · Klart på 2 minuter',
    ctaSecondary: 'Skriv till oss',
    trust1: 'Position vid stämpling', trust2: 'Foton med klockslag', trust3: 'Förseglade rapporter',
    sectorEyebrow: 'För din bransch', sectorTitle: 'Lösningar för din bransch',
    sectorPulizie: 'Städföretag', sectorPulizieDesc: 'Uppdrag och arbetspass dokumenterade',
    sectorInstallatori: 'Installatörer och tekniker', sectorInstallatoriDesc: 'Verifierbara rapporter för varje uppdrag',
    sectorSicurezza: 'Säkerhet och bevakning', sectorSicurezzaDesc: 'Ronder, poster och dokumentation av tjänsten',
    sectorFallback: 'Annan bransch? Prova det gratis →',
    sectorBadgePulizie: 'Städ', sectorBadgeInstallatori: 'Fältservice', sectorBadgeSicurezza: 'Säkerhet',
    blogLabel: 'Från bloggen', blogTitle: 'Resurser och artiklar', blogAll: 'Alla →', blogEmpty: 'Artiklar kommer snart.',
    bottomEyebrow: 'Redo att börja?',
    bottomTitle: 'Testa det på fältet redan idag',
    bottomSub: 'Skapa ett konto på 2 minuter · Inget kreditkort',
    bottomCta: 'Starta gratis provperiod',
    quickLabel: 'Användbara länkar',
    pricing: 'Priser och planer', contact: 'Kontakta oss', mainSite: 'Till huvudsidan',
    followUs: 'Följ oss', privacy: 'Integritet', terms: 'Villkor',
  },
  nb: {
    badge: 'Verifiser arbeidet i felt',
    h1a: 'Posisjoner, bilder og rapporter', h1b: 'som kan verifiseres. I felt.',
    sub: 'Hvert oppdrag blir til en forseglet rapport som kunden selv verifiserer. Ingen papirer, ingen tvil.',
    ctaPrimary: 'Prøv GeoTapp gratis',
    ctaPrimaryNote: 'Bare e-post · Uten kort · Klar på 2 minutter',
    ctaSecondary: 'Skriv til oss',
    trust1: 'Posisjon ved stempling', trust2: 'Bilder med klokkeslett', trust3: 'Forseglede rapporter',
    sectorEyebrow: 'For din bransje', sectorTitle: 'Løsninger for din bransje',
    sectorPulizie: 'Renholdsbedrifter', sectorPulizieDesc: 'Oppdrag og vakter dokumentert',
    sectorInstallatori: 'Installatører og teknikere', sectorInstallatoriDesc: 'Verifiserbare rapporter for hvert oppdrag',
    sectorSicurezza: 'Sikkerhet og vakthold', sectorSicurezzaDesc: 'Runder, poster og dokumentasjon av tjenesten',
    sectorFallback: 'Annen bransje? Prøv det gratis →',
    sectorBadgePulizie: 'Renhold', sectorBadgeInstallatori: 'Feltarbeid', sectorBadgeSicurezza: 'Sikkerhet',
    blogLabel: 'Fra bloggen', blogTitle: 'Ressurser og artikler', blogAll: 'Alle →', blogEmpty: 'Artikler kommer snart.',
    bottomEyebrow: 'Klar til å starte?',
    bottomTitle: 'Test det i felt allerede i dag',
    bottomSub: 'Opprett en konto på 2 minutter · Uten kredittkort',
    bottomCta: 'Start gratis prøveperiode',
    quickLabel: 'Nyttige lenker',
    pricing: 'Priser og planer', contact: 'Kontakt oss', mainSite: 'Til hovedsiden',
    followUs: 'Følg oss', privacy: 'Personvern', terms: 'Vilkår',
  },
  el: {
    badge: 'Επαλήθευση εργασίας στο πεδίο',
    h1a: 'Τοποθεσίες GPS, φωτογραφίες και αναφορές', h1b: 'επαληθεύσιμες. Στο πεδίο.',
    sub: 'Κάθε εργασία γίνεται μια σφραγισμένη αναφορά που ο πελάτης επαληθεύει μόνος του. Χωρίς χαρτιά, χωρίς αμφιβολίες.',
    ctaPrimary: 'Δοκίμασε το GeoTapp δωρεάν',
    ctaPrimaryNote: 'Μόνο email · Χωρίς κάρτα · Έτοιμο σε 2 λεπτά',
    ctaSecondary: 'Γράψε μας',
    trust1: 'Τοποθεσία στο χτύπημα κάρτας', trust2: 'Φωτογραφίες με ώρα', trust3: 'Σφραγισμένες αναφορές',
    sectorEyebrow: 'Για τον κλάδο σου', sectorTitle: 'Λύσεις για τον κλάδο σου',
    sectorPulizie: 'Εταιρείες καθαρισμού', sectorPulizieDesc: 'Εργασίες και βάρδιες τεκμηριωμένες',
    sectorInstallatori: 'Εγκαταστάτες και τεχνικοί', sectorInstallatoriDesc: 'Επαληθεύσιμες αναφορές για κάθε εργασία',
    sectorSicurezza: 'Ασφάλεια και φύλαξη', sectorSicurezzaDesc: 'Περιπολίες, θέσεις και τεκμηρίωση της υπηρεσίας',
    sectorFallback: 'Άλλος κλάδος; Δοκίμασέ το δωρεάν →',
    sectorBadgePulizie: 'Καθαρισμός', sectorBadgeInstallatori: 'Εργασία πεδίου', sectorBadgeSicurezza: 'Ασφάλεια',
    blogLabel: 'Από το blog', blogTitle: 'Πόροι και άρθρα', blogAll: 'Όλα →', blogEmpty: 'Σύντομα θα υπάρξουν άρθρα.',
    bottomEyebrow: 'Έτοιμος να ξεκινήσεις;',
    bottomTitle: 'Δοκίμασέ το στο πεδίο από σήμερα',
    bottomSub: 'Δημιούργησε λογαριασμό σε 2 λεπτά · Χωρίς πιστωτική κάρτα',
    bottomCta: 'Ξεκίνα τη δωρεάν δοκιμή',
    quickLabel: 'Χρήσιμοι σύνδεσμοι',
    pricing: 'Τιμές και πακέτα', contact: 'Επικοινωνία', mainSite: 'Στην κεντρική σελίδα',
    followUs: 'Ακολούθησέ μας', privacy: 'Απόρρητο', terms: 'Όροι',
  },
  ru: {
    badge: 'Верификация работ на объекте',
    h1a: 'GPS-доказательства, фото и отчёты', h1b: 'проверяемые. На месте.',
    sub: 'Каждый выезд превращается в запечатанный отчёт, который клиент проверяет сам. Без бумаги, без сомнений.',
    ctaPrimary: 'Попробуйте GeoTapp бесплатно',
    ctaPrimaryNote: 'Только email · Без карты · Готово за 2 минуты',
    ctaSecondary: 'Напишите нам',
    trust1: 'Геопозиция при отметке', trust2: 'Фото с отметкой времени', trust3: 'Запечатанные отчёты',
    sectorEyebrow: 'Для вашей отрасли', sectorTitle: 'Отраслевые решения',
    sectorPulizie: 'Клининговые компании', sectorPulizieDesc: 'Выезды и смены задокументированы',
    sectorInstallatori: 'Монтажники и техники', sectorInstallatoriDesc: 'Проверяемые отчёты по каждому заданию',
    sectorSicurezza: 'Безопасность и охрана', sectorSicurezzaDesc: 'Обходы, посты и операционное подтверждение',
    sectorFallback: 'Другая отрасль? Попробуйте бесплатно →',
    sectorBadgePulizie: 'Клининг', sectorBadgeInstallatori: 'Выезды', sectorBadgeSicurezza: 'Охрана',
    blogLabel: 'Из блога', blogTitle: 'Материалы и статьи', blogAll: 'Все →', blogEmpty: 'Статьи скоро.',
    bottomEyebrow: 'Готовы начать?',
    bottomTitle: 'Попробуйте сегодня же на объекте',
    bottomSub: 'Создайте аккаунт за 2 минуты · Без карты',
    bottomCta: 'Начать бесплатно',
    quickLabel: 'Полезные ссылки',
    pricing: 'Цены и планы', contact: 'Связаться с нами', mainSite: 'На главный сайт',
    followUs: 'Подписывайтесь', privacy: 'Конфиденциальность', terms: 'Условия',
  },
};

const GASTGEWERBE_URL = 'https://gastgewerbe-magazin.de/zeiterfassung-ohne-ortung-was-gesetz-und-datenschutz-tatsaechlich-verlangen-73774';

// Uscita su INCLEAN, Australia (15/12/2026): articolo di Michele Angelo Petraroli, il titolo resta quello del pezzo, in inglese.
const INCLEAN_URL = 'https://incleanmag.com.au/what-a-cleaners-day-on-site-should-leave-behind/';
const INCLEAN_NOTE: Record<string, string> = {
  it: 'Il nostro articolo su INCLEAN, Australia',
  en: 'Our article in INCLEAN, Australia',
  de: 'Unser Beitrag bei INCLEAN, Australien',
  fr: 'Notre article dans INCLEAN, Australie',
  es: 'Nuestro artículo en INCLEAN, Australia',
  pt: 'O nosso artigo na INCLEAN, Austrália',
  nl: 'Ons artikel in INCLEAN, Australië',
  da: 'Vores artikel i INCLEAN, Australien',
  sv: 'Vår artikel i INCLEAN, Australien',
  nb: 'Vår artikkel i INCLEAN, Australia',
  el: 'Το άρθρο μας στο INCLEAN, Αυστραλία',
  ru: 'Наша статья в INCLEAN, Австралия',
};

// Uscita su C de Comunicación, sezione Logística (22/12/2026): tribuna di Michele Angelo Petraroli, il titolo resta quello del pezzo, in spagnolo.
// Uscita su trans.info (30/12/2026): articolo in polacco, il titolo resta quello del pezzo.
const TRANSINFO_URL = 'https://trans.info/pl/kurier-na-b2b-po-reformie-pip-aplikacja-moze-dostarczyc-inspektorowi-dowodow-522081';
const TRANSINFO_NOTE: Record<string, string> = {
  it: 'Il nostro articolo su trans.info (in polacco)',
  en: 'Our article in trans.info (in Polish)',
  de: 'Unser Beitrag bei trans.info (auf Polnisch)',
  fr: 'Notre article sur trans.info (en polonais)',
  es: 'Nuestro artículo en trans.info (en polaco)',
  pt: 'O nosso artigo na trans.info (em polaco)',
  nl: 'Ons artikel op trans.info (in het Pools)',
  da: 'Vores artikel på trans.info (på polsk)',
  sv: 'Vår artikel på trans.info (på polska)',
  nb: 'Artikkelen vår på trans.info (på polsk)',
  el: 'Το άρθρο μας στο trans.info (στα πολωνικά)',
  ru: 'Наша статья на trans.info (на польском)',
};

const CDECOMUNICACION_URL = 'https://logistica.cdecomunicacion.es/sector-logistico/166540/fichar-sin-que-nadie-te-siga';
const CDECOMUNICACION_NOTE: Record<string, string> = {
  it: 'La nostra tribuna su C de Comunicación',
  en: 'Our opinion piece in C de Comunicación',
  de: 'Unser Gastbeitrag in C de Comunicación',
  fr: 'Notre tribune dans C de Comunicación',
  es: 'Nuestra tribuna de opinión en C de Comunicación',
  pt: 'O nosso artigo de opinião na C de Comunicación',
  nl: 'Ons opiniestuk in C de Comunicación',
  da: 'Vores debatindlæg i C de Comunicación',
  sv: 'Vår debattartikel i C de Comunicación',
  nb: 'Vårt debattinnlegg i C de Comunicación',
  el: 'Το άρθρο γνώμης μας στο C de Comunicación',
  ru: 'Наша авторская статья в C de Comunicación',
};

// Uscita su Installatie Journaal (10/12/2026): blog di Michele Angelo Petraroli, il titolo resta quello del pezzo, in olandese.
const INSTALLATIE_JOURNAAL_URL = 'https://www.installatiejournaal.nl/25193/de-werkbon-als-bewijs-niet-als-controle';
const INSTALLATIE_JOURNAAL_NOTE: Record<string, string> = {
  it: 'Il nostro intervento su Installatie Journaal',
  en: 'Our opinion piece in Installatie Journaal',
  de: 'Unser Gastbeitrag im Installatie Journaal',
  fr: 'Notre tribune dans Installatie Journaal',
  es: 'Nuestro artículo de opinión en Installatie Journaal',
  pt: 'O nosso artigo de opinião na Installatie Journaal',
  nl: 'Ons opiniestuk in Installatie Journaal',
  da: 'Vores debatindlæg i Installatie Journaal',
  sv: 'Vår debattartikel i Installatie Journaal',
  nb: 'Vårt debattinnlegg i Installatie Journaal',
  el: 'Το άρθρο γνώμης μας στο Installatie Journaal',
  ru: 'Наша авторская статья в Installatie Journaal',
};

// Uscita su Computerworld (12/11/2026): klumme di Michele Angelo Petraroli, il titolo resta quello del pezzo, in danese.
const COMPUTERWORLD_URL = 'https://www.computerworld.dk/art/297496/jeres-it-systemer-ved-mere-om-medarbejderne-end-i-maaske-tror';
const COMPUTERWORLD_NOTE: Record<string, string> = {
  it: 'La nostra rubrica su Computerworld',
  en: 'Our column in Computerworld',
  de: 'Unsere Kolumne in Computerworld',
  fr: 'Notre chronique dans Computerworld',
  es: 'Nuestra columna en Computerworld',
  pt: 'A nossa coluna na Computerworld',
  nl: 'Onze column in Computerworld',
  da: 'Vores klumme i Computerworld',
  sv: 'Vår kolumn i Computerworld',
  nb: 'Vår kolumne i Computerworld',
  el: 'Η στήλη μας στο Computerworld',
  ru: 'Наша колонка в Computerworld',
};

// Uscita su BygTek (10/11/2026): debatindlæg di Michele Angelo Petraroli, il titolo resta quello del pezzo, in danese.
const BYGTEK_URL = 'https://bygtek.dk/artikel/debat/debat-hvad-taeller-som-dokumentation-naar-det-er-en-anden-der-har-udfoert-arbejdet';
const BYGTEK_NOTE: Record<string, string> = {
  it: 'Il nostro intervento su BygTek',
  en: 'Our opinion piece in BygTek',
  de: 'Unser Debattenbeitrag in BygTek',
  fr: 'Notre tribune dans BygTek',
  es: 'Nuestro artículo de opinión en BygTek',
  pt: 'O nosso artigo de opinião na BygTek',
  nl: 'Ons opiniestuk in BygTek',
  da: 'Vores debatindlæg i BygTek',
  sv: 'Vår debattartikel i BygTek',
  nb: 'Vårt debattinnlegg i BygTek',
  el: 'Το άρθρο γνώμης μας στο BygTek',
  ru: 'Наша авторская статья в BygTek',
};

// Uscita su Human Resources Portugal (05/11/2026): il titolo resta quello del pezzo, in portoghese.
const HR_PORTUGAL_URL = 'https://hrportugal.sapo.pt/o-registo-do-tempo-de-quem-trabalha-na-rua/';
const HR_PORTUGAL_NOTE: Record<string, string> = {
  it: 'Il nostro articolo su Human Resources Portugal',
  en: 'Our article in Human Resources Portugal',
  de: 'Unser Beitrag bei Human Resources Portugal',
  fr: 'Notre article dans Human Resources Portugal',
  es: 'Nuestro artículo en Human Resources Portugal',
  pt: 'O nosso artigo na Human Resources Portugal',
  nl: 'Ons artikel in Human Resources Portugal',
  da: 'Vores artikel i Human Resources Portugal',
  sv: 'Vår artikel i Human Resources Portugal',
  nb: 'Vår artikkel i Human Resources Portugal',
  el: 'Το άρθρο μας στο Human Resources Portugal',
  ru: 'Наша статья в Human Resources Portugal',
};

// ─── Survey (link in cima, localizzato) ──────────────────────────────────────
const SURVEY: Record<string, { label: string; note: string }> = {
  it: { label: 'Fiducia o prova? Dillo in 2 minuti', note: 'Sondaggio anonimo, niente da vendere' },
  en: { label: 'Trust or proof? Tell us in 2 minutes', note: 'Anonymous survey, nothing to sell' },
  de: { label: 'Vertrauen oder Nachweis? In 2 Minuten', note: 'Anonyme Umfrage, nichts zu verkaufen' },
  fr: { label: 'Confiance ou preuve ? En 2 minutes', note: 'Sondage anonyme, rien à vendre' },
  es: { label: '¿Confianza o prueba? En 2 minutos', note: 'Encuesta anónima, nada que vender' },
  pt: { label: 'Confiança ou prova? Em 2 minutos', note: 'Inquérito anónimo, nada para vender' },
  nl: { label: 'Vertrouwen of bewijs? Zeg het in 2 minuten', note: 'Anonieme enquête, niets te verkopen' },
  da: { label: 'Tillid eller bevis? På 2 minutter', note: 'Anonym undersøgelse, intet at sælge' },
  sv: { label: 'Förtroende eller bevis? På 2 minuter', note: 'Anonym enkät, inget att sälja' },
  nb: { label: 'Tillit eller bevis? På 2 minutter', note: 'Anonym undersøkelse, ingenting å selge' },
  el: { label: 'Εμπιστοσύνη ή απόδειξη; Πες το σε 2 λεπτά', note: 'Ανώνυμη έρευνα, δεν πουλάμε τίποτα' },
  ru: { label: 'Доверие или доказательство? За 2 минуты', note: 'Анонимный опрос, ничего не продаём' },
};

// ─── UTM helpers ──────────────────────────────────────────────────────────────

const BASE_UTM = 'utm_source=instagram&utm_medium=bio';

function withUtm(href: string, campaign: string, content: string): string {
  const sep = href.includes('?') ? '&' : '?';
  return `${href}${sep}${BASE_UTM}&utm_campaign=${encodeURIComponent(campaign)}&utm_content=${encodeURIComponent(content)}`;
}

// ─── Animation variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

// ─── Sub-components ───────────────────────────────────────────────────────────

function TrustBadge({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-full whitespace-nowrap">
      <Icon size={12} className="text-primary" strokeWidth={2.5} />
      {label}
    </span>
  );
}

function SectorCard({
  icon: Icon, label, desc, href, index,
}: {
  icon: React.ElementType; label: string; desc: string; href: string; index: number;
}) {
  return (
    <motion.div variants={fadeUp} custom={index}>
      <Link
        href={href}
        className="group flex items-center gap-3.5 p-3.5 rounded-2xl border border-slate-100 hover:border-primary/30 hover:bg-[#f7f9fc] transition-all duration-200 active:scale-[0.98]"
      >
        <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/8 border border-primary/12 flex items-center justify-center text-primary group-hover:bg-primary/15 transition-colors duration-150">
          <Icon size={20} strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-primary transition-colors duration-150">
            {label}
          </h3>
          <p className="text-xs text-slate-500 leading-snug mt-0.5 line-clamp-1">{desc}</p>
        </div>
        <div className="shrink-0 text-slate-200 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
          <ArrowRight size={15} />
        </div>
      </Link>
    </motion.div>
  );
}

function ArticleCard({ article, sectorLabel, index, campaign }: {
  article: Article; sectorLabel: string | null; index: number; campaign: string;
}) {
  return (
    <motion.div variants={fadeUp} custom={index}>
      <Link
        href={withUtm(article.url, campaign, `article_${article.slug}`)}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex gap-3.5 p-3 rounded-2xl border border-slate-100 hover:border-primary/25 hover:bg-[#f7f9fc] transition-all duration-200 active:scale-[0.98]"
      >
        <div className="relative shrink-0 w-[72px] h-[60px] rounded-xl overflow-hidden bg-slate-100">
          {article.image ? (
            <img src={article.image} alt={article.title} aria-hidden="true"
              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
              loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FileCheck size={18} className="text-slate-300" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          {sectorLabel && (
            <span className="inline-flex self-start items-center text-xs font-bold uppercase tracking-[0.08em] text-primary bg-primary/10 px-1.5 py-0.5 rounded mb-1">
              {sectorLabel}
            </span>
          )}
          <h3 className="font-semibold text-[13px] leading-snug text-slate-800 line-clamp-2 group-hover:text-primary transition-colors duration-150">
            {article.title}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5 leading-normal">{article.excerpt}</p>
        </div>
        <div className="shrink-0 self-center text-slate-200 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
          <ArrowRight size={15} />
        </div>
      </Link>
    </motion.div>
  );
}

function QuickLink({ label, href, rowStyle = false }: { label: string; href: string; rowStyle?: boolean }) {
  // Variante "direzione L" (solo /[locale]/links): stesso link, a filo invece
  // che a pillola. /links senza locale (bio Instagram, layout separato senza
  // il CSS del registro) resta col vestito originale: cambia solo la classe,
  // il tag <li> e il contenuto (href, label, icona) sono identici nei due casi.
  return (
    <motion.li variants={fadeUp}>
      <Link href={href}
        className={
          rowStyle
            ? 'group flex items-center justify-between w-full text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors duration-150'
            : 'group flex items-center justify-between w-full px-5 py-3.5 rounded-xl bg-slate-50 border border-transparent hover:border-slate-200 hover:bg-white text-sm font-medium text-slate-600 hover:text-slate-900 transition-all duration-150 active:scale-[0.98]'
        }>
        {label}
        <ArrowRight size={14} className={rowStyle ? 'text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150' : 'text-slate-300 group-hover:text-slate-400 group-hover:translate-x-0.5 transition-all duration-150'} />
      </Link>
    </motion.li>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

// ─── "As featured in AZ Big Media" — badge stampa in evidenza (deep link alla citazione) ──
const AZB_URL = 'https://azbigmedia.com/business/workflow-automation-how-leaders-pick-first-win-pilots-without-hurting-quality/#answer7';
const FEATURED: Record<string, { label: string; sub: string }> = {
  it: { label: 'Ci hanno citato su AZ Big Media', sub: 'Michele su automazione e prova del lavoro' },
  en: { label: 'As featured in AZ Big Media', sub: 'Michele on workflow automation, proof over surveillance' },
  de: { label: 'Zitiert bei AZ Big Media', sub: 'Michele Angelo Petraroli über Workflow-Automatisierung, Nachweis statt Überwachung' },
  fr: { label: 'Cités dans AZ Big Media', sub: 'Michele Angelo Petraroli sur l\'automatisation des flux : la preuve plutôt que la surveillance' },
  es: { label: 'Nos citan en AZ Big Media', sub: 'Michele Angelo Petraroli sobre automatización de flujos: la prueba antes que la vigilancia' },
  pt: { label: 'Citados na AZ Big Media', sub: 'Michele Angelo Petraroli sobre automatização de fluxos: a prova antes da vigilância' },
  nl: { label: 'Ze hebben ons geciteerd in AZ Big Media', sub: 'Michele over automatisering en bewijs van werk' },
  da: { label: 'Omtalt i AZ Big Media', sub: 'Michele Angelo Petraroli om workflow-automatisering: bevis frem for overvågning' },
  sv: { label: 'Omnämnda i AZ Big Media', sub: 'Michele Angelo Petraroli om automatisering av arbetsflöden: bevis före övervakning' },
  nb: { label: 'Omtalt i AZ Big Media', sub: 'Michele Angelo Petraroli om automatisering av arbeidsflyt: bevis fremfor overvåking' },
  el: { label: 'Μας φιλοξένησε το AZ Big Media', sub: 'Ο Michele Angelo Petraroli για την αυτοματοποίηση και την απόδειξη της εργασίας' },
  ru: { label: 'О нас пишет AZ Big Media', sub: 'Микеле Анджело Петрароли об автоматизации процессов: подтверждение вместо слежки' },
};

// ─── Veste v8 (solo /[locale]/links): prototipo links.html, classi az-* di pagine-azienda.css ─────────────
function LinksV8({ articles, locale, sectorList }: { articles: Article[]; locale: string; sectorList?: SectorLink[] }) {
  const textLocale = locale.startsWith('en-') ? 'en' : locale;
  const t = UI[textLocale] ?? UI['it'];
  const survey = SURVEY[textLocale] ?? SURVEY['it'];
  const langPath = locale === 'it' ? 'it' : locale;
  const L = locale as AppLocale;
  const trialHref = `https://geotapp.com/${langPath}${translatePath('/trial/', L)}`;
  const demoHref = `https://geotapp.com/${langPath}${translatePath('/contact/', L)}`;
  const sectorBadgeMap: Record<Sector, string> = { pulizie: t.sectorBadgePulizie, installatori: t.sectorBadgeInstallatori, sicurezza: t.sectorBadgeSicurezza };
  const site = (p: string) => `https://geotapp.com/${langPath}${translatePath(p, L)}`;

  const stampa: { url: string; logo: string; outlet: string; title: string; note: string; src: string }[] = [
    ...(textLocale === 'de' ? [{ url: GASTGEWERBE_URL, logo: '/press/gastgewerbemagazin.webp', outlet: 'Gastgewerbe-Magazin', title: 'Zeiterfassung ohne Ortung: Was Gesetz und Datenschutz tatsächlich verlangen', note: 'Unser Beitrag im Gastgewerbe-Magazin', src: 'links_featured_gastgewerbe' }] : []),
    { url: TRANSINFO_URL, logo: '/press/transinfo.webp', outlet: 'trans.info', title: 'Kurier na B2B po reformie PIP. Aplikacja może dostarczyć inspektorowi dowodów', note: TRANSINFO_NOTE[textLocale] ?? TRANSINFO_NOTE.en, src: 'links_featured_transinfo' },
    { url: CDECOMUNICACION_URL, logo: '/press/cdecomunicacion.webp', outlet: 'C de Comunicación', title: 'Fichar sin que nadie te siga', note: CDECOMUNICACION_NOTE[textLocale] ?? CDECOMUNICACION_NOTE.en, src: 'links_featured_cdecomunicacion' },
    { url: INCLEAN_URL, logo: '/press/inclean.webp', outlet: 'INCLEAN', title: 'What a cleaner’s day on-site should leave behind', note: INCLEAN_NOTE[textLocale] ?? INCLEAN_NOTE.en, src: 'links_featured_inclean' },
    { url: INSTALLATIE_JOURNAAL_URL, logo: '/press/installatiejournaal.webp', outlet: 'Installatie Journaal', title: 'De werkbon als bewijs, niet als controle', note: INSTALLATIE_JOURNAAL_NOTE[textLocale] ?? INSTALLATIE_JOURNAAL_NOTE.en, src: 'links_featured_installatiejournaal' },
    { url: COMPUTERWORLD_URL, logo: '/press/computerworld.webp', outlet: 'Computerworld', title: 'Jeres it-systemer ved mere om medarbejderne, end I måske tror', note: COMPUTERWORLD_NOTE[textLocale] ?? COMPUTERWORLD_NOTE.en, src: 'links_featured_computerworld' },
    { url: BYGTEK_URL, logo: '/press/bygtek.webp', outlet: 'BygTek', title: 'Debat: Hvad tæller som dokumentation, når det er en anden, der har udført arbejdet?', note: BYGTEK_NOTE[textLocale] ?? BYGTEK_NOTE.en, src: 'links_featured_bygtek' },
    { url: HR_PORTUGAL_URL, logo: '/press/hrportugal.webp', outlet: 'Human Resources', title: 'O registo do tempo de quem trabalha na rua', note: HR_PORTUGAL_NOTE[textLocale] ?? HR_PORTUGAL_NOTE.en, src: 'links_featured_hrportugal' },
  ];
  const azb = FEATURED[textLocale] || FEATURED.en;
  const arrow = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>;
  // Tutti i settori del sito (stesso elenco e stessi testi della pagina Settori); i tre storici se manca.
  const sectors: [string, string, string, string][] = sectorList?.length
    ? sectorList.map((s) => [s.slug, s.label, s.desc, s.label.charAt(0).toUpperCase()])
    : [
      ['pulizie', t.sectorPulizie, t.sectorPulizieDesc, 'P'],
      ['installatori', t.sectorInstallatori, t.sectorInstallatoriDesc, 'I'],
      ['sicurezza', t.sectorSicurezza, t.sectorSicurezzaDesc, 'S'],
    ];

  return (
    <div className="page-az" style={{ display: 'contents' }}>
      <V8Css href="pagine-azienda.css" />
      <V8Css href="next-azienda.css" />
      <section className="az-top"><div className="wrap">
        <Folio locale={locale} name={az(locale, 'officialLinks')} n={6} first />
        <div className="az-head" style={{ gridTemplateColumns: 'minmax(0,1fr)', paddingBottom: 'clamp(20px,3vh,36px)' }}><div>
          <span className="az-occ" data-rv="">{t.badge}</span>
          <h1 className="az-h1 az-h1--m" data-rv="">{t.h1a} <em>{t.h1b}</em></h1>
        </div></div>
      </div></section>
      <section className="az-sec" style={{ paddingTop: 'clamp(12px,2vh,24px)' }}><div className="wrap">
        <Folio locale={locale} name={az(locale, 'officialLinks')} n={2} />
        <div className="az-doc az-doc--lk">
          <aside className="az-toc rd-toc az-lk-aside"><div className="az-toc__in" style={{ maxHeight: 'none', overflow: 'visible' }}>
            <div className="az-lk-side" data-rv="">
              <p className="az-kick" style={{ marginBottom: 0 }}>{t.badge}</p>
              <p className="az-lede" style={{ fontSize: 'clamp(1.3rem,2vw,1.7rem)', color: 'var(--ink)' }}>{t.sub}</p>
              <div>
                <Link className="btn btn--terra" href={withUtm(trialHref, 'ig_links_trial', 'hero_primary')} style={{ width: '100%' }}
                  onClick={() => trackEvent('trial_click', { cta_source: 'links_hero', cta_locale: locale })}>{t.ctaPrimary} {arrow}</Link>
                <p className="az-small" style={{ marginTop: 10 }}>{t.ctaPrimaryNote}</p>
              </div>
              <Link className="btn btn--line" href={withUtm(demoHref, 'ig_links_demo', 'hero_secondary')} style={{ color: 'var(--ink)', width: '100%' }}>{t.ctaSecondary}</Link>
              <div className="az-trust"><span>{t.trust1}</span><span>{t.trust2}</span><span>{t.trust3}</span></div>
            </div>
          </div></aside>
          <div className="az-lkm">
            <div className="az-lk-grp" data-rv="">
              <p className="az-kick">{t.blogLabel}</p><h2>{t.blogTitle}</h2>
              {articles.length === 0 ? <p className="az-small">{t.blogEmpty}</p> : articles.map((a) => (
                <a key={a.id} className="az-art" href={withUtm(a.url, 'ig_links_blog', `article_${a.slug}`)} target="_blank" rel="noopener noreferrer">
                  <div className="ph">{a.image ? <img src={a.image} alt={a.title} aria-hidden="true" loading="lazy" decoding="async" /> : null}</div>
                  <div>
                    <b>{a.title}</b>
                    <small>{a.sector ? `${sectorBadgeMap[a.sector]} · ` : ''}{a.excerpt}</small>
                  </div>
                </a>
              ))}
              <p style={{ marginTop: 14 }}><a className="az-lk" href={withUtm('https://geotapp.com/blog', 'ig_links_blog', 'blog_all')} target="_blank" rel="noopener noreferrer">{t.blogAll}</a></p>
            </div>

            <div className="az-lk-grp" data-rv="">
              <p className="az-kick">{az(locale, 'fromPress')}</p>
              {stampa.map((p) => (
                <a key={p.src} className="az-lcard az-lcard--p" href={p.url} target="_blank" rel="noopener noreferrer nofollow"
                  onClick={() => trackEvent('press_click', { cta_source: p.src, cta_locale: locale })}>
                  <span className="az-lcard__i"><img src={p.logo} alt={p.outlet} style={{ objectFit: 'contain', padding: 6 }} /></span>
                  <div><b>{p.title}</b><small>{p.note}</small></div>{arrow}
                </a>
              ))}
              {/* SURVEY: primo link cliccabile (campagna sondaggio, localizzato) */}
              <Link className="az-lcard" href={withUtm(site('/survey/'), 'ig_links_survey', 'survey_top')} target="_blank" rel="noopener noreferrer"
                onClick={() => trackEvent('survey_click', { cta_source: 'links_top', cta_locale: locale })}>
                <span className="az-lcard__i">?</span><div><b>{survey.label}</b><small>{survey.note}</small></div>{arrow}
              </Link>
              <a className="az-lcard az-lcard--p" href={AZB_URL} target="_blank" rel="noopener noreferrer nofollow"
                onClick={() => trackEvent('press_click', { cta_source: 'links_featured_azbigmedia', cta_locale: locale })}>
                <span className="az-lcard__i"><img src="/press/azbigmedia.webp" alt="AZ Big Media" style={{ objectFit: 'contain', padding: 6 }} /></span>
                <div><b>{azb.label}</b><small>{azb.sub}</small></div>{arrow}
              </a>
            </div>

            <div className="az-lk-grp" data-rv="">
              <p className="az-kick">{t.sectorEyebrow}</p><h2>{t.sectorTitle}</h2>
              {sectors.map(([k, label, desc, ini]) => (
                <a key={k} className="az-lcard" href={withUtm(site(`/settori/${k}/`), 'ig_links_sector', k)}>
                  <span className="az-lcard__i">{ini}</span><div><b>{label}</b><small>{desc}</small></div>{arrow}
                </a>
              ))}
              <p style={{ marginTop: 14 }}>
                <Link className="az-lk" href={withUtm(trialHref, 'ig_links_trial', 'sector_fallback')}
                  onClick={() => trackEvent('trial_click', { cta_source: 'links_sector_fallback', cta_locale: locale })}>{t.sectorFallback}</Link>
              </p>
            </div>

            <div className="az-lk-grp" data-rv="">
              <p className="az-kick">{t.bottomEyebrow}</p><h2>{t.bottomTitle}</h2>
              <p className="az-small" style={{ marginBottom: 14 }}>{t.bottomSub}</p>
              <Link className="btn btn--terra" href={withUtm(trialHref, 'ig_links_trial', 'bottom_banner')}
                onClick={() => trackEvent('trial_click', { cta_source: 'links_bottom_banner', cta_locale: locale })}>{t.bottomCta} {arrow}</Link>
            </div>

            <div className="az-lk-grp" data-rv="">
              <p className="az-kick">{t.quickLabel}</p>
              <div className="az-rows" style={{ marginTop: 0 }}>
                <Link href={withUtm(site('/pricing/'), 'ig_links_nav', 'quick_pricing')}>{t.pricing}{arrow}</Link>
                <Link href={withUtm(site('/contact/'), 'ig_links_nav', 'quick_contact')}>{t.contact}{arrow}</Link>
                <Link href={withUtm('https://geotapp.com', 'ig_links_nav', 'quick_main')}>{t.mainSite}{arrow}</Link>
              </div>
            </div>

            <div className="az-lk-grp" data-rv="">
              <p className="az-kick">{t.followUs}</p>
              <div className="az-soc">
                {socialProfiles(textLocale).map(([name, href]) => (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={name}
                    onClick={() => trackEvent('social_click', { cta_source: `links_follow_${name.toLowerCase()}`, cta_locale: locale })}>
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={SOCIAL_ICONS[name]} /></svg>{name}
                  </a>
                ))}
              </div>
              <p className="az-small" style={{ marginTop: 22 }}>© {new Date().getFullYear()} GeoTapp · <Link className="az-lk" href={`https://geotapp.com/${langPath}${translatePath('/privacy/', L)}`}>{t.privacy}</Link> · <Link className="az-lk" href={`https://geotapp.com/${langPath}${translatePath('/terms/', L)}`}>{t.terms}</Link></p>
            </div>
          </div>
        </div>
      </div></section>
      <AzClosing locale={locale} />
    </div>
  );
}

export default function LinksClient({ articles, locale = 'it', variant = 'legacy', sectorList }: Props) {
  // Le varianti regionali dell'inglese (en-us, en-gb...) usano i testi "en".
  const textLocale = locale.startsWith('en-') ? 'en' : locale;
  const t = UI[textLocale] ?? UI['it'];
  const survey = SURVEY[textLocale] ?? SURVEY['it'];
  const langPath = locale === 'it' ? 'it' : locale;
  const isL = variant === 'l';
  if (isL) return <LinksV8 articles={articles} locale={locale} sectorList={sectorList} />;

  const trialHref = `https://geotapp.com/${langPath}${translatePath('/trial/', locale as AppLocale)}`;
  const demoHref = `https://geotapp.com/${langPath}${translatePath('/contact/', locale as AppLocale)}`;

  const sectorBadgeMap: Record<Sector, string> = {
    pulizie: t.sectorBadgePulizie,
    installatori: t.sectorBadgeInstallatori,
    sicurezza: t.sectorBadgeSicurezza,
  };

  return (
    <div className={`min-h-screen bg-white selection:bg-primary/20 selection:text-slate-900${isL ? ' lp-links-inner' : ''}`}>

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[480px] h-[480px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* NAV */}
      <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative flex items-center justify-between px-6 py-5 max-w-md mx-auto">
        <Link href={withUtm('https://geotapp.com', 'ig_links_nav', 'header_logo')}
          className="flex items-center gap-2 opacity-90 hover:opacity-100 transition-opacity" aria-label="GeoTapp, homepage">
          <svg width="110" height="24" viewBox="0 0 110 24" fill="none" aria-hidden="true">
            <path d="M10 2C6.69 2 4 4.69 4 8c0 4.5 6 12 6 12s6-7.5 6-12c0-3.31-2.69-6-6-6zm0 8.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" fill="#22B573" />
            <text x="22" y="17" fontFamily="'Poppins', sans-serif" fontWeight="700" fontSize="14" fill="#0b1736" letterSpacing="-0.3">GeoTapp</text>
          </svg>
        </Link>
        <span className="text-xs font-semibold text-slate-500 tracking-[0.12em] uppercase">Instagram</span>
      </motion.nav>

      {/* USCITA STAMPA, solo in tedesco: il reel su Instagram dice "Link in der Bio" e il link deve stare qui, per primo */}
      {textLocale === 'de' && (
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut', delay: 0.03 }}
          className="px-6 pt-1 pb-3 max-w-md mx-auto">
          <a
            href={GASTGEWERBE_URL}
            target="_blank" rel="noopener noreferrer nofollow"
            onClick={() => trackEvent('press_click', { cta_source: 'links_featured_gastgewerbe', cta_locale: locale })}
            className="group flex items-center gap-3.5 p-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-primary/5 hover:border-primary/45 transition-all duration-200 active:scale-[0.98]">
            <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center text-[#15803d]">
              <Award size={20} strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-[#15803d] transition-colors duration-150">Zeiterfassung ohne Ortung: Was Gesetz und Datenschutz tatsächlich verlangen</h3>
              <p className="text-xs text-slate-500 leading-snug mt-0.5 line-clamp-1">Unser Beitrag im Gastgewerbe-Magazin</p>
            </div>
            <div className="shrink-0 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
              <ArrowRight size={15} />
            </div>
          </a>
        </motion.section>
      )}

      {/* USCITA STAMPA Computerworld (12/11/2026), in tutte le lingue: i post su Instagram dicono "link in bio" e il link deve stare qui, per primo */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.03 }}
        className="px-6 pt-1 pb-3 max-w-md mx-auto">
        <a
          href={COMPUTERWORLD_URL}
          target="_blank" rel="noopener noreferrer nofollow"
          onClick={() => trackEvent('press_click', { cta_source: 'links_featured_computerworld', cta_locale: locale })}
          className="group flex items-center gap-3.5 p-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-primary/5 hover:border-primary/45 transition-all duration-200 active:scale-[0.98]">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center text-[#15803d]">
            <Award size={20} strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-[#15803d] transition-colors duration-150">Jeres it-systemer ved mere om medarbejderne, end I måske tror</h3>
            <p className="text-xs text-slate-500 leading-snug mt-0.5">{COMPUTERWORLD_NOTE[textLocale] ?? COMPUTERWORLD_NOTE.en}</p>
          </div>
          <div className="shrink-0 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
            <ArrowRight size={15} />
          </div>
        </a>
      </motion.section>

      {/* USCITA STAMPA BygTek (10/11/2026), in tutte le lingue: i post su Instagram dicono "link in bio" e il link deve stare qui, per primo */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.035 }}
        className="px-6 pt-1 pb-3 max-w-md mx-auto">
        <a
          href={BYGTEK_URL}
          target="_blank" rel="noopener noreferrer nofollow"
          onClick={() => trackEvent('press_click', { cta_source: 'links_featured_bygtek', cta_locale: locale })}
          className="group flex items-center gap-3.5 p-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-primary/5 hover:border-primary/45 transition-all duration-200 active:scale-[0.98]">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center text-[#15803d]">
            <Award size={20} strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-[#15803d] transition-colors duration-150">Debat: Hvad tæller som dokumentation, når det er en anden, der har udført arbejdet?</h3>
            <p className="text-xs text-slate-500 leading-snug mt-0.5">{BYGTEK_NOTE[textLocale] ?? BYGTEK_NOTE.en}</p>
          </div>
          <div className="shrink-0 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
            <ArrowRight size={15} />
          </div>
        </a>
      </motion.section>

      {/* USCITA STAMPA, in tutte le lingue: i post su Instagram rimandano alla testata e il link deve stare qui */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.04 }}
        className="px-6 pt-1 pb-3 max-w-md mx-auto">
        <a
          href={HR_PORTUGAL_URL}
          target="_blank" rel="noopener noreferrer nofollow"
          onClick={() => trackEvent('press_click', { cta_source: 'links_featured_hrportugal', cta_locale: locale })}
          className="group flex items-center gap-3.5 p-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-primary/5 hover:border-primary/45 transition-all duration-200 active:scale-[0.98]">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center text-[#15803d]">
            <Award size={20} strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-[#15803d] transition-colors duration-150">O registo do tempo de quem trabalha na rua</h3>
            <p className="text-xs text-slate-500 leading-snug mt-0.5">{HR_PORTUGAL_NOTE[textLocale] ?? HR_PORTUGAL_NOTE.en}</p>
          </div>
          <div className="shrink-0 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
            <ArrowRight size={15} />
          </div>
        </a>
      </motion.section>

      {/* SURVEY — primo link cliccabile (campagna sondaggio, localizzato) */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.05 }}
        className="px-6 pt-1 pb-5 max-w-md mx-auto">
        <Link
          href={withUtm(`https://geotapp.com/${langPath}${translatePath('/survey/', locale as AppLocale)}`, 'ig_links_survey', 'survey_top')}
          target="_blank" rel="noopener noreferrer"
          onClick={() => trackEvent('survey_click', { cta_source: 'links_top', cta_locale: locale })}
          className="group flex items-center gap-3.5 p-4 rounded-2xl border border-[#19B5D8]/25 bg-gradient-to-r from-[#19B5D8]/8 to-primary/8 hover:border-[#19B5D8]/45 transition-all duration-200 active:scale-[0.98]">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-[#19B5D8]/12 border border-[#19B5D8]/20 flex items-center justify-center text-[#19B5D8]">
            <ClipboardList size={20} strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-[#0e7c99] transition-colors duration-150">{survey.label}</h3>
            <p className="text-xs text-slate-500 leading-snug mt-0.5 line-clamp-1">{survey.note}</p>
          </div>
          <div className="shrink-0 text-[#19B5D8]/50 group-hover:text-[#19B5D8] group-hover:translate-x-0.5 transition-all duration-150">
            <ArrowRight size={15} />
          </div>
        </Link>
      </motion.section>

      {/* AS FEATURED IN — badge stampa AZ Big Media, in evidenza (link cliccabile per traffico Instagram) */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.08 }}
        className="px-6 pb-5 max-w-md mx-auto">
        <a
          href={AZB_URL}
          target="_blank" rel="noopener noreferrer nofollow"
          onClick={() => trackEvent('press_click', { cta_source: 'links_featured_azbigmedia', cta_locale: locale })}
          className="group flex items-center gap-3.5 p-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-primary/5 hover:border-primary/45 transition-all duration-200 active:scale-[0.98]">
          <div className="shrink-0 w-11 h-11 rounded-xl bg-primary/12 border border-primary/20 flex items-center justify-center text-[#15803d]">
            <Award size={20} strokeWidth={2} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[14px] leading-tight text-slate-800 group-hover:text-[#15803d] transition-colors duration-150">{(FEATURED[textLocale] || FEATURED.en).label}</h3>
            <p className="text-xs text-slate-500 leading-snug mt-0.5 line-clamp-1">{(FEATURED[textLocale] || FEATURED.en).sub}</p>
          </div>
          <div className="shrink-0 text-primary/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-150">
            <ArrowRight size={15} />
          </div>
        </a>
      </motion.section>

      {/* ARTICLES, in cima: chi arriva da Instagram vede subito gli articoli */}
      <section className="px-6 pt-4 pb-9 max-w-md mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="flex items-end justify-between mb-5">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-[0.14em] mb-1">{t.blogLabel}</p>
            <h2 className="font-display font-bold text-lg text-slate-900 leading-tight">{t.blogTitle}</h2>
          </div>
          <Link href={withUtm('https://geotapp.com/blog', 'ig_links_blog', 'blog_all')} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-slate-500 hover:text-primary transition-colors">
            {t.blogAll}
          </Link>
        </motion.div>
        {articles.length === 0 ? (
          <div className="text-center py-10">
            <Zap size={20} className="text-slate-200 mx-auto mb-2" />
            <p className="text-sm text-slate-300">{t.blogEmpty}</p>
          </div>
        ) : (
          <motion.div initial="hidden" animate="show"
            variants={stagger} className="space-y-3">
            {articles.map((a, i) => (
              <ArticleCard
                key={a.id}
                article={a}
                sectorLabel={a.sector ? sectorBadgeMap[a.sector] : null}
                index={i}
                campaign="ig_links_blog"
              />
            ))}
          </motion.div>
        )}
      </section>

      <div className="max-w-md mx-auto px-6"><div className="h-px bg-gradient-to-r from-transparent via-slate-100 to-transparent" /></div>

      {/* HERO */}
      <motion.section initial="hidden" animate="show" variants={stagger}
        className="relative px-6 pt-4 pb-10 max-w-md mx-auto text-center">
        <motion.div variants={fadeUp} custom={0} className="flex justify-center mb-6">
          <span className="relative inline-flex items-center gap-2 text-xs font-semibold text-primary bg-primary/8 border border-primary/15 px-3.5 py-1.5 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            {t.badge}
          </span>
        </motion.div>
        <motion.h1 variants={fadeUp} custom={1}
          className="font-display font-bold text-[2rem] leading-[1.15] text-slate-900 mb-4 tracking-tight">
          {t.h1a}<br /><span className="text-primary">{t.h1b}</span>
        </motion.h1>
        <motion.p variants={fadeUp} custom={2}
          className="text-slate-500 text-[15px] leading-relaxed mb-8 max-w-[280px] mx-auto">
          {t.sub}
        </motion.p>

        {/* Primary CTA → TRIAL */}
        <motion.div variants={fadeUp} custom={3}>
          <Link href={withUtm(trialHref, 'ig_links_trial', 'hero_primary')}
            onClick={() => trackEvent('trial_click', { cta_source: 'links_hero', cta_locale: locale })}
            className="btn-ring w-full mb-2">
            <Sparkles size={16} />
            {t.ctaPrimary}
            <ArrowRight size={17} className="group-hover:translate-x-0.5 transition-transform duration-150" />
          </Link>
        </motion.div>
        <motion.p variants={fadeUp} custom={4} className="text-xs text-slate-500 font-medium mb-4">
          {t.ctaPrimaryNote}
        </motion.p>

        {/* Secondary CTA → DEMO */}
        <motion.div variants={fadeUp} custom={5}>
          <Link href={withUtm(demoHref, 'ig_links_demo', 'hero_secondary')}
            className="btn-modern-ghost w-full">
            {t.ctaSecondary}
          </Link>
        </motion.div>

        <motion.div variants={fadeUp} custom={6} className="flex items-center justify-center gap-2 mt-6 flex-wrap">
          <TrustBadge icon={MapPin} label={t.trust1} />
          <TrustBadge icon={Camera} label={t.trust2} />
          <TrustBadge icon={FileCheck} label={t.trust3} />
        </motion.div>
      </motion.section>

      <div className="max-w-md mx-auto px-6"><div className="h-px bg-gradient-to-r from-transparent via-slate-100 to-transparent" /></div>

      {/* SECTORS */}
      <section className="px-6 py-9 max-w-md mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.4, ease: 'easeOut' }}
          className="mb-5">
          <p className="text-xs font-bold text-primary uppercase tracking-[0.14em] mb-1">{t.sectorEyebrow}</p>
          <h2 className="font-display font-bold text-lg text-slate-900 leading-tight">{t.sectorTitle}</h2>
        </motion.div>
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }}
          variants={stagger} className="space-y-2.5">
          <SectorCard
            icon={Brush}
            label={t.sectorPulizie} desc={t.sectorPulizieDesc}
            href={withUtm(`https://geotapp.com/${langPath}${translatePath('/settori/pulizie/', locale as AppLocale)}`, 'ig_links_sector', 'pulizie')}
            index={0}
          />
          <SectorCard
            icon={Wrench}
            label={t.sectorInstallatori} desc={t.sectorInstallatoriDesc}
            href={withUtm(`https://geotapp.com/${langPath}${translatePath('/settori/installatori/', locale as AppLocale)}`, 'ig_links_sector', 'installatori')}
            index={1}
          />
          <SectorCard
            icon={Shield}
            label={t.sectorSicurezza} desc={t.sectorSicurezzaDesc}
            href={withUtm(`https://geotapp.com/${langPath}${translatePath('/settori/sicurezza/', locale as AppLocale)}`, 'ig_links_sector', 'sicurezza')}
            index={2}
          />
        </motion.div>
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-20px' }} transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-4 text-center">
          <Link href={withUtm(trialHref, 'ig_links_trial', 'sector_fallback')}
            onClick={() => trackEvent('trial_click', { cta_source: 'links_sector_fallback', cta_locale: locale })}
            className="inline-flex items-center gap-1 text-[12.5px] font-medium text-slate-500 hover:text-primary transition-colors duration-150">
            {t.sectorFallback}
          </Link>
        </motion.div>
      </section>

      <div className="max-w-md mx-auto px-6"><div className="h-px bg-gradient-to-r from-transparent via-slate-100 to-transparent" /></div>

      {/* BOTTOM CTA BANNER */}
      <section className="px-6 py-9 max-w-md mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-[#f7f9fc] via-white to-[#e7f7ef] p-6 text-center">
          <div aria-hidden="true" className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full bg-primary/15 blur-2xl" />
          <p className="relative text-xs font-bold text-primary uppercase tracking-[0.14em] mb-2">{t.bottomEyebrow}</p>
          <h3 className="relative font-display font-bold text-[20px] text-slate-900 leading-tight mb-2">
            {t.bottomTitle}
          </h3>
          <p className="relative text-[12.5px] text-slate-500 mb-5 leading-relaxed">{t.bottomSub}</p>
          <Link href={withUtm(trialHref, 'ig_links_trial', 'bottom_banner')}
            onClick={() => trackEvent('trial_click', { cta_source: 'links_bottom_banner', cta_locale: locale })}
            className="btn-ring w-full">
            <Sparkles size={15} />
            {t.bottomCta}
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform duration-150" />
          </Link>
        </motion.div>
      </section>

      {/* QUICK LINKS */}
      <section className="px-6 py-8 max-w-md mx-auto">
        <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.4 }}>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.14em] mb-3.5">{t.quickLabel}</p>
        </motion.div>
        <motion.ul initial="hidden" whileInView="show" viewport={{ once: true, margin: '-20px' }}
          variants={stagger} className={isL ? 'rows' : 'space-y-2'}>
          <QuickLink rowStyle={isL} label={t.pricing} href={withUtm(`https://geotapp.com/${langPath}${translatePath('/pricing/', locale as AppLocale)}`, 'ig_links_nav', 'quick_pricing')} />
          <QuickLink rowStyle={isL} label={t.contact} href={withUtm(`https://geotapp.com/${langPath}${translatePath('/contact/', locale as AppLocale)}`, 'ig_links_nav', 'quick_contact')} />
          <QuickLink rowStyle={isL} label={t.mainSite} href={withUtm('https://geotapp.com', 'ig_links_nav', 'quick_main')} />
        </motion.ul>
      </section>

      {/* SOCIAL */}
      <section className="px-6 pb-8 max-w-md mx-auto">
        <div className="h-px bg-gradient-to-r from-transparent via-slate-100 to-transparent mb-8" />
        <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }} transition={{ duration: 0.4 }}>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.14em] mb-4 text-center">{t.followUs}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href="https://t.me/geotapp" target="_blank" rel="noopener noreferrer nofollow" aria-label="Telegram"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#006a9e]/8 border border-[#006a9e]/20 text-[#006a9e] text-sm font-semibold hover:bg-[#006a9e]/15 transition-all duration-150 active:scale-[0.97]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.17 13.9l-2.965-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.983.659z"/>
              </svg>
              Telegram
            </a>
            <a href={withUtm('https://www.instagram.com/geotapp_official/', 'ig_links_social', 'instagram')} target="_blank" rel="noopener noreferrer nofollow" aria-label="Instagram"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 text-sm font-semibold hover:bg-slate-100 transition-all duration-150 active:scale-[0.97]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
              </svg>
              Instagram
            </a>
            <a href={withUtm('https://www.linkedin.com/company/110850300/', 'ig_links_social', 'linkedin')} target="_blank" rel="noopener noreferrer nofollow" aria-label="LinkedIn"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 text-sm font-semibold hover:bg-slate-100 transition-all duration-150 active:scale-[0.97]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              LinkedIn
            </a>
          </div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <motion.footer initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        transition={{ duration: 0.5 }} className="px-6 pt-4 pb-10 max-w-md mx-auto text-center">
        <div className="h-px bg-gradient-to-r from-transparent via-slate-100 to-transparent mb-8" />
        <svg width="80" height="18" viewBox="0 0 80 18" fill="none" aria-hidden="true" className="mx-auto mb-3 opacity-30">
          <path d="M8 1C5.24 1 3 3.24 3 6c0 3.75 5 10 5 10s5-6.25 5-10c0-2.76-2.24-5-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" fill="#22B573" />
          <text x="17" y="13" fontFamily="'Poppins', sans-serif" fontWeight="700" fontSize="11" fill="#0b1736" letterSpacing="-0.2">GeoTapp</text>
        </svg>
        <p className="text-xs text-slate-500 space-x-2">
          <span>© {new Date().getFullYear()} GeoTapp</span>
          <span className="text-slate-200">·</span>
          <Link href={`https://geotapp.com/${langPath}${translatePath('/privacy/', locale as AppLocale)}`} className="hover:text-slate-600 transition-colors">{t.privacy}</Link>
          <span className="text-slate-200">·</span>
          <Link href={`https://geotapp.com/${langPath}${translatePath('/terms/', locale as AppLocale)}`} className="hover:text-slate-600 transition-colors">{t.terms}</Link>
        </p>
      </motion.footer>
    </div>
  );
}
