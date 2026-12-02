/* Troca de pagina suave: um veu marfim cobre a tela e a pagina nova (assets/emp.js) comeca coberta pelo mesmo veu,
   que se desfaz. Usado pela vitrine da home e pelo "proximo empreendimento" no fim de cada pagina.
   (A 1a versao era um circulo na cor do empreendimento; saiu junto com o resto quando ela pediu "mude tudo".) */
(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dprVai = function (url) {
    if (calmo || !document.body.animate) { window.location.href = url; return; }
    try { sessionStorage.setItem('dprCortina', '1'); } catch (e) {}
    var c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.className = 'dpr-veu-troca';
    c.style.cssText = 'position:fixed;inset:0;z-index:300;pointer-events:none;background:#F4F1EC';
    document.body.appendChild(c);
    var foi = false;
    var segue = function () { if (!foi) { foi = true; window.location.href = url; } };
    c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }).onfinish = segue;
    setTimeout(segue, 900);
  };
  /* voltar pelo navegador traz a pagina da memoria ainda coberta: tira o veu */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    [].forEach.call(document.querySelectorAll('.dpr-veu-troca'), function (c) { c.remove(); });
  });
})();
