/* Paginas dos empreendimentos, 4a versao "chic" (estilo em assets/emp.css). Ela detestou a 3a ("grotesco": passeio
   3D, particulas, cursor) e a 2a ficou "basica". Aqui so movimentos finos, no vocabulario do site que ela aprovou:
   - entrada em cortina de faixas marfim (como o menu, que ela amou), revelando a foto da abertura;
   - textos e fotos que entram suaves ([data-ep] e .ep-revela ganham .vis);
   - a foto anda devagar dentro da moldura ao rolar (paralaxe interna, .ep-par);
   - curvas de nivel tom sobre tom no fundo da localizacao (como a vitrine da home);
   - numeros que contam; troca de pagina com veu marfim (assets/vai.js).
   assets/emp-tunel.js (o passeio 3D da 3a versao) ficou no repositorio, sem uso. */
(function () {
  var doc = document.documentElement, body = document.body;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* chegada pela vitrine ou pelo "proximo": o veu marfim se desfaz por baixo da cortina */
  try { sessionStorage.removeItem('dprCortina'); } catch (e) {}

  /* entradas: a foto que se revela nasce escondida pelo proprio clip-path, e o IntersectionObserver nao ve
     elemento com area visivel zero; observa-se o pai e a classe vai para a foto */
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
          var k = limita((agora - t0) / 2000, 0, 1), q = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(alvo * q, casas);
          if (k < 1) requestAnimationFrame(passo);
        })(t0);
      });
    }, { threshold: .5 }).observe(el);
  });

  /* ---------- galeria em slide: a foto nova entra em faixas verticais que sobem uma a uma ---------- */
  var sl = $('.ep-slide');
  if (sl) (function () {
    var fotos = []; try { fotos = JSON.parse($('#galerias').textContent).esta || []; } catch (e) {}
    var N = fotos.length; if (!N) return;
    var palco = $('.ep-slide-palco', sl), numEl = $('.ep-slide-num', sl), atualEl = $('.ep-slide-atual', sl), txt = $('.ep-slide-txt', sl);
    var nome = $('.ep-slide-nome', sl), leg = $('.ep-slide-leg', sl), barras = $$('.ep-slide-barras li', sl);
    var TEMPO = 6000, i = 0, vendo = false, sobre = false, foco = false, ocupado = false;
    var fonte = function (k) { return window.innerWidth < 900 ? fotos[k].p : fotos[k].g; };
    var carrega = function (src) { var im = new Image(); im.src = src; return (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { return src; }); };
    sl.style.setProperty('--tempo', TEMPO + 'ms');
    function barrasAgora() {
      barras.forEach(function (b, k) { b.classList.toggle('foi', k < i); b.classList.remove('agora'); });
      void sl.offsetWidth;
      if (!calmo) barras[i].classList.add('agora');
    }
    function parado() { sl.classList.toggle('parado', calmo || !vendo || sobre || foco || $('.ampliada') && !$('.ampliada').hidden); }
    function textos() {
      var f = fotos[i];
      atualEl.textContent = String(i + 1).padStart(2, '0');
      nome.textContent = f.nome; leg.textContent = f.leg;
      palco.setAttribute('data-i', i); palco.setAttribute('aria-label', 'Ampliar: ' + f.nome);
      [txt, numEl].forEach(function (el) { el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca'); });
    }
    function mostra(n, dir) {
      n = (n + N) % N;
      if (n === i || ocupado) return;
      ocupado = true; i = n; textos(); barrasAgora();
      var src = fonte(i);
      carrega(src).then(function () {
        var velha = palco.lastElementChild, nova = document.createElement('span');
        nova.className = 'ep-slide-camada';
        if (calmo) { nova.innerHTML = '<img alt="">'; nova.firstChild.src = src; palco.appendChild(nova); velha.remove(); ocupado = false; return; }
        var W = palco.clientWidth, K = window.innerWidth < 900 ? 3 : 5, larg = W / K;
        for (var k = 0; k < K; k++) {
          var fx = document.createElement('span'); fx.className = 'ep-slide-faixa';
          fx.style.left = (k * larg) + 'px'; fx.style.width = (larg + 1) + 'px';
          fx.style.setProperty('--k', dir < 0 ? K - 1 - k : k);
          var im = document.createElement('img'); im.alt = ''; im.src = src;
          im.style.width = W + 'px'; im.style.left = (-k * larg) + 'px'; im.style.transformOrigin = (W / 2 - k * larg) + 'px 50%';
          fx.appendChild(im); nova.appendChild(fx);
        }
        velha.classList.add('sai');
        palco.appendChild(nova);
        setTimeout(function () {
          velha.remove();
          nova.innerHTML = '<img alt="">'; nova.firstChild.src = src; nova.firstChild.alt = fotos[i].nome;
          ocupado = false;
          carrega(fonte((i + 1) % N));
        }, 1050 + K * 75 + 900);
      });
    }
    /* a barrinha da foto atual corre; quando termina, passa para a proxima */
    sl.addEventListener('animationend', function (e) { if (e.animationName === 'ep-slide-tempo' && !ocupado) mostra(i + 1, 1); });
    $$('.ep-slide-seta', sl).forEach(function (b) { b.addEventListener('click', function () { var d = +b.getAttribute('data-dir'); mostra(i + d, d); }); });
    sl.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { sobre = true; parado(); } });
    sl.addEventListener('pointerleave', function () { sobre = false; parado(); });
    sl.addEventListener('focusin', function () { foco = true; parado(); });
    sl.addEventListener('focusout', function () { foco = false; parado(); });
    sl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); mostra(i + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); mostra(i - 1, -1); }
    });
    /* arrastar com o dedo (ou o mouse) troca; arrasto nao vira clique de ampliar */
    var x0 = null, arrastou = false;
    palco.addEventListener('pointerdown', function (e) { x0 = e.clientX; arrastou = false; });
    palco.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { arrastou = true; mostra(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    palco.addEventListener('click', function (e) { if (arrastou) { e.stopImmediatePropagation(); e.preventDefault(); arrastou = false; } }, true);
    palco.style.touchAction = 'pan-y';
    /* a foto ampliada aberta tambem pausa */
    var amp = $('.ampliada');
    if (amp && 'MutationObserver' in window) new MutationObserver(parado).observe(amp, { attributes: true, attributeFilter: ['hidden'] });
    new IntersectionObserver(function (es) { es.forEach(function (e) { vendo = e.isIntersecting; }); parado(); }, { threshold: .35 }).observe(sl);
    barrasAgora(); parado();
    carrega(fonte(1 % N));
  })();

  /* curvas de nivel da localizacao: tom sobre tom, respirando devagar, so com a secao na tela */
  var local = $('.ep-local'), cv = local && $('.ep-curvas', local), gc = cv && cv.getContext('2d');
  var CW = 0, CH = 0, PASSO = 22, NIVEIS = [], semente = local ? (+local.getAttribute('data-semente') || 1) : 1, vendo = false, ultimo = 0, t0 = performance.now();
  for (var nv = -2.1; nv <= 2.11; nv += .3) NIVEIS.push(nv);
  function medeCurvas() {
    if (!cv) return;
    var d = Math.min(2, window.devicePixelRatio || 1);
    CW = local.clientWidth; CH = local.clientHeight;
    cv.width = Math.round(CW * d); cv.height = Math.round(CH * d);
    gc.setTransform(d, 0, 0, d, 0, 0);
  }
  function relevo(x, y, t, sd) {
    var u = x / 320, w = y / 320;
    return Math.sin(u * 1.25 + sd * 1.7 + t * .12) * Math.cos(w * 1.05 - sd + t * .08)
      + .65 * Math.sin((u + w) * 1.7 + sd * 2.3 - t * .07)
      + .5 * Math.cos(Math.hypot(u - 2.4 - Math.sin(sd) * .8, w - 1.5 - Math.cos(sd) * .5) * 2.2 - t * .15)
      + .25 * Math.sin(u * 3.1 - w * 2.4 + sd * 4.1);
  }
  var grade = null;
  function desenhaCurvas(agora) {
    if (!CW) medeCurvas();
    var t = calmo ? 0 : (agora - t0) / 1000, cols = Math.ceil(CW / PASSO) + 1, rows = Math.ceil(CH / PASSO) + 1;
    if (!grade || grade.length !== cols * rows) grade = new Float32Array(cols * rows);
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) grade[r * cols + c] = relevo(c * PASSO, r * PASSO, t, semente);
    gc.clearRect(0, 0, CW, CH);
    gc.strokeStyle = '#C9BFB1';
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
      gc.globalAlpha = k % 3 === 0 ? .8 : .4; gc.lineWidth = k % 3 === 0 ? 1 : .6;
      gc.stroke();
    });
    gc.globalAlpha = 1;
  }
  if (cv) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { vendo = e.isIntersecting; }); }, { rootMargin: '15% 0px' }).observe(local);
    (function gira(agora) {
      if ((vendo || !ultimo) && agora - ultimo > 90) { ultimo = agora; desenhaCurvas(agora); }
      if (!calmo) requestAnimationFrame(gira);
    })(performance.now());
    window.addEventListener('resize', function () { medeCurvas(); desenhaCurvas(performance.now()); });
  }

  /* rolagem: a foto da abertura desce devagar; as fotos andam dentro da moldura; topo claro sobre a abertura */
  var abre = $('.ep-abre'), fotoAbre = abre && $('.ep-abre-foto', abre), pars = $$('.ep-par'), topoEl = $('.topo'), yAntes = window.scrollY;
  function quadro() {
    pedido = false;
    var H = window.innerHeight, y = window.scrollY;
    if (!calmo) {
      if (fotoAbre && y < H * 1.2) fotoAbre.style.setProperty('--ep-desce', (y * .3).toFixed(1) + 'px');
      pars.forEach(function (f) {
        var r = f.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) return;
        var c = (r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2);
        f.style.setProperty('--py', (c * -7).toFixed(2) + '%');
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

  /* proximo empreendimento: troca suave */
  var prox = $('.ep-prox');
  if (prox) prox.addEventListener('click', function (e) {
    if (!window.dprVai || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.dprVai(prox.getAttribute('href'));
  });
})();
