/**
 * Striscia "Citati su / Presente su" della v8 (la stessa dei modelli): si legge dal modello
 * di Flow, che e' l'unica fonte dell'elenco delle testate. Alt e label arrivano dal modello
 * nella lingua della pagina (con il ripiego dei modelli).
 */
import flowModel from '@/content/v8/flow.json';
import { renderV8Html, type V8Model } from '@/lib/v8/render';
import type { AppLocale } from '@/lib/i18n/config';

const MODEL = flowModel as V8Model;
const PRESS_HTML = (() => {
  const all = MODEL.segments.map((s) => ('html' in s ? s.html : '')).join('');
  const m = all.match(/<section aria-label="[^"]*" class="press">[\s\S]*?<\/section>/);
  return m ? m[0] : '';
})();

export default function V8PressStrip({ locale }: { locale: AppLocale }) {
  if (!PRESS_HTML) return null;
  return <div className="v8-seg" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: renderV8Html(PRESS_HTML, MODEL, locale) }} />;
}
