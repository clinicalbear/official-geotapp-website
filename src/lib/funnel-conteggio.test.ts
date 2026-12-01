import { describe, expect, it } from 'vitest';
import { chiaveFunnel, etichettaFunnel, eventoFunnel, pulisci } from './funnel-conteggio';

describe('contatore imbuto trial', () => {
  it('conta solo gli eventi dell imbuto', () => {
    expect(eventoFunnel('trial_form_success')).toBe(true);
    expect(eventoFunnel('trial_click')).toBe(true);
    expect(eventoFunnel('trial_scroll')).toBe(false);
    expect(eventoFunnel('scroll_depth')).toBe(false);
  });

  it('per gli errori usa il codice, per il resto il CTA', () => {
    expect(etichettaFunnel('trial_form_error', { error: 'captcha_failed', cta_source: 'navbar' })).toBe('captcha_failed');
    expect(etichettaFunnel('trial_page_view', { cta_source: 'Navbar' })).toBe('navbar');
    expect(etichettaFunnel('trial_page_view')).toBe('');
  });

  it('niente due punti o testo strano nella chiave', () => {
    expect(pulisci('a:b c/d', 40)).toBe('abcd');
    expect(pulisci(42, 40)).toBe('');
    const k = chiaveFunnel('2026-12-01', 'it', 'EN-GB', 'trial_click', '', 'u-1');
    expect(k).toBe('f:2026-12-01:IT:en-gb:trial_click:-:u-1');
    expect(chiaveFunnel('2026-12-01', '', '', 'trial_page_view', 'home', 'u').split(':')).toHaveLength(7);
  });
});
