/* Gruppo "confronti e settori": quadrante piccolo che avanza con la lettura (mai indietro) e confronto dinamico */
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* le lancette vanno solo in avanti, in base a quanto si e' scorso */
  var dials = $('.pc-folio .mdial'), maxm = 0;
  function setDial() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    var m = p * 240; if (m < maxm) m = maxm; maxm = m;
    dials.forEach(function (d) {
      var hh = d.querySelector('[data-dh]'), mm = d.querySelector('[data-dm]');
      if (hh) hh.style.transform = 'rotate(' + (m * 0.5 + 300) + 'deg)';
      if (mm) mm.style.transform = 'rotate(' + (m * 6) + 'deg)';
    });
  }
  if (dials.length) { setDial(); window.addEventListener('scroll', setDial, { passive: true }); }

  /* confronto dinamico: dati e testi presi da content/competitors.ts del sito vero */
  var dataEl = document.getElementById('pc-data');
  if (!dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var sel = document.getElementById('pc-comp');
  function row(label, g, c) {
    function cell(v, cls) {
      return '<td class="c' + cls + '">' + (v ? '<span class="y" aria-hidden="true">✓</span><span class="sr">Sì</span>' : '<span class="n" aria-hidden="true">—</span><span class="sr">No</span>') + '</td>';
    }
    return '<tr' + (g && !c ? ' class="only"' : '') + '><th scope="row">' + label + '</th>' + cell(g, ' gt') + cell(c, '') + '</tr>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function show(id) {
    var x = D.list.filter(function (e) { return e.id === id; })[0]; if (!x) return;
    document.getElementById('pc-tag').textContent = x.tagline;
    var price = x.price != null ? D.copy.pricingLabel.replace('{eur}', String(x.price)) : '';
    document.getElementById('pc-price').textContent = price;
    document.getElementById('pc-price2').textContent = x.price != null ? price : '';
    document.getElementById('pc-name').textContent = x.name;
    document.getElementById('pc-body').innerHTML = D.keys.map(function (k) { return row(esc(D.labels[k]), D.geo[k], x.features[k]); }).join('');
  }
  sel.addEventListener('change', function () { show(sel.value); });
  var q = (location.hash || '').replace('#', '');
  if (q && D.list.some(function (e) { return e.id === q; })) { sel.value = q; show(q); }
})();
