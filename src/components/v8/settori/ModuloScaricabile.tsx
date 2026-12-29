/**
 * Modulo di intervento in Word da scaricare, uno per mestiere e lingua
 * (public/downloads/moduli/<lingua>/<mestiere>.docx). Il sottotitolo riprende la
 * ricerca che porta alla pagina; dove non ce n'e' uno specifico si usa quello di lingua.
 */
import type { AppLocale } from '@/lib/i18n/config';
import type { SettoreSlug } from '@/content/settori/types';
import TITOLI from '@/content/settori/moduli-titoli.json';

const COPY: Record<string, [string, string, string]> = {
  it: ['Il rapportino di intervento da scaricare', 'Un modulo in Word con orari, lista di controllo, materiali e firme. Gratis, senza lasciare l’email.', 'Scarica il modulo'],
  en: ['Free job sheet to download', 'A Word form with times, checklist, materials and signatures. Free, no email needed.', 'Download the form'],
  de: ['Arbeitsnachweis zum Herunterladen', 'Eine Word-Vorlage mit Zeiten, Checkliste, Material und Unterschriften. Kostenlos, ohne E-Mail.', 'Vorlage herunterladen'],
  fr: ['La fiche d’intervention à télécharger', 'Un modèle Word avec horaires, liste de contrôle, matériel et signatures. Gratuit, sans laisser ton e-mail.', 'Télécharger la fiche'],
  es: ['Parte de trabajo para descargar', 'Una plantilla en Word con horarios, lista de comprobación, materiales y firmas. Gratis y sin dejar tu correo.', 'Descargar la plantilla'],
  pt: ['Folha de obra para descarregar', 'Um modelo em Word com horários, lista de verificação, materiais e assinaturas. Grátis, sem deixar o email.', 'Descarregar o modelo'],
  nl: ['Werkbon om te downloaden', 'Een Word-formulier met tijden, checklist, materiaal en handtekeningen. Gratis, zonder e-mailadres.', 'Download het formulier'],
  sv: ['Arbetsorder att ladda ner', 'En Word-mall med tider, checklista, material och underskrifter. Gratis, utan att lämna e-post.', 'Ladda ner mallen'],
  nb: ['Arbeidsseddel til nedlasting', 'En Word-mal med tider, sjekkliste, materiell og signaturer. Gratis, uten å oppgi e-post.', 'Last ned malen'],
  da: ['Arbejdsseddel til download', 'En Word-skabelon med tider, tjekliste, materialer og underskrifter. Gratis og uden e-mail.', 'Hent skabelonen'],
  el: ['Δελτίο εργασίας για λήψη', 'Έντυπο Word με ώρες, λίστα ελέγχου, υλικά και υπογραφές. Δωρεάν, χωρίς email.', 'Κατέβασε το έντυπο'],
};

export default function ModuloScaricabile({ locale, settore }: { locale: AppLocale; settore: SettoreSlug }) {
  const base = locale.split('-')[0];
  const copy = COPY[base];
  if (!copy) return null;
  const file = settore === 'idraulici' || settore === 'termoidraulici' ? 'idraulici-termoidraulici' : settore;
  const titolo = (TITOLI as Record<string, string>)[`${locale}/${settore}`] ?? copy[0];
  return (
    <section className="sec stx-b" id="modulo" style={{ borderTop: '1px solid rgba(25,23,20,.14)' }}>
      <div className="wrap">
        <h2 className="h2">{titolo}</h2>
        <p className="stx-sub">{copy[1]}</p>
        <p><a className="btn btn--terra" href={`/downloads/moduli/${base}/${file}.docx`} download>{copy[2]}</a></p>
      </div>
    </section>
  );
}
