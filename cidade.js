/* Minicidade 3D interativa da abertura. Canvas 2D com projecao propria, sem biblioteca.
   Tocar em um lugar mostra o que ele costuma comprar; tocar em um produto preenche o formulario. */
(function () {
  var caixa = document.getElementById('cidade'); if (!caixa) return;
  var tela = caixa.querySelector('canvas'), g = tela.getContext('2d'); if (!g) return;
  caixa.hidden = false;
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LUGARES = [
    { nome: 'Prefeitura', x: 0, z: -.7, alto: 6.2, itens: ['Material de escritório', 'Computadores', 'Móveis'] },
    { nome: 'Escola', x: -3.7, z: 3.7, alto: 2.3, itens: ['Merenda e alimentos', 'Uniformes', 'Material escolar'] },
    { nome: 'Saúde', x: 3.9, z: 3.5, alto: 2.3, itens: ['Material de limpeza', 'Descartáveis', 'Dedetização'] },
    { nome: 'Garagem', x: 4.3, z: -3.9, alto: 2.2, itens: ['Pneus', 'Peças de veículos', 'Manutenção de veículos'] },
    { nome: 'Praça', x: -4.3, z: -3.7, alto: 2.5, itens: ['Iluminação', 'Jardinagem', 'Brinquedos de parque'] }
  ];
  var CLARO = [[247, 251, 247], [216, 233, 221], [160, 195, 173]], MEL = [[255, 240, 196], [242, 204, 91], [205, 163, 52]], VERDE = [[72, 160, 112], [44, 122, 82], [30, 94, 62]], LUZ = '#ffe08a', VIDRO = '#14603f';

  /* ---- modelo: cada solido tem camada (de baixo para cima), centro e faces ---- */
  function caixote(camada, x, y, z, l, a, p, cor, detalhes) {
    var X = x - l / 2, Y = x + l / 2, B = y, T = y + a, F = z + p / 2, K = z - p / 2;
    return { camada: camada, x: x, z: z, det: detalhes || [], cor: cor || CLARO, faces: [
      [0, [X, T, F], [Y, T, F], [Y, T, K], [X, T, K]], [1, [X, B, F], [Y, B, F], [Y, T, F], [X, T, F]],
      [2, [Y, B, F], [Y, B, K], [Y, T, K], [Y, T, F]], [2, [X, B, K], [X, B, F], [X, T, F], [X, T, K]]] };
  }
  function frente(x, y, z, l, a, cor) { return [cor, [x - l / 2, y, z], [x + l / 2, y, z], [x + l / 2, y + a, z], [x - l / 2, y + a, z]]; }
  function telhado(camada, x, y, z, l, a, p) {
    var X = x - l / 2, Y = x + l / 2, F = z + p / 2, K = z - p / 2, T = y + a;
    return { camada: camada, x: x, z: z, det: [], cor: CLARO, faces: [[2, [X, y, K], [X, y, F], [x, T, F], [x, T, K]], [0, [x, T, F], [Y, y, F], [Y, y, K], [x, T, K]], [1, [X, y, F], [Y, y, F], [x, T, F]]] };
  }
  function arvore(x, z, e) { return [caixote(1, x, 0, z, .16, .6 * e, .16, VERDE), caixote(2, x, .5 * e, z, 1 * e, .6 * e, 1 * e, VERDE), caixote(3, x, 1.1 * e, z, .64 * e, .5 * e, .64 * e, VERDE)]; }
  function janelas(x, y, z, n, passo) { for (var r = [], i = 0; i < n; i++) r.push(frente(x + (i - (n - 1) / 2) * passo, y, z, passo * .58, .44, LUZ)); return r; }
  var P = LUGARES.map(function (o) { return []; }), l = LUGARES, i;
  P[0].push(caixote(1, 0, 0, -.7, 5.6, .22, 4.2), caixote(2, 0, .22, -.7, 5, .22, 3.7),
    caixote(3, 0, .44, -1.2, 4.2, 2.2, 2.1, CLARO, [frente(0, .44, -.15, .8, 1.5, VIDRO)].concat(janelas(-1.35, 1.3, -.15, 2, .75), janelas(1.35, 1.3, -.15, 2, .75))),
    caixote(4, 0, 2.64, -.75, 4.7, .34, 3.2), telhado(5, 0, 2.98, -.75, 4.7, 1, 3.2));
  for (i = 0; i < 6; i++) P[0].push(caixote(3, -2 + i * .8, .44, .5, .27, 2.2, .27));
  P[1].push(caixote(1, -3.7, 0, 3.7, 3.2, 1.05, 1.5, CLARO, janelas(-3.7, .42, 4.45, 5, .56)), caixote(2, -3.7, 1.05, 3.7, 3.4, .16, 1.7, MEL));
  P[2].push(caixote(1, 3.9, 0, 3.5, 2.7, 1.15, 1.7, CLARO, [frente(3.9, .28, 4.35, .24, .72, VIDRO), frente(3.9, .52, 4.35, .72, .24, VIDRO)].concat(janelas(3, .42, 4.35, 1, .8), janelas(4.8, .42, 4.35, 1, .8))), caixote(2, 3.9, 1.15, 3.5, 2.9, .16, 1.9));
  P[3].push(caixote(1, 4.3, 0, -4.2, 2.8, 1.2, 1.7, CLARO, [frente(3.65, 0, -3.35, 1, .85, VIDRO), frente(4.95, 0, -3.35, 1, .85, LUZ)]), caixote(2, 4.3, 1.2, -4.2, 3, .16, 1.9),
    caixote(3, 4.1, 0, -2.5, 1.2, .62, .6, MEL), caixote(3, 4.98, 0, -2.5, .5, .46, .6, CLARO));
  [[-4.9, -4.6, 1.1], [-3.5, -4.5, .9], [-5, -3, .85], [-3.5, -3, 1.05]].forEach(function (a) { P[4] = P[4].concat(arvore(a[0], a[1], a[2])); });
  P[4].push(caixote(1, -4.3, 0, -3.8, .7, .22, .7, MEL));

  /* ---- camera e desenho ---- */
  var giro = -.3, alvo = -.3, INC = .58, si = Math.sin(INC), co = Math.cos(INC), L = 0, A = 0, e = 1, sel = -1, seno, coss, luz = LUGARES.map(function () { return 0; });
  function pt(p) { var X = p[0] * coss - p[2] * seno, Z = p[0] * seno + p[2] * coss; return [L / 2 + X * e, A * .6 + (Z * si - p[1] * co) * e]; }
  function fundoDe(x, z) { return x * seno + z * coss; }
  function poligono(ps) { g.beginPath(); ps.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); }
  function visivel(ps) { var s = 0; for (var i = 0; i < ps.length; i++) { var a = ps[i], b = ps[(i + 1) % ps.length]; s += a[0] * b[1] - b[0] * a[1]; } return s < 0; }
  function mistura(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }) + ')'; }
  function linha(a, b, cor, esp) { a = pt(a); b = pt(b); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.strokeStyle = cor; g.lineWidth = esp; g.stroke(); }
  function rota(i, k) { /* anda pelo chao em L, do lugar ate a porta da prefeitura */
    var o = LUGARES[i], fx = 0, fz = 1.9, d1 = Math.abs(o.z - fz), d2 = Math.abs(o.x - fx), s = k * (d1 + d2), x = o.x > 0 ? 2.95 : -2.95;
    if (o.z < 0) { var c = [[o.x, o.z], [x, o.z], [x, fz], [0, fz]]; } else c = [[o.x, o.z], [o.x, fz], [0, fz]];
    var t = 0, j, tam = []; for (j = 1; j < c.length; j++) { tam[j] = Math.abs(c[j][0] - c[j - 1][0]) + Math.abs(c[j][1] - c[j - 1][1]); t += tam[j]; }
    if (k === undefined) return c; s = k * t;
    for (j = 1; j < c.length; j++) { if (s <= tam[j]) { var q = s / tam[j]; return [c[j - 1][0] + (c[j][0] - c[j - 1][0]) * q, .03, c[j - 1][1] + (c[j][1] - c[j - 1][1]) * q]; } s -= tam[j]; }
    return [0, .03, fz];
  }
  var base = caixote(0, 0, -.4, 0, 12.4, .4, 12.4, [[21, 88, 58], [12, 62, 40], [8, 48, 30]]);
  function solido(o, k) {
    o.faces.forEach(function (f) { var ps = f.slice(1).map(pt); if (!visivel(ps)) return; poligono(ps); g.fillStyle = mistura(o.cor[f[0]], MEL[f[0]], k * .85); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = .7; g.stroke(); });
    o.det.forEach(function (f) { var ps = f.slice(1).map(pt); if (!visivel(ps)) return; poligono(ps); g.fillStyle = f[0]; g.fill(); });
  }
  /* chao e predios ficam guardados prontos; a cada quadro so mudam luzes, aneis e bandeira */
  var visor = g, chao = document.createElement('canvas').getContext('2d'), predios = document.createElement('canvas').getContext('2d'), feito = '';
  function desenhar(t) {
    seno = Math.sin(giro); coss = Math.cos(giro);
    var chave = [giro, luz, L, A].join(); if (chave !== feito) { feito = chave; fixos(); }
    g = visor; g.clearRect(0, 0, L, A); g.drawImage(chao.canvas, 0, 0, L, A); var n, j, q;
    if (!calmo) for (n = 1; n < LUGARES.length; n++) for (j = 0; j < 2; j++) { q = pt(rota(n, (t / 5200 + n * .23 + j * .5) % 1)); g.fillStyle = 'rgba(255,224,138,.25)'; g.beginPath(); g.arc(q[0], q[1], e * .26, 0, 7); g.fill(); g.fillStyle = '#fff3cc'; g.beginPath(); g.arc(q[0], q[1], e * .1, 0, 7); g.fill(); }
    LUGARES.forEach(function (o, i) {
      var k = luz[i], m = pt([o.x, .02, o.z]), r = e * (i ? 2.1 : 3.3), a; if (k < .01) return;
      for (n = 0; n < 2; n++) { a = calmo ? n * .5 : (t / 2600 + n * .5) % 1; g.beginPath(); g.ellipse(m[0], m[1], r * (.95 + a * .5), r * si * (.95 + a * .5), 0, 0, 7); g.strokeStyle = 'rgba(255,224,138,' + (1 - a) * .85 * k + ')'; g.lineWidth = 1.6; g.stroke(); }
    });
    g.drawImage(predios.canvas, 0, 0, L, A);
    linha([0, 3.95, -.75], [0, 5.1, -.75], '#f7fbf7', 2); var v = calmo ? 0 : Math.sin(t / 420) * .07; poligono([pt([0, 5.1, -.75]), pt([.95, 5.02 + v, -.75]), pt([.95, 4.5 + v, -.75]), pt([0, 4.55, -.75])]); g.fillStyle = '#f2cc5b'; g.fill();
  }
  function fixos() {
    g = chao; g.clearRect(0, 0, L, A);
    solido(base, 0); var n;
    [[-6.2, 6.2], [6.2, 6.2], [6.2, -6.2], [-6.2, -6.2]].forEach(function (a, i, v) { var b = v[(i + 1) % 4]; linha([a[0], 0, a[1]], [b[0], 0, b[1]], 'rgba(150,230,185,.16)', 6); linha([a[0], 0, a[1]], [b[0], 0, b[1]], 'rgba(170,240,200,.75)', 1.4); });
    for (n = -6; n <= 6; n += 1.5) { linha([n, 0, -6.2], [n, 0, 6.2], 'rgba(160,215,183,.17)', 1); linha([-6.2, 0, n], [6.2, 0, n], 'rgba(160,215,183,.17)', 1); }
    for (n = 1; n < LUGARES.length; n++) {
      var c = rota(n), j; for (j = 1; j < c.length; j++) linha([c[j - 1][0], .02, c[j - 1][1]], [c[j][0], .02, c[j][1]], 'rgba(242,204,91,' + (.32 + .6 * luz[n]) + ')', 1.6 + 1.6 * luz[n]);
    }
    g = predios; g.clearRect(0, 0, L, A);
    LUGARES.map(function (o, i) { return i; }).sort(function (a, b) { return fundoDe(LUGARES[a].x, LUGARES[a].z) - fundoDe(LUGARES[b].x, LUGARES[b].z); }).forEach(function (i) {
      var o = LUGARES[i], k = luz[i];
      if (k > .01) {
        var m = pt([o.x, .02, o.z]), r = e * (i ? 2.1 : 3.3), up = e * (i ? 4.2 : 6.2), d = g.createLinearGradient(0, m[1], 0, m[1] - up);
        d.addColorStop(0, 'rgba(255,224,138,' + .3 * k + ')'); d.addColorStop(1, 'rgba(255,224,138,0)'); g.fillStyle = d; g.beginPath(); g.ellipse(m[0], m[1], r, r * si, 0, 0, Math.PI); g.lineTo(m[0] - r * 1.25, m[1] - up); g.lineTo(m[0] + r * 1.25, m[1] - up); g.closePath(); g.fill();
      }
      P[i].slice().sort(function (a, b) { return i === 4 || i === 3 ? fundoDe(a.x, a.z) - fundoDe(b.x, b.z) || a.camada - b.camada : a.camada - b.camada || fundoDe(a.x, a.z) - fundoDe(b.x, b.z); }).forEach(function (s) { solido(s, k); });
    });
    var ps = botoes.map(function (b, i) { var o = LUGARES[i], q = pt([o.x, o.alto, o.z]); return [Math.max(b.meia + 2, Math.min(L - b.meia - 2, q[0])), Math.max(20, q[1])]; });
    for (n = 0; n < 4; n++) ps.forEach(function (a, i) { ps.forEach(function (b, j) { /* etiquetas nao se cobrem */
      if (j <= i || Math.abs(a[1] - b[1]) > 38) return; var falta = botoes[i].meia + botoes[j].meia + 6 - Math.abs(a[0] - b[0]); if (falta > 0) { var s = a[0] < b[0] ? 1 : -1; a[0] -= s * falta / 2; b[0] += s * falta / 2; }
    }); });
    botoes.forEach(function (b, i) { b.style.transform = 'translate(' + ps[i][0].toFixed(1) + 'px,' + ps[i][1].toFixed(1) + 'px) translate(-50%,-50%)'; });
  }

  /* ---- interacao ---- */
  var marcas = caixa.querySelector('.marcas'), painel = caixa.querySelector('.compra'), campo = document.getElementById('vende'), pausa = caixa.querySelector('.pausa');
  var botoes = LUGARES.map(function (o, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o.nome; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { escolher(i); }); marcas.append(b); return b; });
  function escolher(i) {
    sel = i; botoes.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    painel.textContent = ''; var p = document.createElement('p'); p.textContent = LUGARES[i].nome + (i === 2 ? ': o que um posto costuma comprar' : ': o que costuma comprar'); painel.append(p);
    LUGARES[i].itens.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.addEventListener('click', function () { usar(x); }); painel.append(b); });
    acordar();
  }
  function usar(x) {
    campo.value = x; var f = document.getElementById('pedido'), r = f.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) f.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' });
    document.querySelector('#pedido button').focus({ preventScroll: true });
    if (!calmo && campo.animate) campo.animate([{ backgroundColor: '#f7df9b' }, { backgroundColor: '#fff' }], { duration: 1100, easing: 'ease-out' });
  }
  var arrasta = null;
  tela.addEventListener('pointerdown', function (ev) { arrasta = { x: ev.clientX, g: alvo, foi: false }; tela.setPointerCapture(ev.pointerId); });
  tela.addEventListener('pointermove', function (ev) { if (!arrasta) return; var d = ev.clientX - arrasta.x; if (Math.abs(d) > 5) arrasta.foi = true; alvo = Math.max(-.55, Math.min(.55, arrasta.g - d / L * 1.8)); acordar(); });
  tela.addEventListener('pointerup', function (ev) {
    if (arrasta && !arrasta.foi) { var c = tela.getBoundingClientRect(), x = ev.clientX - c.left, y = ev.clientY - c.top, m = -1, melhor = e * 2.7; LUGARES.forEach(function (o, i) { var q = pt([o.x, o.alto * .4, o.z]), d = Math.hypot(q[0] - x, q[1] - y); if (d < melhor) { melhor = d; m = i; } }); if (m >= 0) escolher(m); }
    arrasta = null;
  });
  tela.addEventListener('pointercancel', function () { arrasta = null; });

  /* ---- laco: so roda com a cidade na tela; 30 quadros por segundo bastam ---- */
  var vendo = false, parado = calmo, rodando = false, ultimo = 0, relogio = 0;
  function mexendo() { return Math.abs(alvo - giro) > .001 || luz.some(function (v, i) { return Math.abs((i === sel ? 1 : 0) - v) > .01; }); }
  function quadro(t) {
    if (!vendo || document.hidden || (parado && !mexendo())) { rodando = false; return; }
    requestAnimationFrame(quadro); var d = t - ultimo; if (d < (mexendo() ? 14 : 31)) return; ultimo = t; d = Math.min(60, d);
    if (!parado) relogio += d; var k = calmo ? 1 : 1 - Math.exp(-d / 110); giro += (alvo - giro) * k; luz = luz.map(function (v, i) { return v + ((i === sel ? 1 : 0) - v) * k; }); if (!mexendo()) { giro = alvo; luz = luz.map(function (v, i) { return i === sel ? 1 : 0; }); } desenhar(relogio);
  }
  function acordar() { if (!rodando && vendo) { rodando = true; ultimo = performance.now() - 33; requestAnimationFrame(quadro); } }
  function medir() { var r = Math.min(2, devicePixelRatio || 1); L = tela.clientWidth; A = tela.clientHeight; [visor, chao, predios].forEach(function (c) { c.canvas.width = L * r; c.canvas.height = A * r; c.setTransform(r, 0, 0, r, 0, 0); }); feito = ''; e = L / 17.2; botoes.forEach(function (b) { b.meia = b.offsetWidth / 2; }); desenhar(relogio); }
  pausa.hidden = calmo; pausa.addEventListener('click', function () { parado = !parado; pausa.textContent = parado ? 'Continuar' : 'Pausar'; acordar(); });
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(tela); else addEventListener('resize', medir);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vendo = es[es.length - 1].isIntersecting; acordar(); }).observe(tela); else vendo = true;
  document.addEventListener('visibilitychange', acordar);
  medir(); escolher(1); if (document.fonts) document.fonts.ready.then(medir);
})();
