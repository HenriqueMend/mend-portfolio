/* MEND — interações da landing page */
(() => {
  const { reduceMotion, finePointer } = window.MEND || {};
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Paleta: clique copia o hex ---------- */
  document.querySelectorAll('.swatch').forEach(sw => sw.addEventListener('click', async () => {
    const hex = sw.dataset.hex;
    try { await navigator.clipboard.writeText(hex); } catch (e) { /* sem permissão: tudo bem */ }
    sw.classList.add('is-copied');
    setTimeout(() => sw.classList.remove('is-copied'), 1400);
  }));

  if (reduceMotion) { document.querySelectorAll('.toolbox__piece').forEach((p, i) => { p.style.transform = `translate(${16 + (i % 4) * 150}px, ${20 + Math.floor(i / 4) * 64}px)`; }); return; }

  /* ---------- Herói: mão e lápis seguem o cursor ---------- */
  const hero = document.querySelector('.hero');
  const hand = document.querySelector('.hero .lg-hand');
  const pencil = document.querySelector('.hero .lg-pencil');
  const nLetter = document.querySelector('.hero .lg-n');
  if (hero && hand && finePointer) {
    let tx = 0, ty = 0, x = 0, y = 0;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
    const loop = () => {
      if (hero.classList.contains('is-ready')) {
        x += (tx - x) * .08; y += (ty - y) * .08;
        hand.style.transform = `translate(${(x * 3).toFixed(2)}%, ${(y * 4).toFixed(2)}%) rotate(${(x * 6).toFixed(2)}deg)`;
        pencil.style.transform = `translate(${(x * 8).toFixed(2)}%, ${(y * 10).toFixed(2)}%) rotate(${(x * 9 - y * 4).toFixed(2)}deg)`;
        if (!nLetter.matches(':hover')) nLetter.style.transform = `rotate(${(-x * 4).toFixed(2)}deg)`;
      }
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- A marca: a assinatura se monta conforme a rolagem ---------- */
  const mark = document.querySelector('.brand__mark');
  if (mark) {
    const parts = [
      { el: mark.querySelector('.sg-n'), dx: -60, dy: 40, r: -28 },
      { el: mark.querySelector('.sg-hand'), dx: 70, dy: -50, r: 24 },
      { el: mark.querySelector('.sg-pencil'), dx: 120, dy: -110, r: -16 },
    ].filter(p => p.el);
    const onScroll = () => {
      const r = mark.getBoundingClientRect();
      // 0 = longe, 1 = montado (quando o centro do logo chega a 55% da tela)
      const p = clamp(1 - (r.top + r.height / 2 - innerHeight * .55) / (innerHeight * .6), 0, 1);
      const e = 1 - Math.pow(1 - p, 3);
      for (const part of parts) {
        const k = 1 - e;
        part.el.style.transform = `translate(${(part.dx * k).toFixed(1)}px, ${(part.dy * k).toFixed(1)}px) rotate(${(part.r * k).toFixed(1)}deg)`;
        part.el.style.opacity = (.25 + .75 * e).toFixed(2);
      }
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- Chamada final: a mão acompanha o mouse ---------- */
  const cta = document.querySelector('.cta');
  const ctaHand = document.querySelector('.cta__hand');
  if (cta && ctaHand && finePointer) {
    cta.addEventListener('pointermove', e => {
      const r = cta.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      ctaHand.style.transform = `translate(${(px * 60).toFixed(1)}px, ${(py * 40).toFixed(1)}px) rotate(${(px * 10).toFixed(1)}deg)`;
    });
    cta.addEventListener('pointerleave', () => { ctaHand.style.transform = ''; });
  }

  /* ---------- Caixa de ferramentas: peças com física simples ---------- */
  const stage = document.querySelector('.toolbox__stage');
  if (stage) {
    const pieces = [...stage.querySelectorAll('.toolbox__piece')];
    let W = stage.clientWidth, H = stage.clientHeight;
    const bodies = pieces.map((el, i) => ({
      el, w: el.offsetWidth, h: el.offsetHeight,
      x: 20 + Math.random() * Math.max(10, W - el.offsetWidth - 40), y: -60 - i * 70,
      vx: (Math.random() - .5) * 4, vy: 0, a: (Math.random() - .5) * 30, va: 0, drag: false,
    }));
    addEventListener('resize', () => { W = stage.clientWidth; H = stage.clientHeight; bodies.forEach(b => { b.w = b.el.offsetWidth; b.h = b.el.offsetHeight; }); });
    let active = null, offX = 0, offY = 0, lastX = 0, lastY = 0, lastT = 0;
    const pos = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    pieces.forEach((el, i) => {
      el.addEventListener('pointerdown', e => {
        const b = bodies[i]; const p = pos(e);
        active = b; b.drag = true; offX = p.x - b.x; offY = p.y - b.y;
        lastX = p.x; lastY = p.y; lastT = performance.now();
        el.setPointerCapture(e.pointerId); el.style.zIndex = 5; e.preventDefault();
      });
      el.addEventListener('pointermove', e => {
        if (active !== bodies[i]) return;
        const p = pos(e), now = performance.now(), dt = Math.max(16, now - lastT);
        active.vx = (p.x - lastX) / dt * 16; active.vy = (p.y - lastY) / dt * 16;
        active.x = p.x - offX; active.y = p.y - offY; active.va = active.vx * .6;
        lastX = p.x; lastY = p.y; lastT = now;
      });
      const release = () => { if (active === bodies[i]) { active.drag = false; active = null; el.style.zIndex = ''; } };
      el.addEventListener('pointerup', release); el.addEventListener('pointercancel', release);
      // teclado: espaço/enter dá um "pulo" na peça
      el.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); const b = bodies[i]; b.vy = -14; b.vx = (Math.random() - .5) * 12; b.va = (Math.random() - .5) * 20; }
      });
    });
    let running = false;
    const io = new IntersectionObserver(([en]) => { running = en.isIntersecting; if (running) step(); });
    io.observe(stage);
    const G = .55, FRICTION = .985, BOUNCE = .42;
    function step() {
      if (!running) return;
      for (const b of bodies) {
        if (!b.drag) {
          b.vy += G; b.vx *= FRICTION; b.vy *= FRICTION; b.va *= .96;
          b.x += b.vx; b.y += b.vy; b.a += b.va * .3;
          if (b.y + b.h > H) { b.y = H - b.h; b.vy *= -BOUNCE; b.vx *= .86; b.va *= .7; b.a *= .9; if (Math.abs(b.vy) < 1) b.vy = 0; }
          if (b.x < 0) { b.x = 0; b.vx *= -BOUNCE; }
          if (b.x + b.w > W) { b.x = W - b.w; b.vx *= -BOUNCE; }
        } else { b.x = clamp(b.x, -20, W - b.w + 20); b.y = clamp(b.y, -20, H - b.h + 20); }
      }
      // empurrão simples entre peças
      for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i], c = bodies[j];
        const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
        const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
        if (ox > 0 && oy > 0) {
          if (ox < oy) { const s = (a.x < c.x ? -1 : 1) * ox / 2; if (!a.drag) a.x += s; if (!c.drag) c.x -= s; const v = (a.vx - c.vx) * .5; a.vx -= v; c.vx += v; }
          else { const s = (a.y < c.y ? -1 : 1) * oy / 2; if (!a.drag) a.y += s; if (!c.drag) c.y -= s; if (a.y < c.y) { a.vy = Math.min(a.vy, 0); } else { c.vy = Math.min(c.vy, 0); } }
        }
      }
      for (const b of bodies) b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${b.a.toFixed(1)}deg)`;
      requestAnimationFrame(step);
    }
  }
})();
