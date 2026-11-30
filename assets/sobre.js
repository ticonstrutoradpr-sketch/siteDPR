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

  /* abertura no ceu (efeito da referencia danilodemarco.com, com o mergulho na porta da casa em vez do olho).
     Tres tomadas: T0 de perto no engenheiro (1.5x) -> T1 cena inteira (o ceu se afasta, as nuvens passam pela camera)
     -> T2 porta no centro a 26x. Quadro abre 0-.06, T0->T1 0-.38, T1->T2 .38-.8, veu marfim .6-.74;
     o titulo (.sb-abre, margin-top -60svh) sobe por cima do fim do palco. Atras da cena, a mesma imagem desfocada
     cobre o que sobra da tela (no celular a cena inteira nao enche a altura). */
  var ceu = $('.sb-ceu'), cena = $('.sb-ceu-cena'), quadroCeu = $('.sb-ceu-quadro'), veu = $('.sb-ceu-veu'), ceuTxt = $('.sb-ceu-txt');
  var nuvens = $$('.sb-nuvem');
  var IMG_W = 1625, IMG_H = 968, CAIXA = [640, 10, 1265, 950]; /* engenheiro + bolha, em px da imagem */
  var HOMEM = [.585, .2], PORTA = [.625, .715];
  var suave = function (t) { return t * t * (3 - 2 * t); };
  var faixa = function (p, a, b) { return limita((p - a) / (b - a)); };
  var mistura = function (a, b, t) { return a + (b - a) * t; };
  function cenaCeu() {
    if (!ceu || !cena) return;
    var W = window.innerWidth, H = window.innerHeight;
    var cobre = Math.max(W / IMG_W, H / IMG_H);
    var b = W > H ? cobre : Math.min(cobre, W * .92 / (CAIXA[2] - CAIXA[0]));
    var iw = IMG_W * b, ih = IMG_H * b;
    cena.style.width = iw + 'px'; cena.style.height = ih + 'px';
    /* tomada = [escala, x e y do ponto na cena, x e y desse ponto na tela] */
    var T0 = [1.5, HOMEM[0] * iw, HOMEM[1] * ih, W / 2, H * .42];
    var T1 = [1, (CAIXA[0] + CAIXA[2]) / 2 * b, (CAIXA[1] + CAIXA[3]) / 2 * b, W / 2, H / 2];
    if (W > H) T1[3] = Math.min(T1[1], Math.max(W - iw + T1[1], W / 2)); /* deitada: a imagem sempre cobre a largura */
    var T2 = [26, PORTA[0] * iw, PORTA[1] * ih, W / 2, H / 2];
    if (!calmo && ceu.getBoundingClientRect().bottom < 0) return;
    var p = calmo ? .38 : prog(ceu), s, lx, ly, gx, gy;
    if (p < .38) {
      var t = suave(faixa(p, 0, .38));
      s = T0[0] * Math.pow(T1[0] / T0[0], t);
      lx = mistura(T0[1], T1[1], t); ly = mistura(T0[2], T1[2], t); gx = mistura(T0[3], T1[3], t); gy = mistura(T0[4], T1[4], t);
    } else {
      var m = faixa(p, .38, .8), k = suave(faixa(p, .38, .68));
      s = Math.pow(T2[0], m * m);
      lx = mistura(T1[1], T2[1], k); ly = mistura(T1[2], T2[2], k); gx = mistura(T1[3], T2[3], k); gy = mistura(T1[4], T2[4], k);
    }
    cena.style.transform = 'translate(' + (gx - s * lx).toFixed(1) + 'px,' + (gy - s * ly).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    if (calmo) return;
    var c = suave(faixa(p, .02, .36));
    nuvens.forEach(function (n) {
      n.style.transform = 'translate(' + (n.dataset.dx * c * 60).toFixed(2) + '%,' + (n.dataset.dy * c * 60).toFixed(2) + '%) scale(' + (1 + 1.6 * c).toFixed(3) + ')';
      n.style.opacity = (1 - suave(faixa(c, .35, 1))).toFixed(3);
    });
    quadroCeu.style.setProperty('--qa', (1 - suave(faixa(p, 0, .06))).toFixed(3));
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
