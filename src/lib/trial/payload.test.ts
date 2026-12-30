import { describe, it, expect } from 'vitest';
import { buildTrialPayload, destinazioneDopoIscrizione, leggiOrigine, passwordValida, TRIAL_DEFAULTS, SETTORI, isSettore } from './payload';
import fs from 'node:fs';
import path from 'node:path';

describe('leggiOrigine (da dove arriva chi apre il trial)', () => {
  it('prende CTA, UTM e pagina di provenienza', () => {
    expect(
      leggiOrigine(
        '?utm_source=medium&utm_medium=articolo&utm_campaign=serco',
        'https://medium.com/@hellogeotapp/what-the-serco?x=1',
        'blog_inline',
      ),
    ).toEqual({
      cta: 'blog_inline',
      utm_source: 'medium',
      utm_medium: 'articolo',
      utm_campaign: 'serco',
      ref: 'medium.com/@hellogeotapp/what-the-serco',
    });
  });

  it('della pagina di provenienza non tiene la query: puo\' contenere dati personali', () => {
    const o = leggiOrigine('', 'https://example.com/pagina?email=mario@rossi.it&token=abc#x');
    expect(o).toEqual({ ref: 'example.com/pagina' });
  });

  it('ingresso diretto: nessuna origine', () => {
    expect(leggiOrigine('', '', null)).toBeUndefined();
  });

  it('taglia i valori troppo lunghi e ignora un referrer non valido', () => {
    const o = leggiOrigine(`?utm_source=${'x'.repeat(500)}`, 'non-un-url');
    expect(o?.utm_source?.length).toBe(100);
    expect(o?.ref).toBeUndefined();
  });

  it('entra nel payload solo se c\'e\'', () => {
    expect(buildTrialPayload('a@b.com', 'it').origine).toBeUndefined();
    expect(buildTrialPayload('a@b.com', 'it', undefined, '', { cta: 'home' }).origine).toEqual({ cta: 'home' });
  });
});

describe('buildTrialPayload (form a sola email → accesso pieno)', () => {
  it('da sola email produce i default ad accesso pieno (Business, Flow illimitato, cap TT alto)', () => {
    const p = buildTrialPayload('  Mario@Rossi.it ', 'it');
    expect(p.email).toBe('Mario@Rossi.it'); // trim, niente lowercase (lo fa il backend)
    expect(p.plan).toBe('BUSINESS');
    expect(p.businessUsers).toBe(9999); // utenti Flow "illimitati" nel trial
    expect(p.timetrackerSeats).toBe(50); // cap alto anti-abuso, "illimitato" per ogni PMI
    expect(p.language).toBe('it');
  });

  it('porta la lingua rilevata', () => {
    expect(buildTrialPayload('a@b.com', 'de').language).toBe('de');
  });

  it('espone le costanti di default', () => {
    expect(TRIAL_DEFAULTS.plan).toBe('BUSINESS');
    expect(TRIAL_DEFAULTS.timetrackerSeats).toBe(50);
    expect(TRIAL_DEFAULTS.businessUsers).toBe(9999);
  });
});

describe('settore del trial', () => {
  it('entra nel payload quando c\'e\', non quando manca', () => {
    expect(buildTrialPayload('a@b.com', 'it', undefined, '', undefined, 'security').sector).toBe('security');
    expect('sector' in buildTrialPayload('a@b.com', 'it')).toBe(false);
    expect('sector' in buildTrialPayload('a@b.com', 'it', undefined, '', undefined, '')).toBe(false);
  });

  it('i nove id sono quelli del catalogo', () => {
    expect([...SETTORI]).toEqual(['security', 'cleaning', 'construction', 'electricians', 'plumbing', 'installers', 'maintenance', 'logistics', 'other']);
    expect(isSettore('plumbing')).toBe(true);
    expect(isSettore('idraulici')).toBe(false);
  });

  it('ogni lingua ha tutti e nove i testi del settore', () => {
    const dir = path.join(__dirname, '..', '..', 'dictionaries');
    for (const f of fs.readdirSync(dir).filter((x) => /^[a-z]{2}\.json$/.test(x))) {
      const t = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).trial;
      expect(Object.keys(t.form_sectors).sort(), f).toEqual([...SETTORI].sort());
      for (const k of ['form_field_sector', 'form_field_sector_hint', 'error_sector_required']) expect(t[k], `${f} ${k}`).toBeTruthy();
    }
  });
});

describe('password scelta nel modulo e ingresso immediato', () => {
  it('manda la password senza spazi ai bordi; assente se non c\'e\'', () => {
    expect(buildTrialPayload('a@b.com', 'it', undefined, '', undefined, 'other', ' Cantiere-2026 ').password).toBe('Cantiere-2026');
    expect('password' in buildTrialPayload('a@b.com', 'it')).toBe(false);
  });

  it('otto caratteri veri, gli spazi ai bordi non contano', () => {
    expect(passwordValida('12345678')).toBe(true);
    expect(passwordValida(' 123456 ')).toBe(false);
  });

  it('con il codice va dritto in Flow, senza password nell\'indirizzo', () => {
    expect(destinazioneDopoIscrizione({ success: true, passwordScelta: true, entryCode: 'abc123' }))
      .toBe('https://flow.geotapp.com/#/entra?codice=abc123');
  });

  it('password accettata ma niente codice: pagina di accesso', () => {
    expect(destinazioneDopoIscrizione({ success: true, passwordScelta: true })).toBe('https://flow.geotapp.com/#/login');
  });

  it('account gia\' esistente o CRM vecchio: si resta qui a guardare la posta', () => {
    expect(destinazioneDopoIscrizione({ success: true, linkedExisting: true })).toBeNull();
    expect(destinazioneDopoIscrizione(null)).toBeNull();
  });

  it('ogni lingua ha i testi della password', () => {
    const dir = path.join(__dirname, '../../dictionaries');
    for (const l of ['it', 'en', 'de', 'nl', 'fr', 'es', 'pt', 'da', 'sv', 'nb', 'el', 'ru']) {
      const t = JSON.parse(fs.readFileSync(path.join(dir, `${l}.json`), 'utf8')).trial;
      for (const k of ['form_password', 'form_password_hint', 'form_password_show', 'form_password_hide', 'error_weak_password', 'form_entering']) {
        expect(t[k], `${l}.${k}`).toBeTruthy();
      }
    }
  });
});
