const { sin, cos, sqrt, PI, abs, max, min } = Math,
  TAU = PI * 2,
  T = TAU;
let _s = 20261110;
function rand() {
  _s = (_s * 1664525 + 1013904223) >>> 0;
  return _s / 4294967296;
}
const sample = () => (rand() + pass * 0.618033989) % 1,
  R = rand,
  U = () => 2 * rand() - 1,
  rnd = (a, b) => a + rand() * (b - a);
const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
function frame(center, axis) {
  const Z = norm(axis),
    X = norm(cross([0, 1, 0], Z)),
    Y = cross(Z, X);
  const dir = (p) => X.map((x, i) => x * p[0] + Y[i] * p[1] + Z[i] * p[2]);
  return { dir, pt: (p) => dir(p).map((v, i) => center[i] + v) };
}
