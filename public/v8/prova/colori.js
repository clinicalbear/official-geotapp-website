/* PROVA locale: pannello per confrontare sulla pagina vera. Mai in produzione. */
(function(){
  var V=[['Oggi','oggi'],['Nuovo','nuovo']];
  var d=document.documentElement,q=new URLSearchParams(location.search).get('v'),k='prova_logo';
  var i=Math.min(1,+(q!==null?q:(localStorage.getItem(k)||1)));
  function su(n){i=n;localStorage.setItem(k,n);var v=V[n];d.dataset.prova=v[1];
    document.querySelectorAll('#pv button').forEach(function(b,j){b.setAttribute('aria-pressed',j===n)})}
  function monta(){if(document.getElementById('pv'))return;var p=document.createElement('div');p.id='pv';p.setAttribute('role','group');p.setAttribute('aria-label','Prova colori');
    V.forEach(function(v,j){var b=document.createElement('button');b.type='button';b.textContent=v[0];b.onclick=function(){su(j)};p.appendChild(b)});document.body.appendChild(p);su(i)}
  if(new URLSearchParams(location.search).has('nopv')){window.addEventListener('load',function(){su(i)});su(i);return}
  window.addEventListener('load',function(){setTimeout(monta,600)});su(i);
})();
