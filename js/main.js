(function () {
  var d = document, WA = '5522997452686';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: ponto por ponto ----------
     A peça se forma em pontilhismo dentro do quadro: pontos de tinta numa grade
     hexagonal nascem do centro para fora em ondas de mandala (6 pétalas), com o
     tamanho de cada ponto vindo do escuro da foto. Em ~1,2 s o desenho está
     montado; a foto real aparece por baixo e os pontos somem. Ciclo de 5 s. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "braco", "alt": "Braço inteiro fechado com mandalas, hexágonos e pontilhismo", "ref": ["Braço fechado", "Geometria e pontilhismo"], "pele": ["Braço inteiro", "Projeto pensado do zero"]}, {"n": "yeshua", "alt": "Rosto de Cristo com coroa de espinhos em preto e cinza no braço", "ref": ["Yeshua", "Preto e cinza"], "pele": ["Braço", "A mais vista do perfil"]}, {"n": "esparta", "alt": "Elmo espartano em meio a geometria e pontilhismo no antebraço", "ref": ["Espartano", "Geometria e realismo"], "pele": ["Antebraço", "Foco e espírito espartano"]}, {"n": "medusa", "alt": "Medusa em preto e cinza com moldura grega tatuada no peito", "ref": ["Medusa", "Preto e cinza"], "pele": ["Peito", "Com moldura grega"]}, {"n": "perna", "alt": "Mandala e formas geométricas em pontilhismo na perna", "ref": ["Perna geométrica", "Mandala e pontilhismo"], "pele": ["Perna", "Desenhada no corpo dele"]}, {"n": "cocar", "alt": "Guerreira de cocar com leão em preto e cinza no braço", "ref": ["Guerreira de cocar", "Preto e cinza"], "pele": ["Braço", "Com leão"]}, {"n": "mandala", "alt": "Mandala grande em pontilhismo no ombro", "ref": ["Mandala", "Pontilhismo"], "pele": ["Ombro", "Ponto por ponto"]}, {"n": "leao", "alt": "Leão com coroa de espinhos em preto e cinza no ombro", "ref": ["Leão", "Preto e cinza"], "pele": ["Ombro", "Coroa de espinhos"]}];
  var CICLO = 5000, MONTA = 1050, PONTO = 260, FUNDO = 180;
  var jan = d.getElementById('qJanela'), foto = jan.querySelector('img'), cv = d.getElementById('qPontos');
  var cx = cv.getContext('2d'), fR = d.getElementById('fichaRef'), fP = d.getElementById('fichaPele');
  var TINTA = '#101014', PAPEL = '#e9e2d6';
  OBRAS_H.forEach(function (o) { o.im = new Image(); o.im.decoding = 'async'; o.im.src = 'img/h/' + o.n + '.webp'; });
  function ficha(el, v) {
    el.classList.add('troca');
    setTimeout(function () { el.querySelector('.f-t').textContent = v[0]; el.querySelector('.f-s').textContent = v[1]; el.classList.remove('troca'); }, 300);
  }
  var W = 0, H = 0, dpr = 1, passo = 8, grade = [];
  function medir() {
    var r = jan.getBoundingClientRect();
    if (!r.width || (Math.abs(r.width - W) < 2 && Math.abs(r.height - H) < 2)) return;
    W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    passo = Math.max(5.2, W / (W < 420 ? 50 : 64));
    grade = [];
    var dy = passo * .866, lin = 0, R = Math.sqrt(W * W / 4 + H * H / 4);
    for (var y = passo * .4; y < H + passo; y += dy, lin++) {
      for (var x = lin % 2 ? passo / 2 : 0; x < W + passo; x += passo) {
        var ax = x - W / 2, ay = y - H * .46, dist = Math.min(1, Math.sqrt(ax * ax + ay * ay) / R);
        var ang = Math.atan2(ay, ax);
        grade.push({ x: x, y: y, t: dist * .74 + (Math.cos(ang * 6) * .5 + .5) * .1 * dist + Math.random() * .07 });
      }
    }
    OBRAS_H.forEach(function (o) { o.a = null; });
  }
  /* escuro da foto em cada ponto da grade, esticado entre os percentis 4 e 96 */
  function amostra(o) {
    if (o.a) return o.a;
    var sw = Math.ceil(W / passo * 2), sh = Math.ceil(H / passo * 2), c = d.createElement('canvas');
    c.width = sw; c.height = sh;
    var g = c.getContext('2d'); g.drawImage(o.im, 0, 0, sw, sh);
    var px = g.getImageData(0, 0, sw, sh).data, a = new Float32Array(grade.length);
    for (var i = 0; i < grade.length; i++) {
      var p = grade[i], ix = Math.min(sw - 1, Math.floor(p.x / W * sw)), iy = Math.min(sh - 1, Math.floor(p.y / H * sh)), k = (iy * sw + ix) * 4;
      a[i] = 1 - (px[k] * .299 + px[k + 1] * .587 + px[k + 2] * .114) / 255;
    }
    var s = Array.prototype.slice.call(a).sort(function (m, n) { return m - n; });
    var lo = s[Math.floor(s.length * .04)], hi = s[Math.floor(s.length * .96)] || 1, span = Math.max(.15, hi - lo);
    for (i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, (a[i] - lo) / span));
    o.a = a; return a;
  }
  function suave(t) { return 1 - Math.pow(1 - t, 3); }
  var rodando = 0;
  function montar(i, primeira) {
    var o = OBRAS_H[i], id = ++rodando;
    medir();
    var a = amostra(o), r0 = passo * .56, t0 = performance.now();
    cv.classList.remove('some');
    if (!primeira) { ficha(fR, o.ref); ficha(fP, o.pele); }
    (function quadro(agora) {
      if (id !== rodando) return;
      var t = agora - t0;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      cx.globalAlpha = primeira ? 1 : Math.min(1, t / FUNDO);
      cx.fillStyle = PAPEL; cx.fillRect(0, 0, W, H);
      cx.globalAlpha = 1; cx.fillStyle = TINTA; cx.beginPath();
      for (var j = 0; j < grade.length; j++) {
        var v = a[j]; if (v < .04) continue;
        var q = (t - FUNDO * .5 - grade[j].t * MONTA) / PONTO; if (q <= 0) continue;
        var r = r0 * Math.pow(v, .85) * suave(Math.min(1, q)); if (r < .35) continue;
        cx.moveTo(grade[j].x + r, grade[j].y); cx.arc(grade[j].x, grade[j].y, r, 0, 6.2832);
      }
      cx.fill();
      if (t < FUNDO * .5 + MONTA + PONTO) return requestAnimationFrame(quadro);
      /* desenho montado: a foto real assume e os pontos somem */
      foto.src = o.im.src; foto.alt = o.alt;
      setTimeout(function () { if (id === rodando) cv.classList.add('some'); }, 60);
    })(t0);
  }
  if (!reduz) {
    var atual = 0, vis = true;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(jan);
    var ok = OBRAS_H[0].im.decode ? OBRAS_H[0].im.decode().catch(function () {}) : Promise.resolve();
    Promise.race([ok, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { montar(0, true); });
    setInterval(function () {
      if (!vis || d.hidden) return;
      atual = (atual + 1) % OBRAS_H.length;
      var o = OBRAS_H[atual];
      (o.im.decode ? o.im.decode().catch(function () {}) : Promise.resolve()).then(function () { montar(atual); });
    }, CICLO);
    window.addEventListener('resize', function () { if (cv.classList.contains('some')) medir(); });
  } else { cv.classList.add('some'); }
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });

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
