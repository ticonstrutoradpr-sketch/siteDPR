/* Paginas dos empreendimentos, 2a versao "revista de luxo" (estilo em assets/emp.css):
   entradas suaves ([data-ep] e .ep-revela ganham .vis ao aparecer), leve paralaxe nas fotos grandes, numeros que
   contam, topo claro sobre a foto da abertura, e o "proximo empreendimento" com a troca suave (assets/vai.js). */
(function () {
  var doc = document.documentElement, body = document.body;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* chegada: o veu marfim da troca de pagina se desfaz */
  var veio = null;
  try { veio = sessionStorage.getItem('dprCortina'); sessionStorage.removeItem('dprCortina'); } catch (e) {}
  if (veio && !calmo && body.animate) {
    var v = document.createElement('div');
    v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:fixed;inset:0;z-index:300;pointer-events:none;background:#F4F1EC';
    body.appendChild(v);
    v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 100, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }).onfinish = function () { v.remove(); };
  }

  /* entradas */
  /* a foto que se revela nasce escondida pelo proprio clip-path, e o IntersectionObserver nao ve elemento com area
     visivel zero: observa-se o pai (a moldura ou o botao) e a classe vai para a foto */
  var alvos = $$('[data-ep], .ep-revela');
  if (calmo || !('IntersectionObserver' in window)) alvos.forEach(function (el) { el.classList.add('vis'); });
  else {
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        (e.target.__epAlvo || e.target).classList.add('vis');
        ob.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    alvos.forEach(function (el) {
      var olha = el.classList.contains('ep-revela') ? el.parentElement : el;
      olha.__epAlvo = el;
      ob.observe(olha);
    });
  }

  /* numeros que contam ao aparecer */
  var fmt = function (v, casas) { return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }); };
  $$('[data-valor]').forEach(function (el) {
    var alvo = parseFloat(el.getAttribute('data-valor')), casas = +el.getAttribute('data-casas') || 0;
    if (calmo || !('IntersectionObserver' in window)) return;
    el.textContent = fmt(0, casas);
    new IntersectionObserver(function (es, o) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        o.disconnect();
        var t0 = performance.now();
        (function passo(agora) {
          var k = limita((agora - t0) / 1800, 0, 1), q = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(alvo * q, casas);
          if (k < 1) requestAnimationFrame(passo);
        })(t0);
      });
    }, { threshold: .5 }).observe(el);
  });

  /* rolagem: paralaxe leve, topo claro sobre a abertura e veu do topo depois dela */
  var abre = $('.ep-abre'), fotoAbre = abre && $('.ep-abre-foto', abre), larga = $$('.ep-larga'), topoEl = $('.topo'), yAntes = window.scrollY;
  function quadro() {
    pedido = false;
    var H = window.innerHeight, y = window.scrollY;
    if (!calmo) {
      if (fotoAbre && y < H * 1.2) fotoAbre.style.setProperty('--ep-desce', (y * .28).toFixed(1) + 'px');
      larga.forEach(function (f) {
        var r = f.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) return;
        var c = (r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2);
        f.style.setProperty('--py', (c * -9).toFixed(2) + '%');
      });
    }
    var sobre = abre ? abre.getBoundingClientRect().bottom > 80 : false;
    body.classList.toggle('ep-sobre-foto', sobre);
    if (topoEl && !doc.classList.contains('menu-aberto')) {
      topoEl.classList.toggle('fundo', !sobre);
      if (sobre || y < yAntes - 4) topoEl.classList.remove('fora');
      else if (y > yAntes + 6) topoEl.classList.add('fora');
    }
    yAntes = y;
  }
  var pedido = false;
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  window.addEventListener('resize', quadro);
  quadro();

  /* foto ampliada pelo teclado (as fotos do mosaico sao botoes; o clique e do dpr.js, pelo data-galeria) */

  /* proximo empreendimento: troca suave */
  var prox = $('.ep-prox');
  if (prox) prox.addEventListener('click', function (e) {
    if (!window.dprVai || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.dprVai(prox.getAttribute('href'));
  });
})();
