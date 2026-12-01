/* Pagina Sobre a DPR: topo com fundo ao rolar, arco em paralaxe, manifesto preenchido palavra a palavra,
   palavra que gira na resposta, paineis dos pilares, linha do metodo que se desenha. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var limita = function (v) { return Math.max(0, Math.min(1, v)); };
  var topo = $('.topo'), abre = $('.sb-abre'), man = $('.sb-manifesto'), met = $('.sb-metodo');
  var palavras = $$('.sb-manifesto-txt span'), etapas = $$('.sb-etapa'), linha = $('.sb-linha');
  var yAntes = window.scrollY, pedido = false;

  function prog(sec) { var H = window.innerHeight; return limita(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - H)); }

  /* abertura no ceu, como danilodemarco.com (la o mergulho e no olho; aqui e na porta da casa).
     T0 (inicio): titulo no marfim, o ceu num painel que comeca no topo da bolha, a bolha inteira e o engenheiro
     recortado (.sb-ceu-recorte, mesma transformacao da cena) saindo do painel por cima do marfim.
     0-.25 o painel abre ate a tela e a camera vai para T1 (cena cobrindo a tela); as nuvens passam pela camera;
     .3-.5 a camera se aproxima da casa (T2, no centro, sem passar de 1.9x a foto, para continuar nitida) e para;
     .5 a cena e trocada pelas ripas (.sb-ripas), cuja frente reconstroi exatamente o quadro parado;
     .5-.74 as ripas giram uma a uma, da esquerda para a direita, e o verso forma a obra (Caucaia II);
     .7-.78 o titulo (.sb-abre) entra claro sobre a obra; depois a obra se aproxima devagar.
     Coordenadas em px de ceu-largo.webp (2425x968 = a foto original de 1625 px com 400 px de ceu espelhado
     de cada lado). */
  var ceu = $('.sb-ceu'), cenas = $$('.sb-ceu-cena'), quadroCeu = $('.sb-ceu-quadro'), ceuTxt = $('.sb-ceu-txt');
  var recorte = $('.sb-ceu-recorte'), cabeca = $('.sb-ceu-cabeca'), nuvens = $$('.sb-nuvem'), ripas = $('.sb-ripas');
  var IMG_W = 2425, IMG_H = 968;
  var BOLHA_X = 1352, CAPACETE_Y = 10, BOLHA_TOPO_Y = 318, CAIXA_W = 625, CAIXA_H = 930, CAIXA_CY = 475; /* engenheiro + bolha */
  var CASA = [1345, 627, 300]; /* centro e altura da casa */
  var listaRipas = [], geoRipas = '';
  /* cria as faixas (12 no computador, 6 no celular) e acerta frente e verso para a tela e a escala atuais */
  function montaRipas(W, H, frenteW, frenteH, fx, fy) {
    var n = W >= 900 ? 12 : 6, chave = [W, H, n, frenteW.toFixed(1), fx.toFixed(1), fy.toFixed(1)].join('|');
    if (chave === geoRipas) return;
    geoRipas = chave;
    if (listaRipas.length !== n) {
      ripas.innerHTML = ''; listaRipas = [];
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div'); d.className = 'sb-ripa';
        d.innerHTML = '<i class="f"></i><i class="v"></i>';
        ripas.appendChild(d); listaRipas.push(d);
      }
    }
    var vw = +ripas.dataset.versoW, vh = +ripas.dataset.versoH, vs = Math.max(W / vw, H / vh);
    var bw = vw * vs, bh = vh * vs, bx = (W - bw) / 2, by = (H - bh) / 2;
    listaRipas.forEach(function (d, i) {
      var l = Math.round(i * W / n), w = Math.round((i + 1) * W / n) - l + 1; /* 1 px a mais: sem fresta entre as faixas */
      d.style.left = l + 'px'; d.style.width = w + 'px';
      var f = d.firstChild, v = d.lastChild;
      f.style.backgroundImage = 'url(/fotos/sobre/ceu-largo.webp)';
      f.style.backgroundSize = frenteW.toFixed(1) + 'px ' + frenteH.toFixed(1) + 'px';
      f.style.backgroundPosition = (fx - l).toFixed(1) + 'px ' + fy.toFixed(1) + 'px';
      v.style.backgroundImage = 'url(' + ripas.dataset.verso + ')';
      v.style.backgroundSize = bw.toFixed(1) + 'px ' + bh.toFixed(1) + 'px';
      v.style.backgroundPosition = (bx - l).toFixed(1) + 'px ' + by.toFixed(1) + 'px';
    });
  }
  var suave = function (t) { return t * t * (3 - 2 * t); };
  var faixa = function (p, a, b) { return limita((p - a) / (b - a)); };
  var mistura = function (a, b, t) { return a + (b - a) * t; };
  function cenaCeu() {
    if (!ceu || !cenas.length) return;
    var W = window.innerWidth, H = window.innerHeight, deitada = W > H;
    /* T0: a cena inteira cabe na tela; no celular o engenheiro comeca abaixo do titulo */
    var topo0 = deitada ? H * .1 : Math.max(H * .1, cabeca.offsetTop + cabeca.offsetHeight + 14);
    var b = Math.min((H * 1.02 - topo0) / CAIXA_H, W * .96 / CAIXA_W);
    var iw = IMG_W * b, ih = IMG_H * b;
    cenas.forEach(function (c) { c.style.width = iw + 'px'; c.style.height = ih + 'px'; });
    /* tomada = [escala, x e y do ponto na cena, x e y desse ponto na tela] */
    var T0 = [1, BOLHA_X * b, CAPACETE_Y * b, W / 2, topo0];
    var b1 = deitada ? Math.max(W / IMG_W, H / IMG_H) : Math.min(Math.max(W / IMG_W, H / IMG_H), W * .92 / CAIXA_W);
    var s1 = b1 / b, lx1 = BOLHA_X * b, ly1 = CAIXA_CY * b, gx1 = W / 2, gy1 = H / 2;
    if (deitada) { /* a foto sempre cobre a tela inteira */
      gx1 = Math.min(lx1 * s1, Math.max(W - (iw - lx1) * s1, gx1));
      gy1 = Math.min(ly1 * s1, Math.max(H - (ih - ly1) * s1, gy1));
    }
    var T1 = [s1, lx1, ly1, gx1, gy1];
    /* T2: a casa no centro, grande mas sem passar de 1.9x a foto (continua nitida) */
    var T2 = [Math.max(s1, Math.min(H * .6 / (CASA[2] * b), 1.9 / b)), CASA[0] * b, CASA[1] * b, W / 2, H / 2];
    var painel = topo0 + (BOLHA_TOPO_Y - CAPACETE_Y) * b; /* o painel comeca no topo da bolha */
    if (!calmo && ceu.getBoundingClientRect().bottom < 0) return;
    var p = calmo ? 1 : prog(ceu), s, lx, ly, gx, gy, de, para, t;
    if (p < .3) { de = T0; para = T1; t = suave(faixa(p, 0, .25)); }
    else { de = T1; para = T2; t = suave(faixa(p, .3, .5)); }
    s = de[0] * Math.pow(para[0] / de[0], t);
    lx = mistura(de[1], para[1], t); ly = mistura(de[2], para[2], t); gx = mistura(de[3], para[3], t); gy = mistura(de[4], para[4], t);
    var tr = 'translate(' + (gx - s * lx).toFixed(1) + 'px,' + (gy - s * ly).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    cenas.forEach(function (c) { c.style.transform = tr; });
    quadroCeu.style.clipPath = 'inset(' + (painel * (1 - suave(faixa(p, 0, .25)))).toFixed(1) + 'px 0 0 0)';
    /* ripas: a partir de .5 a cena parada em T2 vira faixas que giram */
    var ligadas = p >= .5;
    ripas.classList.toggle('ligada', ligadas);
    quadroCeu.style.visibility = ligadas ? 'hidden' : '';
    if (ligadas) {
      var s2 = T2[0];
      montaRipas(W, H, iw * s2, ih * s2, W / 2 - s2 * T2[1], H / 2 - s2 * T2[2]);
      var u = faixa(p, .5, .74), n = listaRipas.length, larg = .45, passo = (1 - larg) / Math.max(1, n - 1);
      listaRipas.forEach(function (d, i) {
        var g = suave(faixa(u, i * passo, i * passo + larg));
        d.style.setProperty('--g', g.toFixed(4));
        d.style.setProperty('--s', Math.sin(Math.PI * g).toFixed(3));
      });
      ripas.style.setProperty('--kb', (1 + .05 * suave(faixa(p, .74, 1))).toFixed(4)); /* a obra se aproxima devagar */
    }
    abre.style.setProperty('--ti', faixa(p, .7, .78).toFixed(3));
    if (p > .72) abre.classList.add('chegou');
    recorte.style.setProperty('--rc', ligadas ? 0 : (1 - faixa(p, .26, .32)).toFixed(3));
    cabeca.style.setProperty('--cab', (1 - faixa(p, 0, .14)).toFixed(3));
    ceuTxt.style.setProperty('--tx', (1 - faixa(p, .03, .12)).toFixed(3));
    if (calmo) return;
    var c = suave(faixa(p, .04, .34));
    nuvens.forEach(function (n) {
      n.style.transform = 'translate(' + (n.dataset.dx * c * 60).toFixed(2) + '%,' + (n.dataset.dy * c * 60).toFixed(2) + '%) scale(' + (1 + 1.6 * c).toFixed(3) + ')';
      n.style.opacity = (1 - suave(faixa(c, .35, 1))).toFixed(3);
    });
  }

  function quadro() {
    pedido = false;
    var y = window.scrollY, H = window.innerHeight;
    /* topo: veu marfim depois da abertura, some ao descer e volta ao subir */
    if (topo && !document.documentElement.classList.contains('menu-aberto')) {
      var passou = y > H * .6;
      topo.classList.toggle('fundo', passou);
      if (!passou || y < yAntes - 4) topo.classList.remove('fora');
      else if (y > yAntes + 6) topo.classList.add('fora');
    }
    yAntes = y;
    cenaCeu();
    if (calmo) return;
    if (man) {
      var p = prog(man), n = palavras.length;
      palavras.forEach(function (w, i) { w.classList.toggle('acesa', p * 1.15 > (i + 1) / n); });
      man.style.setProperty('--fim', limita((p - .78) / .18).toFixed(3));
    }
    if (met && window.innerWidth >= 900) {
      var q = prog(met);
      linha.style.setProperty('--lp', limita(q * 1.15).toFixed(3));
      etapas.forEach(function (e, i) { e.classList.toggle('acesa', q * 1.15 >= i / etapas.length + .02); });
    }
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }, { passive: true });
  window.addEventListener('resize', quadro);
  quadro();

  /* resposta: a palavra troca sozinha, subindo */
  var gira = $$('.sb-gira > span'), g = 0;
  if (gira.length) {
    gira[0].classList.add('vez');
    if (!calmo) setInterval(function () {
      var velha = gira[g]; g = (g + 1) % gira.length;
      velha.classList.remove('vez'); velha.classList.add('foi');
      gira[g].classList.remove('foi'); gira[g].classList.add('vez');
      setTimeout(function () { velha.classList.remove('foi'); }, 900);
    }, 2300);
  }

  /* pilares: o painel abre com o mouse, o foco ou o toque */
  var paineis = $$('.sb-painel');
  function ativa(p) { paineis.forEach(function (x) { x.classList.toggle('ativo', x === p); x.setAttribute('aria-expanded', x === p ? 'true' : 'false'); }); }
  paineis.forEach(function (p) {
    p.addEventListener('mouseenter', function () { if (window.innerWidth >= 900) ativa(p); });
    p.addEventListener('focus', function () { ativa(p); });
    p.addEventListener('click', function () { ativa(p); });
  });
})();
