/* "Voce ja tem o terreno?" (02/12/2026): no lugar da foto (ela nao gostou), um desenho fino dentro do arco que conta
   a historia da secao: o lote tracejado (Terreno), a planta (Projeto), as paredes sobem (Obra), telhado, porta e
   janela acesa (Chave). Repete sozinho enquanto a secao esta na tela. Curvas de nivel suaves no fundo do arco.
   Estilo em assets/dpr.css (.terreno-desenho). */
(function () {
  var fig = document.querySelector('.terreno-desenho');
  if (!fig) return;
  var svg = fig.querySelector('svg'), etapas = [].slice.call(fig.querySelectorAll('.td-etapas li'));
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  /* projecao isometrica: (x, y) no chao, z para cima */
  var S = 26, OX = 200, OY = 268;
  function P(x, y, z) { return [OX + (x - y) * .866 * S, OY + (x + y) * .5 * S - (z || 0) * S]; }
  function caminho(pts, fecha) { return pts.map(function (p, k) { var q = P(p[0], p[1], p[2]); return (k ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('') + (fecha ? 'Z' : ''); }
  function poe(classe, d, extra) {
    var el = document.createElementNS(NS, 'path');
    el.setAttribute('d', d); el.setAttribute('class', classe); el.setAttribute('pathLength', '1');
    if (extra) for (var k in extra) el.setAttribute(k, extra[k]);
    svg.appendChild(el); return el;
  }
  /* lote 0..7 x 0..5,5; casa 1,8..5,4 x 1,2..4,2, paredes ate 2,2, cumeeira ao longo de x a y=2,7 z=3,7 */
  var x0 = 1.8, x1 = 5.4, y0 = 1.2, y1 = 4.2, h = 2.2, yc = 2.7, hc = 3.7;
  /* 1 terreno */
  poe('td-lote', caminho([[-.4, -.4], [7.2, -.4], [7.2, 5.6], [-.4, 5.6]], true));
  poe('td-marco', caminho([[-.4, -.4, 0], [-.4, -.4, .5]])); poe('td-marco', caminho([[7.2, -.4, 0], [7.2, -.4, .5]]));
  poe('td-marco', caminho([[7.2, 5.6, 0], [7.2, 5.6, .5]])); poe('td-marco', caminho([[-.4, 5.6, 0], [-.4, 5.6, .5]]));
  /* 2 projeto: planta com divisoes */
  poe('td-planta', caminho([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true));
  poe('td-planta td-fino', caminho([[3.6, y0], [3.6, y1]]));
  poe('td-planta td-fino', caminho([[x0, 2.6], [3.6, 2.6]]));
  poe('td-planta td-fino', caminho([[3.6, y1], [3.6, y1]]));
  poe('td-cota', caminho([[x0, y1 + .7], [x1, y1 + .7]]));
  /* 3 obra: faces e arestas */
  poe('td-face td-face-frente', caminho([[x0, y1, 0], [x1, y1, 0], [x1, y1, h], [x0, y1, h]], true));
  poe('td-face td-face-lado', caminho([[x1, y0, 0], [x1, y1, 0], [x1, y1, h], [x1, y0, h]], true));
  poe('td-face td-face-frente td-laje', caminho([[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]], true));
  poe('td-parede', caminho([[x0, y1, 0], [x0, y1, h]])); poe('td-parede', caminho([[x1, y1, 0], [x1, y1, h]]));
  poe('td-parede', caminho([[x1, y0, 0], [x1, y0, h]]));
  poe('td-parede', caminho([[x0, y1, h], [x1, y1, h], [x1, y0, h]]));
  poe('td-parede', caminho([[x0, y1, h], [x0, y0, h], [x1, y0, h]]));
  /* 4 chave: telhado (empena na lateral direita), porta, janela acesa */
  poe('td-face td-telha', caminho([[x0, y1, h], [x1, y1, h], [x1, yc, hc], [x0, yc, hc]], true));
  poe('td-face td-empena', caminho([[x1, y0, h], [x1, y1, h], [x1, yc, hc]], true));
  poe('td-telhado', caminho([[x0, y1, h], [x0, yc, hc], [x1, yc, hc], [x1, y1, h]]));
  poe('td-telhado', caminho([[x1, y0, h], [x1, yc, hc]]));
  poe('td-luz', caminho([[4.1, y1, .7], [4.9, y1, .7], [4.9, y1, 1.5], [4.1, y1, 1.5]], true));
  poe('td-detalhe', caminho([[4.1, y1, .7], [4.9, y1, .7], [4.9, y1, 1.5], [4.1, y1, 1.5]], true));
  poe('td-detalhe', caminho([[2.4, y1, 0], [2.4, y1, 1.5], [3.1, y1, 1.5], [3.1, y1, 0]]));
  poe('td-detalhe td-fino', caminho([[x1, 1.9, .8], [x1, 2.9, .8], [x1, 2.9, 1.5], [x1, 1.9, 1.5]], true));
  /* caminho ate a porta */
  poe('td-detalhe td-fino', caminho([[2.75, y1], [2.75, 5.6]]));

  /* curvas de nivel suaves dentro do arco */
  var cv = fig.querySelector('canvas'), gc = cv.getContext('2d'), W = 0, H = 0, PASSO = 16, NIV = [], t0 = performance.now(), ultimo = 0, vendo = false;
  for (var v = -2.1; v <= 2.11; v += .3) NIV.push(v);
  function mede() { var d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); gc.setTransform(d, 0, 0, d, 0, 0); }
  function relevo(x, y, t) { var u = x / 160, w = y / 160; return Math.sin(u * 1.3 + 2.1 + t * .12) * Math.cos(w * 1.1 - 1.4 + t * .08) + .6 * Math.sin((u + w) * 1.5 + 5.2 - t * .07) + .45 * Math.cos(Math.hypot(u - 1.6, w - 2.2) * 2 - t * .14); }
  function curvas(agora) {
    if (!W) mede();
    var t = calmo ? 0 : (agora - t0) / 1000, cols = Math.ceil(W / PASSO) + 1, rows = Math.ceil(H / PASSO) + 1, g = new Float32Array(cols * rows);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) g[r * cols + c] = relevo(c * PASSO, r * PASSO, t);
    gc.clearRect(0, 0, W, H); gc.strokeStyle = '#CFC4B5';
    NIV.forEach(function (nv, k) {
      gc.beginPath();
      for (var r = 0; r < rows - 1; r++) for (var c = 0; c < cols - 1; c++) {
        var j = r * cols + c, a = g[j], b = g[j + 1], e = g[j + cols + 1], f = g[j + cols];
        var caso = (a > nv ? 1 : 0) | (b > nv ? 2 : 0) | (e > nv ? 4 : 0) | (f > nv ? 8 : 0);
        if (caso === 0 || caso === 15) continue;
        var X = c * PASSO, Y = r * PASSO, q = [];
        if ((caso & 1) !== ((caso & 2) >> 1)) q.push(X + PASSO * (nv - a) / (b - a), Y);
        if (((caso & 2) >> 1) !== ((caso & 4) >> 2)) q.push(X + PASSO, Y + PASSO * (nv - b) / (e - b));
        if (((caso & 4) >> 2) !== ((caso & 8) >> 3)) q.push(X + PASSO * (nv - f) / (e - f), Y + PASSO);
        if (((caso & 8) >> 3) !== (caso & 1)) q.push(X, Y + PASSO * (nv - a) / (f - a));
        if (q.length >= 4) { gc.moveTo(q[0], q[1]); gc.lineTo(q[2], q[3]); }
        if (q.length === 8) { gc.moveTo(q[4], q[5]); gc.lineTo(q[6], q[7]); }
      }
      gc.globalAlpha = k % 3 === 0 ? .7 : .35; gc.lineWidth = k % 3 === 0 ? .9 : .55; gc.stroke();
    });
    gc.globalAlpha = 1;
  }
  (function gira(agora) { if ((vendo || !ultimo) && agora - ultimo > 100) { ultimo = agora; curvas(agora); } if (!calmo) requestAnimationFrame(gira); })(performance.now());
  window.addEventListener('resize', function () { mede(); curvas(performance.now()); });

  /* (02/12, "faca mais realista, e tire aquela forma de porta"): a casa em 3D real do menu (assets/casa3d.js), solta
     na pagina, se construindo em loop: terreno vazio, paredes, telhado, luzes acesas. O desenho em linha acima fica
     de reserva (sem WebGL ou com menos movimento). */
  var tres = false, arcoEl = fig.querySelector('.td-arco');
  var NOMES3D = ['Terreno', 'Obra', 'Telhado', 'Chave'];
  function etapa3d(pz) {
    var n = pz <= 0 || pz >= .94 ? 0 : pz < .4 ? 1 : pz < .62 ? 2 : 3;
    etapas.forEach(function (li, k) { li.classList.toggle('atual', k === n); li.classList.toggle('foi', k < n); });
  }
  if (!calmo && 'IntersectionObserver' in window) {
    var perto = new IntersectionObserver(function (es) {
      if (!es.some(function (en) { return en.isIntersecting; })) return;
      perto.disconnect();
      import('/assets/casa3d.js').then(function (m) {
        svg.setAttribute('data-modo', 'como-funciona');
        m.inicia({ painel: fig, lado: arcoEl, svg: svg, loopMs: 9000, loopAtraso: .16, raio: 62, aoQuadro: etapa3d });
        if (!arcoEl.classList.contains('tem-3d')) return;
        tres = true; clearTimeout(relogio); fig.classList.remove('td-some');
        fig.classList.add('td-3d');
        etapas.forEach(function (li, k) { li.textContent = NOMES3D[k]; });
        fig.setAttribute('aria-label', 'Casa em 3D sendo construída no terreno: paredes, telhado e luzes acesas');
        if (vendo) fig.classList.add('aberto');
      }).catch(function () {});
    }, { rootMargin: '80% 0px' });
    perto.observe(fig);
  }

  /* as etapas: 1 terreno, 2 projeto, 3 obra, 4 chave; depois descansa e recomeca */
  var e = 0, relogio = null;
  function poeEtapa(n) {
    e = n; fig.setAttribute('data-etapa', n);
    etapas.forEach(function (li, k) { li.classList.toggle('atual', k === n - 1); li.classList.toggle('foi', k < n - 1); });
  }
  function ciclo() {
    clearTimeout(relogio);
    if (!vendo || tres) return;
    if (e < 4) { poeEtapa(e + 1); relogio = setTimeout(ciclo, e === 4 ? 4200 : 2300); }
    else { fig.classList.add('td-some'); relogio = setTimeout(function () { fig.classList.remove('td-some'); poeEtapa(0); relogio = setTimeout(ciclo, 700); }, 900); }
  }
  if (calmo) { poeEtapa(4); return; }
  new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      vendo = en.isIntersecting;
      if (tres) { fig.classList.toggle('aberto', vendo); return; }
      if (vendo && !relogio) { relogio = setTimeout(ciclo, 500); }
      else if (vendo && e === 0) ciclo();
      if (!vendo) { clearTimeout(relogio); relogio = null; }
    });
  }, { threshold: .35 }).observe(fig);
})();
