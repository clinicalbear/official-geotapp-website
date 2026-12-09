'use client';

/**
 * Indice laterale delle pagine lunghe: si accende sulla sezione che si sta
 * leggendo (come nel prototipo, ma senza lo script del prototipo).
 */
import { useEffect, useState } from 'react';

export default function ResToc({ title, items }: { title: string; items: { id: string; label: string }[] }) {
  const [cur, setCur] = useState(items[0]?.id ?? '');
  useEffect(() => {
    const heads = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    if (!heads.length) return;
    const upd = () => {
      const y = window.innerHeight * 0.3;
      let c = heads[0];
      for (const h of heads) if (h.getBoundingClientRect().top <= y) c = h;
      setCur(c.id);
    };
    window.addEventListener('scroll', upd, { passive: true });
    upd();
    return () => window.removeEventListener('scroll', upd);
  }, [items]);
  return (
    <aside className="rs-toc">
      <div className="rs-toc__in">
        <p className="rs-toc__h">{title}</p>
        <ol>
          {items.map((i) => (
            <li key={i.id}><a href={`#${i.id}`} className={cur === i.id ? 'is-on' : undefined}>{i.label}</a></li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
