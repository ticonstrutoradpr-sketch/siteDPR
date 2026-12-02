/* Depoimentos da home, 2a versao delicada (estilo em assets/depo.css). Os textos vem do <script id="depo-dados">.
   Troca com fade suave a cada 9 s com a secao na tela (sem pausa por mouse: a secao ocupa a tela no computador);
   pausa com foco do teclado; setas finas trocam. */
(function () {
  var sec = document.querySelector('.depo');
  if (!sec) return;
  var dados = []; try { dados = JSON.parse(document.getElementById('depo-dados').textContent); } catch (e) {}
  var N = dados.length; if (!N) return;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var frase = sec.querySelector('.depo-frase'), quem = sec.querySelector('.depo-quem'), qNome = quem.querySelector('b'), qLocal = quem.querySelector('span');
  var arco = sec.querySelector('.depo-arco'), atualEl = sec.querySelector('.depo-atual'), barra = sec.querySelector('.depo-conta i');
  var TEMPO = 9000, i = 0, vendo = false, foco = false, ocupado = false;
  sec.style.setProperty('--tempo', TEMPO + 'ms');
  function parado() { sec.classList.toggle('parado', calmo || !vendo || foco); }
  function corre() { barra.classList.remove('corre'); void barra.offsetWidth; if (!calmo) barra.classList.add('corre'); }
  function mostra(n) {
    n = (n + N) % N;
    if (n === i || ocupado) return;
    ocupado = true; i = n;
    var d = dados[i];
    frase.classList.add('sai-txt'); quem.classList.add('sai-txt');
    var velha = arco.querySelector('img'), nova = new Image();
    nova.alt = ''; nova.src = d.foto; nova.className = 'sai';
    arco.appendChild(nova);
    setTimeout(function () {
      frase.textContent = d.texto; qNome.textContent = d.nome; qLocal.textContent = d.local;
      atualEl.textContent = String(i + 1).padStart(2, '0');
      frase.classList.remove('sai-txt'); quem.classList.remove('sai-txt');
      nova.classList.remove('sai'); if (velha) velha.classList.add('sai');
      setTimeout(function () { if (velha) velha.remove(); ocupado = false; }, 1200);
      corre();
    }, calmo ? 0 : 750);
  }
  barra.addEventListener('animationend', function () { if (!ocupado) mostra(i + 1); });
  [].forEach.call(sec.querySelectorAll('.depo-seta'), function (b) { b.addEventListener('click', function () { mostra(i + +b.getAttribute('data-dir')); }); });
  sec.addEventListener('focusin', function () { foco = true; parado(); });
  sec.addEventListener('focusout', function () { foco = false; parado(); });
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      vendo = e.isIntersecting;
      document.body.classList.toggle('na-depo', vendo);
      if (vendo && !sec.classList.contains('vis')) { sec.classList.add('vis'); corre(); }
    });
    parado();
  }, { threshold: .3 }).observe(sec);
  dados.forEach(function (d) { var im = new Image(); im.src = d.foto; });
})();
