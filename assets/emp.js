/* Paginas dos empreendimentos, 2a versao "revista de luxo" (estilo em assets/emp.css):
   entradas suaves ([data-ep] e .ep-revela ganham .vis ao aparecer), leve paralaxe nas fotos grandes, numeros que
   contam, topo claro sobre a foto da abertura, e o "proximo empreendimento" com a troca suave (assets/vai.js). */
(function () {
  var doc = document.documentElement, body = document.body;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* chegada: o veu marfim da troca de pagina se desfaz */
  var veio = null;
  try { veio = sessionStorage.getItem('dprCortina'); sessionStorage.removeItem('dprCortina'); } catch (e) {}
  if (veio && !calmo && body.animate) {
    var v = document.createElement('div');
    v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'position:fixed;inset:0;z-index:300;pointer-events:none;background:#F4F1EC';
    body.appendChild(v);
    v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: 100, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' }).onfinish = function () { v.remove(); };
  }

  /* entradas */
  /* a foto que se revela nasce escondida pelo proprio clip-path, e o IntersectionObserver nao ve elemento com area
     visivel zero: observa-se o pai (a moldura ou o botao) e a classe vai para a foto */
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
          var k = limita((agora - t0) / 1800, 0, 1), q = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(alvo * q, casas);
          if (k < 1) requestAnimationFrame(passo);
        })(t0);
      });
    }, { threshold: .5 }).observe(el);
  });

  var fino = window.matchMedia('(pointer: fine)').matches;

  /* ---------- abertura imersiva: camera avanca na foto ao rolar, foto inclina com o mouse, luzes no ar ---------- */
  var abre = $('.ep-abre'), fixoA = abre && $('.ep-abre-fixo', abre), fotoAbre = abre && $('.ep-abre-foto', abre);
  var hmx = 0, hmy = 0, hax = 0, hay = 0, hp = 0;
  if (fixoA && fino) fixoA.addEventListener('pointermove', function (e) { hmx = e.clientX / window.innerWidth * 2 - 1; hmy = e.clientY / window.innerHeight * 2 - 1; });
  var luzes = abre && $('.ep-luzes', abre), gl = luzes && luzes.getContext('2d'), motas = [];
  function medeLuzes() {
    if (!luzes) return;
    var d = Math.min(2, window.devicePixelRatio || 1);
    luzes.width = Math.round(fixoA.clientWidth * d); luzes.height = Math.round(fixoA.clientHeight * d);
    gl.setTransform(d, 0, 0, d, 0, 0);
    if (!motas.length) for (var i = 0; i < (window.innerWidth < 900 ? 34 : 70); i++) motas.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, r: .6 + Math.random() * 2.2, v: .00025 + Math.random() * .0006, f: Math.random() * 6.28 });
  }
  function anima(t) {
    requestAnimationFrame(anima);
    if (!abre) return;
    var r = abre.getBoundingClientRect();
    if (r.bottom < 0) return;
    hax += (hmx - hax) * .06; hay += (hmy - hay) * .06;
    hp = Math.max(0, Math.min(1, -r.top / Math.max(1, abre.offsetHeight - window.innerHeight)));
    var e = hp * hp * (3 - 2 * hp);
    fixoA.style.setProperty('--hp', hp.toFixed(4));
    fixoA.style.setProperty('--hv', e.toFixed(3));
    fotoAbre.style.setProperty('--hz', (1 + e * .42).toFixed(4));
    fotoAbre.style.setProperty('--hry', (hax * 3.2).toFixed(3) + 'deg');
    fotoAbre.style.setProperty('--hrx', (-hay * 2.2).toFixed(3) + 'deg');
    fotoAbre.style.setProperty('--hx', (-hax * 18).toFixed(1) + 'px');
    fotoAbre.style.setProperty('--hy', (-hay * 12 + e * 40).toFixed(1) + 'px');
    if (gl) {
      var W = fixoA.clientWidth, H = fixoA.clientHeight;
      gl.clearRect(0, 0, W, H);
      motas.forEach(function (m) {
        m.y -= m.v * m.z; if (m.y < -.05) { m.y = 1.05; m.x = Math.random(); }
        var x = (m.x + Math.sin(t / 2400 + m.f) * .012) * W + hax * -40 * m.z, y = m.y * H + hay * -26 * m.z - e * 160 * m.z;
        var a = (.35 + .4 * Math.sin(t / 900 + m.f)) * m.z, rr = m.r * (1 + e * 1.4) * m.z * 2.2;
        var g = gl.createRadialGradient(x, y, 0, x, y, rr * 3);
        g.addColorStop(0, 'rgba(255, 236, 205,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255, 220, 170, 0)');
        gl.fillStyle = g; gl.beginPath(); gl.arc(x, y, rr * 3, 0, 6.283); gl.fill();
      });
    }
  }
  if (abre && !calmo) { medeLuzes(); window.addEventListener('resize', medeLuzes); requestAnimationFrame(anima); }

  /* ---------- passeio 3D: carrega o three.js so quando a galeria chega perto ---------- */
  var tunel = $('.ep-tunel');
  if (tunel && !calmo && 'IntersectionObserver' in window) {
    var fotosT = []; try { fotosT = JSON.parse($('#galerias').textContent).esta || []; } catch (e) {}
    var ot = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      ot.disconnect();
      doc.classList.add('ep-tunel-ok');
      import('/assets/emp-tunel.js').then(function (m) { if (!m.inicia(tunel, fotosT)) doc.classList.remove('ep-tunel-ok'); })
        .catch(function () { doc.classList.remove('ep-tunel-ok'); });
    }, { rootMargin: '120% 0px' });
    ot.observe(tunel.parentElement);
  }

  /* ---------- fotos em arco inclinam com o mouse (escuta o pai, gira o filho: 3D na caixa que escuta perde o mouse) ---------- */
  if (fino && !calmo) $$('.ep-inclina').forEach(function (f) {
    var pai = f.parentElement;
    pai.addEventListener('pointermove', function (e) {
      var r = pai.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      f.style.setProperty('--iry', (x * 9).toFixed(2) + 'deg'); f.style.setProperty('--irx', (-y * 7).toFixed(2) + 'deg');
      f.style.setProperty('--iix', (-x * 16).toFixed(1) + 'px'); f.style.setProperty('--iiy', (-y * 12).toFixed(1) + 'px');
      body.classList.add('ep-cursor-ver');
    });
    pai.addEventListener('pointerleave', function () { ['--iry', '--irx', '--iix', '--iiy'].forEach(function (v) { f.style.removeProperty(v); }); body.classList.remove('ep-cursor-ver'); });
  });

  /* ---------- cursor proprio ---------- */
  if (fino && !calmo) {
    var cur = document.createElement('div'); cur.className = 'ep-cursor'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = 'Ver';
    body.appendChild(cur);
    var cx = -100, cy = -100, kx = -100, ky = -100;
    window.addEventListener('pointermove', function (e) { cx = e.clientX; cy = e.clientY; cur.classList.add('mostra'); }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('mostra'); });
    $$('.ep-foto-bt, .ep-prox').forEach(function (el) {
      el.addEventListener('pointerenter', function () { body.classList.add('ep-cursor-ver'); });
      el.addEventListener('pointerleave', function () { body.classList.remove('ep-cursor-ver'); });
    });
    (function segue() { kx += (cx - kx) * .2; ky += (cy - ky) * .2; cur.style.transform = 'translate3d(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px,0)'; requestAnimationFrame(segue); })();
  }

  /* rolagem: paralaxe leve, topo claro sobre a abertura e veu do topo depois dela */
  var larga = $$('.ep-larga'), topoEl = $('.topo'), yAntes = window.scrollY;
  function quadro() {
    pedido = false;
    var H = window.innerHeight, y = window.scrollY;
    if (!calmo) {
      larga.forEach(function (f) {
        var r = f.getBoundingClientRect();
        if (r.bottom < 0 || r.top > H) return;
        var c = (r.top + r.height / 2 - H / 2) / (H / 2 + r.height / 2);
        f.style.setProperty('--py', (c * -9).toFixed(2) + '%');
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

  /* foto ampliada pelo teclado (as fotos do mosaico sao botoes; o clique e do dpr.js, pelo data-galeria) */

  /* proximo empreendimento: troca suave */
  var prox = $('.ep-prox');
  if (prox) prox.addEventListener('click', function (e) {
    if (!window.dprVai || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    window.dprVai(prox.getAttribute('href'));
  });
})();
