/* Sobre a DPR em camadas (home e /sobre). Cada camada (.cam-c) tem uma profundidade em data-z:
   ao rolar ela sobe mais ou menos (perto anda mais), e no computador segue o mouse na mesma proporcao.
   A figura flutua sozinha (CSS). Sem zoom: a imagem nunca e ampliada alem do tamanho da tela. */
(function () {
  var secs = [].slice.call(document.querySelectorAll('.cam'));
  if (!secs.length) return;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = window.matchMedia('(pointer: fine)').matches;
  var mx = 0, my = 0, alvoX = 0, alvoY = 0, pedido = false;

  /* entrada (camadas.css): quando o alto da secao passa de 60% da tela, as nuvens abrem, a bolha nasce,
     o engenheiro pousa e o texto sobe. Uma vez so. */
  secs.forEach(function (s) {
    [].forEach.call(s.querySelectorAll('.cam-txt > *'), function (el, i) { el.style.setProperty('--i', i); });
    var entra = function () { s.classList.add('visivel', 'entrou'); };
    if (calmo || !('IntersectionObserver' in window)) { entra(); return; }
    new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) { if (e.isIntersecting) { entra(); ob.disconnect(); } });
    }, { rootMargin: '0px 0px -40% 0px' }).observe(s);
  });

  function quadro() {
    pedido = false;
    var H = window.innerHeight, perto = false;
    mx += (alvoX - mx) * .08; my += (alvoY - my) * .08;
    secs.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.bottom < -50 || r.top > H + 50) return;
      if (r.top < H * .6 && r.bottom > H * .4) perto = true;
      if (calmo) return;
      /* -1 quando a secao entra por baixo, 0 com ela presa no alto, 1 quando sai */
      var p = r.top > 0 ? -r.top / H : Math.min(1, -r.top / Math.max(1, s.offsetHeight - H));
      [].forEach.call(s.querySelectorAll('.cam-c'), function (c) {
        var z = +c.dataset.z;
        var y = -p * z * H * .22, x = 0;
        if (fino) { x = -mx * z * 22; y += -my * z * 14; }
        c.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      });
    });
    document.body.classList.toggle('na-cam', perto);
    if (Math.abs(alvoX - mx) > .002 || Math.abs(alvoY - my) > .002) pede();
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', pede);
  if (fino && !calmo) window.addEventListener('pointermove', function (e) {
    alvoX = e.clientX / window.innerWidth * 2 - 1; alvoY = e.clientY / window.innerHeight * 2 - 1; pede();
  }, { passive: true });
  quadro();
})();
