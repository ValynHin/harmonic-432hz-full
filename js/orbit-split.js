/* Full-size rings (v5, v6): the text is painted once into a texture and one shader bends it into
   rings, so a frame costs the same however many phrases there are. If WebGL2 is missing,
   the box keeps data-orbit and js/orbit.js draws it with SVG instead. */
(function () {
  const box = document.querySelector(".split [data-orbit]");
  if (!box) return;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return;
  box.removeAttribute("data-orbit");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

  const words = box.dataset.words.toUpperCase().split("|");
  const SEP = "  ·  ";
  const MAX = 32, ATLAS = 2048;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const vertex = `#version 300 es
  void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0); }`;
  const fragment = `#version 300 es
  precision highp float;
  uniform sampler2D atlas;
  uniform vec2 size, atlasSize;
  uniform float ratio, scale, first, step_, rowPx, time;
  uniform int count;
  uniform vec4 ring[${MAX}];   // first row, speed (turns per second), start phase, opacity
  out vec4 colour;
  const vec3 INK = vec3(.145, .196, .184), CREAM = vec3(1.0, .992, .973);
  const float TAU = 6.2831853;
  void main() {
    vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / ratio - size / ratio / 2.0;
    // the middle row must never be exactly 0: atan(x, 0) misbehaves on some GPUs and drew a flickering line
    if (abs(p.y) < 0.01) p.y = 0.01;
    float r = length(p), turn = atan(p.x, -p.y) / TAU;
    vec3 c = INK;
    // dotted guide halfway between rings
    float g = first + step_ * (floor((r - first) / step_) + .5);
    if (g > first) {
      float along = mod(fract(turn) * TAU * g, 9.0) - 4.5;
      c = mix(c, CREAM, .42 * (1.0 - smoothstep(.4, 1.1, length(vec2(r - g, along)))));
    }
    int i = int(floor((r - first) / step_ + .5));
    if (i >= 0 && i < count) {
      float R = first + step_ * float(i);
      vec4 q = ring[i];
      float x = fract(turn - q.z - q.y * time) * TAU * R * scale;
      float seg = floor(x / atlasSize.x);
      float y = clamp(.5 - (r - R) / step_, .02, .98);
      vec2 uv = vec2(x - seg * atlasSize.x, (q.x + seg + y) * rowPx) / atlasSize;
      c = mix(c, CREAM, textureLod(atlas, uv, 0.0).a * q.w);
    }
    colour = vec4(c, 1.0);
  }`;

  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { box.setAttribute("data-orbit", ""); return; }
  gl.useProgram(program);
  const at = (name) => gl.getUniformLocation(program, name);
  const timeAt = at("time");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
                        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
    gl.texParameteri(gl.TEXTURE_2D, k, v);

  function build() {
    const W = box.clientWidth, H = box.clientHeight, small = W < 500, big = W > 900;
    const up = box.closest('.split--clean') ? 1.15 : 1; // standalone hero page: slightly larger thoughts
    const font = (small ? 12.5 : big ? 16 : 15) * up;
    const step = small ? 30 : 42, first = small ? 66 : 88;
    const reach = Math.hypot(W, H) / 2;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const radii = [];
    for (let r = first; r < reach + step / 2 && radii.length < MAX; r += step) radii.push(r);
    // sharpness of the text texture, lowered if it would not fit
    let scale = ratio, rows;
    const need = () => radii.reduce((n, r) => n + Math.ceil(2 * Math.PI * r * scale / ATLAS), 0);
    const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 8192);
    while ((rows = need()) * Math.ceil(step * scale) > limit) scale *= 0.9;
    const rowPx = Math.ceil(step * scale);

    const art = document.createElement("canvas");
    art.width = ATLAS;
    art.height = rows * rowPx;
    const pen = art.getContext("2d");
    pen.font = `500 ${font * scale}px "DM Sans", sans-serif`;
    if ("letterSpacing" in pen) pen.letterSpacing = `${font * scale * 0.06}px`;
    pen.textBaseline = "middle";
    pen.fillStyle = "#fff";
    const measure = (line) => pen.measureText(line).width / scale;

    let next = 0, seed = 7, row = 0;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const data = new Float32Array(MAX * 4);
    radii.forEach((r, i) => {
      const length = 2 * Math.PI * r;
      // the same two distances as in the SVG version
      const minBreak = Math.max(48, Math.min(76, length * 0.15));
      const runs = [];
      let used = 0;
      for (;;) {
        const room = length - used - minBreak * (runs.length + 1);
        let line = words[next % words.length], width = measure(line);
        if (width > room) break;
        next++;
        const wanted = 1 + Math.floor(random() * 3);
        for (let n = 1; n < wanted; n++) {
          const longer = line + SEP + words[next % words.length];
          if (measure(longer) > room) break;
          line = longer; width = measure(longer);
          next++;
        }
        runs.push({ line, width });
        used += width;
      }
      const shares = runs.map(() => 0.3 + random());
      const total = shares.reduce((a, b) => a + b, 0);
      const spare = length - used - minBreak * runs.length;
      const segments = Math.ceil(length * scale / ATLAS);
      for (let s = 0; s < segments; s++) {
        pen.save();
        pen.beginPath();
        pen.rect(0, (row + s) * rowPx, ATLAS, rowPx);
        pen.clip();
        let x = 0;
        runs.forEach((run, n) => {
          const gap = minBreak + spare * shares[n] / total;
          pen.fillText(run.line, (x + gap / 2) * scale - s * ATLAS, (row + s + 0.5) * rowPx);
          x += gap + run.width;
        });
        pen.restore();
      }
      const seconds = Math.max(60 + i * 3, length / 11); // the centre turns slowly
      data.set([row, (i % 2 ? -1 : 1) / seconds, (i * 0.137) % 1, Math.max(0.6, 1 - 0.45 * (r / reach))], i * 4);
      row += segments;
    });

    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.uniform2f(at("size"), canvas.width, canvas.height);
    gl.uniform2f(at("atlasSize"), art.width, art.height);
    gl.uniform1f(at("ratio"), ratio);
    gl.uniform1f(at("scale"), scale);
    gl.uniform1f(at("first"), first);
    gl.uniform1f(at("step_"), step);
    gl.uniform1f(at("rowPx"), rowPx);
    gl.uniform1i(at("count"), radii.length);
    gl.uniform4fv(at("ring[0]"), data);
  }

  let visible = true, time = 0, last = 0;
  const paint = () => { gl.uniform1f(timeAt, time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  function tick(now) {
    requestAnimationFrame(tick);
    // rest while off screen or completely hidden behind the room
    if (!visible || box.classList.contains("is-paused")) { last = 0; return; }
    if (last) time += Math.min(now - last, 100) / 1000;
    last = now;
    paint();
  }

  document.fonts.load('500 16px "DM Sans"').then(() => document.fonts.ready).then(() => {
    box.textContent = "";
    box.appendChild(canvas);
    build();
    paint();
    if (!reduce) requestAnimationFrame(tick);
    new ResizeObserver(() => {
      if (Math.abs(box.clientWidth * Math.min(devicePixelRatio || 1, 1.5) - canvas.width) < 2 &&
          Math.abs(box.clientHeight * Math.min(devicePixelRatio || 1, 1.5) - canvas.height) < 80) return;
      build();
      paint();
    }).observe(box);
    if ("IntersectionObserver" in window)
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  });
})();
