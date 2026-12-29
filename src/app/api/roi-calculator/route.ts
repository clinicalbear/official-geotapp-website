import { NextRequest, NextResponse } from 'next/server';
import { calcRoi } from '@/lib/roi';
import { rateLimitOk, clientIp } from '@/lib/rate-limit';

interface RoiPayload {
  settore: string;
  operatori: number;
  siti: number;
  ore_admin: number;
  contestazioni: number;
  costo_orario: number;
  nome: string;
  email: string;
  telefono?: string;
  locale: string;
  subscribe_newsletter?: boolean;
  /** Origine del lead: 'mini' = mini-calcolatore homepage, undefined = form completo. */
  source?: string;
  /** Honeypot anti-spam: se valorizzato, la richiesta è un bot e viene scartata silenziosamente. */
  hp?: string;
}

const ML_API = 'https://connect.mailerlite.com/api';

// Stesso mapping di /api/newsletter/route.ts
const SECTOR_GROUPS: Record<string, string> = {
  general:      '183189041386096435',
  installatori: '183189285297457050',
  pulizie:      '183189285492491623',
  sicurezza:    '183189285702206473',
  altro:        '183189360410101627',
};
const SECTOR_GROUP_MAP: Record<string, string> = {
  elettricisti:   'installatori',
  idraulici:      'installatori',
  termoidraulici: 'installatori',
  edilizia:       'altro',
  impianti:       'installatori',
  manutenzione:   'altro',
};
const LANG_GROUPS: Record<string, string> = {
  it: '183189741229836143', en: '183189741372441733', de: '183189741577963038',
  fr: '183189741714278118', es: '183189741873661863', pt: '183189742031996078',
  nl: '183189742179845410', ru: '183189742345520573', da: '183189742514341407',
  sv: '183189742669530726', nb: '183189742813185694',
};

// Mappa lingua primaria → country code "naturale" della lingua. Usato
// quando il locale non ha suffix regionale esplicito (es. 'it' → 'IT',
// 'fr' → 'FR'). I locale regionali (en-ie, en-us, ...) usano direttamente
// il suffix. Per 'en' generico ritorniamo '' (multiplo, no default).
const LANG_TO_DEFAULT_COUNTRY: Record<string, string> = {
  it: 'IT', de: 'DE', fr: 'FR', es: 'ES', pt: 'PT', nl: 'NL',
  da: 'DK', sv: 'SE', nb: 'NO', el: 'GR', ru: 'RU',
};

function deriveCountry(locale: string): string {
  const norm = locale.toLowerCase().trim();
  if (norm.includes('-')) {
    return norm.split('-')[1].toUpperCase();
  }
  return LANG_TO_DEFAULT_COUNTRY[norm] ?? '';
}

/**
 * Notifica il CRM del nuovo lead ROI. Sostituisce MailerLite per
 * la sequenza drip "roi-calculator", il CRM ha drip engine nativo
 * con templates multilingua hardcoded (vedi geotapp-crm/src/lib/
 * drip-templates.ts).
 */
async function notifyCrmLead(
  email: string,
  name: string,
  sector: string,
  locale: string,
  telefono: string,
  roi: { savings: number; payback: number; roiPct: number; operatori: number },
  source: string,
  newsletterConsent: boolean,
): Promise<void> {
  const crmUrl = process.env.CRM_LEAD_ENDPOINT;
  const secret = process.env.CRM_SYNC_SECRET;
  if (!crmUrl || !secret) {
    console.warn('[roi-calculator] CRM_LEAD_ENDPOINT / CRM_SYNC_SECRET missing, skip CRM notify');
    return;
  }
  try {
    const res = await fetch(crmUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sync-secret': secret },
      body: JSON.stringify({
        email,
        name,
        sector,
        locale,
        telefono,
        roi_savings_eur: roi.savings,
        roi_payback_months: roi.payback,
        roi_pct: roi.roiPct,
        operatori: roi.operatori,
        source,
        newsletter_consent: newsletterConsent,
      }),
    });
    if (!res.ok) {
      const t = await res.text().catch(() => '');
      console.error('[roi-calculator] CRM notify failed:', res.status, t.slice(0, 200));
    }
  } catch (err) {
    console.error('[roi-calculator] CRM call error:', err);
  }
}

