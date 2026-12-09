/* GeoTapp, rivista di design. Lo stato iniziale nascosto lo mette solo questo file: senza JS (o con movimento ridotto) tutto resta visibile. */
(function () {
  var doc = document;
  /* sito Next: il prima-schermo e' nascosto dal CSS (html.v8-pre) finche' questo file non parte */
  doc.documentElement.classList.remove('v8-pre');
  /* etichette nella lingua della pagina: window.V8L (layout del sito), l'italiano se manca */
  var L = Object.assign({ pauseEnd: 'Termina pausa', pauseStart: 'Inizia pausa', pausedSince: 'In pausa dalle ', openSince: 'Turno aperto dalle ', navCald: 'Controlli caldaie', navFgas: 'Registro F-gas', navRep: 'Report & Prove' }, window.V8L || {});
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- menu mobile ---- */
  var sheet = doc.getElementById('sheet');
  var mbtn = doc.querySelector('.hd__menu');
  function setMenu(open) {
    if (!sheet || !mbtn) return;
    sheet.classList.toggle('is-open', open);
    mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    doc.documentElement.style.overflow = open ? 'hidden' : '';
  }
  if (mbtn) {
    mbtn.addEventListener('click', function () { setMenu(true); });
    sheet.querySelector('.sheet__x').addEventListener('click', function () { setMenu(false); });
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- tendine del menu (tocco e tastiera; il passaggio del mouse lo fa il CSS) ---- */
  var dds = Array.prototype.slice.call(doc.querySelectorAll('.mn__i'));
  function closeDd(except) { dds.forEach(function (d) { if (d !== except) { d.removeAttribute('data-open'); d.querySelector('button').setAttribute('aria-expanded', 'false'); } }); }
  dds.forEach(function (d) {
    d.querySelector('button').addEventListener('click', function () {
      var o = d.hasAttribute('data-open'); closeDd(d);
      if (o) d.removeAttribute('data-open'); else d.setAttribute('data-open', '');
      this.setAttribute('aria-expanded', o ? 'false' : 'true');
    });
  });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.mn__i')) closeDd(null); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDd(null); });

  /* ---- testatina: diventa carta dopo la prima pagina ---- */
  var hd = doc.querySelector('.hd');
  var hero = doc.querySelector('[data-hero]');
  function hdState() {
    if (!hd || !hero || hd.classList.contains('hd--solid')) return;
    hd.classList.toggle('is-solid', window.scrollY > 60);
  }
  var nights = Array.prototype.slice.call(doc.querySelectorAll('[data-night]'));
  function hdNight() {
    if (!hd) return;
    var y = (hd.offsetHeight || 68) / 2, on = false;
    nights.forEach(function (n) { var r = n.getBoundingClientRect(); if (r.top <= y && r.bottom > y) on = true; });
    hd.classList.toggle('hd--night', on);
  }
  window.addEventListener('scroll', function () { hdState(); hdNight(); }, { passive: true });
  hdState(); hdNight();


  /* ---- il quadrante: tutto e' funzione di un solo numero P (0..1) che NON torna mai indietro.
     Se si scorre all'indietro la lancetta resta dov'e', mai in senso antiorario. ---- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(m) { m = Math.round(m); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
  function seg(p, a, b) { return clamp01((p - a) / (b - a)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  var Q = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  function qdInit(sec) {
    var C = JSON.parse(sec.getAttribute('data-qd'));
    var hM = sec.querySelector('[data-hm]'), hH = sec.querySelector('[data-hh]'), disp = sec.querySelector('[data-disp]');
    var evs = Q('[data-ev]', sec), arcls = Q('[data-arcl]', sec), sealg = sec.querySelector('[data-sealg]');
    var gw = sec.querySelector('[data-gw]');
    var steps = Q('[data-steps] li', sec), cnt = sec.querySelector('[data-cnt]');
    var tt = sec.querySelector('[data-tt]'), fw = sec.querySelector('[data-fw]');
    var scr = {}; Q('[data-s]', sec).forEach(function (e) { scr[e.getAttribute('data-s')] = e; });
    var clock = sec.querySelector('[data-clock]'), pics = Q('[data-pic]', sec), note = sec.querySelector('[data-note]');
    var pb = sec.querySelector('[data-pb]'), chp = sec.querySelector('[data-chp] em');
    var goA = sec.querySelector('[data-go]'), goB = sec.querySelector('[data-end]');
    var tapa = sec.querySelector('[data-tap="a"]'), tapb = sec.querySelector('[data-tap="b"]');
    var HERO = !!C.hero;
    var ev = C.ev, kf = C.kf, E = C.end || {}, idx = {};
    ev.forEach(function (e, i) { if (!(e.k in idx)) idx[e.k] = i; });
    var iIn = idx['in'], iOut = idx['out'], iPause = idx['pause'], iRes = idx['resume'];
    var photoIdx = []; ev.forEach(function (e, i) { if (e.k === 'photo') photoIdx.push(i); });
    var m0 = ev[iIn].m, mOut = ev[iOut].m;
    var P = 0, lastM = -1e9, lastH = -1e9;
    sec._qd = { get P() { return P; } };

    function mAt(p) {
      for (var i = 1; i < kf.length; i++) {
        if (p <= kf[i][0]) {
          var a = kf[i - 1], b = kf[i], t = b[0] === a[0] ? 1 : (p - a[0]) / (b[0] - a[0]);
          return a[1] + (b[1] - a[1]) * ease(t);
        }
      }
      return kf[kf.length - 1][1];
    }
    function bump(p, a, b) { var t = seg(p, a, b); return t <= 0 || t >= 1 ? 0 : Math.sin(t * Math.PI); }
    function vis(el, v) { if (!el) return; el.style.opacity = v; el.style.visibility = v <= 0.01 ? 'hidden' : 'visible'; }

    function render(p) {
      if (p > P) P = p;           /* mai all'indietro */
      p = P;
      var m = mAt(p);
      /* angoli cumulativi: minuti m*6, ore m*0.5. Mai in calo, mai antiorari. */
      var aM = m * 6, aH = m * 0.5;
      if (aM < lastM) aM = lastM; if (aH < lastH) aH = lastH;
      lastM = aM; lastH = aH;
      hM.setAttribute('transform', 'rotate(' + aM.toFixed(2) + ' 450 450)'); hM.setAttribute('data-ang', aM.toFixed(2));
      hH.setAttribute('transform', 'rotate(' + aH.toFixed(2) + ' 450 450)'); hH.setAttribute('data-ang', aH.toFixed(2));
      disp.textContent = fmt(m);
      /* punti accesi */
      var lit = -1;
      ev.forEach(function (e, i) { var on = p >= e.p - 0.0001 && m >= e.m - 0.01; if (on) lit = i; evs[i].classList.toggle('lit', on); });
      arcls.forEach(function (a) { a.classList.toggle('on', m >= ev[+a.getAttribute('data-arcl')].m - 0.01); });
      if (cnt) cnt.textContent = lit + 1;
      if (HERO) return;
      /* sigillo e finestra */
      var sp = ease(seg(p, E.seal[0], E.seal[1]));
      sealg.style.opacity = sp;
      sealg.setAttribute('transform', 'translate(450 450) rotate(' + (-40 + 40 * sp).toFixed(2) + ') scale(' + (1.4 - 0.52 * sp).toFixed(3) + ')');
      var fade = 1 - 0.85 * sp;
      hM.style.opacity = fade; hH.style.opacity = fade; gw.style.opacity = fade;
      /* passo del testo */
      var sIdx = -1; steps.forEach(function (s, k) { if (lit >= +s.getAttribute('data-from')) sIdx = k; });
      steps.forEach(function (s, k) { s.style.opacity = sIdx < 0 ? 0.35 : (k === sIdx ? 1 : (k < sIdx ? 0.6 : 0.3)); });
      /* telefono */
      var pIn = ev[iIn].p, pOut = ev[iOut].p;
      var inTap = bump(p, pIn - 0.025, pIn + 0.045), outTap = bump(p, pOut - 0.025, pOut + 0.045);
      var isOpen = p >= pIn + 0.025, isDone = p >= E.done;
      vis(scr.idle, isOpen ? 0 : 1); vis(scr.open, isOpen && !isDone ? 1 : 0); vis(scr.done, isDone ? 1 : 0);
      tapa.style.opacity = inTap; tapa.style.transform = 'scale(' + (0.6 + 0.4 * inTap).toFixed(2) + ')';
      tapb.style.opacity = outTap; tapb.style.transform = 'scale(' + (0.6 + 0.4 * outTap).toFixed(2) + ')';
      goA.style.transform = 'scale(' + (1 - 0.07 * inTap).toFixed(3) + ')'; goB.style.transform = 'scale(' + (1 - 0.07 * outTap).toFixed(3) + ')';
      var pausedNow = iPause !== undefined && p >= ev[iPause].p && !(p >= ev[iRes].p);
      var paused = 0;
      if (iPause !== undefined) paused = Math.max(0, Math.min(m, ev[iRes].m) - ev[iPause].m);
      var worked = Math.max(0, Math.min(m, mOut) - m0 - paused);
      clock.firstChild.nodeValue = fmt(worked);
      if (pb) { pb.textContent = pausedNow ? L.pauseEnd : L.pauseStart; pb.classList.toggle('on', pausedNow); }
      if (chp) chp.textContent = pausedNow ? L.pausedSince + fmt(ev[iPause].m) : L.openSince + fmt(m0);
      pics.forEach(function (el, k) { var pp = ev[photoIdx[k]].p; var t = ease(seg(p, pp, pp + 0.04)); vis(el, t); el.style.transform = 'translateY(' + (14 * (1 - t)).toFixed(1) + 'px)'; });
      var lastPh = ev[photoIdx[photoIdx.length - 1]].p; var tn = ease(seg(p, lastPh + 0.03, lastPh + 0.07));
      vis(note, tn); note.style.transform = 'translateY(' + (14 * (1 - tn)).toFixed(1) + 'px)';
      /* a destra: dal telefono al rapportino */
      var fp = ease(seg(p, E.fw[0], E.fw[1]));
      vis(fw, fp); fw.style.transform = 'translateY(' + (24 * (1 - fp)).toFixed(1) + 'px)';
      vis(tt, 1 - fp);
    }
    function placeTaps() {
      if (HERO) return;
      [[tapa, goA], [tapb, goB]].forEach(function (pr) {
        var dot = pr[0], btn = pr[1], scr = dot.parentNode;
        var sr = scr.getBoundingClientRect(), br = btn.getBoundingClientRect();
        var k = sr.width / scr.offsetWidth || 1;           /* eventuale scala del telefono */
        var cx = (br.left + br.width / 2 - sr.left) / k, cy = (br.top + br.height / 2 - sr.top) / k;
        dot.style.margin = '0'; dot.style.left = (cx - dot.offsetWidth / 2) + 'px'; dot.style.top = (cy - dot.offsetHeight / 2) + 'px';
      });
    }
    function reset() { P = 0; lastM = -1e9; lastH = -1e9; render(0); }
    reset();
    placeTaps();
    return { sec: sec, render: render, reset: reset, C: C, place: placeTaps };
  }
  var qds = Q('[data-qd]').map(qdInit);
  function placeAll() { qds.forEach(function (q) { q.place(); }); }
  window.addEventListener('resize', placeAll);
  window.addEventListener('load', placeAll);

  if (reduce || !window.gsap || !window.ScrollTrigger) { qds.forEach(function (q) { q.render(q.C.hero ? 0.8 : 1); }); return; }

  gsap.registerPlugin(ScrollTrigger);
  var $ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* ---- scorrimento morbido ---- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    $('a[href*="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var u = a.getAttribute('href').split('#');
        if (u[0] && u[0] !== 'index.html' && u[0] !== location.pathname.split('/').pop()) return;
        var t = doc.getElementById(u[1]);
        if (!t) return;
        e.preventDefault();
        lenis.scrollTo(t, { offset: 0, duration: 1.6 });
      });
    });
  }

  /* ---- entrata del primo schermo (tutte le larghezze) ---- */
  // con html.v8-in l'entrata l'ha gia' fatta il CSS (public/v8/v8-next.css): non si ripete
  var cssIn = doc.documentElement.classList.contains('v8-in');
  var heroImg = cssIn ? null : $('.hero__bg img')[0];
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  // 09/12/2026: entrata piu' corta (prima il sottotitolo compariva a ~1,9 s dall'avvio)
  if (heroImg) tl.from(heroImg, { scale: 1.12, duration: 2, ease: 'power2.out' }, 0);
  var ihImg = cssIn ? null : $('.ihero__img img')[0];
  if (ihImg) tl.from(ihImg, { scale: 1.12, duration: 2, ease: 'power2.out' }, 0);
  var lines = cssIn ? [] : $('[data-hero] .ln');
  if (lines.length) tl.from(lines, { yPercent: 115, duration: 0.95, stagger: 0.09 }, 0.05);
  var fades = cssIn ? [] : $('[data-hero] .hero__fade');
  if (fades.length) tl.from(fades, { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.08 }, 0.35);

  var mm = gsap.matchMedia();

  /* ---- entrate semplici, una volta (tutte le larghezze) ---- */
  var rv = $('[data-rv]');
  gsap.set(rv, { autoAlpha: 0, y: 34 });
  ScrollTrigger.batch(rv, {
    start: 'top 90%', once: true,
    onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.12, overwrite: true }); }
  });

  /* ---- la storia: le frasi si accendono una dopo l'altra ---- */
  $('[data-scrub]').forEach(function (el) {
    var s = $('.s', el);
    gsap.set(s, { opacity: 0.2 });
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 52%', scrub: 0.6 } })
      .to(s, { opacity: 1, duration: 1, stagger: 1, ease: 'none' });
  });

  /* ---- la linea fra un tocco e l'altro: resta vuota, i punti arrivano ---- */
  $('[data-tl]').forEach(function (el) {
    var line = $('.tl__line', el);
    var pts = $('.tl__pt', el);
    gsap.set(line, { scaleX: 0 });
    gsap.set(pts, { autoAlpha: 0, y: 14 });
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 35%', scrub: 0.5 } })
      .to(line, { scaleX: 1, ease: 'none', duration: 4 }, 0)
      .to(pts, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 1.15 }, 0);
  });

  /* ---- foto che si apre da una colonna al tutto schermo ---- */
  mm.add('(min-width: 1024px)', function () {
    $('[data-grow]').forEach(function (g) {
      var p = $('.ph', g)[0], im = $('img', g)[0];
      gsap.fromTo(p, { clipPath: 'inset(0% 31% 0% 31%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: g, start: 'top 92%', end: 'top 8%', scrub: 0.6 } });
      gsap.fromTo(im, { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: g, start: 'top 92%', end: 'top 8%', scrub: 0.6 } });
    });
    $('[data-reveal-photo]').forEach(function (g) {
      var p = $('.ph', g)[0], im = $('img', g)[0];
      if (!p) return;
      gsap.fromTo(p, { clipPath: 'inset(22% 18% 22% 18%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: g, start: 'top 90%', end: 'top 35%', scrub: 0.6 } });
      gsap.fromTo(im, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: g, start: 'top 90%', end: 'top 35%', scrub: 0.6 } });
    });
  });
  mm.add('(max-width: 1023px)', function () {
    $('[data-grow], [data-reveal-photo]').forEach(function (g) {
      var p = $('.ph', g)[0];
      if (!p) return;
      gsap.fromTo(p, { clipPath: 'inset(0% 14% 0% 14%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: g, start: 'top 90%', end: 'top 40%', scrub: 0.6 } });
    });
  });

  /* ---- capitoli fotografici: schermo bloccato, la foto cambia mestiere ---- */
  var chapters = doc.querySelector('.chapters');
  if (chapters) {
    mm.add('(min-width: 1024px)', function () {
      var chs = $('.ch', chapters);
      var n = chs.length;
      var items = $('.perchi li', chapters);
      function setActive(i) {
        var k = chs[i].getAttribute('data-k');
        items.forEach(function (li) { li.classList.toggle('on', li.getAttribute('data-k') === k); });
      }
      setActive(0);
      var ct = chs.map(function (c) { return $('.ch__txt', c)[0]; });
      gsap.set(ct.slice(1), { autoAlpha: 0, y: 46 });
      var figs = chs.map(function (c) { return $('.ch__fig', c)[0] || null; });
      figs.forEach(function (f, i) { if (f && i > 0) gsap.set(f, { clipPath: 'inset(100% 0% 0% 0%)' }); });
      var inner = figs.map(function (f) { return f ? $('img', f)[0] : null; });
      var t = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: chapters, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * (n - 1) * 0.5); },
          pin: true, scrub: 0.7, anticipatePin: 1,
          onUpdate: function (s) { setActive(Math.min(n - 1, Math.round(s.progress * (n - 1)))); }
        }
      });
      for (var i = 1; i < n; i++) {
        var at = i - 1;
        t.to(ct[i - 1], { autoAlpha: 0, y: -46, duration: 0.4 }, at + 0.1);
        if (figs[i]) {
          t.to(figs[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 }, at + 0.1);
          if (inner[i]) t.fromTo(inner[i], { scale: 1.3 }, { scale: 1, duration: 1 }, at + 0.1);
        }
        t.to(ct[i], { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.55);
      }
      t.to({}, { duration: 0.3 });
    });
  }

  /* ---- inserti notturni ---- */
  var nightSecs = $('[data-night]');
  if (nightSecs.length) {
    mm.add('(min-width: 1024px)', function () {
      var sts = [];
      nightSecs.forEach(function (sec) { sec.classList.add('is-pin'); });
      var made = [];
      nightSecs.forEach(function (sec) {
        var kind = sec.getAttribute('data-pin');
        var tl = null;
        var pinVars = function (len) { return { trigger: sec, start: 'top top', end: '+=' + Math.round(window.innerHeight * len), pin: true, scrub: 0.6, anticipatePin: 1 }; };
        if (kind === 'strum') tl = buildStrum(sec, pinVars);
        else if (kind === 'quadrante') {
          var q = qds.filter(function (x) { return x.sec === sec; })[0];
          ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=' + Math.round(window.innerHeight * q.C.len), pin: true, anticipatePin: 1,
            onUpdate: function (self) { q.render(self.progress); } });
          q.render(0);
        }
        if (tl) made.push(tl);
      });
      return function () { nightSecs.forEach(function (sec) { sec.classList.remove('is-pin'); }); };
    });
    mm.add('(max-width: 1023px)', function () {
      qds.forEach(function (q) {
        if (q.C.hero) return;
        q.reset();
        var played = false, raf = 0;
        function play() {
          if (played) return; played = true;
          var t0 = performance.now(), dur = 11000;
          (function step(t) { var p = Math.min(1, (t - t0) / dur); q.render(p); if (p < 1) raf = requestAnimationFrame(step); })(t0);
        }
        ScrollTrigger.create({ trigger: $('.qd__d', q.sec)[0], start: 'top 70%', once: true, onEnter: play });
      });
      nightSecs.forEach(function (sec) {
        if (sec.getAttribute('data-pin') === 'quadrante') return;
        var els = $('.stage__txt, .tt, .fw, .n2__t, .chart, .cnt, .vl', sec);
        gsap.set(els, { autoAlpha: 0, y: 30 });
        ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12, overwrite: true }); } });
      });
    });
  }

  function buildStrum(sec, pinVars) {
    var tt = $('[data-tt]', sec)[0], fw = $('[data-fw]', sec)[0];
    var steps = $('[data-steps] li', sec), navs = $('[data-nav]', sec), cards = $('[data-card]', sec);
    var cc = $('[data-cc]', sec), ap = $('[data-ap]', sec);
    var fv = {}; $('[data-fv]', sec).forEach(function (e) { fv[e.getAttribute('data-fv')] = e; });
    gsap.set(cc.concat(ap), { autoAlpha: 0, y: 12 });
    gsap.set(fv.fgas, { autoAlpha: 0 }); gsap.set(fv.cald, { autoAlpha: 1 });
    gsap.set(steps, { opacity: 0.3 });
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: pinVars(1.3) });
    tl.from(tt, { y: 70, autoAlpha: 0, duration: 0.55 }, 0).from(fw, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.7 }, 0.1);
    tl.to(cc, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.2 }, 0.6);
    tl.to(fv.cald, { autoAlpha: 0, duration: 0.3 }, 2.2).to(fv.fgas, { autoAlpha: 1, duration: 0.3 }, 2.2);
    tl.to(ap, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.2 }, 2.5);
    tl.to({}, { duration: 0.8 }, 3.6);
    var last = { st: -1 };
    tl.eventCallback('onUpdate', function () {
      var t = tl.time(), st = t < 2.2 ? 0 : 1;
      if (st !== last.st) {
        last.st = st;
        steps.forEach(function (x, k) { gsap.to(x, { opacity: k === st ? 1 : 0.3, duration: 0.25, overwrite: true }); });
        navs.forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-nav') === (st ? 'Registro F-gas' : 'Controlli caldaie')); });
        cards.forEach(function (c, i) { c.style.boxShadow = i === st ? '0 0 0 3px #FB730E' : 'none'; });
      }
    });
    return tl;
  }

  function buildStage(sec, kind, pinVars) {
    var idr = kind === 'idr';
    var scr = {}; $('[data-s]', sec).forEach(function (e) { scr[e.getAttribute('data-s')] = e; });
    var tt = $('[data-tt]', sec)[0], fw = $('[data-fw]', sec)[0];
    var steps = $('[data-steps] li', sec);
    var clock = $('[data-clock]', sec)[0];
    var pics = $('[data-pic]', sec), note = $('[data-note]', sec)[0];
    var fvs = {}; $('[data-fv]', sec).forEach(function (e) { fvs[e.getAttribute('data-fv')] = e; });
    var navs = $('[data-nav]', sec);
    var trows = $('[data-trow]', sec), rp = $('[data-rp]', sec)[0], rpi = $('[data-rpi]', sec), seal = $('[data-seal]', sec)[0];
    var cards = $('[data-card]', sec);
    var tapa = $('[data-tap="a"]', sec)[0], tapb = $('[data-tap="b"]', sec)[0];
    var goA = $('[data-go]', sec)[0], goB = $('[data-end]', sec)[0];
    var cc = $('[data-cc]', sec), ap = $('[data-ap]', sec);

    /* stato di partenza */
    gsap.set([scr.open, scr.done], { autoAlpha: 0 });
    gsap.set(scr.idle, { autoAlpha: 1 });
    gsap.set(pics.concat([note]), { autoAlpha: 0, y: 14 });
    clock.firstChild.nodeValue = '00:00';
    gsap.set(trows, { autoAlpha: 0, x: 22 });
    var p1 = $('[data-p1]', sec)[0], p2 = $('[data-p2]', sec)[0];
    gsap.set(p1, { display: 'inline-block' }); gsap.set(p2, { display: 'none' });
    gsap.set(rpi, { opacity: 0.14 });
    gsap.set(seal, { autoAlpha: 0, scale: 1.35 });
    gsap.set(steps, { opacity: 0.3 });
    gsap.set([tapa, tapb], { autoAlpha: 0 });
    if (idr) { gsap.set(cc.concat(ap), { autoAlpha: 0, y: 12 }); gsap.set([fvs.fgas, fvs.rap], { autoAlpha: 0 }); gsap.set(fvs.cald, { autoAlpha: 1 }); }
    else { gsap.set(fvs.tim, { autoAlpha: 1 }); }

    var T = idr ? { s1: 1.9, tapA: 3.7, open: 4.0, ph1: 4.3, ph2: 5.1, nt: 5.4, tapB: 5.9, done: 6.15, rp: 6.25, seal: 7.0, end: 7.6 }
                : { tapA: 1.0, open: 1.35, ph: 2.4, nt: 2.9, s3: 3.5, tapB: 4.5, done: 4.8, rp: 5.1, seal: 5.9, end: 6.5 };
    var obj = { m: 0 };
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: pinVars(idr ? 2.3 : 2.0) });
    tl.from(tt, { y: 70, autoAlpha: 0, duration: 0.55 }, 0)
      .from(fw, { clipPath: 'inset(0% 100% 0% 0%)', duration: 0.7 }, 0.1);

    function tap(el, btn, at) {
      tl.fromTo(el, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.18 }, at)
        .to(btn, { scale: 0.93, duration: 0.14 }, at + 0.1)
        .to(btn, { scale: 1, duration: 0.14 }, at + 0.24)
        .to(el, { autoAlpha: 0, duration: 0.18 }, at + 0.3);
    }
    function swapScreen(from, to, at) {
      tl.to(from, { autoAlpha: 0, duration: 0.25 }, at).to(to, { autoAlpha: 1, duration: 0.25 }, at);
    }
    function appear(list, at, st, dur) { tl.to(list, { autoAlpha: 1, x: 0, y: 0, duration: dur || 0.3, stagger: st || 0.2 }, at); }

    if (idr) {
      appear(cc, 0.5, 0.2);
      /* fgas */
      tl.to(fvs.cald, { autoAlpha: 0, duration: 0.3 }, T.s1).to(fvs.fgas, { autoAlpha: 1, duration: 0.3 }, T.s1);
      appear(ap, T.s1 + 0.3, 0.2);
      tap(tapa, goA, T.tapA);
      swapScreen(scr.idle, scr.open, T.open);
      tl.to(fvs.fgas, { autoAlpha: 0, duration: 0.3 }, T.open).to(fvs.rap, { autoAlpha: 1, duration: 0.3 }, T.open);
      appear(trows.slice(0, 1), T.open + 0.1);
      tl.to(obj, { m: 8, duration: T.ph1 - T.open }, T.open);
      appear(pics.slice(0, 1), T.ph1, 0.2);
      tl.to(obj, { m: 142, duration: T.ph2 - T.ph1 }, T.ph1);
      appear(pics.slice(1, 2), T.ph2, 0.2);
      appear([note], T.nt);
      tl.to(obj, { m: 150, duration: T.tapB - T.ph2 }, T.ph2);
    } else {
      tap(tapa, goA, T.tapA);
      swapScreen(scr.idle, scr.open, T.open);
      appear(trows.slice(0, 1), T.open + 0.1);
      tl.to(obj, { m: 137, duration: T.ph - T.open }, T.open);
      appear(pics.concat([]), T.ph, 0.2);
      appear(trows.slice(1, 2), T.ph + 0.05);
      appear([note], T.nt);
      appear(trows.slice(2, 3), T.nt + 0.05);
      tl.to(obj, { m: 495, duration: T.tapB - T.ph }, T.ph);
    }
    tap(tapb, goB, T.tapB);
    swapScreen(scr.open, scr.done, T.done);
    appear(trows.slice(idr ? 1 : 3), T.done + 0.05);
    tl.to(rpi, { opacity: 1, duration: 0.25, stagger: 0.18 }, T.rp);
    tl.set(p1, { display: 'none' }, T.seal).set(p2, { display: 'inline-block' }, T.seal);
    tl.to(seal, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, T.seal);
    tl.to({}, { duration: T.end - T.seal - 0.3 }, T.seal + 0.3);

    function setNav(name) { navs.forEach(function (n) { n.classList.toggle('on', n.getAttribute('data-nav') === name); }); }
    function setStep(i) { steps.forEach(function (s, k) { gsap.to(s, { opacity: k === i ? 1 : 0.3, duration: 0.25, overwrite: true }); }); }
    var last = { st: -1, nav: '' };
    function update() {
      var t = tl.time();
      clock.firstChild.nodeValue = fmt(obj.m);
      var st, nav, hl = -1;
      if (idr) {
        st = t < T.s1 ? 0 : (t < T.open - 0.2 ? 1 : 2);
        nav = t < T.s1 ? L.navCald : (t < T.open ? L.navFgas : L.navRep);
        hl = t < T.s1 ? 0 : (t < T.tapA - 0.1 ? 1 : -1);
      } else {
        st = t < T.tapA + 0.4 ? 0 : (t < T.s3 ? 1 : 2);
        nav = 'Timbrature';
      }
      if (st !== last.st) { last.st = st; setStep(st); }
      if (nav !== last.nav) { last.nav = nav; setNav(nav); }
      cards.forEach(function (c, i) { c.style.boxShadow = i === hl ? '0 0 0 3px #FB730E' : 'none'; });
    }
    tl.eventCallback('onUpdate', update);
    update();
    return tl;
  }

  function buildLinea(sec, pinVars) {
    var chart = $('[data-chart]', sec)[0];
    var gps = $('[data-gp]', chart), segs = $('[data-seg]', chart), ticks = $('[data-tick]', chart);
    var cur = $('[data-cur]', chart)[0], curt = $('[data-curt]', chart)[0], cnt = $('[data-cnt]', sec)[0];
    var rule = $('[data-rule]', chart)[0];
    var pos = gps.map(function (g) { return parseFloat(g.style.left); });
    gsap.set(gps, { autoAlpha: 0, scale: 0.3 });
    gsap.set(ticks, { autoAlpha: 0, scaleY: 0 });
    gsap.set(segs, { clipPath: 'inset(0% 100% 0% 0%)' });
    gsap.set(cur, { display: 'block', left: '0%' });
    cnt.textContent = '0';
    var A = 0.7, B = 7.3, span = B - A;
    var obj = { p: 0 };
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: pinVars(1.6) });
    tl.from(chart, { autoAlpha: 0, y: 40, duration: 0.5 }, 0);
    tl.to(obj, { p: 100, duration: span }, A);
    var tm = pos.map(function (p) { return A + p / 100 * span; });
    gps.forEach(function (g, i) {
      tl.to(g, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, tm[i] - 0.05);
      tl.to(ticks[i], { autoAlpha: 1, scaleY: 1, duration: 0.3 }, tm[i] - 0.05);
    });
    segs.forEach(function (s, i) { tl.to(s, { clipPath: 'inset(0% 0% 0% 0%)', duration: tm[i + 1] - tm[i] }, tm[i]); });
    tl.to({}, { duration: 0.7 }, B);
    tl.eventCallback('onUpdate', function () {
      var p = obj.p;
      cur.style.left = p + '%';
      curt.textContent = fmt(450 + p / 100 * 570);
      var n = 0; pos.forEach(function (q) { if (p >= q - 0.5) n++; });
      cnt.textContent = n;
    });
    return tl;
  }

  ScrollTrigger.addEventListener('refresh', placeAll);
  /* ---- il quadrante dell'apertura: gira una volta, solo in avanti ---- */
  qds.forEach(function (q) {
    if (!q.C.hero) return;
    q.render(0);
    var t0 = 0, dur = 9000, endP = 0.8;
    function go(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); q.render(p * endP); if (p < 1) requestAnimationFrame(go); }
    setTimeout(function () { requestAnimationFrame(go); }, 1400);
  });

  /* ---- sfondi che si riallineano dopo i caratteri ---- */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
