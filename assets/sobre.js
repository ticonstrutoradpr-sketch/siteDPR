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
     .3-.8 mergulho ate 26x com a porta indo para o centro (T2); veu marfim .6-.74; o titulo (.sb-abre,
     margin-top -60svh) sobe por cima do fim do palco. Coordenadas em px de ceu-largo.webp (2425x968 = a foto
     original de 1625 px com 400 px de ceu espelhado de cada lado). */
  var ceu = $('.sb-ceu'), cenas = $$('.sb-ceu-cena'), quadroCeu = $('.sb-ceu-quadro'), veu = $('.sb-ceu-veu'), ceuTxt = $('.sb-ceu-txt');
  var recorte = $('.sb-ceu-recorte'), cabeca = $('.sb-ceu-cabeca'), nuvens = $$('.sb-nuvem');
  var IMG_W = 2425, IMG_H = 968;
  var BOLHA_X = 1352, CAPACETE_Y = 10, BOLHA_TOPO_Y = 318, CAIXA_W = 625, CAIXA_H = 930, CAIXA_CY = 475; /* engenheiro + bolha */
  var PORTA = [1416, 692];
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
    var T2 = [s1 * 26, PORTA[0] * b, PORTA[1] * b, W / 2, H / 2];
    var painel = topo0 + (BOLHA_TOPO_Y - CAPACETE_Y) * b; /* o painel comeca no topo da bolha */
    if (!calmo && ceu.getBoundingClientRect().bottom < 0) return;
    var p = calmo ? 0 : prog(ceu), s, lx, ly, gx, gy;
    if (p < .3) {
      var t = suave(faixa(p, 0, .25));
      s = T0[0] * Math.pow(T1[0] / T0[0], t);
      lx = mistura(T0[1], T1[1], t); ly = mistura(T0[2], T1[2], t); gx = mistura(T0[3], T1[3], t); gy = mistura(T0[4], T1[4], t);
    } else {
      var m = faixa(p, .3, .8), k = suave(faixa(p, .3, .6));
      s = T1[0] * Math.pow(26, m * m);
      lx = mistura(T1[1], T2[1], k); ly = mistura(T1[2], T2[2], k); gx = mistura(T1[3], T2[3], k); gy = mistura(T1[4], T2[4], k);
    }
    var tr = 'translate(' + (gx - s * lx).toFixed(1) + 'px,' + (gy - s * ly).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    cenas.forEach(function (c) { c.style.transform = tr; });
    quadroCeu.style.setProperty('--qt', (painel * (1 - suave(faixa(p, 0, .25)))).toFixed(1) + 'px');
    if (calmo) return;
    var c = suave(faixa(p, .04, .34));
    nuvens.forEach(function (n) {
      n.style.transform = 'translate(' + (n.dataset.dx * c * 60).toFixed(2) + '%,' + (n.dataset.dy * c * 60).toFixed(2) + '%) scale(' + (1 + 1.6 * c).toFixed(3) + ')';
      n.style.opacity = (1 - suave(faixa(c, .35, 1))).toFixed(3);
    });
    recorte.style.setProperty('--rc', (1 - faixa(p, .26, .32)).toFixed(3));
    cabeca.style.setProperty('--cab', (1 - faixa(p, 0, .14)).toFixed(3));
    ceuTxt.style.setProperty('--tx', (1 - faixa(p, .03, .12)).toFixed(3));
    veu.style.setProperty('--veu', suave(faixa(p, .6, .74)).toFixed(3));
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
    if (abre && abre.getBoundingClientRect().top < H * .8) abre.classList.add('chegou');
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
