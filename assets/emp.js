/* Paginas dos empreendimentos: as animacoes (estilo em assets/emp.css).
   1. abertura: o nome gigante recortado numa camada da cor do empreendimento, com a foto atras; ao rolar as letras
      crescem e a cor se desfaz ate a foto encher a tela, e entram o nome, a situacao e as etiquetas.
   2. apresentacao: o texto acende palavra por palavra com a rolagem.
   3. diferenciais: secao presa; a rolagem troca o item e a foto sobe de baixo numa moldura em arco.
   4. numeros: contam quando aparecem.
   5. galeria: secao presa no computador; a rolagem anda de lado e as fotos se viram em profundidade.
   6. localizacao: curvas de nivel do terreno, tom sobre tom (como a vitrine da home).
   7. proximo empreendimento: a foto segue o mouse e o clique troca de pagina com a cortina (assets/vai.js). */
(function () {
  var doc = document.documentElement, body = document.body;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (v) { v = limita(v, 0, 1); return v * v * (3 - 2 * v); };
  var celular = function () { return window.innerWidth < 900; };
  var SVG = 'http://www.w3.org/2000/svg';

  /* ---------- chegada: a cortina da cor do empreendimento se fecha no centro ---------- */
  var corCortina = null;
  try { corCortina = sessionStorage.getItem('dprCortina'); sessionStorage.removeItem('dprCortina'); } catch (e) {}
  if (corCortina && !calmo && body.animate) {
    var cc = document.createElement('div');
    cc.className = 'ep-cortina'; cc.setAttribute('aria-hidden', 'true'); cc.style.setProperty('--cortina', corCortina);
    body.appendChild(cc);
    var R = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) / 2) + 4;
    var an = cc.animate([{ clipPath: 'circle(' + R + 'px at 50% 50%)' }, { clipPath: 'circle(0px at 50% 50%)' }],
      { duration: 900, delay: 120, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
    an.onfinish = function () { cc.remove(); };
  }

  /* ---------- 1. abertura ---------- */
  var abre = $('.ep-abre'), fixoA = abre && $('.ep-abre-fixo', abre), svg = abre && $('.ep-mascara', abre);
  var zoom = null, corRect = null, linhas = [], ox = 0, oy = 0;
  var tintaClara = body.classList.contains('ep-tinta-clara');
  function montaMascara() {
    if (!svg) return;
    var W = fixoA.clientWidth, H = fixoA.clientHeight;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var textos = $$('text', svg);
    /* mede com 100 px e acha o tamanho que cabe em 88% da largura (e no maximo 30% da altura por linha) */
    textos.forEach(function (t) { t.setAttribute('font-size', '100'); });
    var maior = 1;
    textos.forEach(function (t) { maior = Math.max(maior, t.getComputedTextLength()); });
    var fs = Math.min((W * (celular() ? .9 : .84)) / maior * 100, H * (celular() ? .2 : .3));
    var alt = fs * .98, total = alt * textos.length, y0 = H * .5 - total / 2 + alt * .78;
    textos.forEach(function (t, i) { t.setAttribute('font-size', fs.toFixed(1)); t.setAttribute('x', (W / 2).toFixed(1)); t.setAttribute('y', (y0 + i * alt).toFixed(1)); });
    /* o zoom cresce a partir do meio da ultima linha (cai dentro das letras, nao no vao entre linhas) */
    var ult = textos[textos.length - 1], bb = ult.getBBox();
    ox = bb.x + bb.width * .5; oy = bb.y + bb.height * .55;
    quadroAbre();
  }
  function quadroAbre() {
    if (!abre) return;
    var H = window.innerHeight, r = abre.getBoundingClientRect();
    var p = limita(-r.top / Math.max(1, abre.offsetHeight - H), 0, 1);
    if (calmo) p = 1;
    var e = suave(p / .72), s = 1 + e * e * 14;
    if (zoom) zoom.setAttribute('transform', 'translate(' + ox.toFixed(1) + ' ' + oy.toFixed(1) + ') scale(' + s.toFixed(3) + ') translate(' + (-ox).toFixed(1) + ' ' + (-oy).toFixed(1) + ')');
    if (corRect) corRect.style.opacity = (1 - suave((p - .28) / .36)).toFixed(3);
    fixoA.style.setProperty('--ep-fz', (1.22 - .22 * suave(p / .85)).toFixed(4));
    fixoA.style.setProperty('--ep-rot', (1 - suave(p / .12)).toFixed(3));
    var info = suave((p - .55) / .3);
    fixoA.style.setProperty('--ep-info', info.toFixed(3));
    fixoA.style.setProperty('--ep-veu', suave((p - .45) / .3).toFixed(3));
    /* topo claro so enquanto a abertura esta atras dele; depois, o veu marfim do site (some ao descer, volta ao subir) */
    var atras = r.bottom > 80;
    body.classList.toggle('ep-tinta-clara', atras && (tintaClara || p > .5));
    var topoEl = $('.topo');
    if (topoEl && !doc.classList.contains('menu-aberto')) {
      var y = window.scrollY;
      topoEl.classList.toggle('fundo', !atras);
      if (atras || y < yAntes - 4) topoEl.classList.remove('fora');
      else if (y > yAntes + 6) topoEl.classList.add('fora');
      yAntes = y;
    }
  }
  var yAntes = window.scrollY;
  if (svg) {
    zoom = $('.ep-zoom', svg); corRect = $('.ep-m-cor', svg);
    montaMascara();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(montaMascara);
    setTimeout(function () { abre.classList.add('ep-pronta'); }, corCortina ? 420 : 80);
  }

  /* ---------- 2. texto que acende ---------- */
  var acende = $('.ep-acende'), pals = [];
  if (acende) {
    var palavras = acende.textContent.trim().split(/\s+/);
    acende.setAttribute('aria-label', acende.textContent.trim());
    acende.innerHTML = palavras.map(function (w) { return '<span class="pal" aria-hidden="true">' + w + '</span>'; }).join(' ');
    pals = $$('.pal', acende);
  }
  function quadroAcende() {
    if (!acende) return;
    var H = window.innerHeight, r = acende.getBoundingClientRect();
    var t = calmo ? 1 : limita((H * .86 - r.top) / (r.height + H * .3), 0, 1);
    var n = Math.round(t * pals.length);
    pals.forEach(function (s, i) { s.classList.toggle('acesa', i < n); });
  }

  /* ---------- 3. diferenciais ---------- */
  var dif = $('.ep-dif'), difItens = dif ? $$('.ep-dif-item', dif) : [], difFotos = dif ? $$('.ep-dif-fotos figure', dif) : [], difNum = dif && $('.ep-dif-num', dif);
  var difAtual = -1;
  function quadroDif() {
    if (!dif || calmo) return;
    var H = window.innerHeight, r = dif.getBoundingClientRect(), n = difItens.length;
    var p = limita(-r.top / Math.max(1, dif.offsetHeight - H), 0, .9999);
    var i = Math.min(n - 1, Math.floor(p * n));
    difItens.forEach(function (it, k) { it.style.setProperty('--p', limita(p * n - k, 0, 1).toFixed(3)); });
    if (i === difAtual) return;
    difAtual = i;
    difItens.forEach(function (it, k) { it.classList.toggle('atual', k === i); });
    difFotos.forEach(function (f, k) { f.classList.toggle('atual', k === i); f.classList.toggle('foi', k < i); });
    if (difNum) difNum.textContent = String(i + 1).padStart(2, '0');
  }
  difItens.forEach(function (it, k) {
    it.addEventListener('click', function () {
      var H = window.innerHeight, n = difItens.length, topo = dif.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: topo + (dif.offsetHeight - H) * (k + .5) / n, behavior: 'smooth' });
    });
  });
  if (calmo && difItens.length) { difItens.forEach(function (it) { it.classList.add('atual'); }); }

  /* ---------- 4. numeros que contam ---------- */
  var fmt = function (v, casas) { return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }); };
  $$('.ep-num-grade').forEach(function (g) {
    var valores = $$('[data-valor]', g);
    var conta = function () {
      valores.forEach(function (el) {
        var alvo = parseFloat(el.getAttribute('data-valor')), casas = +el.getAttribute('data-casas') || 0, t0 = performance.now(), dur = 1600;
        if (calmo) { el.textContent = fmt(alvo, casas); return; }
        (function passo(agora) {
          var k = limita((agora - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(alvo * e, casas);
          if (k < 1) requestAnimationFrame(passo);
        })(t0);
      });
    };
    new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) { if (e.isIntersecting) { g.classList.add('visivel'); conta(); ob.disconnect(); } });
    }, { threshold: .35 }).observe(g);
  });

  /* ---------- 5. galeria ---------- */
  var gal = $('.ep-gal'), trilho = gal && $('.ep-trilho', gal), cards = trilho ? $$('.ep-card', trilho) : [];
  var galConta = gal && $('.ep-gal-conta b', gal), galBarra = gal && $('.ep-gal-barra', gal);
  function medeGal() {
    if (!gal) return;
    if (celular() || calmo) { gal.style.height = ''; trilho.style.transform = ''; return; }
    gal.style.height = (window.innerHeight + Math.max(0, trilho.scrollWidth - window.innerWidth)) + 'px';
  }
  function poeConta(i) { if (galConta) galConta.textContent = String(i + 1).padStart(2, '0'); }
  function quadroGal() {
    if (!gal || celular() || calmo) return;
    var H = window.innerHeight, W = window.innerWidth, r = gal.getBoundingClientRect();
    var p = limita(-r.top / Math.max(1, gal.offsetHeight - H), 0, 1), corre = Math.max(0, trilho.scrollWidth - W);
    trilho.style.transform = 'translate3d(' + (-p * corre).toFixed(1) + 'px,0,0)';
    if (galBarra) galBarra.style.setProperty('--gp', p.toFixed(4));
    var perto = 0, melhor = 1e9;
    cards.forEach(function (c, i) {
      var b = c.getBoundingClientRect(), d = ((b.left + b.width / 2) - W / 2) / W;
      if (Math.abs(d) < melhor) { melhor = Math.abs(d); perto = i; }
      c.style.setProperty('--ry', (limita(d, -1, 1) * -16).toFixed(2) + 'deg');
      c.style.setProperty('--tz', (-Math.min(1, Math.abs(d)) * 140).toFixed(1) + 'px');
      c.style.setProperty('--px', (limita(d, -1, 1) * -8).toFixed(2) + '%');
    });
    poeConta(perto);
  }
  if (trilho) {
    trilho.addEventListener('scroll', function () {
      if (!celular()) return;
      var W = window.innerWidth, perto = 0, melhor = 1e9;
      cards.forEach(function (c, i) { var b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - W / 2); if (d < melhor) { melhor = d; perto = i; } });
      poeConta(perto);
    }, { passive: true });
    cards.forEach(function (c) { c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } }); });
  }

  /* ---------- 6. curvas de nivel da localizacao ---------- */
  var local = $('.ep-local'), cv = local && $('canvas', local), gc = cv && cv.getContext('2d');
  var CW = 0, CH = 0, PASSO = 20, NIVEIS = [], semente = local ? (+local.getAttribute('data-semente') || 1) : 1, vendoLocal = false, ultimo = 0, t0 = performance.now();
  for (var nv = -2.1; nv <= 2.11; nv += .3) NIVEIS.push(nv);
  function medeLocal() {
    if (!cv) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    CW = local.clientWidth; CH = local.clientHeight;
    cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
    gc.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function relevo(x, y, t, sd) {
    var u = x / 300, w = y / 300;
    return Math.sin(u * 1.25 + sd * 1.7 + t * .16) * Math.cos(w * 1.05 - sd + t * .11)
      + .65 * Math.sin((u + w) * 1.7 + sd * 2.3 - t * .09)
      + .5 * Math.cos(Math.hypot(u - 2.4 - Math.sin(sd) * .8, w - 1.5 - Math.cos(sd) * .5) * 2.2 - t * .2)
      + .25 * Math.sin(u * 3.1 - w * 2.4 + sd * 4.1);
  }
  var grade = null;
  function desenhaLocal(agora) {
    if (!CW) medeLocal();
    var t = calmo ? 0 : (agora - t0) / 1000;
    var cols = Math.ceil(CW / PASSO) + 1, rows = Math.ceil(CH / PASSO) + 1;
    if (!grade || grade.length !== cols * rows) grade = new Float32Array(cols * rows);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) grade[r * cols + c] = relevo(c * PASSO, r * PASSO, t, semente);
    gc.clearRect(0, 0, CW, CH);
    gc.strokeStyle = getComputedStyle(local).getPropertyValue('--ep-anel').trim() || '#D3BC9C';
    NIVEIS.forEach(function (nivel, k) {
      gc.beginPath();
      for (var r = 0; r < rows - 1; r++) for (var c = 0; c < cols - 1; c++) {
        var i = r * cols + c, v0 = grade[i], v1 = grade[i + 1], v2 = grade[i + cols + 1], v3 = grade[i + cols];
        var caso = (v0 > nivel ? 1 : 0) | (v1 > nivel ? 2 : 0) | (v2 > nivel ? 4 : 0) | (v3 > nivel ? 8 : 0);
        if (caso === 0 || caso === 15) continue;
        var x0 = c * PASSO, y0 = r * PASSO, q = [];
        if ((caso & 1) !== ((caso & 2) >> 1)) q.push(x0 + PASSO * (nivel - v0) / (v1 - v0), y0);
        if (((caso & 2) >> 1) !== ((caso & 4) >> 2)) q.push(x0 + PASSO, y0 + PASSO * (nivel - v1) / (v2 - v1));
        if (((caso & 4) >> 2) !== ((caso & 8) >> 3)) q.push(x0 + PASSO * (nivel - v3) / (v2 - v3), y0 + PASSO);
        if (((caso & 8) >> 3) !== (caso & 1)) q.push(x0, y0 + PASSO * (nivel - v0) / (v3 - v0));
        if (q.length >= 4) { gc.moveTo(q[0], q[1]); gc.lineTo(q[2], q[3]); }
        if (q.length === 8) { gc.moveTo(q[4], q[5]); gc.lineTo(q[6], q[7]); }
      }
      var forte = k % 3 === 0;
      gc.globalAlpha = forte ? .85 : .45; gc.lineWidth = forte ? 1.3 : .75;
      gc.stroke();
    });
    gc.globalAlpha = 1;
  }
  if (cv) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { vendoLocal = e.isIntersecting; }); }, { rootMargin: '20% 0px' }).observe(local);
    (function gira(agora) {
      if ((vendoLocal || !ultimo) && agora - ultimo > 80) { ultimo = agora; desenhaLocal(agora); }
      if (!calmo) requestAnimationFrame(gira);
    })(performance.now());
  }

  /* ---------- 7. proximo empreendimento ---------- */
  var prox = $('.ep-prox'), proxFoto = $('.ep-prox-foto');
  if (prox) {
    prox.addEventListener('mousemove', function (e) {
      if (!proxFoto) return;
      proxFoto.style.left = e.clientX + 'px'; proxFoto.style.top = e.clientY + 'px'; proxFoto.classList.add('mostra');
    });
    prox.addEventListener('mouseleave', function () { if (proxFoto) proxFoto.classList.remove('mostra'); });
    prox.addEventListener('click', function (e) {
      if (!window.dprVai || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      window.dprVai(prox.getAttribute('href'), prox.getAttribute('data-cor'), e.clientX || null, e.clientY || null);
    });
  }

  /* ---------- rolagem e tamanho ---------- */
  var pedido = false;
  function quadro() { pedido = false; quadroAbre(); quadroAcende(); quadroDif(); quadroGal(); }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  window.addEventListener('resize', function () { montaMascara(); medeGal(); medeLocal(); quadro(); });
  medeGal();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medeGal(); quadro(); });
  window.addEventListener('load', function () { medeGal(); quadro(); });
  quadro();
})();
