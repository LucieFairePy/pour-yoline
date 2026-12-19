cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom = min(2.7, max(0.8, zoom * Math.exp(-e.deltaY * 0.001)));
    dirty = true;
  },
  { passive: false },
);
cv.ondblclick = () => {
  zoom = 1;
  dirty = true;
};
let paused = false,
  t = 0,
  last = performance.now(),
  yaw = -0.12,
  pitch = 0.38,
  drag = null;
function resize() {
  const dpr = min(
    5,
    max(devicePixelRatio || 1, 2200 / min(innerWidth, innerHeight)),
    min(5120, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)) / max(innerWidth, innerHeight),
  );
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
  gl.viewport(0, 0, cv.width, cv.height);
  dirty = true;
}
addEventListener('resize', resize);
resize();
cv.onpointerdown = (e) => {
  cv.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, false];
};
cv.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag[0],
    dy = e.clientY - drag[1];
  if (!drag[2] && abs(dx) + abs(dy) < 4) return;
  yaw += (dx * TAU) / min(innerWidth, innerHeight);
  pitch = max(-0.55, min(1.45, pitch + (dy * 3) / innerHeight));
  drag = [e.clientX, e.clientY, true];
  dirty = true;
};
cv.onpointerup = () => {
  if (drag && !drag[2]) paused = !paused;
  drag = null;
};
cv.onpointercancel = () => (drag = null);
addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    paused = !paused;
    e.preventDefault();
  }
});
function frameLoop(now) {
  const dt = min(0.25, (now - last) / 1000);
  last = now;
  if (!paused && !drag) {
    t += dt;
    dirty = true;
  }
  if (dirty) {
    render(t, yaw + (t * TAU) / 24, pitch + 0.04 * sin(t * 0.17 + 1));
    dirty = false;
  }
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);
