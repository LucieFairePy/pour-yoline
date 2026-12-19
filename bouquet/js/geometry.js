const density = 8;
let PTS = new Int16Array(5 * 1000000 * density),
  bytes = new Uint8ClampedArray(PTS.buffer);
const HAIR = [],
  CONN = [],
  surfSamples = [],
  zero = [0, 0, 0];
const dew = [],
  fall = [],
  pollen = [],
  phases = new Uint8Array(8000000);
let phaseID = 0;
let pass = 0,
  cursor = 0,
  lastPoint;
function put(arr, p, c, v, seed, flag) {
  if (arr === PTS) {
    for (let i = 0; i < 3; i++) {
      arr[cursor + i] = Math.round(p[i] * 12000);
      bytes[cursor * 2 + 6 + i] = 255 * c[i];
    }
    phases[cursor / 5] = phaseID;
    bytes[cursor * 2 + 9] = 255 * seed;
    cursor += 5;
    if (pass === 0 && cursor % 280 === 0) surfSamples.push(p);
  } else arr.push(...p, ...c, ...v, seed, flag);
}
function pt(x, y, z, c, v = 1, h = 0) {
  const k = v * (0.795 + 0.39 * R()) * (1 - h);
  lastPoint = [x / 240, y / 240, z / 240];
  put(
    PTS,
    lastPoint,
    [(c[0] * k) / 255 + h, (c[1] * k) / 255 + 0.9 * h, (c[2] * k) / 255 + 0.96 * h],
    zero,
    R(),
    0,
  );
}
function filament(p, v, leaf = false) {
  const seed = rand();
  if (pass > 0 && seed > 0.22) return;
  put(HAIR, p, leaf ? [0.45, 0.6, 0.3] : [0.97, 0.8, 0.86], v, seed, 0);
  put(HAIR, p, leaf ? [0.7, 0.8, 0.55] : [1, 0.95, 0.96], v, seed, 1);
}
const red = [246, 9, 47],
  rose = [255, 40, 120],
  yellow = [255, 187, 27],
  peach = [255, 132, 88],
  powder = [255, 144, 177],
  scarlet = [255, 27, 15],
  ivory = [255, 250, 220],
  green = [77, 151, 53],
  silk = [255, 110, 162];
