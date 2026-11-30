/* Sobre a DPR na home: palavras se acendem com a rolagem, fatos e link aparecem no fim, fotos se revelam em camadas.
   No celular a frase se acende inteira (em sequencia) quando chega na tela. */
(function () {
  var sec = document.querySelector('.inst');
  if (!sec) return;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var palavras = [].slice.call(sec.querySelectorAll('.inst-frase span')), fotos = [].slice.call(sec.querySelectorAll('.inst-foto'));
  var limita = function (v) { return Math.max(0, Math.min(1, v)); };
  var VEL = [-60, -140, -220], pedido = false;
  function quadro() {
    pedido = false;
    var H = window.innerHeight, r = sec.getBoundingClientRect(), cel = window.innerWidth < 900;
    document.body.classList.toggle('na-inst', r.top < H * .8 && r.bottom > H * .2);
    if (calmo) return;
    if (cel) {
      var vis = limita((H - r.top) / (H * .9));
      if (vis > .25) palavras.forEach(function (w) { w.classList.add('acesa'); });
      sec.style.setProperty('--fim', limita((vis - .3) / .3).toFixed(3));
      fotos.forEach(function (f, i) { f.style.setProperty('--rv', limita((vis - .2 - i * .12) / .4).toFixed(3)); f.style.setProperty('--py', '0'); });
      return;
    }
    var p = limita(-r.top / Math.max(1, sec.offsetHeight - H)), entra = limita((H - r.top) / H), n = palavras.length;
    palavras.forEach(function (w, i) { w.classList.toggle('acesa', p * 1.25 > (i + 1) / n); });
    sec.style.setProperty('--fim', limita((p - .72) / .2).toFixed(3));
    fotos.forEach(function (f, i) {
      f.style.setProperty('--rv', limita((entra - .35 - i * .15) / .45).toFixed(3));
      f.style.setProperty('--py', (p * VEL[i % VEL.length]).toFixed(1));
    });
  }
  palavras.forEach(function (w, i) { w.style.setProperty('--i', i); });
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  window.addEventListener('resize', quadro);
  quadro();
})();
