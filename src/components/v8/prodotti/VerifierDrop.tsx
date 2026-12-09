'use client';

/**
 * Verifica online del report (Verifier) nella veste v8: stessa logica del widget del
 * sito vero (VerifierContent.OnlineVerifier): solo file .zip, 25 MB, POST /api/verify-report,
 * esito. Cambiano solo le classi (pp-drop, pp-note, pp-res-box) e i colori dell'esito.
 */
import { useRef, useState } from 'react';
import type { VerifierCopy } from '@/content/verifier/types';

export type VerifierLabels = {
  loading: string; company: string; reportId: string; integrity: string; signature: string;
};

export default function VerifierDrop({ copy, labels }: { copy: VerifierCopy; labels: VerifierLabels }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!file.name.endsWith('.zip')) { setStatus('error'); setErrorMsg(copy.online_verify_error_not_zip); return; }
    if (file.size > 25 * 1024 * 1024) { setStatus('error'); setErrorMsg(copy.online_verify_error_too_large); return; }
    setStatus('loading'); setResult(null); setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/verify-report', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) { setStatus('error'); setErrorMsg(json.error ?? copy.online_verify_error_generic); return; }
      setResult(json); setStatus('done');
    } catch {
      setStatus('error'); setErrorMsg(copy.online_verify_error_generic);
    }
  }

  function outcome(r: Record<string, unknown>): { label: string; tone: 'ok' | 'warn' | 'ko' } {
    if (r.status === 'invalid') return { label: copy.online_verify_result_invalid, tone: 'ko' };
    if (r.integrityLevel === 'legacy') return { label: copy.online_verify_result_legacy, tone: 'warn' };
    if (r.signatureStatus === 'verified') return { label: copy.online_verify_result_valid_sealed, tone: 'ok' };
    return { label: copy.online_verify_result_valid_unsigned, tone: 'ok' };
  }

  const id = (result?.companyIdentity ?? {}) as Record<string, unknown>;
  return (
    <div>
      <label
        className={`pp-drop${over ? ' is-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      >
        <p>{copy.online_verify_upload_label}</p>
        <small>{copy.online_verify_upload_hint}</small>
        <input ref={inputRef} type="file" accept=".zip" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }} />
      </label>
      <p className="pp-note">{copy.online_verify_privacy_note}</p>

      {status === 'loading' && <p className="pp-vstate" role="status">{labels.loading}</p>}
      {status === 'error' && <p className="pp-vstate pp-vstate--ko" role="alert">{errorMsg}</p>}
      {status === 'done' && result && (() => {
        const o = outcome(result);
        return (
          <div className={`pp-vres pp-vres--${o.tone}`} role="status">
            <b className="pp-vres__t">{o.label}</b>
            <dl>
              {!!id.companyId && (<div><dt>{labels.company}</dt><dd>{String(id.companyName ?? id.companyId)}</dd></div>)}
              {!!id.reportId && (<div><dt>{labels.reportId}</dt><dd>{String(id.reportId)}</dd></div>)}
              <div><dt>{labels.integrity}</dt><dd>{String(result.integrityLevel).toUpperCase()}</dd></div>
              <div><dt>{labels.signature}</dt><dd>{String(result.signatureStatus ?? 'absent')}</dd></div>
            </dl>
          </div>
        );
      })()}
    </div>
  );
}
