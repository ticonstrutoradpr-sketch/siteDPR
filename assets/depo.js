/* Depoimentos da home, 3a versao (estilo em assets/depo.css). Textos em <script id="depo-dados">: {nome, local,
   iniciais, texto, destaque}; o trecho "destaque" vai em italico areia. Troca a cada 9 s com a secao na tela (sem pausa
   por mouse: a secao ocupa a tela no computador); pausa com foco do teclado; clicar num nome troca. */
(function () {
  var sec = document.querySelector('.depo');
  if (!sec) return;
  var dados = []; try { dados = JSON.parse(document.getElementById('depo-dados').textContent); } catch (e) {}
  var N = dados.length; if (!N) return;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var troca = sec.querySelector('.depo-troca'), frase = sec.querySelector('.depo-frase'), qNome = sec.querySelector('.depo-quem b'), qLocal = sec.querySelector('.depo-quem span');
  var mono = sec.querySelector('.depo-mono span'), itens = [].slice.call(sec.querySelectorAll('.depo-indice li'));
  var TEMPO = 9000, i = 0, vendo = false, foco = false, ocupado = false;
  sec.style.setProperty('--tempo', TEMPO + 'ms');
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  function texto(d) {
    var t = esc(d.texto);
    if (d.destaque) t = t.replace(esc(d.destaque), '<em>' + esc(d.destaque) + '</em>');
    return t;
  }
  function parado() { sec.classList.toggle('parado', calmo || !vendo || foco); }
  function ativo() {
    itens.forEach(function (li, k) { li.classList.remove('atual'); li.querySelector('button').setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    void sec.offsetWidth;
    itens[i].classList.add('atual');
  }
  function mostra(n) {
    n = (n + N) % N;
    if (n === i || ocupado) return;
    ocupado = true; i = n; ativo();
    var d = dados[i];
    if (calmo) { frase.innerHTML = texto(d); qNome.textContent = d.nome; qLocal.textContent = d.local; mono.textContent = d.iniciais; ocupado = false; return; }
    troca.classList.add('sai');
    setTimeout(function () {
      frase.innerHTML = texto(d); qNome.textContent = d.nome; qLocal.textContent = d.local; mono.textContent = d.iniciais;
      troca.classList.remove('sai'); troca.classList.add('entra');
      void troca.offsetWidth;
      troca.classList.remove('entra');
      setTimeout(function () { ocupado = false; }, 1000);
    }, 900);
  }
  frase.innerHTML = texto(dados[0]);
  sec.addEventListener('animationend', function (e) { if (e.animationName === 'depo-tempo' && !ocupado) mostra(i + 1); });
  itens.forEach(function (li, k) { li.querySelector('button').addEventListener('click', function () { mostra(k); }); });
  sec.addEventListener('focusin', function () { foco = true; parado(); });
  sec.addEventListener('focusout', function () { foco = false; parado(); });

  /* curvas de nivel bem suaves no fundo, tom sobre tom (como a vitrine) */
  var cv = sec.querySelector('.depo-curvas'), gc = cv && cv.getContext('2d'), CW = 0, CH = 0, PASSO = 24, NIV = [], grade = null, t0 = performance.now(), ultimo = 0;
  for (var v = -2.1; v <= 2.11; v += .3) NIV.push(v);
  function mede() { var d = Math.min(2, window.devicePixelRatio || 1); CW = sec.clientWidth; CH = sec.clientHeight; cv.width = Math.round(CW * d); cv.height = Math.round(CH * d); gc.setTransform(d, 0, 0, d, 0, 0); }
  function relevo(x, y, t) { var u = x / 340, w = y / 340, s = 4.4; return Math.sin(u * 1.2 + s + t * .1) * Math.cos(w * 1.05 - s + t * .07) + .6 * Math.sin((u + w) * 1.6 + s * 2.3 - t * .06) + .45 * Math.cos(Math.hypot(u - 2.6, w - 1.4) * 2.1 - t * .12); }
  function desenha(agora) {
    if (!CW) mede();
    var t = calmo ? 0 : (agora - t0) / 1000, cols = Math.ceil(CW / PASSO) + 1, rows = Math.ceil(CH / PASSO) + 1;
    if (!grade || grade.length !== cols * rows) grade = new Float32Array(cols * rows);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) grade[r * cols + c] = relevo(c * PASSO, r * PASSO, t);
    gc.clearRect(0, 0, CW, CH); gc.strokeStyle = '#CECECE';
    NIV.forEach(function (nv, k) {
      gc.beginPath();
      for (var r = 0; r < rows - 1; r++) for (var c = 0; c < cols - 1; c++) {
        var j = r * cols + c, a = grade[j], b = grade[j + 1], e = grade[j + cols + 1], f = grade[j + cols];
        var caso = (a > nv ? 1 : 0) | (b > nv ? 2 : 0) | (e > nv ? 4 : 0) | (f > nv ? 8 : 0);
        if (caso === 0 || caso === 15) continue;
        var x0 = c * PASSO, y0 = r * PASSO, q = [];
        if ((caso & 1) !== ((caso & 2) >> 1)) q.push(x0 + PASSO * (nv - a) / (b - a), y0);
        if (((caso & 2) >> 1) !== ((caso & 4) >> 2)) q.push(x0 + PASSO, y0 + PASSO * (nv - b) / (e - b));
        if (((caso & 4) >> 2) !== ((caso & 8) >> 3)) q.push(x0 + PASSO * (nv - f) / (e - f), y0 + PASSO);
        if (((caso & 8) >> 3) !== (caso & 1)) q.push(x0, y0 + PASSO * (nv - a) / (f - a));
        if (q.length >= 4) { gc.moveTo(q[0], q[1]); gc.lineTo(q[2], q[3]); }
        if (q.length === 8) { gc.moveTo(q[4], q[5]); gc.lineTo(q[6], q[7]); }
      }
      gc.globalAlpha = k % 3 === 0 ? .75 : .38; gc.lineWidth = k % 3 === 0 ? .9 : .55; gc.stroke();
    });
    gc.globalAlpha = 1;
  }
  if (cv) {
    (function gira(agora) { if ((vendo || !ultimo) && agora - ultimo > 100) { ultimo = agora; desenha(agora); } if (!calmo) requestAnimationFrame(gira); })(performance.now());
    window.addEventListener('resize', function () { mede(); desenha(performance.now()); });
  }

  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      vendo = e.isIntersecting;
      document.body.classList.toggle('na-depo', vendo);
      if (vendo && !sec.classList.contains('vis')) { sec.classList.add('vis'); ativo(); }
    });
    parado();
  }, { threshold: .3 }).observe(sec);
})();
