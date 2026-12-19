const cardTex = gl.createTexture(),
  cardBuffer = gl.createBuffer(),
  cardProgram = gl.createProgram();
function printCard() {
  const paper = document.createElement('canvas');
  paper.width = 2048;
  paper.height = 1024;
  const g = paper.getContext('2d');
  for (let back = 0; back < 2; back++) {
    g.setTransform(2048 / 176, 0, 0, 512 / 60, (20 * 2048) / 176, 256 + 512 * back);
    let fill = g.createLinearGradient(-10, -25, 146, 25);
    fill.addColorStop(0, '#e7c8b3');
    fill.addColorStop(0.4, '#fff6e2');
    fill.addColorStop(1, '#f3d9c7');
    g.fillStyle = fill;
    g.fillRect(-20, -30, 176, 60);
    g.strokeStyle = '#bd8959';
    g.lineWidth = 0.72;
    g.stroke(new Path2D('M-11 0 L7 -22 H149 V22 H7Z'));
    g.beginPath();
    g.arc(0, 0, 4.2, 0, TAU);
    g.fillStyle = '#563028';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = '#bd8549';
    g.stroke();
    g.fillStyle = '#70263e';
    g.textAlign = 'center';
    if (back) {
      g.translate(80, 0);
      g.scale(-1, 1);
      g.font = '600 40px "Dancing Script",serif';
      g.fillText('W', 0, 12);
    } else {
      g.font = '600 29px "Dancing Script",serif';
      g.fillText('Pour Yoline', 80, 8, 127);
    }
  }
  gl.bindTexture(gl.TEXTURE_2D, cardTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
}
printCard();
document.fonts.load('600 32px "Dancing Script"', 'Pour YolineW').then(() => {
  printCard();
  dirty = true;
});
gl.attachShader(cardProgram, sh(gl.VERTEX_SHADER, TAG_VS));
gl.attachShader(cardProgram, sh(gl.FRAGMENT_SHADER, TAG_FS));
gl.linkProgram(cardProgram);
if (!gl.getProgramParameter(cardProgram, gl.LINK_STATUS))
  throw Error(gl.getProgramInfoLog(cardProgram));
const cardAttrs = ['vertex', 'paint'].map((n) => gl.getAttribLocation(cardProgram, n));
const rotation = gl.getUniformLocation(cardProgram, 'rotation'),
  focus = gl.getUniformLocation(cardProgram, 'focus');
function drawTag(t, mat, asp) {
  const mesh = [];
  const knot = [0, -250 / 240, 71 / 240];
  function drift(a, b, time) {
    const [x, y, z] = knot.map((v) => v * a + b);
    return [
      sin(y * 1.9 + time * 0.55) + 0.6 * sin(z * 3.1 + x * 1.3 + time * 0.37),
      sin(x * 2.2 + time * 0.47 + 1.7) + 0.6 * sin(z * 2.7 - time * 0.41 + y * 0.9),
      sin(x * 2.9 + y * 1.1 + time * 0.43) + 0.6 * sin(y * 2.5 - time * 0.52),
    ];
  }
  const slow = drift(1, 0, t),
    fine = drift(3.7, 4, t * 1.9);
  for (let i = 0; i < 3; i++) knot[i] += 0.045 * slow[i] + 0.012 * fine[i];
  const swing = 0.12 + 0.045 * sin(t * 1.17),
    twist = 0.08 * sin(t * 0.83);
  function place(x, y, z) {
    const u = x * cos(swing) - y * sin(swing);
    return [
      knot[0] + (53 + 4 * sin(t * 0.71) + u * cos(twist) + z * sin(twist)) / 215,
      knot[1] - (48 + 3 * cos(t * 1.17) + y * cos(swing) + x * sin(swing)) / 215,
      knot[2] + (31 + 4 * sin(t * 0.83) + z * cos(twist) - u * sin(twist)) / 215,
    ];
  }
  const outline = [
    [-16, 0],
    [4, -25],
    [7, -26],
    [150, -26],
    [153, -23],
    [153, 23],
    [150, 26],
    [7, 26],
    [4, 25],
  ];
  const half = 2.4;
  const face = ([x, y], sign) => [
    ...place(x, y, sign * half),
    (x + 20) / 176,
    (y + 30) / 120 + (sign < 0 ? 0.5 : 0),
    0.91 + 0.09 * abs(mat[8]),
  ];
  const gold = (p, v) => [...p, -1, 0, v];
  function quad(a, b, c, d) {
    mesh.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    for (const s of [-1, 1]) mesh.push(...face([67, 0], s), ...face(a, s), ...face(b, s));
    const edge = (p, s) => gold(place(...p, s * half), s === 1 ? 0.93 : 0.55);
    quad(edge(a, 1), edge(b, 1), edge(b, -1), edge(a, -1));
  });
  const end = place(0, 0, half + 1);
  let prev;
  for (let j = 0; j <= 32; j++) {
    const u = j / 32,
      bow = 4 * u * (1 - u);
    const c = end.map((v, i) => knot[i] + u * (v - knot[i]) + bow * [-0.058, 0.01, 0.067][i]);
    const ring = Array.from({ length: 10 }, (_, i) => {
      const a = (TAU * i) / 10,
        r = 0.0056;
      return gold(
        [c[0] + r * cos(a), c[1] + r * cos(a) * 0.65, c[2] + r * sin(a)],
        0.87 + 0.35 * sin(a),
      );
    });
    if (prev)
      for (let i = 0; i < 10; i++) {
        let k = (i + 1) % 10;
        quad(prev[i], prev[k], ring[k], ring[i]);
      }
    prev = ring;
  }
  gl.useProgram(cardProgram);
  gl.bindBuffer(gl.ARRAY_BUFFER, cardBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh), gl.DYNAMIC_DRAW);
  cardAttrs.forEach((a, i) => {
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, i * 12);
  });
  gl.uniformMatrix3fv(rotation, false, mat);
  const f = zoom * min(6 / 2.24, (6 * asp) / 2.03);
  gl.uniform2f(focus, f / asp, f);
  gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 6);
  gl.useProgram(prog);
}
