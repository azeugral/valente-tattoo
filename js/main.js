(function () {
  var d = document, WA = '5522997452686';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: ponto por ponto ----------
     A peça nasce ponto por ponto: milhares de pontos, cada um uma janela para a
     própria foto, entram do centro para fora em ondas de mandala (6 pétalas), e a
     tinta e o desenho da peça chegam antes da pele. Depois os pontos engordam juntos
     até fechar a imagem. Peça completa em ~2 s, ciclo de 5 s.
     Um único path por quadro, só durante os ~2 s da montagem; depois o canvas fica parado. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "esparta", "alt": "Elmo espartano em meio a geometria e pontilhismo no antebraço", "ref": ["Espartano", "Geometria e realismo"], "pele": ["Antebraço", "Foco e espírito espartano"]}, {"n": "braco", "alt": "Braço inteiro fechado com mandalas, hexágonos e pontilhismo", "ref": ["Braço fechado", "Geometria e pontilhismo"], "pele": ["Braço inteiro", "Projeto pensado do zero"]}, {"n": "perna", "alt": "Mandala e formas geométricas em pontilhismo na perna", "ref": ["Perna geométrica", "Mandala e pontilhismo"], "pele": ["Perna", "Desenhada no corpo"]}, {"n": "mandala", "alt": "Mandala grande em pontilhismo no ombro", "ref": ["Mandala", "Pontilhismo"], "pele": ["Ombro", "Ponto por ponto"]}, {"n": "cotovelo", "alt": "Mandala em pontilhismo tatuada no cotovelo", "ref": ["Mandala no cotovelo", "Geometria sagrada"], "pele": ["Braço", "Fechando com o braço"]}, {"n": "hexagonos", "alt": "Hexágonos em 3D com pontilhismo no antebraço", "ref": ["Hexágonos", "Geometria em 3D"], "pele": ["Antebraço", "Cubos em pontilhismo"]}, {"n": "externo", "alt": "Fechamento externo de braço com padrões geométricos", "ref": ["Fechamento externo", "Geometria"], "pele": ["Braço", "Linhas que seguem o músculo"]}, {"n": "panturrilha", "alt": "Mandala e flores geométricas na perna", "ref": ["Mandala na perna", "Pontilhismo"], "pele": ["Panturrilha", "Do joelho ao tornozelo"]}];
  var CICLO = 5000, ENTRA = 260;
  var quadro = hero.querySelector('.quadro'), jan = d.getElementById('qJanela');
  var base = d.getElementById('qBase'), topo = d.getElementById('qTopo'), cv = d.getElementById('qPontos');
  var cx = cv.getContext('2d'), fR = d.getElementById('fichaRef'), fP = d.getElementById('fichaPele');
  OBRAS_H.forEach(function (o) { o.im = new Image(); o.im.decoding = 'async'; o.im.src = 'img/h/' + o.n + '.webp'; });
  function decodificar(o) { return o.im.decode ? o.im.decode().catch(function () {}) : Promise.resolve(); }
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  var W = 0, H = 0, dpr = 1;
  function medir() {
    hero.style.setProperty('--qh', quadro.offsetHeight + 'px');
    var r = jan.getBoundingClientRect();
    if (!r.width || (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2)) return false;
    W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    OBRAS_H.forEach(function (o) { o.p = null; o.pat = null; });
    return true;
  }
  /* sorteio dos pontos: a densidade segue a TINTA e o desenho da peça (escuro x detalhe local),
     então as linhas, mandalas e hexágonos aparecem em pontos e a pele/fundo liso ficam vazios.
     Ordem de entrada radial, em ondas de mandala de 6 pétalas. */
  function pontos(o) {
    if (o.p) return o.p;
    var sw = 320, sh = 400, c = d.createElement('canvas'); c.width = sw; c.height = sh;
    var g = c.getContext('2d'); g.drawImage(o.im, 0, 0, sw, sh);
    var px = g.getImageData(0, 0, sw, sh).data;
    var m = d.createElement('canvas'); m.width = 40; m.height = 50; m.getContext('2d').drawImage(o.im, 0, 0, 40, 50);
    var b2 = d.createElement('canvas'); b2.width = sw; b2.height = sh; var gb = b2.getContext('2d');
    gb.imageSmoothingQuality = 'high'; gb.drawImage(m, 0, 0, sw, sh);
    var pb = gb.getImageData(0, 0, sw, sh).data, n = sw * sh, V = new Float32Array(n), i;
    for (i = 0; i < n; i++) {
      var l = (px[i * 4] * .299 + px[i * 4 + 1] * .587 + px[i * 4 + 2] * .114) / 255;
      var lb = (pb[i * 4] * .299 + pb[i * 4 + 1] * .587 + pb[i * 4 + 2] * .114) / 255;
      V[i] = Math.pow(1 - l, 1.25) * (.22 + 2.4 * Math.abs(l - lb));
    }
    var s = Array.prototype.slice.call(V).sort(function (a, b) { return a - b; });
    var hi = Math.max(.05, s[Math.floor(n * .97)]);
    var fino = W < 420, alvo = Math.round(W * H * (fino ? .075 : .06)), lista = [], tent = 0, R = Math.sqrt(W * W + H * H) / 2;
    while (lista.length < alvo && tent < alvo * 6) {
      tent++;
      var x = Math.random() * W, y = Math.random() * H;
      var v = V[Math.min(sh - 1, (y / H * sh) | 0) * sw + Math.min(sw - 1, (x / W * sw) | 0)] / hi;
      v = v > 1 ? 1 : v;
      if (Math.random() > .3 + .7 * v) continue;
      var ax = x - W / 2, ay = y - H * .48, dist = Math.min(1, Math.sqrt(ax * ax + ay * ay) / R), ang = Math.atan2(ay, ax);
      /* a tinta e o desenho entram antes dentro de cada anel; pontos tardios são maiores e fecham a imagem */
      var t = Math.min(1, dist * .7 + (Math.cos(ang * 6) * .5 + .5) * .1 * dist + (1 - v) * .16 + Math.random() * .06);
      lista.push({ x: x, y: y, t: t, r: (fino ? .7 : .8) + t * (fino ? 1.5 : 1.8) + Math.random() * .5 });
    }
    lista.sort(function (a, b) { return a.t - b.t; });
    o.p = lista; return lista;
  }
  /* linha do tempo contínua (ms): os pontos nascem crescendo entre 0 e NASCE; a partir de
     FECHA0 todos engordam juntos até se tocarem e cobrirem o quadro; a foto real só entra
     por baixo no fim (FOTO0 -> TOTAL), quando os pontos já são a imagem. Sem corte. */
  var TOTAL = 1800, NASCE = 1000, BROTA = 340, FECHA0 = 780, FOTO0 = 1150;
  function suave(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3); }
  function meio(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); }
  var rodando = 0;
  function montar(i, primeira) {
    var o = OBRAS_H[i], id = ++rodando;
    medir();
    var P = pontos(o), t0 = performance.now(), atraso = primeira ? 0 : ENTRA;
    /* raio em que pontos sorteados com essa densidade cobrem tudo (Poisson: lacuna < 0,1%) */
    var rFim = Math.max(4, Math.sqrt(7 / (Math.PI * P.length / (W * H)))) * 1.15;
    if (!o.pat || o.patW !== cv.width) {
      var f = d.createElement('canvas'); f.width = cv.width; f.height = cv.height;
      f.getContext('2d').drawImage(o.im, 0, 0, f.width, f.height);
      o.pat = cx.createPattern(f, 'no-repeat'); o.patW = cv.width;
    }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
    cv.classList.remove('sem-t'); jan.classList.add('pontilhando');
    topo.src = o.im.src; topo.alt = o.alt; topo.style.opacity = 0;
    if (!primeira) { ficha(fR, o.ref); ficha(fP, o.pele); }
    (function quadro(agora) {
      if (id !== rodando) return;
      var t = agora - t0 - atraso;
      if (t > 0) {
        var k = meio((t - FECHA0) / (TOTAL - FECHA0));          /* 0 -> 1: pontos convergem ao raio que fecha */
        cx.clearRect(0, 0, cv.width, cv.height);
        cx.fillStyle = o.pat; cx.beginPath();
        for (var j = 0; j < P.length; j++) {
          var p = P[j], nasc = (t - p.t * NASCE) / BROTA;
          if (nasc <= 0) break;                                   /* lista em ordem de nascimento */
          var r = (p.r * suave(nasc) * (1 - k) + rFim * k) * dpr;
          if (r < .3) continue;
          var X = p.x * dpr, Y = p.y * dpr; cx.moveTo(X + r, Y); cx.arc(X, Y, r, 0, 6.2832);
        }
        cx.fill();
        topo.style.opacity = meio((t - FOTO0) / (TOTAL - FOTO0));
      }
      if (t < TOTAL) return requestAnimationFrame(quadro);
      /* a foto já cobre tudo e é idêntica aos pontos: vira a base, sem pulo */
      topo.style.opacity = 1;
      base.src = o.im.src; base.alt = o.alt;
      decodificar(o).then(function () {
        if (id !== rodando) return;
        cv.classList.add('sem-t'); jan.classList.remove('pontilhando');
      });
    })(t0);
  }
  medir();
  if (window.ResizeObserver) new ResizeObserver(function () { if (!jan.classList.contains('pontilhando')) medir(); }).observe(quadro);
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    Promise.race([decodificar(OBRAS_H[0]), new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { montar(0, true); });
    setInterval(function () {
      if (!vis || d.hidden) return;
      atual = (atual + 1) % OBRAS_H.length;
      var a = atual; decodificar(OBRAS_H[a]).then(function () { montar(a); });
    }, CICLO);
  } else { jan.classList.remove('pontilhando'); }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

  /* realismo: atalho para o filtro de preto e cinza do portfólio */
  var verPec = d.getElementById('verPec');
  if (verPec) verPec.addEventListener('click', function () {
    var b = d.querySelector('.filtros [data-f="pec"]'); if (b) b.click();
    d.getElementById('trabalhos').scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Valente Tattoo" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Valente Tattoo'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"geo": "Geometria e pontilhismo", "pec": "Preto e cinza"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Valente! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
