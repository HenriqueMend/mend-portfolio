/* MEND — trabalhos em camadas */
(() => {
  const { reduceMotion } = window.MEND || {};
  const layers = [...document.querySelectorAll('.layer')];
  const rail = document.querySelector('.rail');
  const railLinks = rail ? [...rail.querySelectorAll('a')] : [];
  const sticky = () => matchMedia('(min-width: 901px)').matches;

  const update = () => {
    const vh = innerHeight;
    let current = -1;
    layers.forEach((layer, i) => {
      const r = layer.getBoundingClientRect();
      if (r.top <= vh * .5) current = i;

      if (reduceMotion || !sticky()) { layer.style.transform = ''; return; }

      // quanto a PRÓXIMA camada já cobriu esta (0 → 1)
      const next = layers[i + 1];
      let cover = 0;
      if (next) cover = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh));
      layer.style.transform = `scale(${(1 - cover * .08).toFixed(4)}) rotate(${(cover * -1.2).toFixed(3)}deg)`;
      const dim = layer.querySelector('.layer__dim');
      if (dim) dim.style.opacity = (cover * .45).toFixed(3);

      // paralaxe interna: progresso desde que a camada entrou
      const enter = Math.min(1.4, Math.max(-1, 1 - r.top / vh)); // 0 quando entra pela base, 1 quando encosta no topo
      layer.querySelectorAll('[data-speed]').forEach(el => {
        const s = parseFloat(el.dataset.speed) || 0;
        el.style.transform = `translate3d(0, ${((1 - enter) * s * 260 + cover * s * -200).toFixed(1)}px, 0) rotate(${((1 - enter) * s * 12).toFixed(2)}deg)`;
      });
    });

    if (rail) {
      const inLayers = current >= 0 && layers[layers.length - 1].getBoundingClientRect().bottom > vh * .4;
      rail.classList.toggle('is-visible', inLayers);
      rail.classList.toggle('on-dark', inLayers && layers[current].dataset.dark === '1');
      railLinks.forEach((a, i) => a.setAttribute('aria-current', i === current ? 'true' : 'false'));
    }
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();
