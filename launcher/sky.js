(() => {
  const cv = document.getElementById('sky');
  const ctx = cv.getContext('2d', { alpha: true });
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const tint = ['#fbefe6', '#f2c4cc', '#e8bd84'];
  const sprites = tint.map((color) => {
    const s = document.createElement('canvas');
    s.width = s.height = 32;
    const g = s.getContext('2d');
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, color);
    grad.addColorStop(0.18, color);
    grad.addColorStop(0.45, `${color}55`);
    grad.addColorStop(1, `${color}00`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
    return s;
  });

  let W = 0;
  let H = 0;
  let stars = [];
  let comet = null;
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let raf = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round((W * H) / 2400) }, () => {
      const r = Math.random() ** 3 * 1.5 + 0.3;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r,
        a: Math.random() * 0.6 + 0.25,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 0.8 + 0.3,
        k: Math.random() < 0.8 ? 0 : Math.random() < 0.6 ? 1 : 2,
        z: r * 14,
      };
    });
  };

  const spawnComet = (t) => {
    const fromLeft = Math.random() < 0.5;
    comet = {
      t0: t,
      life: 1400 + Math.random() * 600,
      x: fromLeft ? Math.random() * W * 0.5 : W * (0.5 + Math.random() * 0.5),
      y: Math.random() * H * 0.4,
      vx: (fromLeft ? 1 : -1) * (0.35 + Math.random() * 0.25),
      vy: 0.12 + Math.random() * 0.1,
    };
  };

  const drawComet = (t) => {
    if (!comet) {
      if (Math.random() < 0.002) spawnComet(t);
      return;
    }
    const k = (t - comet.t0) / comet.life;
    if (k >= 1) {
      comet = null;
      return;
    }
    const d = t - comet.t0;
    const x = comet.x + comet.vx * d;
    const y = comet.y + comet.vy * d;
    const tail = 120;
    const g = ctx.createLinearGradient(x, y, x - comet.vx * tail, y - comet.vy * tail);
    const a = Math.sin(k * Math.PI);
    g.addColorStop(0, `rgba(251, 239, 230, ${0.85 * a})`);
    g.addColorStop(1, 'rgba(251, 239, 230, 0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - comet.vx * tail, y - comet.vy * tail);
    ctx.stroke();
  };

  const draw = (t) => {
    raf = 0;
    px += (tx - px) * 0.04;
    py += (ty - py) * 0.04;
    ctx.clearRect(0, 0, W, H);
    const calm = still.matches;
    for (const s of stars) {
      const tw = calm ? 1 : 0.65 + 0.35 * Math.sin(t * 0.001 * s.s + s.p);
      const x = (((s.x - px * s.z) % W) + W) % W;
      const y = (((s.y - py * s.z) % H) + H) % H;
      const size = s.r * 6;
      ctx.globalAlpha = s.a * tw;
      ctx.drawImage(sprites[s.k], x - size / 2, y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
    if (!calm) {
      drawComet(t);
      loop();
    }
  };

  const loop = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(draw);
  };

  addEventListener('pointermove', (e) => {
    tx = e.clientX / W - 0.5;
    ty = e.clientY / H - 0.5;
  });
  addEventListener('resize', () => {
    resize();
    if (still.matches) draw(0);
  });
  document.addEventListener('visibilitychange', loop);
  still.addEventListener('change', () => (still.matches ? draw(0) : loop()));

  resize();
  loop();
})();
