/**
 * Pagina v8 da modello: i segmenti HTML del prototipo (testi della lingua gia'
 * dentro) e, al posto dei segmenti "slot", i componenti React della pagina
 * (moduli, calcolatori, prezzi). Fogli e script della pagina con V8Css/V8Js.
 */
import type { ReactNode } from 'react';
import type { AppLocale } from '@/lib/i18n/config';
import { localizePath } from '@/lib/i18n/locale-routing';
import { renderV8Html, v8Route, type V8Model } from '@/lib/v8/render';
import V8Closing from './V8Closing';
import { V8Css, V8Js } from './V8Js';

export default function V8Page({ model, locale, vars, slots = {}, css = [], js = [] }: {
  model: V8Model; locale: AppLocale; vars?: Record<string, string>; slots?: Record<string, ReactNode>; css?: string[]; js?: string[];
}) {
  const allCss = [...model.css, ...css].map((c) => c.split('?')[0]);
  const allJs = [...model.js, ...js].map((c) => c.split('?')[0]);
  return (
    <>
      {allCss.map((c) => <V8Css key={c} href={c} />)}
      {model.segments.map((s, i) =>
        'slot' in s
          ? <div key={i} className="v8-slot" style={{ display: 'contents' }}>{slots[s.slot] ?? null}</div>
          : <div key={i} className="v8-seg" style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: renderV8Html(s.html, model, locale, vars) }} />,
      )}
      {model.closing ? (
        <V8Closing
          title={<span dangerouslySetInnerHTML={{ __html: renderV8Html(`{{t:${model.closing.title}}}`, model, locale, vars) }} />}
          text={<span dangerouslySetInnerHTML={{ __html: renderV8Html(`{{t:${model.closing.text}}}`, model, locale, vars) }} />}
          cta={renderV8Html(`{{t:${model.closing.cta}}}`, model, locale, vars)}
          href={localizePath(v8Route(model.closing.href) ?? '/trial', locale)}
        />
      ) : null}
      {allJs.map((j) => <V8Js key={j} src={j} />)}
    </>
  );
}
