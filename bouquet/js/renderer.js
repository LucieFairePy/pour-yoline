function sh(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  return s;
}
const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, POINT_VS));
gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, POINT_FS));
gl.linkProgram(prog);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
gl.useProgram(prog);
const loc = ['aPos', 'aCol', 'aVec', 'aSF'].map((n) => gl.getAttribLocation(prog, n));
const uni = {};
for (const n of ['uR', 'uT', 'uF', 'uAsp', 'uPs', 'uAlpha', 'uBias', 'uHair'])
  uni[n] = gl.getUniformLocation(prog, n);
function buf(arr) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    arr instanceof Int16Array ? arr : new Float32Array(arr),
    gl.STATIC_DRAW,
  );
  return { b, n: arr.length / (arr instanceof Int16Array ? 5 : 11) };
}
const phaseLoc = gl.getAttribLocation(prog, 'aPhase'),
  phaseBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, phaseBuf);
gl.bufferData(gl.ARRAY_BUFFER, phases.subarray(0, cursor / 5), gl.STATIC_DRAW);
const B = {
  dew: buf(dew),
  fall: buf(fall),
  pollen: buf(pollen),
  pts: buf(PTS.subarray(0, cursor)),
  hair: buf(HAIR),
  conn: buf(CONN),
};
PTS = null;
bytes = null;
HAIR.length = CONN.length = surfSamples.length = 0;
function draw(o, mode, alpha, bias) {
  gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
  gl.disableVertexAttribArray(phaseLoc);
  gl.vertexAttrib1f(phaseLoc, 0);
  if (o === B.pts) {
    gl.bindBuffer(gl.ARRAY_BUFFER, phaseBuf);
    gl.enableVertexAttribArray(phaseLoc);
    gl.vertexAttribPointer(phaseLoc, 1, gl.UNSIGNED_BYTE, true, 1, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    gl.enableVertexAttribArray(loc[0]);
    gl.vertexAttribPointer(loc[0], 3, gl.SHORT, false, 10, 0);
    gl.enableVertexAttribArray(loc[1]);
    gl.vertexAttribPointer(loc[1], 3, gl.UNSIGNED_BYTE, true, 10, 6);
    gl.disableVertexAttribArray(loc[2]);
    gl.vertexAttrib3f(loc[2], 0, 0, 0);
    gl.enableVertexAttribArray(loc[3]);
    gl.vertexAttribPointer(loc[3], 1, gl.UNSIGNED_BYTE, true, 10, 9);
  } else
    loc.forEach((a, i) => {
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, i === 3 ? 2 : 3, gl.FLOAT, false, 44, i * 12);
    });
  gl.uniform1f(uni.uAlpha, alpha);
  gl.uniform1f(uni.uBias, bias);
  gl.drawArrays(mode, 0, o.n);
}
let zoom = 1,
  dirty = true;
function render(t, ay, ax) {
  const cy = cos(ay),
    sy = sin(ay),
    cx = cos(ax),
    sx = sin(ax);
  const mat = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy],
    asp = cv.width / cv.height;
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.uniformMatrix3fv(uni.uR, false, mat);
  gl.uniform1f(uni.uT, t);
  gl.uniform1f(uni.uAsp, asp);
  gl.uniform1f(uni.uF, zoom * min(6 / 2.24, (6 * asp) / 2.03));
  gl.uniform1f(
    uni.uPs,
    max(1.12, (((zoom * min(cv.height, cv.width * 1.1)) / 900) * 3.05) / sqrt(density)),
  );
  gl.uniform1f(uni.uHair, 1 + 0.45 * sin(t * 0.55));
  gl.disable(gl.BLEND);
  draw(B.pts, gl.POINTS, 1, 0);
  drawTag(t, mat, asp);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
  draw(B.conn, gl.LINES, 0.14, 0);
  draw(B.hair, gl.LINES, 0.7, 0.004);
  draw(B.fall, gl.POINTS, 0.375, 0);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  draw(B.dew, gl.POINTS, 0.5, 0.003);
  draw(B.pollen, gl.POINTS, 0.625, 0);
}
