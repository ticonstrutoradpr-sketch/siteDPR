/* Depoimentos da home (estilo em assets/depo.css). Os textos vem do <script id="depo-dados"> do index.html.
   Troca sozinha a cada 8 s enquanto a secao esta na tela; pausa com foco do teclado; clicar num nome troca. */
(function () {
  var sec = document.querySelector('.depo');
  if (!sec) return;
  var dados = []; try { dados = JSON.parse(document.getElementById('depo-dados').textContent); } catch (e) {}
  var N = dados.length; if (!N) return;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frase = sec.querySelector('.depo-frase'), quem = sec.querySelector('.depo-quem'), qNome = quem.querySelector('b'), qLocal = quem.querySelector('span');
  var janela = sec.querySelector('.depo-janela'), leg = sec.querySelector('.depo-janela-leg'), lado = sec.querySelector('.depo-lado');
  var itens = [].slice.call(sec.querySelectorAll('.depo-nomes li'));
  var TEMPO = 8000, i = 0, vendo = false, sobre = false, foco = false, ocupado = false;
  sec.style.setProperty('--tempo', TEMPO + 'ms');

  function palavras(txt) {
    frase.setAttribute('aria-label', txt);
    frase.innerHTML = txt.split(' ').map(function (w, k) { return '<span class="w" aria-hidden="true"><span style="--i:' + k + '">' + w + '</span></span>'; }).join(' ');
  }
  function barras() {
    itens.forEach(function (li, k) { li.classList.toggle('foi', k < i); li.classList.remove('atual'); li.querySelector('button').setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    void sec.offsetWidth;
    itens[i].classList.add('atual');
  }
  function parado() { sec.classList.toggle('parado', calmo || !vendo || sobre || foco); }
  function foto(src) {
    var velha = janela.lastElementChild, nova = document.createElement('div');
    nova.className = 'depo-camada';
    if (calmo) { nova.innerHTML = '<img alt="">'; nova.firstChild.src = src; janela.appendChild(nova); velha.remove(); return; }
    var W = janela.clientWidth, K = 5, larg = W / K;
    for (var k = 0; k < K; k++) {
      var fx = document.createElement('span'); fx.className = 'depo-faixa';
      fx.style.left = (k * larg) + 'px'; fx.style.width = (larg + 1) + 'px'; fx.style.setProperty('--k', k);
      var im = document.createElement('img'); im.alt = ''; im.src = src;
      im.style.width = W + 'px'; im.style.left = (-k * larg) + 'px'; im.style.transformOrigin = (W / 2 - k * larg) + 'px 50%';
      fx.appendChild(im); nova.appendChild(fx);
    }
    velha.classList.add('sai'); janela.appendChild(nova);
    setTimeout(function () { velha.remove(); nova.innerHTML = '<img alt="">'; nova.firstChild.src = src; }, 1050 + K * 75 + 900);
  }
  function mostra(n) {
    n = (n + N) % N;
    if (n === i || ocupado) return;
    ocupado = true; i = n; barras();
    var d = dados[i];
    var pre = new Image(); pre.src = d.foto;
    frase.classList.add('sai'); quem.classList.add('sai');
    setTimeout(function () {
      palavras(d.texto); qNome.textContent = d.nome; qLocal.textContent = d.local; leg.textContent = d.leg;
      frase.classList.remove('sai', 'on'); void frase.offsetWidth; frase.classList.add('on'); quem.classList.remove('sai');
      foto(d.foto);
      setTimeout(function () { ocupado = false; }, 900);
    }, calmo ? 0 : 520);
  }

  palavras(dados[0].texto);
  sec.addEventListener('animationend', function (e) { if (e.animationName === 'depo-tempo' && !ocupado) mostra(i + 1); });
  itens.forEach(function (li, k) { li.querySelector('button').addEventListener('click', function () { mostra(k); }); });
  /* sem pausa pelo mouse: a secao ocupa a tela inteira no computador e o mouse sempre esta em cima dela */
  sec.addEventListener('focusin', function () { foco = true; parado(); });
  sec.addEventListener('focusout', function () { foco = false; parado(); });
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      vendo = e.isIntersecting;
      document.body.classList.toggle('na-depo', vendo);
      if (vendo && !sec.classList.contains('vis')) { sec.classList.add('vis'); frase.classList.add('on'); barras(); }
    });
    parado();
  }, { threshold: .3 }).observe(sec);
  if (!calmo) window.addEventListener('scroll', function () {
    var r = sec.getBoundingClientRect(), H = window.innerHeight;
    if (r.bottom < 0 || r.top > H || window.innerWidth < 900) return;
    lado.style.setProperty('--dy', (((r.top + r.height / 2) - H / 2) * -.08).toFixed(1) + 'px');
  }, { passive: true });
  dados.forEach(function (d) { var im = new Image(); im.src = d.foto; });
})();
