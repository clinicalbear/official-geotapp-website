/**
 * Mattoni comuni del blog nella veste v8 "Rivista + Quadrante" (prototipo
 * blog.html / articolo.html): quadranti, etichette, formati. Nessun JS qui:
 * l'orologio di lettura e l'indice li anima public/v8/blog.js.
 */
import blogUi from '@/content/v8/blog.json';

const S = blogUi.strings as Record<string, Record<string, string>>;

/** Etichetta della veste v8 del blog nella lingua; ricade sull'inglese (poi sull'italiano). */
export function bu(locale: string, key: string, vars?: Record<string, string | number>): string {
  const l = locale.split('-')[0];
  let t = S[l]?.[key] ?? S.en?.[key] ?? S.it[key] ?? '';
  if (vars) for (const [k, v] of Object.entries(vars)) t = t.replace(`{${k}}`, String(v));
  return t;
}

const TICKS_T = Array.from({ length: 60 }, (_, i) => i * 6);
const TICKS_D = Array.from({ length: 12 }, (_, i) => i * 30);

/** Quadrante piccolo dell'indice del blog: le lancette girano scorrendo (data-dh / data-dm). */
export function MDial() {
  return (
    <svg className="mdial" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#F6F2E9" stroke="#8C6E40" strokeWidth="2" />
      <circle cx="24" cy="24" r="19.5" fill="none" stroke="#191714" strokeOpacity=".5" strokeWidth=".6" />
      {TICKS_D.map((a) => (
        <line key={a} x1="24" y1="3.6" x2="24" y2={a % 90 === 0 ? 6.6 : 5} stroke="#191714" strokeWidth={a % 90 === 0 ? 1.2 : 0.7} transform={`rotate(${a} 24 24)`} />
      ))}
      <g data-dh><path d="M24 24 L24 12" stroke="#191714" strokeWidth="2.4" strokeLinecap="round" /></g>
      <g data-dm><path d="M24 26 L24 6.5" stroke="#191714" strokeWidth="1.4" strokeLinecap="round" /></g>
      <circle cx="24" cy="24" r="2" fill="#A9442A" />
    </svg>
  );
}

/** Timer da cucina dell'articolo: la lancetta dei minuti torna verso le 12 mentre si legge (data-tm / data-ts / data-tw). */
export function TimerDial() {
  return (
    <svg className="mdial mdial--t" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#F6F2E9" stroke="#8C6E40" strokeWidth="2" />
      <circle cx="24" cy="24" r="19.5" fill="none" stroke="#191714" strokeOpacity=".5" strokeWidth=".6" />
      <path data-tw d="M24 24" fill="#C2583A" fillOpacity=".2" />
      {TICKS_T.map((a) => (
        <line key={a} x1="24" y1="3.4" x2="24" y2={a % 30 === 0 ? 6.6 : 4.9} stroke="#191714" strokeOpacity={a % 30 === 0 ? 1 : 0.55} strokeWidth={a % 30 === 0 ? 1.1 : 0.35} transform={`rotate(${a} 24 24)`} />
      ))}
      {[0, 6, 12, 18, 24, 30, 36, 42].map((a) => (
        <line key={`r${a}`} x1="24" y1="2.9" x2="24" y2="5.6" stroke="#C2583A" strokeWidth="1.2" transform={`rotate(${a} 24 24)`} />
      ))}
      <text x="24" y="11.3" textAnchor="middle" fontFamily="Fraunces,serif" fontSize="5.4" fontWeight="400" fill="#191714">12</text>
      <text x="38.6" y="25.9" textAnchor="middle" fontFamily="Fraunces,serif" fontSize="5.4" fontWeight="400" fill="#191714">3</text>
      <text x="24" y="40.5" textAnchor="middle" fontFamily="Fraunces,serif" fontSize="5.4" fontWeight="400" fill="#191714">6</text>
      <text x="9.4" y="25.9" textAnchor="middle" fontFamily="Fraunces,serif" fontSize="5.4" fontWeight="400" fill="#191714">9</text>
      <g data-tm><path d="M24 25.5 L24 8.5" stroke="#191714" strokeWidth="1.7" strokeLinecap="round" /></g>
      <g data-ts><path d="M24 28.5 L24 4.6" stroke="#D9783F" strokeWidth=".9" strokeLinecap="round" /></g>
      <circle cx="24" cy="24" r="1.9" fill="#A9442A" />
    </svg>
  );
}

export const ARROW_EXT = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
);
export const ARROW_R = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8h11M9 3.5 13.5 8 9 12.5" /></svg>
);

/** "6 min di lettura" dalla chiave del dizionario ("min di lettura", "min read"...). */
export function readingLabel(minutes: number, suffix: string): string {
  return `${minutes} ${suffix}`;
}
