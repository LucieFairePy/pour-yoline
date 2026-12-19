const cv = document.getElementById('gl');
const gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false });

if (!gl) {
  const note = document.createElement('p');
  note.className = 'nogl';
  note.textContent = 'Active WebGL pour afficher le bouquet.';
  cv.replaceWith(note);
} else {
  ['math', 'geometry', 'shaders', 'renderer', 'tag', 'main'].forEach((name) => {
    const s = document.createElement('script');
    s.src = `js/${name}.js`;
    s.async = false;
    document.body.appendChild(s);
  });
}
