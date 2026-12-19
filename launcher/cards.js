(() => {
  const grid = document.getElementById('grid');
  const cardTpl = document.getElementById('card');
  const soonTpl = document.getElementById('soon');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const pad = (n) => String(n).padStart(2, '0');
  const delay = (i) => `${(i * 0.12 + 0.35).toFixed(2)}s`;

  const card = (site, i) => {
    const node = cardTpl.content.cloneNode(true);
    const li = node.querySelector('.cell');
    const a = node.querySelector('.card');
    const img = node.querySelector('img');
    if (i === 0) li.classList.add('wide');
    a.href = site.href;
    a.style.setProperty('--d', delay(i));
    a.setAttribute('aria-label', `${site.title}, ${site.sub} (nouvel onglet)`);
    img.src = site.img;
    img.loading = i < 2 ? 'eager' : 'lazy';
    img.style.objectPosition = site.focus || '50% 50%';
    node.querySelector('.num').textContent = pad(i + 1);
    node.querySelector('.tag').textContent = site.tag;
    node.querySelector('.name').textContent = site.title;
    node.querySelector('.sub').textContent = site.sub;
    return node;
  };

  const soon = () => {
    const node = soonTpl.content.cloneNode(true);
    node.querySelector('.card').style.setProperty('--d', delay(SITES.length));
    node.querySelector('.num').textContent = pad(SITES.length + 1);
    return node;
  };

  grid.replaceChildren(...SITES.map(card), soon());
  document.getElementById('count').textContent =
    `${pad(SITES.length)} destination${SITES.length > 1 ? 's' : ''}`;

  const tilt = (a) => {
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      a.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
      a.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
      a.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
      a.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    a.addEventListener('pointermove', (e) => {
      if (still.matches || !hover.matches) return;
      const r = a.getBoundingClientRect();
      x = (e.clientX - r.left) / r.width - 0.5;
      y = (e.clientY - r.top) / r.height - 0.5;
      frame ||= requestAnimationFrame(apply);
    });
    a.addEventListener('pointerleave', () => {
      x = 0;
      y = 0;
      frame ||= requestAnimationFrame(apply);
    });
  };

  const pulse = (a) => {
    a.addEventListener('click', () => {
      if (still.matches) return;
      a.animate([{ scale: 1 }, { scale: 0.97, filter: 'brightness(1.25)' }, { scale: 1 }], {
        duration: 700,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      });
    });
  };

  grid.querySelectorAll('a.card').forEach((a) => {
    tilt(a);
    pulse(a);
  });
})();
