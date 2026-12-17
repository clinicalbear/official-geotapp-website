import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SUPPORTED_LOCALES, type AppLocale } from '@/lib/i18n/config';
import type { V8Model } from '@/lib/v8/render';
import { renderV8Html } from '@/lib/v8/render';
import { conTestata } from '@/components/v8/settori/SettoreV8Page';
import { getPulizieContent } from './pulizie';
import { getInstallatoriContent } from './installatori';
import { getSicurezzaContent } from './sicurezza';
import { getElettricistiContent } from './elettricisti';
import { getIdrauliciContent } from './idraulici';
import { getTermoidrauliciContent } from './termoidraulici';
import { getEdiliziaContent } from './edilizia';
import { getManutenzioneContent } from './manutenzione';

const S = { pulizie: getPulizieContent, installatori: getInstallatoriContent, sicurezza: getSicurezzaContent, elettricisti: getElettricistiContent, idraulici: getIdrauliciContent, termoidraulici: getTermoidrauliciContent, edilizia: getEdiliziaContent, manutenzione: getManutenzioneContent } as const;
const pulito = (h: string) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();

describe('testata delle pagine di settore', () => {
  const lingue = (SUPPORTED_LOCALES as readonly string[]).filter((l) => l !== 'ru') as AppLocale[];
  for (const l of lingue) {
    it(`${l}: un H1 col mestiere, diverso per settore, e il sottotitolo in pagina`, async () => {
      const visti = new Set<string>();
      for (const [s, get] of Object.entries(S)) {
        const c = await get(l);
        const model = JSON.parse(readFileSync(`src/content/v8/settori-${s}.json`, 'utf8')) as V8Model;
        const { model: m, lead } = conTestata(model, c, l, s as keyof typeof S);
        const html = renderV8Html((m.segments[0] as { html: string }).html, m, l);
        const h1 = html.match(/<h1[\s\S]*?<\/h1>/g) ?? [];
        expect(h1, `${s}/${l}`).toHaveLength(1);
        const t = pulito(h1[0] ?? '');
        expect(t.length, t).toBeGreaterThan(18);
        expect(t.length, t).toBeLessThanOrEqual(92);
        expect(t).not.toMatch(/GeoTapp|\||\{\{/);
        expect(visti.has(t), `doppione ${t}`).toBe(false);
        visti.add(t);
        expect(pulito(html)).toContain(c.hero.subtitle.slice(0, 40));
        expect(lead.length, `${s}/${l} lead`).toBeGreaterThan(40);
        expect(html).toMatch(/<p class="hero__story hero__fade">[^<{]{15,}/);
      }
    });
  }
});
