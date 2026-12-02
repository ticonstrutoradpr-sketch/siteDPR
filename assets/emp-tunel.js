/* Passeio 3D pelo empreendimento (paginas dos empreendimentos): as fotos ficam suspensas num corredor claro, em
   molduras brancas, alternando esquerda e direita; a rolagem anda pelo corredor e o mouse olha em volta. Clicar numa
   foto abre a foto ampliada (o botao .ep-tunel-amp, que o dpr.js ja escuta pelo data-galeria). Carregado por
   assets/emp.js so quando a secao chega perto; se o WebGL falhar, fica o mosaico. */
import * as THREE from 'three';

export function inicia(sec, fotos) {
  var fixo = sec.querySelector('.ep-tunel-fixo'), cv = sec.querySelector('canvas');
  var uiNum = sec.querySelector('.ep-tunel-num'), uiNome = sec.querySelector('.ep-tunel-nome'), uiLeg = sec.querySelector('.ep-tunel-leg');
  var amp = sec.querySelector('.ep-tunel-amp'), dica = sec.querySelector('.ep-tunel-dica');
  var render;
  try { render = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { return false; }
  if (!render.getContext()) return false;
  var MARFIM = 0xF4F1EC;
  render.setClearColor(MARFIM, 1);
  render.outputColorSpace = THREE.SRGBColorSpace;
  var cena = new THREE.Scene();
  cena.fog = new THREE.Fog(MARFIM, 4.5, 17);
  var cam = new THREE.PerspectiveCamera(52, 1, .1, 60);
  var N = fotos.length, S = 3.4, Z0 = -4.2, celular = false;

  /* chao e teto em linhas finas de planta, para dar profundidade ao corredor */
  var linhas = new THREE.Group();
  var matLinha = new THREE.LineBasicMaterial({ color: 0xBC9C74, transparent: true, opacity: .45 });
  var fim = Z0 - (N + 2) * S;
  [-1.6, 1.6].forEach(function (y) {
    for (var x = -4; x <= 4.01; x += 1) {
      var g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, 6), new THREE.Vector3(x, y, fim)]);
      linhas.add(new THREE.Line(g, matLinha));
    }
    for (var z = 6; z > fim; z -= 1.7) {
      var g2 = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4, y, z), new THREE.Vector3(4, y, z)]);
      linhas.add(new THREE.Line(g2, matLinha));
    }
  });
  cena.add(linhas);

  /* as fotos: moldura branca + sombra suave + a foto */
  var carregador = new THREE.TextureLoader(), quadros = [], alvosClique = [];
  fotos.forEach(function (f, i) {
    var grupo = new THREE.Group();
    var H = 1.9, W = H * 1.6;
    /* cada quadro com os seus materiais: some suave quando a camera chega perto ou ja passou */
    var matSombra = new THREE.MeshBasicMaterial({ color: 0x1A1918, transparent: true, opacity: .1, depthWrite: false });
    var matMoldura = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true });
    var sombra = new THREE.Mesh(new THREE.PlaneGeometry(W + .3, H + .3), matSombra); sombra.position.set(.08, -.1, -.03);
    var moldura = new THREE.Mesh(new THREE.PlaneGeometry(W + .16, H + .16), matMoldura); moldura.position.z = -.01;
    var mat = new THREE.MeshBasicMaterial({ color: 0xD8D2C8, transparent: true });
    var foto = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    foto.userData.i = i;
    grupo.add(sombra, moldura, foto);
    cena.add(grupo);
    quadros.push({ grupo: grupo, foto: foto, moldura: moldura, sombra: sombra, H: H });
    alvosClique.push(foto);
    carregador.load(f.p, function (tx) {
      tx.colorSpace = THREE.SRGBColorSpace;
      tx.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy());
      var a = tx.image.width / tx.image.height, w = H * a;
      foto.geometry.dispose(); foto.geometry = new THREE.PlaneGeometry(w, H);
      moldura.geometry.dispose(); moldura.geometry = new THREE.PlaneGeometry(w + .16, H + .16);
      sombra.geometry.dispose(); sombra.geometry = new THREE.PlaneGeometry(w + .3, H + .3);
      mat.map = tx; mat.color.set(0xFFFFFF); mat.needsUpdate = true;
    });
  });
  function posiciona() {
    quadros.forEach(function (q, i) {
      var lado = i % 2 ? 1 : -1;
      /* celular: tela estreita, as fotos quase no centro, alternando de leve */
      var x = celular ? lado * .12 : lado * 1.85;
      q.grupo.position.set(x, Math.sin(i * 1.3) * (celular ? .28 : .22), Z0 - i * S);
      q.grupo.rotation.y = -lado * (celular ? .16 : .5);
      q.grupo.scale.setScalar(celular ? .56 : 1);
    });
  }

  /* poeira de luz no ar */
  var NP = 260, pos = new Float32Array(NP * 3);
  for (var k = 0; k < NP; k++) { pos[k * 3] = (Math.random() - .5) * 8; pos[k * 3 + 1] = (Math.random() - .5) * 3.2; pos[k * 3 + 2] = 4 - Math.random() * (N * S + 8); }
  var gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var poeira = new THREE.Points(gp, new THREE.PointsMaterial({ color: 0xBC9C74, size: .035, transparent: true, opacity: .7, depthWrite: false }));
  cena.add(poeira);

  /* tamanho e altura da secao (cada foto = uma parte da rolagem) */
  function mede() {
    var W = fixo.clientWidth, H = fixo.clientHeight;
    celular = W < 900;
    render.setPixelRatio(Math.min(celular ? 1.5 : 1.75, window.devicePixelRatio || 1));
    render.setSize(W, H, false);
    cam.aspect = W / H; cam.fov = celular ? 62 : 52; cam.updateProjectionMatrix();
    sec.style.height = Math.round(window.innerHeight * (1 + N * (celular ? .5 : .55))) + 'px';
    posiciona();
  }
  mede();
  window.addEventListener('resize', mede);

  /* mouse: olhar em volta; clique: ampliar */
  var mx = 0, my = 0, ax = 0, ay = 0;
  fixo.addEventListener('pointermove', function (e) {
    var r = fixo.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  var ray = new THREE.Raycaster(), ponto = new THREE.Vector2(), sobre = -1;
  function acha(e) {
    var r = cv.getBoundingClientRect();
    ponto.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ponto, cam);
    var h = ray.intersectObjects(alvosClique, false);
    return h.length && h[0].distance < 12 ? h[0].object.userData.i : -1;
  }
  cv.addEventListener('pointermove', function (e) { sobre = acha(e); cv.style.cursor = sobre >= 0 ? 'zoom-in' : ''; document.body.classList.toggle('ep-cursor-ver', sobre >= 0); });
  cv.addEventListener('pointerleave', function () { sobre = -1; document.body.classList.remove('ep-cursor-ver'); });
  cv.addEventListener('click', function (e) { var i = acha(e); if (i >= 0) { amp.setAttribute('data-i', i); amp.click(); } });

  /* quadro a quadro: so com a secao na tela */
  var vendo = false, atual = -1, camZ = 2;
  new IntersectionObserver(function (es) { es.forEach(function (e) { vendo = e.isIntersecting; }); }, { rootMargin: '10% 0px' }).observe(sec);
  function quadro(t) {
    requestAnimationFrame(quadro);
    if (!vendo) return;
    var H = window.innerHeight, r = sec.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, -r.top / Math.max(1, sec.offsetHeight - H)));
    /* o passeio termina de frente para a ultima foto, ainda inteira na tela */
    var alvoZ = 2 + p * ((Z0 - (N - 1) * S + 3.2) - 2);
    camZ += (alvoZ - camZ) * .09;
    ax += (mx - ax) * .05; ay += (my - ay) * .05;
    cam.position.set(ax * .55, -ay * .25 + Math.sin(t / 1400) * .04, camZ);
    cam.lookAt(ax * 1.9, -ay * .7, camZ - 6);
    /* a foto mais perto na frente da camera e a "atual" */
    var melhor = 0, dist = 1e9;
    quadros.forEach(function (q, i) {
      var d = camZ - q.grupo.position.z;
      if (d > 1.6 && d < dist) { dist = d; melhor = i; }
      var alvo = i === sobre ? 1.04 : 1; var s = q.foto.scale.x + (alvo - q.foto.scale.x) * .12;
      q.foto.scale.setScalar(s); q.moldura.scale.setScalar(s);
      /* perto demais (ou ja para tras): desaparece, para nao virar um bloco na cara de quem passa */
      var vis = Math.max(0, Math.min(1, (d - .9) / 1.6));
      q.grupo.visible = vis > .01;
      q.foto.material.opacity = vis; q.moldura.material.opacity = vis; q.sombra.material.opacity = .1 * vis;
    });
    if (camZ < quadros[N - 1].grupo.position.z + 3.4) melhor = N - 1;
    if (melhor !== atual) {
      atual = melhor;
      uiNum.textContent = String(atual + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
      uiNome.textContent = fotos[atual].nome; uiLeg.textContent = fotos[atual].leg;
      amp.setAttribute('data-i', atual); amp.setAttribute('aria-label', 'Ampliar: ' + fotos[atual].nome);
      uiNome.parentNode.classList.remove('troca'); void uiNome.offsetWidth; uiNome.parentNode.classList.add('troca');
    }
    if (dica) dica.style.opacity = p > .04 ? 0 : 1;
    poeira.rotation.y = Math.sin(t / 9000) * .05;
    render.render(cena, cam);
  }
  requestAnimationFrame(quadro);
  return true;
}
