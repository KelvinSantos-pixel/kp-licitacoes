/* Movimento da K&P Licitacoes: CSS 3D e JavaScript puro, sem biblioteca.
   1) pilha de papeis atras dos precos; 2) precos caem do estimado ao vencedor; 3) proposta se monta ao rolar; 4) cartoes entram.
   Com "reduzir movimento" ligado no aparelho, nada disto roda e a pagina aparece pronta. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  var SAI = 'cubic-bezier(.23,1,.32,1)';
  function aoVer(el, fazer, margem) {
    var o = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { o.disconnect(); fazer(); } }, { rootMargin: margem || '0px 0px -12% 0px' });
    o.observe(el);
  }

  /* 1 e 2. precos que ganharam */
  var pilha = document.querySelector('.pilha'), ficha = pilha.querySelector('.ficha'), papeis = pilha.querySelectorAll('.papel');
  function precos() {
    ficha.querySelectorAll('tbody tr').forEach(function (tr, i) {
      var b = tr.querySelector('b'), fim = b.textContent, n = function (s) { return parseFloat(s.replace(/[^\d,]/g, '').replace(',', '.')); };
      var de = n(tr.children[1].textContent), ate = n(fim), t0 = performance.now() + 350 + i * 80;
      b.style.minWidth = b.offsetWidth + 'px'; b.style.display = 'inline-block';
      requestAnimationFrame(function passo(t) {
        var k = Math.max(0, Math.min(1, (t - t0) / 900));
        b.textContent = k < 1 ? 'R$\u00a0' + (de + (ate - de) * (1 - Math.pow(1 - k, 3))).toFixed(2).replace('.', ',') : fim;
        if (k < 1) requestAnimationFrame(passo);
      });
    });
  }
  aoVer(pilha, function () {
    ficha.animate([{ transform: 'translateZ(90px) rotateX(7deg) rotateY(-20deg)' }, { transform: 'none' }], { duration: 1100, easing: SAI });
    papeis.forEach(function (p, i) {
      p.animate([{ transform: 'translate3d(' + [-120, 130, 20][i] + 'px,' + [60, -50, 110][i] + 'px,' + [-260, -380, -480][i] + 'px) rotateZ(' + [-24, 22, -12][i] + 'deg)' }, { transform: getComputedStyle(p).transform }], { duration: 1300, delay: i * 70, easing: SAI, fill: 'backwards' });
    });
    precos();
  }, '0px 0px -25% 0px');
  var fundo = pilha.querySelector('.papeis'), mx = 0, my = 0, cx = 0, cy = 0, anda = false;
  function segue() {
    cx += (mx - cx) * .09; cy += (my - cy) * .09;
    fundo.style.transform = 'rotateY(' + cx.toFixed(2) + 'deg) rotateX(' + cy.toFixed(2) + 'deg)';
    anda = Math.abs(mx - cx) + Math.abs(my - cy) > .03; if (anda) requestAnimationFrame(segue);
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.querySelector('.prova').addEventListener('pointermove', function (e) {
    mx = (e.clientX / innerWidth - .5) * 16; my = (.5 - e.clientY / innerHeight) * 12;
    if (!anda) { anda = true; requestAnimationFrame(segue); }
  }, { passive: true });

  /* 3. a proposta se monta: cada parte sai do fundo e encaixa na folha, seguindo a rolagem */
  var folha = document.querySelector('.folha'), partes = [].slice.call(folha.querySelectorAll('.folha-partes>div')), perto = false, pedido = false, medidas = [];
  var DE = [[-150, 90, -420, 24, 30, -9], [150, 60, -520, 22, -30, 8], [-110, 150, -360, -20, 26, 7], [120, 170, -460, -22, -28, -8]];
  function medir() {
    var base = folha.getBoundingClientRect().top + scrollY - folha.offsetTop; /* offsetTop ignora o transform */
    medidas = partes.map(function (p) { var y = 0, n = p; while (n && n !== folha.offsetParent) { y += n.offsetTop; n = n.offsetParent; } return base + y; });
  }
  function montar() {
    pedido = false; var h = innerHeight, f = innerWidth < 760 ? .45 : 1, cheia = true;
    partes.forEach(function (p, i) {
      var k = Math.max(0, Math.min(1, (scrollY + h - medidas[i]) / (h * .42))), r = Math.pow(1 - k, 2), d = DE[i];
      if (k < 1) cheia = false;
      p.style.transform = k >= 1 ? '' : 'translate3d(' + d[0] * r * f + 'px,' + d[1] * r * f + 'px,' + d[2] * r + 'px) rotateX(' + d[3] * r + 'deg) rotateY(' + d[4] * r * f + 'deg) rotateZ(' + d[5] * r * f + 'deg)';
    });
    folha.classList.toggle('solta', !cheia);
  }
  function pedir() { if (perto && !pedido) { pedido = true; requestAnimationFrame(montar); } }
  function refazer() { medir(); montar(); }
  refazer();
  new IntersectionObserver(function (es) { perto = es[es.length - 1].isIntersecting; if (perto) medir(); pedir(); if (!perto) montar(); }, { rootMargin: '30% 0px' }).observe(folha);
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', refazer); addEventListener('load', refazer);
  addEventListener('beforeprint', function () { partes.forEach(function (p) { p.style.transform = ''; }); folha.classList.remove('solta'); });
  folha.addEventListener('focusin', function () { partes.forEach(function (p) { p.style.transform = ''; }); });

  /* 4. cartoes de plano e caminhos entram em sequencia, uma vez so */
  document.querySelectorAll('.modos,.caminhos').forEach(function (g) {
    if (g.getBoundingClientRect().top < innerHeight) return;
    aoVer(g, function () {
      [].forEach.call(g.children, function (c, i) { c.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 80, easing: SAI, fill: 'backwards' }); });
    });
  });
})();
