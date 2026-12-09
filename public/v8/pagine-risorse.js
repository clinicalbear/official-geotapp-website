/* Pagine "risorse e strumenti" della v8. Nessuna chiamata di rete: tutto gira nel browser.
   La logica degli strumenti e' quella del sito vero (src/lib/risorse e src/components/risorse).
   Le funzioni che costruiscono l'informativa, il fac-simile e la checklist stanno in risorse-lib.js (codice del sito, compilato). */
(function () {
  var doc = document;
  var $ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var $1 = function (s, r) { return (r || doc).querySelector(s); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function escA(s) { return esc(s).replace(/"/g, '&quot;'); }
  function data(root) { var s = $1('script[type="application/json"]', root); return s ? JSON.parse(s.textContent) : {}; }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var today = new Date().toLocaleDateString('it-IT');

  /* ---- moduli: il prototipo non invia nulla ---- */
  $('form[data-proto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = $1('.rs-proto', f);
      if (!m) { m = el('p', 'rs-proto'); m.setAttribute('role', 'status'); f.appendChild(m); }
      m.textContent = 'Prototipo: nulla è stato inviato.';
    });
  });

  /* ---- selettori che portano a un'altra pagina ---- */
  $('select[data-nav]').forEach(function (s) {
    s.addEventListener('change', function () { if (s.value) location.href = s.value; });
  });

  /* ---- copia negli appunti ---- */
  $('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = doc.getElementById(b.getAttribute('data-copy'));
      if (!src) return;
      var t = src.value != null && src.tagName === 'TEXTAREA' ? src.value : src.textContent;
      var done = function () { var o = b.textContent; b.textContent = b.getAttribute('data-ok') || 'Copiato!'; setTimeout(function () { b.textContent = o; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
    });
  });
  function copyText(t, b, ok) {
    var done = function () { var o = b.textContent; b.textContent = ok; setTimeout(function () { b.textContent = o; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
  }

  /* ---- indice laterale: si accende leggendo ---- */
  var toc = $('.rs-toc a[data-t]');
  if (toc.length && 'IntersectionObserver' in window) {
    var heads = toc.map(function (a) { return doc.getElementById(a.getAttribute('data-t')); }).filter(Boolean);
    var upd = function () {
      var y = window.innerHeight * 0.3, cur = heads[0];
      heads.forEach(function (h) { if (h.getBoundingClientRect().top <= y) cur = h; });
      toc.forEach(function (a) { a.classList.toggle('is-on', cur && a.getAttribute('data-t') === cur.id); });
    };
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---- finestra di stampa (come il sito: HTML che si auto-stampa) ---- */
  function openHtml(html) {
    var w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }
  function readLogo(input, cb) {
    var f = input.files && input.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { cb(typeof r.result === 'string' ? r.result : null); }; r.readAsDataURL(f);
  }

  /* ================= AUTOVALUTAZIONE (AutovalutazioneClient + lib/risorse/autovalutazione-dati-rh) ================= */
  var PUNTI = { si: 2, parziale: 1, no: 0 };
  $('[data-av]').forEach(function (root) {
    var C = data(root), risposte = {};
    var list = $1('.av-list', root), res = $1('.av-res', root), form = $1('.av-form', root);
    var btn = $1('.av-submit', root);
    function completo() { return C.domande.every(function (d) { return risposte[d.id]; }); }
    function sync() { btn.disabled = !completo(); }
    $('.av-li', root).forEach(function (li) {
      var id = li.getAttribute('data-id'), opts = $1('.av-opts', li);
      ['si', 'parziale', 'no'].forEach(function (o) {
        var b = el('button', 'av-opt', esc(C.opt[o])); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
        b.addEventListener('click', function () {
          risposte[id] = o;
          $('.av-opt', opts).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
          sync();
        });
        opts.appendChild(b);
      });
    });
    function calcola() { return Object.keys(risposte).reduce(function (s, k) { return s + (PUNTI[risposte[k]] || 0); }, 0); }
    function fasciaPer(p) {
      var o = C.fasce.slice().sort(function (a, b) { return a.min - b.min; }), sc = o[0];
      o.forEach(function (f) { if (p >= f.min) sc = f; });
      return sc;
    }
    btn.addEventListener('click', function () {
      if (!completo()) return;
      var p = calcola(), max = C.domande.length * 2, f = fasciaPer(p);
      var soglie = C.fasce.map(function (x) { return x.min; }).sort(function (a, b) { return a - b; });
      var liv = soglie.indexOf(f.min), col = liv === 2 ? '#2B5B43' : liv === 1 ? '#8A6A1E' : '#C2583A';
      var aree = C.domande.filter(function (d) { return risposte[d.id] && risposte[d.id] !== 'si'; });
      var h = '<h2>' + esc(f.titolo) + '</h2><span class="av-score">' + esc(C.punteggio) + ': <b>' + p + '/' + max + '</b></span>' +
        '<div class="av-bar" role="img" aria-label="' + p + '/' + max + '"><div style="width:' + (p / max * 100) + '%;background:' + col + '"></div></div>' +
        '<p>' + esc(f.testo) + '</p>';
      if (aree.length) {
        h += '<div class="av-aree"><h3>' + esc(C.areeTitolo) + '</h3><ul>' + aree.map(function (d) { return '<li><p class="av-area-q">' + esc(d.testo) + '</p><p class="av-area-fb">' + esc(d.feedback) + '</p></li>'; }).join('') + '</ul></div>';
      } else h += '<p class="rs-lead" style="margin-top:18px">' + esc(C.tuttoOk) + '</p>';
      h += '<div class="av-risorse"><h3>' + esc(C.risorseTitolo) + '</h3><div class="av-reslinks">' +
        ['generatore', 'conservazione', 'mappa', 'blog'].map(function (k) { return '<a href="' + escA(C.hrefs[k]) + '"><span>' + esc(C.risorse[k]) + '</span><span aria-hidden="true">&rarr;</span></a>'; }).join('') + '</div></div>';
      h += '<button type="button" class="btn btn--line av-restart">' + esc(C.ricomincia) + '</button>';
      res.innerHTML = h; res.hidden = false; form.hidden = true;
      res.scrollIntoView({ block: 'nearest' });
      $1('.av-restart', res).addEventListener('click', function () {
        risposte = {}; $('.av-opt', root).forEach(function (x) { x.setAttribute('aria-checked', 'false'); });
        res.hidden = true; form.hidden = false; sync();
      });
    });
    sync();
  });

  /* ================= GENERATORE INFORMATIVA (GeneratoreInformativaClient + informativa.ts) ================= */
  $('[data-gen]').forEach(function (root) {
    var C = data(root), logo = null, L = window.GTLib;
    var out = $1('.rs-doc', root), err = $1('.rs-err', root);
    var logoIn = $1('input[type=file]', root), prev = $1('.rs-logoprev', root);
    logoIn.addEventListener('change', function () { readLogo(logoIn, function (d) { logo = d; if (d) { prev.src = d; prev.hidden = false; } }); });
    $1('.rs-genera', root).addEventListener('click', function () {
      var v = function (id) { return ($1('#' + id, root).value || '').trim(); };
      if (!v('info-azienda') || !v('info-finalita') || !v('info-quando')) { err.hidden = false; return; }
      err.hidden = true;
      var pid = $1('#info-paese', root).value, p = C.paesi.filter(function (x) { return x.id === pid; })[0] || {};
      var inputs = { azienda: v('info-azienda'), paese: p.nome || '', finalita: v('info-finalita'), quando: v('info-quando'), conservazione: v('info-conservazione'), dpo: v('info-dpo') || undefined, autorita: p.autorita || '', integritaDispositivo: $1('#info-integrita', root).checked };
      var d = L.buildInformativaDoc(L.infLocale('it'), inputs, pid);
      var plain = [d.titolo, '', d.intro].concat(d.dpo ? ['', d.dpo] : []);
      d.sezioni.forEach(function (s) { plain.push('', s.titolo, s.testo); });
      plain.push('', d.chiusura); plain = plain.join('\n');
      var h = (logo ? '<img class="rs-doc__logo" src="' + logo + '" alt="logo">' : '') + '<h3 class="rs-doc__t">' + esc(d.titolo) + '</h3><p>' + esc(d.intro) + '</p>' +
        (d.dpo ? '<p><em>' + esc(d.dpo) + '</em></p>' : '') + d.sezioni.map(function (s) { return '<h4>' + esc(s.titolo) + '</h4><p>' + esc(s.testo) + '</p>'; }).join('') +
        '<p class="rs-note" style="margin-top:14px">' + esc(d.chiusura) + '</p>' +
        '<div class="rs-acts"><button type="button" class="btn btn--terra rs-stampa">Apri per stampare o salvare in PDF</button><button type="button" class="btn btn--line rs-copia">Copia il testo</button></div>';
      out.innerHTML = h; out.hidden = false;
      $1('.rs-copia', out).addEventListener('click', function () { copyText(plain, this, 'Copiato!'); });
      $1('.rs-stampa', out).addEventListener('click', function () {
        var sez = d.sezioni.map(function (s) { return '<h2>' + esc(s.titolo) + '</h2><p>' + esc(s.testo) + '</p>'; }).join('');
        var html = '<!doctype html><html lang="it"><head><meta charset="utf-8"><title>' + esc(d.titolo) + '</title><style>@page { size: A4; margin: 22mm 20mm; } * { box-sizing: border-box; } body { font-family: Georgia, \'Times New Roman\', serif; color: #101828; line-height: 1.55; font-size: 12pt; margin: 0; } .head { display: flex; align-items: center; gap: 16px; border-bottom: 2px solid #1E3A2F; padding-bottom: 14px; margin-bottom: 22px; } .logo { max-height: 64px; max-width: 200px; object-fit: contain; } h1 { font-size: 17pt; margin: 0; } h2 { font-size: 12.5pt; margin: 18px 0 4px; } p { margin: 0 0 8px; } .dpo { font-style: italic; color: #475569; } .foot { margin-top: 26px; padding-top: 12px; border-top: 1px solid #ccc; font-size: 9pt; color: #94a3b8; } .disc { margin-top: 18px; font-size: 9.5pt; color: #64748b; border-left: 3px solid #d0d5dd; padding: 8px 12px; }</style></head><body onload="window.print()"><div class="head">' + (logo ? '<img class="logo" src="' + logo + '" alt="logo"/>' : '') + '<h1>' + esc(d.titolo) + '</h1></div><p>' + esc(d.intro) + '</p>' + (d.dpo ? '<p class="dpo">' + esc(d.dpo) + '</p>' : '') + sez + '<p class="disc">' + esc(d.chiusura) + '</p><p class="foot">' + esc(C.docFooter) + ' · geotapp.com · ' + today + '</p></body></html>';
        openHtml(html);
      });
      out.scrollIntoView({ block: 'nearest' });
    });
  });

  /* ================= POLITICA DI CONSERVAZIONE (ConservazioneClient + buildRighe) ================= */
  $('[data-cd]').forEach(function (root) {
    var C = data(root), logo = null, sel = {}, out = $1('.rs-doc', root), err = $1('.rs-err', root);
    C.cd.tipi.forEach(function (t) { sel[t.id] = true; });
    $('.cd-tog', root).forEach(function (b) {
      b.addEventListener('click', function () { var id = b.getAttribute('data-id'); sel[id] = !sel[id]; b.setAttribute('aria-checked', sel[id] ? 'true' : 'false'); });
    });
    var logoIn = $1('input[type=file]', root), prev = $1('.rs-logoprev', root);
    logoIn.addEventListener('change', function () { readLogo(logoIn, function (d) { logo = d; if (d) { prev.src = d; prev.hidden = false; } }); });
    function buildRighe(tipi, iso, nomePaese) {
      var stat = iso ? C.stat[iso.toUpperCase()] : undefined;
      return C.cd.tipi.filter(function (t) { return tipi.indexOf(t.id) >= 0; }).map(function (t) {
        if (t.perPaese && stat) {
          var dove = nomePaese ? ' (' + nomePaese + ')' : '';
          return { nome: t.nome, durata: stat.anni + ' ' + C.cd.unitAnni, nota: C.cd.perPaeseNota + dove + ' — ' + stat.ref };
        }
        return { nome: t.nome, durata: t.durata, nota: t.nota };
      });
    }
    $1('.rs-genera', root).addEventListener('click', function () {
      var tipi = C.cd.tipi.filter(function (t) { return sel[t.id]; }).map(function (t) { return t.id; });
      if (!tipi.length) { err.hidden = false; return; }
      err.hidden = true;
      var iso = $1('#cons-paese', root).value, nome = $1('#cons-paese option:checked', root).textContent;
      var az = ($1('#cons-azienda', root).value || '').trim();
      var righe = buildRighe(tipi, iso, nome);
      var titolo = az ? C.cd.docTitolo + ' — ' + az : C.cd.docTitolo;
      var plain = [titolo, C.cd.paese + ': ' + nome, ''].concat(righe.map(function (r) { return r.nome + ' | ' + r.durata + ' | ' + r.nota; })).concat(['', C.cd.notaLegale]).join('\n');
      var h = (logo ? '<img class="rs-doc__logo" src="' + logo + '" alt="logo">' : '') + '<h3 class="rs-doc__t">' + esc(titolo) + '</h3><p class="rs-note">' + esc(C.cd.paese) + ': ' + esc(nome) + '</p>' +
        '<table class="cd-tab"><thead><tr><th>' + esc(C.cd.colTipo) + '</th><th>' + esc(C.cd.colDurata) + '</th><th>' + esc(C.cd.colNota) + '</th></tr></thead><tbody>' +
        righe.map(function (r) { return '<tr><td>' + esc(r.nome) + '</td><td>' + esc(r.durata) + '</td><td>' + esc(r.nota) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="rs-note" style="margin-top:14px">' + esc(C.cd.notaLegale) + '</p>' +
        '<div class="rs-acts"><button type="button" class="btn btn--terra rs-stampa">Apri per stampare o salvare in PDF</button><button type="button" class="btn btn--line rs-copia">Copia la tabella</button></div>';
      out.innerHTML = h; out.hidden = false;
      $1('.rs-copia', out).addEventListener('click', function () { copyText(plain, this, 'Copiato!'); });
      $1('.rs-stampa', out).addEventListener('click', function () {
        var rh = righe.map(function (r) { return '<tr><td class="tipo">' + esc(r.nome) + '</td><td class="dur">' + esc(r.durata) + '</td><td class="nota">' + esc(r.nota) + '</td></tr>'; }).join('');
        var html = '<!doctype html><html lang="it"><head><meta charset="utf-8"><title>' + esc(titolo) + '</title><style>@page { size: A4; margin: 20mm 18mm; } * { box-sizing: border-box; } body { font-family: Georgia, \'Times New Roman\', serif; color: #101828; line-height: 1.5; font-size: 11pt; margin: 0; } .head { display: flex; align-items: center; gap: 16px; border-bottom: 2px solid #1E3A2F; padding-bottom: 14px; margin-bottom: 20px; } .logo { max-height: 60px; max-width: 190px; object-fit: contain; } h1 { font-size: 16pt; margin: 0; } .paese { color: #475569; font-size: 10pt; margin: 0 0 14px; } table { width: 100%; border-collapse: collapse; } th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid #ddd; } th { background: #f2f4f7; font-size: 9.5pt; text-transform: uppercase; letter-spacing: .03em; color: #475569; } td.tipo { font-weight: bold; width: 28%; } td.dur { width: 30%; } td.nota { color: #475569; } .disc { margin-top: 18px; font-size: 9.5pt; color: #64748b; border-left: 3px solid #d0d5dd; padding: 8px 12px; } .foot { margin-top: 24px; padding-top: 12px; border-top: 1px solid #ddd; font-size: 9pt; color: #94a3b8; }</style></head><body onload="window.print()"><div class="head">' + (logo ? '<img class="logo" src="' + logo + '" alt="logo"/>' : '') + '<h1>' + esc(C.cd.docTitolo) + '</h1></div><p class="paese">' + esc(C.cd.paese) + ': ' + esc(nome) + '</p><table><thead><tr><th>' + esc(C.cd.colTipo) + '</th><th>' + esc(C.cd.colDurata) + '</th><th>' + esc(C.cd.colNota) + '</th></tr></thead><tbody>' + rh + '</tbody></table><p class="disc">' + esc(C.cd.notaLegale) + '</p><p class="foot">' + esc(C.cd.docFooter) + ' · geotapp.com · ' + today + '</p></body></html>';
        openHtml(html);
      });
      out.scrollIntoView({ block: 'nearest' });
    });
  });

  /* ================= CALCOLATORE SANZIONI (CalcolatoreSanzioniClient) ================= */
  $('[data-san]').forEach(function (root) {
    var C = data(root), box = $1('.rs-san-out', root), sel = $1('select', root);
    sel.addEventListener('change', function () {
      var p = C.paesi.filter(function (x) { return x.codiceISO === sel.value; })[0];
      if (!p) { box.hidden = true; return; }
      var L = C.labels;
      function esposizione() {
        var mancanti = $('.sz-list input', box).filter(function (i) { return !i.checked; }).length;
        var e = $1('.sz-esp', box);
        if (mancanti > 0) {
          e.className = 'sz-esp is-rischio';
          e.innerHTML = esc((mancanti === 1 ? L.espostoUno : L.espostoMulti).replace('{n}', mancanti).replace('{tot}', p.obbligatori.length)) + ' <b>' + esc(p.sanzioneImporto) + '</b>';
        } else { e.className = 'sz-esp is-ok'; e.innerHTML = '<p>' + esc(L.inRegola) + '</p>'; }
      }
      box.innerHTML = '<div class="sz-dark"><p class="k">' + esc(L.sanzioneMax) + '</p><b>' + esc(p.sanzioneImporto) + '</b><p><strong>' + esc(L.casoCitato) + ':</strong> ' + esc(p.sanzioneCaso) + '</p><p class="sz-sub">' + esc(p.sanzioneTipoTesto) + '</p><a href="' + escA(p.sanzioneUrlFonte) + '" target="_blank" rel="noopener noreferrer nofollow">' + esc(L.fonte) + '</a></div>' +
        '<h2 class="rs-h2" style="margin:26px 0 8px;font-size:1.5rem">' + esc(L.adempimentiTitolo) + '</h2><ul class="sz-list">' +
        p.obbligatori.map(function (v, i) { return '<li><input type="checkbox" id="o' + i + '" checked><label for="o' + i + '"><span>' + esc(v) + '</span><span class="rs-badge rs-badge--obb">' + esc(L.obbligatorio) + '</span></label></li>'; }).join('') +
        p.condizionali.map(function (v) { return '<li class="sz-cond"><label style="cursor:default"><span>' + esc(v) + '</span><span class="rs-badge rs-badge--dip">' + esc(L.condizionale) + '</span></label></li>'; }).join('') +
        '</ul><div class="sz-esp is-ok" aria-live="polite"></div>' +
        '<p style="margin-top:18px"><a class="btn btn--terra" href="' + escA(p.href) + '">' + esc(L.vediScheda.replace('{paese}', p.nome)) + '</a></p><p class="rs-note" style="margin-top:14px">' + esc(L.disclaimer) + '</p>';
      box.hidden = false;
      $('.sz-list input', box).forEach(function (i) { i.addEventListener('change', esposizione); });
      esposizione();
    });
  });

  /* ================= INDICE DELLA SORVEGLIANZA (IndiceSorveglianzaClient) ================= */
  $('[data-idx]').forEach(function (root) {
    var tb = $1('tbody', root), rows = $('tr', tb), heads = $('th button', root);
    function sortBy(k) {
      var g = function (r, a) { return parseFloat(r.getAttribute('data-' + a)) || 0; };
      rows.sort(function (a, b) {
        if (k === 'nome') return a.getAttribute('data-nome').localeCompare(b.getAttribute('data-nome'), 'it');
        if (k === 'obb') return g(b, 'obb') - g(a, 'obb') || g(b, 'sev') - g(a, 'sev');
        if (k === 'san') return g(b, 'sanv') - g(a, 'sanv') || g(b, 'sev') - g(a, 'sev');
        return g(b, 'sev') - g(a, 'sev') || a.getAttribute('data-nome').localeCompare(b.getAttribute('data-nome'), 'it');
      });
      rows.forEach(function (r, i) { tb.appendChild(r); $1('.n', r).textContent = i + 1; });
      heads.forEach(function (h) {
        var on = h.getAttribute('data-k') === k, th = h.parentNode;
        th.setAttribute('aria-sort', on ? 'descending' : 'none');
        $1('.ar', h).textContent = on ? ' ▾' : '';
      });
    }
    heads.forEach(function (h) { h.addEventListener('click', function () { sortBy(h.getAttribute('data-k')); }); });
  });

  /* ================= OSSERVATORIO (tabella.tsx): filtro per paese ================= */
  $('[data-oss]').forEach(function (root) {
    var C = data(root), chips = $('.os-chip', root), rows = $('tbody tr', root), cnt = $1('.os-count', root), q = $1('.os-quadro', root);
    chips.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('data-c') === '' ? '' : (b.getAttribute('aria-pressed') === 'true' ? '' : b.getAttribute('data-c'));
        chips.forEach(function (x) { x.setAttribute('aria-pressed', (x.getAttribute('data-c') === on) ? 'true' : 'false'); });
        var vis = 0, fuori = false;
        rows.forEach(function (r) { var show = !on || r.getAttribute('data-c') === on; r.hidden = !show; if (show) { vis++; if (r.getAttribute('data-fw') !== 'gdpr') fuori = true; } });
        cnt.textContent = on ? vis + ' provvedimenti, ' + b.getAttribute('data-n') + '. Dati aggiornati al ' + C.aggiornato + '.' : C.totale + ' provvedimenti da ' + C.paesi + ' paesi. Dati aggiornati al ' + C.aggiornato + '.';
        q.hidden = !fuori;
      });
    });
  });

  /* ================= SCHEDA PAESE: fac-simile e checklist (InformativaFacsimile, ChecklistDownload) ================= */
  $('[data-facsimile]').forEach(function (b) {
    b.addEventListener('click', function () {
      var L = window.GTLib;
      openHtml(L.buildFacsimilePrintHtml({ locale: 'it', countryName: b.getAttribute('data-paese'), authority: b.getAttribute('data-aut'), countryISO: b.getAttribute('data-iso'), footer: b.getAttribute('data-footer') }));
    });
  });
  $('[data-checklist]').forEach(function (b) {
    b.addEventListener('click', function () {
      var L = window.GTLib, id = b.getAttribute('data-checklist'), s = doc.getElementById(id);
      if (!s) return;
      var url = URL.createObjectURL(new Blob([L.buildChecklistPrintHtml(JSON.parse(s.textContent))], { type: 'text/html;charset=utf-8' }));
      window.open(url, '_blank');
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    });
  });
})();