// Legacy MailerLite subscribe (mantenuta per backward-compat con altri
// lead magnet, fac-simile GDPR continua a usare MailerLite). NON usata
// più per ROI calculator dal 26/05/2026.
async function subscribeToNewsletterLegacy(
  email: string,
  sector: string,
  locale: string,
  fields: Record<string, string | number>,
): Promise<void> {
  const apiKey = process.env.MAILERLITE_API_KEY;
  if (!apiKey) {
    console.warn('[roi-calculator] MAILERLITE_API_KEY missing, skip subscribe');
    return;
  }
  const groupIds = [SECTOR_GROUPS.general];
  if (sector) {
    const groupKey = SECTOR_GROUPS[sector] ? sector : (SECTOR_GROUP_MAP[sector] ?? 'altro');
    groupIds.push(SECTOR_GROUPS[groupKey]);
  }
  const lcase = locale.toLowerCase().split('-')[0]; // en-ie → en
  if (LANG_GROUPS[lcase]) groupIds.push(LANG_GROUPS[lcase]);

  const country = deriveCountry(locale);
  try {
    const res = await fetch(`${ML_API}/subscribers`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        fields: {
          sector,
          language: locale,
          country,
          // Field generico (riusabile per futuri lead magnet)
          lead_magnet: 'roi-calculator',
          // Field dedicato per il trigger MailerLite automation. Vedi
          // automation "lead_magnet_ROI" creata 26/05/2026 da Mike.
          lead_magnet_ROI: 'true',
          ...fields,
        },
        groups: groupIds,
        status: 'active',
      }),
    });
    if (!res.ok && res.status !== 409) {
      const err = await res.json().catch(() => ({}));
      console.error('[roi-calculator] MailerLite subscribe failed:', res.status, err);
    }
  } catch (err) {
    console.error('[roi-calculator] MailerLite call error:', err);
  }
}

// Settori ammessi dal form (RoiMini + form completo). Valori fuori lista
// (payload manipolati) collassano su 'altro' per non sporcare CRM ed email.
const VALID_SECTORS = new Set([
  'pulizie', 'sicurezza', 'installatori', 'impianti', 'edilizia',
  'manutenzione', 'elettricisti', 'idraulici', 'termoidraulici', 'altro',
]);

export async function POST(req: NextRequest) {
  if (!rateLimitOk(`roi:${clientIp(req)}`, 5, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let body: RoiPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Honeypot anti-spam: campo invisibile riempito solo dai bot. Se valorizzato,
  // rispondiamo 200 ok senza inviare email né notificare il CRM (drop silenzioso,
  // così il bot non capisce di essere stato filtrato). Deterministico, zero API.
  if (typeof body.hp === 'string' && body.hp.trim() !== '') {
    return NextResponse.json({ ok: true });
  }

  const { operatori, siti, ore_admin, contestazioni, costo_orario, email } = body;
  // Solo l'email è obbligatoria: il mini-calcolatore (source: 'mini') invia
  // nome vuoto e nessun settore esplicito. Default settore a 'altro' e nome a ''
  // per non rompere il flusso del form completo (che continua a inviarli).
  const settore = VALID_SECTORS.has(body.settore) ? body.settore : 'altro';
  // Il mini calcolatore non chiede il nome: senza un ripiego l'email uscirebbe
  // con l'oggetto ", i tuoi numeri".
  const nome = String(body.nome || email?.split('@')[0] || '').slice(0, 120);
  // Origine del lead per distinguere homepage mini-calcolatore ('mini') dal form
  // completo ('full'). Plumbato in email + notifica CRM.
  const source = body.source || 'full';

  if (!email) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
  }
  if (typeof operatori !== 'number' || operatori < 1) {
    return NextResponse.json({ error: 'operatori must be >= 1' }, { status: 400 });
  }
  if ([siti, ore_admin, contestazioni, costo_orario].some(v => typeof v !== 'number' || v < 0)) {
    return NextResponse.json({ error: 'Invalid numeric fields' }, { status: 400 });
  }

  const roi = calcRoi(body);

  // Notifica il CRM del nuovo lead ROI - SEMPRE, anche senza consenso
  // newsletter. Il CRM manda l'avviso email all'admin (SMTP funziona sul
  // VPS, NON nel Worker Cloudflare: nodemailer qui falliva in silenzio) e,
  // solo se newsletter_consent=true, crea NewsletterSubscriber +
  // DripSubscription "roi-calculator" (step 0, send al prossimo cron tick).
  // Se il CRM non risponde, l'utente vede comunque il ROI.
  await notifyCrmLead(
    email,
    nome,
    settore,
    body.locale ?? '',
    body.telefono ?? '',
    {
      savings: Math.round(roi.risparmio_totale),
      payback: roi.payback_mesi,
      roiPct: roi.roi_pct,
      operatori,
    },
    source,
    body.subscribe_newsletter === true,
  );

  return NextResponse.json({ ok: true, roi });
}