function flower(a, d, y, r, b, c) {
  phaseID = 1 + Math.floor(248 * abs(sin(a * 7 + d * 0.131 + y)));
  y += 18 * sin(2 * a + 0.5);
  a += 0.054 * sin(3 * a);
  let A = sin(a),
    B = cos(a),
    H = sin(b),
    V = cos(b),
    x = A * d,
    z = B * d;
  let daisy = c === ivory,
    poppy = c === scarlet,
    p = c === powder;
  const fr = frame([x, y, z], [A * H, V, B * H]);
  function local(u, v, w, col, k, h = 0) {
    pt(...fr.pt([u, v, w]), col, k, h);
  }
  stem(a, d, y, daisy ? 1.6 : poppy ? 2.4 : 4.7);
  let layers = daisy || poppy ? 1 : p ? 5 : 7;
  for (let j = 0; j < layers; j++) {
    let n = daisy ? 14 : poppy ? 5 : p ? 10 - j : max(3, 6 - j),
      scale = 1 - j / layers,
      offset = R() * T;
    for (let i = 0; i < n; i++) {
      let phi = (i * T) / n + offset,
        phase = R() * T,
        L = r * scale * (0.92 + 0.14 * R());
      let count = Math.floor(((daisy ? 4.5 : poppy ? 2.3 : 1.55) * r * L) / n);
      for (let m = 0; m < count; m++) {
        let t0 = sqrt(R()),
          t = sqrt((t0 * t0 + pass * 0.754877666) % 1),
          u = 2 * ((R() + pass * 0.56984029) % 1) - 1,
          q = u * u,
          edge =
            1 - 0.21 * q + 0.04 * sin(5 * u + phase) + (p ? 0.059 : 0.014) * sin(14 * u + phase);
        let angle =
          phi +
          (u * (daisy ? 2.8 * sqrt(1 - t * t) : poppy ? 4.25 : p ? 4.6 : 5.2)) / n +
          (daisy || poppy ? 0 : 0.68 * (1 - t));
        let rho = L * t * edge,
          w;
        if (daisy) w = r * (0.23 * t + 0.12 * q * t);
        else if (poppy)
          w =
            r *
            (0.43 * t +
              0.11 * sin(5 * u + phase) * t * t +
              0.14 * q * t +
              0.09 * sin(11 * u) * t * t);
        else {
          rho = L * (0.18 * t + 0.82 * sin(t * 1.93)) * edge;
          w =
            r *
              t *
              (0.46 +
                0.47 * (1 - scale) +
                0.18 * q +
                0.07 * sin(5 * u + phase) +
                (p ? 0.105 * sin(12 * u + phase) : 0.07 * u)) -
            0.14 * r * scale * t ** 8;
        }
        const vein = u * 34 + phase + sin(7 * u + phase) * 1.4 + 2.6 * t;
        const ridge = cos(vein) + 0.55 * cos(2.07 * vein + 4 * t) + 0.34 * sin(vein * 4.8);
        w += L * (0.004 * ridge * t + 0.023 * t ** 6 * sin(8 * u + phase));
        let brightness = max(
          0.08,
          0.2 +
            0.93 * t -
            0.24 * q +
            0.13 * sin(7 * u + phase) +
            0.055 * cos(25 * u) +
            0.09 * cos(angle + 1),
        );
        brightness *= 0.94 + 0.07 * ridge + 0.09 * sin(phase + u * 5 + t * 4);
        brightness += 0.12 * t ** 9 + 0.06 * cos(phase + u * 10) * t;
        if (poppy && t < 0.3 + 0.06 * sin(4 * u)) brightness *= 0.11;
        local(
          rho * cos(angle),
          rho * sin(angle),
          w,
          c,
          brightness,
          t ** 26 * (daisy ? 0.25 : 0.66) + 0.09 * q ** 6 * t,
          2,
        );
        if (pass === 0 && !daisy && t > 0.68 && m % 853 === 51)
          put(dew, lastPoint, [1, 0.94, 0.99], zero, phaseID / 255, 0);
        if (t0 > 0.974 && R() < 0.47) {
          let len = (L * rnd(0.045, 0.15) * (R() < 0.08 ? 2.2 : 1)) / 240;
          const dir = fr
            .dir(norm([cos(angle) + U() * 0.65, sin(angle) + U() * 0.65, U()]))
            .map((x) => x * len);
          if (pass === 0) filament(lastPoint, dir);
          else rand();
        }
      }
    }
  }
  if (poppy || daisy) {
    for (let i = 0; i < (daisy ? 440 : 1550); i++) {
      let f = sample() * T,
        t = sqrt(R()),
        l = r * t * (daisy ? 0.28 : 0.26);
      local(
        l * cos(f),
        l * sin(f),
        r * (0.21 - 0.08 * t * t + 0.06 * R()),
        daisy ? yellow : t < 0.48 ? [145, 154, 66] : R() < 0.08 ? yellow : [43, 22, 39],
        1,
        0,
        2,
      );
    }
  }
}
function stem(a, d, y, w) {
  let A = sin(a),
    B = cos(a),
    bottom = -459 + R() * 50;
  for (let i = 0; i < (y - bottom) * w * 1.25; i++) {
    let h = bottom + (y - bottom) * sample(),
      t = (h + 250) / (y + 250),
      l = t > 0 ? d * t * (0.66 + 0.34 * t) : d * t * 0.64;
    let o = 21 * (1 - t) + U() * w;
    pt(l * A + o * B, h, l * B - o * A, green, 0.35 + 0.25 * R() + 0.22 * cos(a) + 0.11 * t, 0, 2);
  }
}
function buildScene() {
  flower(0, 8, 325, 111, 0.26, powder);
  [red, peach, powder, rose, yellow, powder].forEach((c, i) =>
    flower((i * T) / 6 - 0.33, 149, 263 + U() * 21, c === powder ? 97 : 85, 0.82 + U() * 0.13, c),
  );
  [powder, scarlet, rose, red, scarlet, peach, powder, scarlet, yellow, red, scarlet].forEach(
    (c, i) =>
      flower(
        (i * T) / 11 + 0.22,
        235 + U() * 13,
        143 + U() * 32,
        c === powder ? 88 : c === scarlet ? 70 : 74,
        1.31 + U() * 0.21,
        c,
      ),
  );
  for (let i = 0; i < 24; i++) {
    let a = i < 11 ? ((i + 0.5) * T) / 11 + 0.22 : ((i - 10.5) * T) / 13 - 0.33;
    flower(
      a,
      i < 11 ? 310 + U() * 16 : 216,
      i < 11 ? 131 + U() * 32 : 288 + U() * 51,
      19 + R() * 11,
      0.68 + R() * 0.94,
      ivory,
    );
  }
  phaseID = 0;
  for (let i = 0; i < 28; i++) addLeaf(i * 2.4, rnd(275, 367));
  phaseID = 255;
  for (let i = 0; i < 9000; i++) {
    let a = sample() * T,
      h = 2 * sample() - 1,
      r = 39 + 3 * cos(h * 8);
    pt(r * sin(a), -250 + h * 26, r * cos(a), silk, 0.73 + 0.22 * sin(h * 9) + 0.16 * cos(3 * a));
  }
  for (let side of [-1, 1])
    for (let i = 0; i < 11500; i++) {
      let t = sample(),
        u = 2 * sample() - 1,
        v = sin(t * PI);
      pt(
        side * (8 + v * 113),
        -248 + v * (41 + side * 9) + sin(T * t) * 39 + u * 11,
        52 + sin(T * t) * 19 + u * 8 * cos(T * t),
        silk,
        0.72 + 0.14 * abs(u) ** 9 + 0.045 * cos(63 * u) + 0.26 * cos(t * 12) + 0.15 * sin(u * 4),
      );
      pt(
        side * (9 + 100 * t + 18 * sin(t * 5) + u * 17),
        -254 - t * (151 + side * 23) + abs(u) * 11,
        53 + 29 * sin(7 * t) + u * 13 * sin(5 * t),
        silk,
        0.76 + 0.14 * abs(u) ** 9 + 0.045 * cos(63 * u) + 0.29 * cos(t * 10) + 0.11 * sin(u * 5),
      );
    }
  for (let i = 0; i < 1700; i++)
    pt(
      (2 * sample() - 1) * 19,
      -250 + (2 * sample() - 1) * 17,
      71 + (2 * sample() - 1) * 7,
      silk,
      0.92,
    );
  phaseID = 0;
  if (pass) return;
  const bins = new Map(),
    bh = 0.022;
  for (const p of surfSamples) {
    const k = Math.floor(p[1] / bh);
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(p);
  }
  for (let made = 0, guard = 0; made < 4200 && guard++ < 200000;) {
    const a = surfSamples[(rand() * surfSamples.length) | 0];
    const row = bins.get(Math.floor(a[1] / bh) + ((rand() * 3) | 0) - 1);
    if (!row) continue;
    const b = row[(rand() * row.length) | 0],
      d = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (d < 0.25 || d > 1.3) continue;
    const g = rnd(0.3, 0.9),
      col = [g, g * 0.95, g * 0.93];
    put(CONN, a, col, zero, rand(), 0);
    put(CONN, b, col, zero, rand(), 0);
    made++;
  }
}
function petalSurface(o) {
  const N = 140,
    r = new Float32Array(N + 1),
    z = new Float32Array(N + 1);
  for (let i = 0; i < N; i++) {
    const u = i / N,
      ph = o.phi0 + o.a1 * u + o.a2 * u ** 3;
    r[i + 1] = r[i] + (sin(ph) * o.L) / N;
    z[i + 1] = z[i] + (cos(ph) * o.L) / N;
  }
  return function pos(u, v) {
    const f = u * N,
      i = min(N - 1, f | 0),
      t = f - i,
      w = o.W * sin(PI * u ** 0.78) ** 0.72;
    const side = w * v,
      bend = w * (-0.45 * v * v + 0.07 * sin(13 * u + v) * v * v - 0.1 * Math.exp((-v * v) / 0.02));
    return [
      side * cos(o.tw * u) - bend * sin(o.tw * u),
      r[i] + t * (r[i + 1] - r[i]),
      z[i] + t * (z[i + 1] - z[i]) + side * sin(o.tw * u) + bend * cos(o.tw * u),
    ];
  };
}
function addLeaf(a, L) {
  const fr = frame([sin(a) * 39, -119, cos(a) * 39], [sin(a), rnd(0.14, 0.37), cos(a)]);
  const pos = petalSurface({
    L,
    W: L * 0.115,
    phi0: rnd(0.94, 1.38),
    a1: rnd(-1.6, -0.9),
    a2: -0.5,
    tw: U() * 0.9,
  });
  for (let i = 0; i < 3200; i++) {
    const u = sample() ** 0.85,
      v = 2 * sample() - 1,
      p = fr.pt(pos(u, v));
    pt(
      ...p,
      green,
      0.37 + 0.06 * sin(65 * u - abs(v) * 9) + 0.45 * u + 0.16 * v + (abs(v) < 0.055 ? 0.3 : 0),
    );
    if (i % 34 === 0)
      filament(lastPoint, fr.dir([Math.sign(v) * 0.035, U() * 0.02, U() * 0.02]), true);
  }
}
for (pass = 0; pass < density; pass++) {
  _s = 20261110;
  buildScene();
}
function twig(a, b, w) {
  for (let k = 0; k < Math.hypot(...b.map((x, i) => x - a[i])) * 7 * w; k++) {
    const t = R();
    pt(
      ...a.map(
        (x, i) =>
          x +
          t * (b[i] - x) +
          (i === 1 ? 0 : (-b[i] * 0.32 * t * (1 - t) * (b[1] - a[1])) / 400) +
          U() * w,
      ),
      [124, 166, 77],
      rnd(0.45, 0.97),
    );
  }
}
for (let i = 0; i < 16; i++) {
  const a = i * 2.4 + 0.22,
    hi = i % 3 === 0,
    d = hi ? rnd(148, 256) : rnd(290, 362),
    y = hi ? rnd(317, 395) : rnd(85, 250);
  const base = [d * sin(a), y, d * cos(a)],
    node = [0.74 * base[0], y - 88, 0.74 * base[2]];
  twig([18 * cos(a), -226, -18 * sin(a)], node, 1);
  for (let j = 0; j < 5; j++) {
    let head = base.map((v) => v + U() * 43);
    twig(node, head, 0.55);
    for (let h = 0; h < 4; h++) {
      let end = head.map((v, k) => v + (k === 1 ? R() * 27 : U() * 19));
      twig(head, end, 0.36);
      let size = rnd(2.6, 6),
        axis = frame(end, [sin(a) + U() * 0.55, R(), cos(a) + U() * 0.55]);
      for (let k = 0; k < 156; k++) {
        let f = R() * T,
          t = sqrt(R()),
          r = size * t * (0.83 + 0.17 * cos(5 * f));
        pt(
          ...axis.pt([r * cos(f), r * sin(f), size * (0.6 * t + 0.22 * U())]),
          t < 0.26 ? yellow : ivory,
          rnd(0.74, 1.14),
        );
      }
    }
  }
}
for (const [a, d, y, color] of [
  [-0.85, 260, 330, rose],
  [1.22, 305, 208, peach],
  [2.65, 205, 345, red],
  [4.3, 338, 108, powder],
  [0.41, 134, 383, peach],
]) {
  const pos = [d * sin(a), y, d * cos(a)],
    fr = frame(pos, [0.58 * sin(a), 0.92, 0.58 * cos(a)]);
  twig([0, -235, 0], pos, 2.4);
  for (let k = 0; k < 12200; k++) {
    let t = R(),
      f = T * R(),
      fold = cos(4 * f - 6 * t),
      leaf = t < 0.21 + 0.32 * (0.5 + 0.5 * cos(5 * f)) ** 6;
    let r = 23 * sin(PI * t) ** 0.62 * (1 + 0.072 * fold - 0.21 * t) + (leaf ? 1.8 : 0);
    pt(
      ...fr.pt([r * cos(f), r * sin(f), t * 65 + fold * t * t * 4]),
      leaf ? green : color,
      0.61 + 0.43 * t + 0.16 * fold,
      leaf ? 0 : 0.44 * t ** 5,
    );
  }
}
if (cursor > PTS.length) throw Error('Capacité dépassée');
for (let i = 0; i < 165; i++) {
  let a = T * R(),
    r = rnd(0.99, 1.86);
  put(pollen, [r * sin(a), rnd(-1.85, 1.85), r * cos(a)], [1, 0.77, 0.39], zero, R(), 0);
}
for (let i = 0; i < 4; i++) {
  let a = 0.22 + (i * T) / 4,
    origin = [1.11 * sin(a), 0.64, 1.11 * cos(a)];
  for (let k = 0; k < 3300; k++) {
    let t = R(),
      u = U(),
      x = 0.092 * u * sqrt(sin(PI * t ** 1.5)),
      y = 0.184 * (t - 0.5),
      z = 0.038 * u * u + 0.013 * sin(6 * u + t * 4);
    put(
      fall,
      origin,
      [1, 0.05 + 0.34 * t, 0.17 + 0.36 * t].map((v) => v * rnd(0.62, 1.15)),
      [x, y, z],
      i / 4,
      0,
    );
  }
}
