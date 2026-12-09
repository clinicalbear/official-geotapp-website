import Link from 'next/link';
import { DEFAULT_LOCALE, type AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { PcFolioTop, PcFolio } from '@/components/v8/PcFolio';
import PcNastro from '@/components/v8/PcNastro';
import V8PressBar from '@/components/v8/V8PressBar';
import { V8Css } from '@/components/v8/V8Js';
import { V8Js } from '@/components/v8/V8Js';
import { pcUi } from '@/lib/v8/pc-ui';

import RegionalNote from '@/components/RegionalNote';
import { isRegionLocale, regionalPageBlock } from '@/content/regional-pages';
import { srcsetV8 } from '@/lib/v8/srcset';
interface Props {
  locale?: AppLocale;
}

const HUB_COPY: Record<
  string,
  {
    title: string;
    subtitle: string;
    installatori: string;
    installatori_desc: string;
    sicurezza: string;
    sicurezza_desc: string;
    pulizie: string;
    pulizie_desc: string;
    elettricisti: string;
    elettricisti_desc: string;
    idraulici: string;
    idraulici_desc: string;
    termoidraulici_desc: string;
    edilizia_desc: string;
    manutenzione_desc: string;
    impianti_desc: string;
    cta: string;
  }
> = {
  it: { title: 'Il tuo settore. La tua documentazione.', subtitle: 'Ogni intervento merita una prova da mostrare quando qualcuno contesta.', installatori: 'Installatori', installatori_desc: 'Dimostra ogni intervento completato.', sicurezza: 'Sicurezza', sicurezza_desc: 'Prova presenze e ronde al cliente.', pulizie: 'Pulizie', pulizie_desc: 'Documenta ogni passaggio effettuato.', elettricisti: 'Elettricisti', elettricisti_desc: 'Documenta ogni impianto elettrico con GPS e foto.', idraulici: 'Idraulici', idraulici_desc: 'Prova ogni intervento idraulico con rapportini GPS.', termoidraulici_desc: 'Prova ogni intervento su caldaie e impianti termici.', edilizia_desc: 'Documenta ore e presenze in cantiere.', manutenzione_desc: 'Prova ogni chiamata e ogni sopralluogo.', impianti_desc: 'Documenta collaudi e messe in servizio in un report sigillato.', cta: 'Scopri come funziona' },
  en: { title: 'Sectors & Solutions', subtitle: 'Select your sector to discover how GeoTapp can help you.', installatori: 'Installers', installatori_desc: 'Electricians, plumbers, maintenance.', sicurezza: 'Security', sicurezza_desc: 'Guards, stewards, events.', pulizie: 'Cleaning', pulizie_desc: 'Cleaning companies, facility management.', elettricisti: 'Electricians', elettricisti_desc: 'Document every electrical installation with GPS and photos.', idraulici: 'Plumbers', idraulici_desc: 'Prove every plumbing job with GPS reports.', termoidraulici_desc: 'Prove every boiler and heating system job.', edilizia_desc: 'Document hours and attendance on site.', manutenzione_desc: 'Prove every call-out and every site visit.', impianti_desc: 'Document testing and commissioning.', cta: 'Find out more' },
  de: { title: 'Branchen & Lösungen', subtitle: 'Wählen Sie Ihre Branche, um zu sehen, wie GeoTapp helfen kann.', installatori: 'Installateure', installatori_desc: 'Elektriker, Sanitärinstallateure, Wartung.', sicurezza: 'Sicherheitsdienst', sicurezza_desc: 'Bewachung, Stewards, Veranstaltungen.', pulizie: 'Gebäudereinigung', pulizie_desc: 'Reinigungsbetriebe, Facility Management.', elettricisti: 'Elektriker', elettricisti_desc: 'Jede Elektroinstallation mit GPS und Fotos dokumentieren.', idraulici: 'Klempner', idraulici_desc: 'Jeden Sanitäreinsatz mit GPS-Berichten nachweisen.', termoidraulici_desc: 'Jeden Einsatz an Heizung und Therme nachweisen.', edilizia_desc: 'Stunden und Anwesenheit auf der Baustelle dokumentieren.', manutenzione_desc: 'Jeden Einsatz und jede Begehung nachweisen.', impianti_desc: 'Prüfungen und Inbetriebnahme belegen.', cta: 'Mehr erfahren' },
  fr: { title: 'Secteurs & Solutions', subtitle: 'Sélectionnez votre secteur pour découvrir comment GeoTapp peut vous aider.', installatori: 'Installateurs', installatori_desc: 'Électriciens, plombiers, maintenance.', sicurezza: 'Sécurité', sicurezza_desc: 'Agents de sécurité, stewards, événements.', pulizie: 'Nettoyage', pulizie_desc: 'Entreprises de nettoyage, facility management.', elettricisti: 'Électriciens', elettricisti_desc: 'Documentez chaque installation électrique avec GPS et photos.', idraulici: 'Plombiers', idraulici_desc: 'Prouvez chaque intervention plomberie avec des rapports GPS.', termoidraulici_desc: 'Prouvez chaque intervention sur chaudières et chauffage.', edilizia_desc: 'Documentez heures et présences sur le chantier.', manutenzione_desc: 'Prouvez chaque intervention et chaque visite.', impianti_desc: 'Documentez essais et mise en service.', cta: 'En savoir plus' },
  es: { title: 'Tu sector. Tu prueba.', subtitle: 'Cada intervención merece una documentación que mostrar cuando alguien la discute.', installatori: 'Instaladores', installatori_desc: 'Demuestra cada intervención terminada.', sicurezza: 'Seguridad', sicurezza_desc: 'Prueba las presencias y las rondas ante el cliente.', pulizie: 'Limpieza', pulizie_desc: 'Documenta cada servicio realizado.', elettricisti: 'Electricistas', elettricisti_desc: 'Documenta cada instalación eléctrica con GPS y fotos.', idraulici: 'Fontaneros', idraulici_desc: 'Prueba cada intervención de fontanería con informes GPS.', termoidraulici_desc: 'Prueba cada intervención en calderas y calefacción.', edilizia_desc: 'Documenta horas y presencias en obra.', manutenzione_desc: 'Prueba cada aviso y cada visita técnica.', impianti_desc: 'Documenta pruebas y puesta en marcha en un informe sellado.', cta: 'Descubre cómo funciona' },
  pt: { title: 'O seu setor. A sua prova.', subtitle: 'Cada intervenção merece documentação para mostrar quando alguém contesta.', installatori: 'Instaladores', installatori_desc: 'Comprove cada intervenção concluída.', sicurezza: 'Segurança', sicurezza_desc: 'Prove as presenças e as rondas ao cliente.', pulizie: 'Limpeza', pulizie_desc: 'Documente cada serviço efetuado.', elettricisti: 'Eletricistas', elettricisti_desc: 'Documente cada instalação elétrica com GPS e fotos.', idraulici: 'Canalizadores', idraulici_desc: 'Prove cada intervenção de canalização com relatórios GPS.', termoidraulici_desc: 'Prove cada intervenção em caldeiras e aquecimento.', edilizia_desc: 'Documente horas e presenças em obra.', manutenzione_desc: 'Prove cada chamada e cada visita técnica.', impianti_desc: 'Documente ensaios e colocações em serviço num relatório selado.', cta: 'Descubra como funciona' },
  nl: { title: 'Uw sector. Uw bewijs.', subtitle: 'Elke klus verdient documentatie om te tonen wanneer iemand iets betwist.', installatori: 'Installateurs', installatori_desc: 'Toon elke afgeronde klus aan.', sicurezza: 'Beveiliging', sicurezza_desc: 'Bewijs aanwezigheid en rondes bij de klant.', pulizie: 'Schoonmaak', pulizie_desc: 'Documenteer elke uitgevoerde ronde.', elettricisti: 'Elektriciens', elettricisti_desc: 'Documenteer elke elektrische installatie met gps en foto\'s.', idraulici: 'Loodgieters', idraulici_desc: 'Bewijs elke loodgieterswerkzaamheid met werkbonnen met gps.', termoidraulici_desc: 'Bewijs elke klus aan ketels en verwarmingsinstallaties.', edilizia_desc: 'Documenteer uren en aanwezigheid op de bouwplaats.', manutenzione_desc: 'Bewijs elke oproep en elke inspectie.', impianti_desc: 'Documenteer keuringen en inbedrijfstelling in een verzegeld rapport.', cta: 'Zie hoe het werkt' },
  sv: { title: 'Branscher & Lösningar', subtitle: 'Välj din bransch för att se hur GeoTapp kan hjälpa dig.', installatori: 'Installatörer', installatori_desc: 'Elektriker, rörmokare, underhåll.', sicurezza: 'Säkerhet', sicurezza_desc: 'Vakter, stewards, evenemang.', pulizie: 'Städning', pulizie_desc: 'Städföretag, facility management.', elettricisti: 'Elektriker', elettricisti_desc: 'Dokumentera varje elinstallation med GPS och foton.', idraulici: 'Rörmokare', idraulici_desc: 'Bevisa varje VVS-jobb med GPS-arbetsrapporter.', termoidraulici_desc: 'Bevisa varje jobb på pannor och värmesystem.', edilizia_desc: 'Dokumentera timmar och närvaro på byggarbetsplatsen.', manutenzione_desc: 'Bevisa varje utryckning och varje besök.', impianti_desc: 'Dokumentera provning och driftsättning.', cta: 'Läs mer' },
  da: { title: 'Din branche. Din dokumentation.', subtitle: 'Hver opgave fortjener dokumentation, du kan vise, når nogen bestrider den.', installatori: 'Installatører', installatori_desc: 'Dokumentér hver afsluttet opgave.', sicurezza: 'Sikkerhed', sicurezza_desc: 'Dokumentér tilstedeværelse og kontrolrunder over for kunden.', pulizie: 'Rengøring', pulizie_desc: 'Dokumentér hver udført ydelse.', elettricisti: 'Elektrikere', elettricisti_desc: 'Dokumentér hver elinstallation med GPS og fotos.', idraulici: 'VVS-installatører', idraulici_desc: 'Dokumentér hver VVS-opgave med arbejdsrapporter med GPS.', termoidraulici_desc: 'Dokumentér hver opgave på kedler og varmeanlæg.', edilizia_desc: 'Dokumentér timer og tilstedeværelse på byggepladsen.', manutenzione_desc: 'Dokumentér hvert udkald og hvert servicebesøg.', impianti_desc: 'Dokumentér afprøvning og idriftsættelse i en forseglet rapport.', cta: 'Se, hvordan det virker' },
  nb: { title: 'Din bransje. Din dokumentasjon.', subtitle: 'Hvert oppdrag fortjener dokumentasjon du kan vise når noen bestrider det.', installatori: 'Installatører', installatori_desc: 'Dokumenter hvert avsluttede oppdrag.', sicurezza: 'Sikkerhet', sicurezza_desc: 'Dokumenter tilstedeværelse og kontrollrunder overfor kunden.', pulizie: 'Renhold', pulizie_desc: 'Dokumenter hver utførte tjeneste.', elettricisti: 'Elektrikere', elettricisti_desc: 'Dokumenter hver el-installasjon med GPS og bilder.', idraulici: 'Rørleggere', idraulici_desc: 'Dokumenter hvert rørleggeroppdrag med arbeidsrapporter med GPS.', termoidraulici_desc: 'Dokumenter hvert oppdrag på kjeler og varmeanlegg.', edilizia_desc: 'Dokumenter timer og oppmøte på byggeplassen.', manutenzione_desc: 'Dokumenter hver utrykning og hvert servicebesøk.', impianti_desc: 'Dokumenter testing og idriftsettelse i en forseglet rapport.', cta: 'Se hvordan det fungerer' },
  el: { title: 'Ο κλάδος σου. Η τεκμηρίωσή σου.', subtitle: 'Κάθε εργασία αξίζει μια απόδειξη που θα δείξεις όταν κάποιος την αμφισβητήσει.', installatori: 'Εγκαταστάτες', installatori_desc: 'Απόδειξε κάθε ολοκληρωμένη εργασία.', sicurezza: 'Ασφάλεια', sicurezza_desc: 'Απόδειξε στον πελάτη παρουσίες και περιπολίες.', pulizie: 'Καθαρισμός', pulizie_desc: 'Τεκμηρίωσε κάθε πέρασμα που έγινε.', elettricisti: 'Ηλεκτρολόγοι', elettricisti_desc: 'Τεκμηρίωσε κάθε ηλεκτρική εγκατάσταση με GPS και φωτογραφίες.', idraulici: 'Υδραυλικοί', idraulici_desc: 'Απόδειξε κάθε υδραυλική εργασία με αναφορές εργασιών με GPS.', termoidraulici_desc: 'Απόδειξε κάθε εργασία σε λέβητες και συστήματα θέρμανσης.', edilizia_desc: 'Τεκμηρίωσε ώρες και παρουσίες στο εργοτάξιο.', manutenzione_desc: 'Απόδειξε κάθε κλήση και κάθε επιτόπια επίσκεψη.', impianti_desc: 'Τεκμηρίωσε δοκιμές και θέσεις σε λειτουργία σε μια σφραγισμένη αναφορά.', cta: 'Δες πώς λειτουργεί' },
  ru: { title: 'Отрасли и решения', subtitle: 'Выберите свою отрасль, чтобы узнать, как GeoTapp может вам помочь.', installatori: 'Монтажники', installatori_desc: 'Электромонтажники, сантехники, обслуживание.', sicurezza: 'Охрана', sicurezza_desc: 'Охранники, стюарды, мероприятия.', pulizie: 'Клининг', pulizie_desc: 'Клининговые компании, управление объектами.', elettricisti: 'Электрики', elettricisti_desc: 'Документируйте каждый электромонтаж с GPS и фото.', idraulici: 'Сантехники', idraulici_desc: 'Доказывайте каждую сантехническую работу с GPS-отчётами.', termoidraulici_desc: 'Доказывайте каждую работу по котлам и отоплению.', edilizia_desc: 'Документируйте часы и присутствие на стройплощадке.', manutenzione_desc: 'Доказывайте каждый вызов и каждый выезд.', impianti_desc: 'Подтверждайте испытания и пусконаладку.', cta: 'Подробнее' },
};

// Stesse foto della griglia settori della home (HomeClient.tsx SETTORI_IMGS):
// solo bg1/bg2/bg3 disponibili, riusate con object-position diversa per varietà.
// Foto e punto di fuoco delle otto schede, come nel prototipo v8 (public/v8/shared/img).
const CARD_IMG: Record<string, { img: string; pos: string }> = {
  installatori: { img: '/v8/shared/img/11-furgone-mattino.webp', pos: '80% 50%' },
  sicurezza: { img: '/v8/shared/img/05-vigilanza-evento.webp', pos: '42% 50%' },
  pulizie: { img: '/v8/shared/img/03-pulizie-scale.webp', pos: '70% 50%' },
  elettricisti: { img: '/v8/shared/img/09-elettricista-quadro.webp', pos: '69% 50%' },
  idraulici: { img: '/v8/shared/img/01-idraulico-lavello.webp', pos: '50% 50%' },
  termoidraulici: { img: '/v8/shared/img/02-caldaia-balcone.webp', pos: '69% 50%' },
  edilizia: { img: '/v8/shared/img/04-cantiere-ferri.webp', pos: '62% 50%' },
  manutenzione: { img: '/v8/shared/img/13-manutenzione.webp', pos: '50% 50%' },
};

// Divide un titolo reale "Frase uno. Frase due." nelle due righe dell'h1
// (seconda riga in corsivo). Se il titolo non ha questa forma resta su una riga sola.
function splitTitle(title: string): [string, string | null] {
  const idx = title.indexOf('. ');
  if (idx === -1 || idx === title.length - 2) return [title, null];
  return [title.slice(0, idx + 1), title.slice(idx + 2)];
}

export default function SettoriPage({ locale }: Props) {
  const l = locale ?? DEFAULT_LOCALE;
  const copy = HUB_COPY[l] ?? HUB_COPY['en'];
  const dict = getDictionary(l) as any;
  const sectorsLabel: string = dict?.navbar?.sectors?.label ?? 'Settori';
  const sectorNames: Record<string, string> = dict?.navbar?.sectors ?? {};
  const [h1a, h1b] = splitTitle(copy.title);
  const ui = pcUi(l);

  const cards = [
    { slug: 'installatori', label: copy.installatori, desc: copy.installatori_desc },
    { slug: 'sicurezza', label: copy.sicurezza, desc: copy.sicurezza_desc },
    { slug: 'pulizie', label: copy.pulizie, desc: copy.pulizie_desc },
    { slug: 'elettricisti', label: copy.elettricisti, desc: copy.elettricisti_desc },
    { slug: 'idraulici', label: copy.idraulici, desc: copy.idraulici_desc },
    { slug: 'termoidraulici', label: sectorNames.termoidraulici, desc: copy.termoidraulici_desc },
    { slug: 'edilizia', label: sectorNames.edilizia, desc: copy.edilizia_desc },
    { slug: 'manutenzione', label: sectorNames.manutenzione, desc: copy.manutenzione_desc },
  ];

  return (
    <>
      <V8Css href="pagine-confronti.css" />
      <section className="pc-top" data-hero="">
        <div className="wrap">
          <nav className="pc-crumb" aria-label={ui.crumbAria}>
            <Link href={localizePath('/', l)}>Home</Link><i>/</i><span aria-current="page">{sectorsLabel}</span>
          </nav>
          <PcFolioTop locale={l} section={sectorsLabel} page={1} />
          <div className="pc-mast">
            <p className="kicker pc-badge hero__fade">{sectorsLabel}</p>
            <h1 className="pc-h1" aria-label={copy.title}>
              <span className="mask"><span className="ln">{h1a}</span></span>
              {h1b && <> <span className="mask"><span className="ln"><em>{h1b}</em></span></span></>}
            </h1>
            <div className="pc-lede hero__fade"><p>{copy.subtitle}</p></div>
          </div>
        </div>
      </section>

      <section className="sec pc-sec">
        <div className="wrap">
          <PcFolio locale={l} section={sectorsLabel} page={2} />
          <div className="pc-scs">
            {cards.map((c, i) => {
              const img = CARD_IMG[c.slug] ?? CARD_IMG.installatori;
              return (
                <Link key={c.slug} className={`pc-sc pc-sc--${i + 1}`} data-rv="" href={localizePath(`/settori/${c.slug}`, l)}>
                  <div className="ph pc-sc__ph">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.img} {...srcsetV8(img.img)} sizes="(max-width:900px) 100vw, 50vw" alt={c.label} width={1920} height={1080} loading="lazy" style={{ objectPosition: img.pos }} />
                  </div>
                  <span className="pc-card__n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{c.label}</h3>
                  <p>{c.desc}</p>
                  <span className="pc-card__go">{copy.cta}{' '}
                    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 16 16"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <V8PressBar locale={l} />

      <RegionalNote block={isRegionLocale(l) ? regionalPageBlock('sector-index', l) : null} />
      <PcNastro locale={l} />
      <V8Js src="pagine-confronti.js" />
    </>
  );
}
