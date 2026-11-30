/* Sobre a DPR na home: 4 atos com a rolagem.
   Desenhamos (o esboco se traca), Financiamos (a cor entra a partir da porta), Construimos (vira foto, passa uma luz),
   Entregamos (a porta se abre e a camera entra pela porta ate o quarto). No fim, fatos e link. */
(function () {
  var sec = document.querySelector('.inst');
  if (!sec) return;
  var quadro = sec.querySelector('.inst-quadro'), dentro = sec.querySelector('.inst-dentro');
  var atos = [].slice.call(sec.querySelectorAll('.inst-ato')), trilha = [].slice.call(sec.querySelectorAll('.inst-trilha li'));
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // folha da porta, em fracao da foto recortada (960 x 1200)
  var L = .3714, R = .6314, T = .3326, B = .8354, OX = .5014, OY = .584;
  var lim = function (v) { return Math.max(0, Math.min(1, v)); };
  var seg = function (v, a, b) { return lim((v - a) / (b - a)); };
  var suave = function (x) { return x * x * (3 - 2 * x); };
  var pedido = false;

  // cada letra do verbo vira um span (para chegar e sair letra a letra)
  [].forEach.call(sec.querySelectorAll('.inst-verbo'), function (v) {
    var t = v.textContent; v.setAttribute('aria-label', t); v.textContent = '';
    t.split('').forEach(function (ch, i) {
      var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); s.textContent = ch; s.style.setProperty('--i', i); v.appendChild(s);
    });
  });

  function quadroDaRolagem() {
    pedido = false;
    var H = window.innerHeight, r = sec.getBoundingClientRect();
    document.body.classList.toggle('na-inst', r.top < H * .6 && r.bottom > H * .4);
    if (calmo) return;
    var p = -r.top / Math.max(1, sec.offsetHeight - H);
    var a = suave(seg(p, -.12, .17)), b = seg(p, .2, .4), c = seg(p, .42, .58), d = seg(p, .6, .88), fim = seg(p, .87, .95);
    var ato = p < .19 ? 0 : p < .41 ? 1 : p < .59 ? 2 : 3;
    atos.forEach(function (el, i) { el.classList.toggle('agora', i === ato); el.classList.toggle('passou', i < ato); });
    trilha.forEach(function (el, i) { el.classList.toggle('feito', i < ato); el.classList.toggle('agora', i === ato); });
    sec.style.setProperty('--t', lim(p / .88).toFixed(3));
    sec.style.setProperty('--fim', fim.toFixed(3));
    sec.classList.toggle('inst-fim-on', fim > .5);

    // (30/11/2026) sem o desenho da casa (ela pediu para tirar): so o texto anda com a rolagem
    if (!quadro || !dentro) return;
    // ato 1: o esboco se traca da esquerda para a direita
    var e = a * 135 - 30;
    quadro.style.setProperty('--e1', e.toFixed(1) + '%');
    quadro.style.setProperty('--e2', (e + 30).toFixed(1) + '%');
    // ato 2: a cor entra a partir da porta
    var cc = suave(b) * 150 - 30;
    quadro.style.setProperty('--c1', cc.toFixed(1) + '%');
    quadro.style.setProperty('--c2', (cc + 30).toFixed(1) + '%');
    quadro.style.setProperty('--sat', (.35 + .65 * b).toFixed(3));
    // ato 3: o lapis some, passa uma luz e a casa ganha peso
    quadro.style.setProperty('--lapis', '1');
    quadro.style.setProperty('--luz', (-100 + c * 200).toFixed(1) + '%');
    quadro.style.setProperty('--luz-o', Math.sin(Math.PI * c).toFixed(3));
    quadro.style.setProperty('--peso', Math.max(b, c).toFixed(3));
    // ato 4: a porta abre e a camera entra
    var abre = suave(seg(d, 0, .38)), z = seg(d, .3, 1), s = (1.05 - .05 * suave(c)) * (1 + Math.pow(z, 2.2) * 4.6);
    quadro.style.setProperty('--s', s.toFixed(4));
    quadro.style.setProperty('--pv', b >= 1 ? (1 - seg(z, .45, .8)).toFixed(3) : '0');
    quadro.style.setProperty('--porta', (abre * 84).toFixed(2) + 'deg');
    quadro.style.setProperty('--abre', abre.toFixed(3));
    quadro.style.setProperty('--bv', seg(z, .7, 1).toFixed(3));
    var xl = OX + (L - OX) * s, xr = OX + (R - OX) * s, yt = OY + (T - OY) * s, yb = OY + (B - OY) * s;
    var pc = function (v) { return (Math.max(0, v) * 100).toFixed(2) + '%'; };
    dentro.style.clipPath = 'inset(' + pc(yt) + ' ' + pc(1 - xr) + ' ' + pc(1 - yb) + ' ' + pc(xl) + ')';
    dentro.style.opacity = d > 0 ? '1' : '0';
    sec.style.setProperty('--leg', (1 - seg(d, 0, .25)).toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(quadroDaRolagem); } }, { passive: true });
  window.addEventListener('resize', quadroDaRolagem);
  quadroDaRolagem();
})();
