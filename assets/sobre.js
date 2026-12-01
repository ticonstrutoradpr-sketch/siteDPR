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
     .3-.52 a camera se aproxima da casa (T2, no centro, sem passar de 1.9x a foto, para continuar nitida);
     .52-.74 a foto se recorta num arco (curva da marca) que encolhe e vai para o lado do titulo, com a porta no
     centro do arco (T3); .7-.78 o titulo (.sb-abre) entra e um fio areia contorna o arco; depois a foto respira
     devagar dentro do arco. Coordenadas em px de ceu-largo.webp (2425x968 = a foto original de 1625 px com
     400 px de ceu espelhado de cada lado). */
  var ceu = $('.sb-ceu'), cenas = $$('.sb-ceu-cena'), quadroCeu = $('.sb-ceu-quadro'), ceuTxt = $('.sb-ceu-txt');
  var recorte = $('.sb-ceu-recorte'), cabeca = $('.sb-ceu-cabeca'), nuvens = $$('.sb-nuvem'), fio = $('.sb-arco-fio');
  var abreCont = $('.sb-abre .cont'), abreH1 = $('.sb-abre h1'), abrePe = $('.sb-abre-pe');
  var IMG_W = 2425, IMG_H = 968;
  var BOLHA_X = 1352, CAPACETE_Y = 10, BOLHA_TOPO_Y = 318, CAIXA_W = 625, CAIXA_H = 930, CAIXA_CY = 475; /* engenheiro + bolha */
  var CASA = [1345, 627, 300], PORTA = [1416, 696]; /* centro e altura da casa; centro da porta */
  /* onde fica o arco no quadro final: a direita do titulo (deitada) ou acima dele (em pe) */
  function arco(W, H) {
    var c = abreCont.getBoundingClientRect(), w, h, l, t;
    if (W > H) {
      var txt = Math.max(abreH1.getBoundingClientRect().right, abrePe.getBoundingClientRect().right);
      var topoD = (topo ? topo.offsetHeight : 76) + 24;
      h = Math.min(H * .72, c.bottom - topoD); w = h * .66; /* base do arco alinhada com a base do texto */
      if (c.right - w < txt + 56) { w = Math.max(160, c.right - txt - 56); h = Math.min(h, w / .66); }
      l = c.right - w; t = c.bottom - h;
    } else {
      var topoH = topo ? topo.offsetHeight : 68;
      t = topoH + 18; h = Math.max(120, c.top - 26 - t); w = Math.min(h * .68, W * .7);
      l = (W - w) / 2;
    }
    return { l: l, t: t, w: w, h: h };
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
    /* T3: a porta no meio do arco e a casa em ~62% da altura dele (o telhado aparece, a bota do engenheiro nao) */
    var A = arco(W, H);
    var T3 = [A.h * .62 / (CASA[2] * b), PORTA[0] * b, PORTA[1] * b, A.l + A.w / 2, A.t + A.h * .5];
    var painel = topo0 + (BOLHA_TOPO_Y - CAPACETE_Y) * b; /* o painel comeca no topo da bolha */
    if (!calmo && ceu.getBoundingClientRect().bottom < 0) return;
    var p = calmo ? 1 : prog(ceu), s, lx, ly, gx, gy, de, para, t;
    if (p < .3) { de = T0; para = T1; t = suave(faixa(p, 0, .25)); }
    else if (p < .52) { de = T1; para = T2; t = suave(faixa(p, .3, .52)); }
    else { de = T2; para = T3; t = suave(faixa(p, .52, .74)); }
    s = de[0] * Math.pow(para[0] / de[0], t) * (1 + .06 * suave(faixa(p, .74, 1))); /* no fim a foto respira */
    lx = mistura(de[1], para[1], t); ly = mistura(de[2], para[2], t); gx = mistura(de[3], para[3], t); gy = mistura(de[4], para[4], t);
    var tr = 'translate(' + (gx - s * lx).toFixed(1) + 'px,' + (gy - s * ly).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    cenas.forEach(function (c) { c.style.transform = tr; });
    /* recorte: painel que abre (inicio) e depois o arco */
    var r = suave(faixa(p, .52, .74)), raio = A.w / 2 * r;
    var cT = r ? A.t * r : painel * (1 - suave(faixa(p, 0, .25)));
    quadroCeu.style.clipPath = 'inset(' + cT.toFixed(1) + 'px ' + ((W - A.l - A.w) * r).toFixed(1) + 'px ' + ((H - A.t - A.h) * r).toFixed(1) + 'px ' + (A.l * r).toFixed(1) + 'px round ' + raio.toFixed(1) + 'px ' + raio.toFixed(1) + 'px 0 0)';
    fio.style.left = (A.l + 18).toFixed(1) + 'px'; fio.style.top = (A.t - 18).toFixed(1) + 'px';
    fio.style.width = A.w.toFixed(1) + 'px'; fio.style.height = A.h.toFixed(1) + 'px';
    fio.style.borderRadius = (A.w / 2).toFixed(1) + 'px ' + (A.w / 2).toFixed(1) + 'px 0 0';
    fio.style.setProperty('--fio', faixa(p, .72, .8).toFixed(3));
    abre.style.setProperty('--ti', faixa(p, .7, .78).toFixed(3));
    if (p > .72) abre.classList.add('chegou');
    if (calmo) return;
    var c = suave(faixa(p, .04, .34));
    nuvens.forEach(function (n) {
      n.style.transform = 'translate(' + (n.dataset.dx * c * 60).toFixed(2) + '%,' + (n.dataset.dy * c * 60).toFixed(2) + '%) scale(' + (1 + 1.6 * c).toFixed(3) + ')';
      n.style.opacity = (1 - suave(faixa(c, .35, 1))).toFixed(3);
    });
    recorte.style.setProperty('--rc', (1 - faixa(p, .26, .32)).toFixed(3));
    cabeca.style.setProperty('--cab', (1 - faixa(p, 0, .14)).toFixed(3));
    ceuTxt.style.setProperty('--tx', (1 - faixa(p, .03, .12)).toFixed(3));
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
