/* MEND — comportamentos comuns a todas as páginas */
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  window.MEND = { reduceMotion, finePointer };

  /* ---------- Entrada: tira o estado de carregamento ---------- */
  const ready = () => {
    document.body.classList.remove('is-loading');
    setTimeout(() => document.querySelectorAll('.hero').forEach(h => h.classList.add('is-ready')), 1700);
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(ready));
  setTimeout(ready, 1500); // garantia

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Fechar' : 'Menu';
    });
    document.querySelectorAll('.mend-nav__links a').forEach(a => a.addEventListener('click', () => {
      document.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menu';
    }));
  }

  /* ---------- Header: esconde ao descer, troca de tema conforme a seção ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    let lastY = scrollY;
    const themed = [...document.querySelectorAll('[data-theme], [data-header-theme]')].filter(el => el !== header && !header.contains(el));
    const onScroll = () => {
      const y = scrollY;
      if (!document.body.classList.contains('menu-open')) header.classList.toggle('is-hidden', y > lastY && y > 160);
      lastY = y;
      // tema da seção sob o header
      const probe = 40;
      let theme = 'creme';
      for (const el of themed) {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) theme = el.dataset.headerTheme || el.dataset.theme;
      }
      header.dataset.theme = theme;
      header.classList.toggle('is-top', y < 24);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Revelar ao rolar ---------- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(el => io.observe(el));
  } else reveals.forEach(el => el.classList.add('is-in'));

  if (reduceMotion) return; // daqui pra baixo, só movimento

  /* ---------- Paralaxe com o mouse: [data-depth] ---------- */
  const depthEls = [...document.querySelectorAll('[data-depth]')];
  let mx = 0, my = 0, cx = 0, cy = 0;
  if (depthEls.length && finePointer) {
    addEventListener('pointermove', e => {
      mx = (e.clientX / innerWidth - .5) * 2;
      my = (e.clientY / innerHeight - .5) * 2;
    }, { passive: true });
    const loop = () => {
      cx += (mx - cx) * .06; cy += (my - cy) * .06;
      for (const el of depthEls) {
        const d = parseFloat(el.dataset.depth) || 0;
        el.style.transform = `translate3d(${(-cx * d * 40).toFixed(2)}px, ${(-cy * d * 30).toFixed(2)}px, 0)`;
      }
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Inclinação 3D: [data-tilt] ---------- */
  if (finePointer) document.querySelectorAll('[data-tilt]').forEach(el => {
    const max = parseFloat(el.dataset.tilt) || 8;
    const target = el.querySelector('[data-tilt-target]') || el;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      target.style.transform = `rotateY(${(px * max).toFixed(2)}deg) rotateX(${(-py * max).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => { target.style.transform = ''; });
  });

  /* ---------- O cursor que desenha: [data-draw] ---------- */
  const zones = [...document.querySelectorAll('[data-draw]')];
  if (zones.length && finePointer) {
    const cv = document.createElement('canvas');
    cv.className = 'draw-layer'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const coral = getComputedStyle(root).getPropertyValue('--coral').trim() || '#e77c5c';
    let pts = [];
    const LIFE = 900;
    addEventListener('pointermove', e => {
      const inZone = zones.some(z => { const r = z.getBoundingClientRect(); return e.clientY >= r.top && e.clientY <= r.bottom && e.clientX >= r.left && e.clientX <= r.right; });
      const overUI = e.target.closest && e.target.closest('a, button, input, textarea, select, label, .toolbox__stage');
      if (inZone && !overUI) pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      else if (pts.length) pts.push(null); // quebra o traço
    }, { passive: true });
    addEventListener('scroll', () => { pts = []; }, { passive: true });
    const draw = () => {
      const now = performance.now();
      pts = pts.filter(p => p === null || now - p.t < LIFE);
      while (pts.length && pts[0] === null) pts.shift();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = coral;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        if (!a || !b) continue;
        const life = 1 - (now - b.t) / LIFE;
        ctx.globalAlpha = Math.max(0, life) * .9;
        ctx.lineWidth = 1 + life * 4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      requestAnimationFrame(draw);
    };
    draw();
  }
})();
