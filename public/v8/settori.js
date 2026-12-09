/* Pagine di settore: entrata dei testi e dei finti schermi, con un breve scrub. Senza JS o con movimento ridotto resta tutto visibile. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  gsap.registerPlugin(ScrollTrigger);

  $('[data-tool]').forEach(function (art) {
    var txt = $('.tool__n, .tool__h, .tool__scene, .tool__d > div', art);
    gsap.set(txt, { autoAlpha: 0, y: 26 });
    ScrollTrigger.create({ trigger: art, start: 'top 82%', once: true,
      onEnter: function () { gsap.to(txt, { autoAlpha: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .09 }); } });
    var devs = $('.tt, .fw', art);
    gsap.set(devs, { autoAlpha: 0, y: 44 });
    ScrollTrigger.create({ trigger: art, start: 'top 72%', once: true,
      onEnter: function () { gsap.to(devs, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .14 }); } });
    var st = $('[data-st]', art), pops = $('[data-pop]', art), draws = $('[data-draw]', art);
    if (!st.length && !pops.length && !draws.length) return;
    gsap.set(st, { autoAlpha: 0, y: 12 });
    gsap.set(pops, { scale: 0, autoAlpha: 0 });
    draws.forEach(function (p) { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; });
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: art, start: 'top 62%', end: 'top 12%', scrub: .6 } });
    if (st.length) tl.to(st, { autoAlpha: 1, y: 0, duration: .4, stagger: .35 }, 0);
    if (pops.length) tl.to(pops, { scale: 1, autoAlpha: 1, duration: .35, ease: 'back.out(2.2)', stagger: .22 }, 0);
    if (draws.length) tl.to(draws, { strokeDashoffset: 0, duration: 2 }, 0.2);
  });

  /* Emergenze: quattro pannelli, uno dopo l'altro */
  $('[data-emp]').forEach(function (p) {
    gsap.set(p, { autoAlpha: 0, y: 36 });
    ScrollTrigger.create({ trigger: p, start: 'top 88%', once: true,
      onEnter: function () { gsap.to(p, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }); } });
  });
  $('[data-emp]').forEach(function (p) {
    var pops = $('[data-pop]', p), st = $('[data-st]', p);
    if (!pops.length && !st.length) return;
    gsap.set(pops, { scale: 0, autoAlpha: 0 }); gsap.set(st, { autoAlpha: 0, y: 10 });
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: p, start: 'top 70%', end: 'top 20%', scrub: .6 } });
    if (pops.length) tl.to(pops, { scale: 1, autoAlpha: 1, duration: .3, ease: 'back.out(2)', stagger: .2 }, 0);
    if (st.length) tl.to(st, { autoAlpha: 1, y: 0, duration: .4, stagger: .3 }, 0);
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
