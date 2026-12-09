'use client';

import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import { buildRighe, type CdContenuto } from '@/lib/risorse/conservazione-dati-rh';

interface Props {
  locale: string;
  contenuto: CdContenuto;
  paesi: { id: string; nome: string }[];
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function ConservazioneClient({ locale, contenuto, paesi }: Props) {
  const c = contenuto;
  const [azienda, setAzienda] = useState('');
  const [paeseId, setPaeseId] = useState(paesi[0]?.id ?? '');
  const [logo, setLogo] = useState<string | null>(null);
  const [selezione, setSelezione] = useState<Record<string, boolean>>(
    Object.fromEntries(c.tipi.map((t) => [t.id, true])),
  );
  const [err, setErr] = useState(false);

  function toggle(id: string) {
    setSelezione((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setLogo(typeof r.result === 'string' ? r.result : null);
    r.readAsDataURL(f);
  }

  function genera() {
    const tipiSel = c.tipi.filter((t) => selezione[t.id]).map((t) => t.id);
    if (tipiSel.length === 0) {
      setErr(true);
      return;
    }
    setErr(false);
    const paese = paesi.find((p) => p.id === paeseId);
    const righe = buildRighe(c, tipiSel, paeseId, paese?.nome);
    trackEvent('conservazione_dati_rh', { locale, paese: paeseId, tipi: tipiSel.length });

    const righeHtml = righe
      .map(
        (r) =>
          `<tr><td class="tipo">${esc(r.nome)}</td><td class="dur">${esc(r.durata)}</td><td class="nota">${esc(r.nota)}</td></tr>`,
      )
      .join('');
    const logoHtml = logo ? `<img class="logo" src="${logo}" alt="logo"/>` : '';
    const titolo = azienda.trim() ? `${c.docTitolo} — ${azienda.trim()}` : c.docTitolo;
    const today = new Date().toLocaleDateString(locale);

    const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8">
<title>${esc(titolo)}</title>
<style>
  @page { size: A4; margin: 20mm 18mm; }
  * { box-sizing: border-box; }
  body { font-family: Georgia, 'Times New Roman', serif; color: #101828; line-height: 1.5; font-size: 11pt; margin: 0; }
  .head { display: flex; align-items: center; gap: 16px; border-bottom: 2px solid #22B573; padding-bottom: 14px; margin-bottom: 20px; }
  .logo { max-height: 60px; max-width: 190px; object-fit: contain; }
  h1 { font-size: 16pt; margin: 0; color: #0b1736; }
  .paese { color: #475569; font-size: 10pt; margin: 0 0 14px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid #f7f9fc; }
  th { background: #f2f4f7; font-size: 9.5pt; text-transform: uppercase; letter-spacing: .03em; color: #475569; }
  td.tipo { font-weight: bold; width: 28%; }
  td.dur { width: 30%; }
  td.nota { color: #475569; }
  .disc { margin-top: 18px; font-size: 9.5pt; color: #64748b; background: #f7f9fc; border-left: 3px solid #d0d5dd; padding: 8px 12px; }
  .foot { margin-top: 24px; padding-top: 12px; border-top: 1px solid #f7f9fc; font-size: 9pt; color: #94a3b8; }
</style></head><body onload="window.print()">
  <div class="head">${logoHtml}<h1>${esc(c.docTitolo)}</h1></div>
  ${paese ? `<p class="paese">${esc(c.paese)}: ${esc(paese.nome)}</p>` : ''}
  <table>
    <thead><tr><th>${esc(c.colTipo)}</th><th>${esc(c.colDurata)}</th><th>${esc(c.colNota)}</th></tr></thead>
    <tbody>${righeHtml}</tbody>
  </table>
  <p class="disc">${esc(c.notaLegale)}</p>
  <p class="foot">${esc(c.docFooter)} · geotapp.com · ${today}</p>
</body></html>`;

    const w = window.open('', '_blank');
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
    }
  }

  return (
    <div>
      <div className="rs-two">
        <div className="rs-fld">
          <label htmlFor="cons-azienda">{c.azienda}</label>
          <input
            id="cons-azienda"
            className="rs-in"
            value={azienda}
            onChange={(e) => setAzienda(e.target.value)}
            placeholder={c.aziendaPlaceholder}
          />
        </div>
        <div className="rs-fld">
          {/* label associata al campo con htmlFor/id: una <label> che sta solo VICINO
              al campo non lo etichetta, e chi usa uno screen reader sente un menu
              senza nome. Associata, diventa anche cliccabile. (Audit EAA 23/09/2026.) */}
          <label htmlFor="cons-paese">{c.paese}</label>
          <select id="cons-paese" className="rs-in" value={paeseId} onChange={(e) => setPaeseId(e.target.value)}>
            {paesi.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rs-fld">
        {/* Bottoni-interruttore, non un campo: una <label> non li etichetta. Il nome
            del gruppo si da' con role="group" + aria-labelledby, cosi' chi naviga a
            voce sente a cosa appartengono. (Audit EAA del 23/09/2026.) */}
        <span className="rs-lab" id="cons-tipi-label">{c.selezionaTipi}</span>
        <div className="cd-tipi" role="group" aria-labelledby="cons-tipi-label">
          {c.tipi.map((t) => {
            const on = !!selezione[t.id];
            return (
              <button
                key={t.id}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => toggle(t.id)}
                className="cd-tog"
              >
                {t.nome}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rs-fld">
        <span className="rs-lab">{c.logo}</span>
        <label className="rs-file">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3" /></svg> {c.logo}
          <input type="file" accept="image/*" onChange={onLogo} />
        </label>
        {logo && <img src={logo} alt="logo" className="rs-logoprev" />}
        <p className="rs-hint">{c.logoHint}</p>
      </div>

      {err && <p className="rs-err" role="alert">{c.required}</p>}

      <button type="button" onClick={genera} className="btn btn--terra">
        {c.genera}
      </button>

      <p className="rs-priv"><span aria-hidden="true">&#128274;</span><span>{c.privacyNote}</span></p>
    </div>
  );
}
