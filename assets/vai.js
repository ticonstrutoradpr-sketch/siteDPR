/* Troca de pagina com cortina: um circulo na cor do empreendimento nasce no ponto do clique e cobre a tela;
   a pagina nova (assets/emp.js) comeca coberta pela mesma cor e o circulo se fecha no centro.
   Usado pela vitrine da home e pelo "proximo empreendimento" no fim de cada pagina. */
(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dprVai = function (url, cor, x, y) {
    if (calmo || !document.body.animate) { window.location.href = url; return; }
    var W = window.innerWidth, H = window.innerHeight;
    if (x == null) { x = W / 2; y = H / 2; }
    try { sessionStorage.setItem('dprCortina', cor); } catch (e) {}
    var c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;z-index:300;pointer-events:none;background:' + cor;
    document.body.appendChild(c);
    var r = Math.ceil(Math.hypot(Math.max(x, W - x), Math.max(y, H - y))) + 4;
    var a = c.animate([{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)' }],
      { duration: 760, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
    var foi = false;
    var segue = function () { if (!foi) { foi = true; window.location.href = url; } };
    a.onfinish = segue;
    setTimeout(segue, 1100);
  };
  /* voltar pelo navegador traz a pagina da memoria ainda coberta: tira a cortina */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    [].forEach.call(document.querySelectorAll('div[style*="z-index:300"]'), function (c) { c.remove(); });
  });
})();
