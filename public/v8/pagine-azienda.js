/* Gruppo "azienda, stampa e legale" della v8. JS semplice, nessuna chiamata di rete.
   I moduli non inviano: al click mostrano "Prototipo: nulla è stato inviato". */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PROTO = 'Prototipo: nulla è stato inviato';

  /* ---- moduli: validazione dei campi obbligatori, poi l'avviso del prototipo ---- */
  $('form[data-az-form]').forEach(function (f) {
    var note = f.querySelector('.az-proto');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $('[required]', f).forEach(function (el) {
        var ok = el.value && el.value.trim() && (!el.checkValidity || el.checkValidity());
        el.classList.toggle('is-bad', !ok);
        if (!ok && !bad) bad = el;
      });
      if (bad) { bad.focus(); if (note) note.classList.remove('is-on'); return; }
      if (note) { note.textContent = PROTO; note.classList.add('is-on'); }
    });
    $('[required]', f).forEach(function (el) {
      el.addEventListener('input', function () { el.classList.remove('is-bad'); });
    });
  });

  /* ---- copia negli appunti ---- */
  $('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.getAttribute('data-copy'));
      if (!t) return;
      var done = function () { var o = b.textContent; b.textContent = 'Copiato'; b.classList.add('is-ok'); setTimeout(function () { b.textContent = o; b.classList.remove('is-ok'); }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.textContent.trim()).then(done, function () {});
    });
  });

  /* ---- rassegna stampa: filtro per paese ---- */
  var chips = $('.az-chip');
  if (chips.length) {
    var items = $('.az-it'), months = $('.az-mese'), cnt = $('[data-n]')[0];
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var k = c.getAttribute('data-k');
        chips.forEach(function (x) { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        var n = 0;
        items.forEach(function (r) { var on = k === 'tutte' || r.getAttribute('data-c') === k; r.hidden = !on; if (on) n++; });
        months.forEach(function (m) {
          var k2 = 0, el = m.nextElementSibling;
          while (el && !el.classList.contains('az-mese')) { if (el.classList.contains('az-it') && !el.hidden) k2++; el = el.nextElementSibling; }
          m.hidden = !k2;
          var sp = m.querySelector('span'); if (sp) sp.textContent = k2 + (k2 === 1 ? ' uscita' : ' uscite');
        });
        if (cnt) cnt.textContent = n;
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    });
  }

  /* ---- indice laterale che si accende leggendo ---- */
  var links = $('.az-toc a[data-t]');
  if (links.length) {
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute('data-t')); });
    var frame = function () {
      var cur = -1;
      heads.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
    };
    window.addEventListener('scroll', frame, { passive: true });
    window.addEventListener('resize', frame);
    frame();
  }
  /* l'indice mobile si chiude dopo un tocco */
  $('.az-tocm a').forEach(function (a) { a.addEventListener('click', function () { var d = a.closest('details'); if (d) d.open = false; }); });

  /* ---- sondaggio: due percorsi, tutte le risposte obbligatorie, email facoltativa ---- */
  var sv = document.getElementById('sv');
  if (sv) {
    var paths = { A: document.getElementById('svA'), B: document.getElementById('svB') };
    var btn = sv.querySelector('.az-send'), hint = sv.querySelector('.az-hint'), note = sv.querySelector('.az-proto');
    var side = '';
    var checked = function (n) { return !!sv.querySelector('input[name="' + n + '"]:checked'); };
    var complete = function () {
      if (!checked('sector') || !side) return false;
      return side === 'A' ? (checked('a1') && checked('a2') && checked('a3')) : (checked('b1') && checked('b2') && checked('b3'));
    };
    var update = function () {
      var ok = complete();
      btn.disabled = !ok;
      if (hint) hint.hidden = !side || ok;
    };
    $('input[name="side"]', sv).forEach(function (r) {
      r.addEventListener('change', function () {
        side = r.value;
        paths.A.hidden = side !== 'A'; paths.B.hidden = side !== 'B';
        $('.az-em', sv)[0].hidden = false;
        if (window.ScrollTrigger) ScrollTrigger.refresh();
        update();
      });
    });
    sv.addEventListener('change', update);
    sv.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!complete()) return;
      note.textContent = PROTO; note.classList.add('is-on');
    });
    update();
  }

  /* ---- verifica del rapportino: il verificatore vero, caricato solo al click, tutto in locale ---- */
  var vf = document.getElementById('vf');
  if (vf) {
    var T = {
      failed: 'Verifica non riuscita: ',
      failedNoMsg: 'Verifica non riuscita: controlla che il file sia il pacchetto .zip ricevuto.',
      valid: 'Documento integro', degraded: 'Documento integro, con riserve', invalid: 'Documento non integro',
      verifying: 'Verifica in corso…', verify: 'Verifica il documento',
      mismatchPre: 'Impronte che non tornano: ', mismatchPost: '. Il contenuto non è quello firmato.'
    };
    var COL = { valid: ['#15803D', '#144A27'], degraded: ['#C98A28', '#7A4900'], invalid: ['#C65246', '#7C1F17'] };
    var file = vf.querySelector('input[type=file]'), go = vf.querySelector('.az-go-v'), err = vf.querySelector('.az-err');
    var res = document.getElementById('vres'), sv2 = document.getElementById('vsv');
    var id = new URLSearchParams(location.search).get('id');
    if (id) {
      var vn = document.getElementById('vid');
      vn.hidden = false; vn.querySelector('.az-nm').textContent = id;
    }
    var load = function () {
      var g = window;
      if (g.GeoTappVerifier) return Promise.resolve(g.GeoTappVerifier);
      return new Promise(function (ok, ko) {
        var s = document.createElement('script'); s.src = 'verifier-geotapp.js';
        s.onload = function () { g.GeoTappVerifier ? ok(g.GeoTappVerifier) : ko(new Error('verificatore caricato ma non disponibile')); };
        s.onerror = function () { ko(new Error('verificatore non raggiungibile')); };
        document.head.appendChild(s);
      });
    };
    var setText = function (id2, v) { document.getElementById(id2).textContent = v; };
    var list = function (id2, arr) {
      var ul = document.getElementById(id2); ul.innerHTML = '';
      (arr || []).forEach(function (w) { var li = document.createElement('li'); li.textContent = w; ul.appendChild(li); });
      ul.hidden = !(arr && arr.length);
    };
    go.disabled = true;
    file.addEventListener('change', function () { go.disabled = !file.files[0]; res.classList.remove('is-on'); sv2.hidden = true; err.classList.remove('is-on'); });
    go.addEventListener('click', function () {
      if (!file.files[0] || go.dataset.busy) return;
      go.dataset.busy = '1'; go.textContent = T.verifying; res.classList.remove('is-on'); err.classList.remove('is-on');
      file.files[0].arrayBuffer().then(function (buf) {
        return load().then(function (v) { return v.verificaPacchetto(new Uint8Array(buf)); });
      }).then(function (e) {
        var st = e.status, c = COL[st] || COL.invalid, box = document.getElementById('vval');
        box.style.setProperty('--c', c[0]); box.style.setProperty('--ct', c[1]);
        box.textContent = st === 'valid' ? T.valid : st === 'degraded' ? T.degraded : T.invalid;
        setText('vsig', e.signatureStatus || '—');
        setText('vseal', e.sealStatus || '—');
        setText('viss', e.issuerDisplayName || (e.companyIdentity && e.companyIdentity.companyName) || '—');
        setText('vev', e.summary ? e.summary.eventsCount + ' · ' + e.summary.photosCount : '—');
        var mm = document.getElementById('vmm');
        if (e.summary && e.summary.hashMismatches > 0) { mm.hidden = false; mm.textContent = T.mismatchPre + e.summary.hashMismatches + T.mismatchPost; } else mm.hidden = true;
        list('vwarn', e.warnings); list('verr', e.errors);
        res.classList.add('is-on'); sv2.hidden = false;
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }).catch(function (x) {
        err.textContent = x && x.message ? T.failed + x.message : T.failedNoMsg; err.classList.add('is-on');
      }).then(function () { delete go.dataset.busy; go.textContent = T.verify; });
    });
  }
})();
