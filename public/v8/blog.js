/* Blog v8: filtri, quadrante piccolo (solo in senso orario, cumulativo), barra di lettura, indice laterale */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* filtri per tema: la pagina impaginata lascia il posto a un elenco dei pezzi del tema */
  var pills = $('.bl-pill');
  /* sul sito vero il filtro lo fa React (BlogClient): qui solo nel prototipo statico, dove c'e' [data-mag] */
  if (pills.length && $('[data-mag]')[0] && $('.bl-res')[0]) {
    var mag = $('[data-mag]')[0], res = $('.bl-res')[0];
    var items = $('.bl-res [data-f]'), empty = $('.bl-res .bl-empty')[0];
    pills.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k');
        pills.forEach(function (x) { x.classList.toggle('is-on', x === b); });
        var all = k === 'tutti';
        mag.hidden = !all; res.hidden = all;
        var n = 0;
        items.forEach(function (it) {
          var on = all || it.getAttribute('data-f') === k;
          it.hidden = !on; if (on) n++;
        });
        if (empty) empty.hidden = n > 0;
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    });
  }

  /* quadrante dell'indice: angoli cumulativi, mai in calo */
  var dials = $('.mdial').filter(function (d) { return !d.classList.contains('mdial--t'); });
  var maxm = 0;
  function setDial(m) {
    if (m < maxm) m = maxm; maxm = m;
    dials.forEach(function (d) {
      var h = d.querySelector('[data-dh]'), mn = d.querySelector('[data-dm]');
      if (h) h.style.transform = 'rotate(' + (m * 0.5 + 300) + 'deg)';
      if (mn) mn.style.transform = 'rotate(' + (m * 6) + 'deg)';
    });
  }
  setDial(0);

  /* timer da cucina dell'articolo: la lancetta dei minuti parte sul segno della durata e torna verso le 12.
     Angolo minuti = minuti rimasti x 6; secondi = minuti rimasti x 360 (un giro per minuto); spicchio dalle 12 ai minuti. */
  var timers = $('.mdial--t');
  function setTimer(rem) {
    var ang = rem * 6;
    timers.forEach(function (d) {
      var m = d.querySelector('[data-tm]'), s = d.querySelector('[data-ts]'), w = d.querySelector('[data-tw]');
      if (m) m.style.transform = 'rotate(' + ang + 'deg)';
      if (s) s.style.transform = 'rotate(' + (rem * 360) + 'deg)';
      if (w) {
        var r = 19, a = Math.min(ang, 359.99) * Math.PI / 180;
        var x = 24 + r * Math.sin(a), y = 24 - r * Math.cos(a);
        w.setAttribute('d', ang <= 0.01 ? 'M24 24' : 'M24 24 L24 ' + (24 - r) + ' A ' + r + ' ' + r + ' 0 ' + (ang > 180 ? 1 : 0) + ' 1 ' + x.toFixed(3) + ' ' + y.toFixed(3) + ' Z');
      }
    });
  }


  /* blocchi in sovrimpressione: la foto fa un leggero zoom-out scorrendo, il testo sale; fermo con movimento ridotto */
  if (!reduce && window.gsap && window.ScrollTrigger) {
    $('[data-ov]').forEach(function (ov) {
      var im = ov.querySelector('.ov__img'), tx = ov.querySelector('[data-ovt]');
      gsap.fromTo(im, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: ov, start: 'top bottom', end: 'center center', scrub: 0.6 } });
      gsap.from(tx.children, { y: 34, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: ov, start: 'top 72%', once: true } });
    });
  }

  var main = document.querySelector('[data-read]');
  var bar = document.querySelector('[data-bar]');
  var art = document.querySelector('[data-art]');
  var left = document.querySelector('[data-left]');
  var total = main ? parseInt(main.getAttribute('data-read'), 10) : 0;
  var links = $('.rd-toc a'), heads = links.map(function (a) { return document.getElementById(a.getAttribute('data-t')); });

  var target = total, shown = total, raf = 0;
  setTimer(total);
  function tick() {
    raf = 0;
    shown += (target - shown) * 0.18;
    if (Math.abs(target - shown) < 0.0005) shown = target;
    setTimer(shown);
    if (shown !== target) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function frame() {
    var y = window.scrollY || window.pageYOffset;
    if (art) {
      var top = art.getBoundingClientRect().top + y, h = art.offsetHeight;
      var p = Math.min(1, Math.max(0, (y + window.innerHeight * 0.35 - top) / h));
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      /* orologio di lettura: funzione pura della posizione, nei due sensi; la lancetta raggiunge il bersaglio con smorzamento */
      target = total * (1 - p);   /* minuti rimasti: funzione pura della posizione */
      if (left) { var u = left.getAttribute('data-unit') || 'min'; left.textContent = reduce ? (total + ' ' + u) : (Math.max(0, Math.ceil(target)) + ' ' + u); }
      if (!reduce) kick();
      var cur = -1;
      heads.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
    } else if (!reduce) {
      var doc = document.documentElement;
      var q = y / Math.max(1, doc.scrollHeight - window.innerHeight);
      setDial(q * 24);
    }
  }
  window.addEventListener('scroll', frame, { passive: true });
  window.addEventListener('resize', frame);
  frame();
})();
