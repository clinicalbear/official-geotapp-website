/* Gruppo "prodotti e prova" della v8: calcolatore dei prezzi, calcolatore ROI, moduli che non inviano nulla, indice laterale della guida.
   Nessuna chiamata di rete. Le formule sono quelle del sito vero (src/lib/pricing.ts, src/lib/piano-per-operatori.ts, src/lib/promo-fine-2026.ts, src/lib/roi.ts). */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var $1 = function (s, r) { return (r || document).querySelector(s); };
  var MSG = 'Prototipo: nulla è stato inviato';

  /* ---------- moduli e pulsanti che non inviano ---------- */
  function proto(after) {
    var p = after.parentNode.querySelector(':scope > .pp-proto');
    if (!p) {
      p = document.createElement('p');
      p.className = 'pp-proto';
      p.setAttribute('role', 'status');
      p.textContent = MSG;
      after.parentNode.insertBefore(p, after.nextSibling);
    }
    p.hidden = false;
    return p;
  }
  $('[data-proto-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = $1('button[type=submit]', f);
      proto(btn || f.lastElementChild);
    });
  });
  $('[data-proto-btn]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); proto(b); });
  });
  $('[data-proto-file]').forEach(function (i) {
    i.addEventListener('change', function () { proto(i.parentNode); });
  });
  $('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* fasce degli operatori nella prova: una sola scelta, si toglie con un secondo tocco */
  $('.pp-fascia').forEach(function (g) {
    var bs = $('button', g);
    bs.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') === 'true';
        bs.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        if (!on) b.setAttribute('aria-pressed', 'true');
      });
    });
  });

  /* ---------- promo di fine 2026 (stessa finestra del sito) ---------- */
  var T0 = new Date('2026-10-18T00:00:00+02:00').getTime(), T1 = new Date('2026-12-18T23:59:59+01:00').getTime();
  var now = Date.now();
  var promo = now >= T0 && now <= T1;
  $('[data-promo-on]').forEach(function (e) { e.hidden = !promo; });
  $('[data-promo-off]').forEach(function (e) { e.hidden = promo; });

  /* ---------- calcolatore delle postazioni (prezzi.html) ---------- */
  var pc = $1('[data-pcalc]');
  if (pc) {
    var P = { t1: 36, t2: 30, max1: 25, max2: 150, flow: { solo: 390, team: 990, business: 1990 } };
    var PIANI = { solo: { tetto: 2, tettoPromo: 5, comprese: 1 }, team: { tetto: 5, tettoPromo: 15, comprese: 1 }, business: { tetto: null, tettoPromo: null, comprese: 5 } };
    var NOMI = { solo: 'GeoTapp Flow Solo', team: 'GeoTapp Flow Team', business: 'GeoTapp Flow Business' };
    var fmt = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
    var annualSeats = function (n) {
      if (n > P.max2) return null;
      return n <= P.max1 ? n * P.t1 : P.max1 * P.t1 + (n - P.max1) * P.t2;
    };
    var pianoPer = function (n, pr) {
      var ordine = ['solo', 'team', 'business'], piano = 'business';
      for (var i = 0; i < ordine.length; i++) {
        var p = PIANI[ordine[i]], tt = pr ? p.tettoPromo : p.tetto;
        if (tt === null || n <= tt) { piano = ordine[i]; break; }
      }
      var comprese = pr ? Math.min(n, PIANI[piano].comprese) : 0;
      return { piano: piano, comprese: comprese, daPagare: n - comprese };
    };
    var range = $1('[data-range]', pc), seatsN = $1('[data-seats-n]', pc);
    var tiers = $('[data-tier]', pc), money = $1('[data-money]', pc), ent = $1('[data-ent]', pc);
    var q = function (s) { return $1(s, pc); };
    var render = function () {
      var n = parseInt(range.value, 10);
      var pct = (n - 1) / 150 * 100;
      range.style.background = 'linear-gradient(90deg,var(--terra) 0%,var(--terra) ' + pct + '%,rgba(238,232,220,.28) ' + pct + '%)';
      range.setAttribute('aria-valuetext', n > P.max2 ? 'Oltre 150 operatori' : (n === 1 ? '1 operatore' : n + ' operatori'));
      seatsN.textContent = n > P.max2 ? '150+' : n;
      tiers[0].classList.toggle('on', n <= P.max1);
      tiers[1].classList.toggle('on', n > P.max1 && n <= P.max2);
      tiers[2].classList.toggle('on', n > P.max2);
      var seats = annualSeats(n);
      if (seats === null) { money.hidden = true; ent.hidden = false; return; }
      money.hidden = false; ent.hidden = true;
      var fit = pianoPer(n, promo);
      var billable = fit.daPagare > 0 ? (annualSeats(fit.daPagare) || 0) : 0;
      var included = seats - billable;
      q('[data-fit]').textContent = (n === 1 ? 'Con 1 operatore ti basta ' : 'Con ' + n + ' operatori ti basta ') + NOMI[fit.piano];
      q('[data-plan-name]').textContent = NOMI[fit.piano];
      q('[data-plan-price]').textContent = fmt.format(P.flow[fit.piano]);
      q('[data-seat-label]').textContent = n + ' × Postazioni TimeTracker';
      q('[data-seat-rate]').textContent = n <= P.max1 ? 'Tariffa standard (1–25 a ' + fmt.format(3) + ')' : 'Tariffa mista (sconto volume applicato)';
      q('[data-seat-total]').textContent = fmt.format(seats);
      var inc = q('[data-incl-row]');
      inc.hidden = !(included > 0);
      q('[data-incl]').textContent = '−' + fmt.format(included);
      q('[data-tot-label]').textContent = promo ? 'Totale primo anno (+IVA)' : 'Totale annuale (+IVA)';
      q('[data-tot]').textContent = fmt.format(P.flow[fit.piano] + billable);
    };
    /* il cursore cambia valore al tocco anche se il dito scorre la pagina: come sul sito, in verticale si ignora */
    var tocco = null;
    range.addEventListener('touchstart', function (e) { var t = e.touches[0]; tocco = { x: t.clientX, y: t.clientY, v: range.value }; }, { passive: true });
    range.addEventListener('touchmove', function (e) {
      if (!tocco) return; var t = e.touches[0];
      if (Math.abs(t.clientY - tocco.y) > Math.abs(t.clientX - tocco.x) + 4) { range.value = tocco.v; render(); }
    }, { passive: true });
    range.addEventListener('touchend', function () { tocco = null; });
    range.addEventListener('input', render);
    render();
  }

  /* ---------- calcolatore ROI (calcolatore-roi.html) ---------- */
  var roi = $1('[data-roi]');
  if (roi) {
    var eur0 = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    var form = { settore: '', operatori: 10, siti: 5, ore_admin: 8, contestazioni: 3, costo_orario: 22 };
    var step = 0;
    var steps = $('[data-step]', roi), prog = $('[data-prog] i', roi);
    var go = function (n) {
      step = n;
      steps.forEach(function (s) { s.hidden = parseInt(s.getAttribute('data-step'), 10) !== n; });
      prog.forEach(function (p, i) { p.classList.toggle('on', i <= Math.min(n, 2)); });
      $1('[data-prog]', roi).hidden = n > 2;
      var top = roi.getBoundingClientRect().top + window.scrollY - 110;
      if (n > 0 && window.scrollY > top) window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    };
    /* settore */
    var sb = $('[data-s]', roi), next0 = $1('[data-next0]', roi);
    sb.forEach(function (b) {
      b.addEventListener('click', function () {
        form.settore = b.getAttribute('data-s');
        sb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        next0.disabled = false;
      });
    });
    /* cursori */
    $('[data-f]', roi).forEach(function (r) {
      var key = r.getAttribute('data-f'), out = $1('[data-v="' + key + '"]', roi), unit = r.getAttribute('data-unit') || '';
      var paint = function () {
        var v = parseInt(r.value, 10); form[key] = v;
        if (out) out.textContent = unit === 'money' ? '€' + v : v;
        var pc2 = (v - r.min) / (r.max - r.min) * 100;
        r.style.background = 'linear-gradient(90deg,var(--terra-d) 0%,var(--terra-d) ' + pc2 + '%,rgba(25,23,20,.2) ' + pc2 + '%)';
      };
      r.addEventListener('input', paint); paint();
    });
    $('[data-go]', roi).forEach(function (b) {
      b.addEventListener('click', function () { go(parseInt(b.getAttribute('data-go'), 10)); });
    });
    /* formula: src/lib/roi.ts */
    var calcRoi = function (p) {
      var ra = (p.ore_admin || 0) * 0.65 * p.costo_orario * 52;
      var rd = p.contestazioni * 12 * 180;
      var rc = p.operatori * 1.0 * p.costo_orario * 52;
      var rt = ra + rd + rc;
      var c = p.operatori * 25 * 12;
      return { ra: ra, rd: rd, rc: rc, rt: rt, c: c, pay: rt > 0 ? Math.ceil(c / (rt / 12)) : 0, roi: c > 0 ? Math.round((rt - c) / c * 100) : 0 };
    };
    var count = function (el, target, ms) {
      if (reduce || target === 0) { el.textContent = eur0.format(Math.round(target)); return; }
      var t0 = performance.now();
      (function tick(t) {
        var p = Math.min((t - t0) / ms, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = eur0.format(Math.round(target * e));
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    };
    var err = $1('[data-err]', roi);
    $1('[data-calc]', roi).addEventListener('click', function () {
      var nome = $1('[name=nome]', roi).value.trim(), email = $1('[name=email]', roi).value.trim();
      if (!nome || !email) { err.textContent = 'Compila nome e email'; err.hidden = false; return; }
      err.hidden = true;
      var r = calcRoi(form);
      go(3);
      count($1('[data-r="ra"]', roi), r.ra, 1400);
      count($1('[data-r="rd"]', roi), r.rd, 1400);
      count($1('[data-r="rc"]', roi), r.rc, 1400);
      count($1('[data-r="rt"]', roi), r.rt, 1600);
      $1('[data-r="pay"]', roi).textContent = r.pay;
      $1('[data-r="roi"]', roi).textContent = r.roi + '%';
      $1('[data-r="proto"]', roi).hidden = false;
    });
  }

  /* ---------- guida: barra di lettura e indice laterale che si accende ---------- */
  var doc = $1('[data-doc]');
  if (doc) {
    var bar = $1('[data-bar]');
    var links = $('.pp-toc a'), heads = links.map(function (a) { return document.getElementById(a.getAttribute('data-t')); });
    var frame = function () {
      var y = window.scrollY || window.pageYOffset;
      var top = doc.getBoundingClientRect().top + y, h = doc.offsetHeight;
      var p = Math.min(1, Math.max(0, (y + window.innerHeight * 0.35 - top) / h));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      var cur = -1;
      heads.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
    };
    window.addEventListener('scroll', frame, { passive: true });
    window.addEventListener('resize', frame);
    frame();
  }
})();
