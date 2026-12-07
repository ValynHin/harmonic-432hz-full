/* v4: the everyday thoughts go round on rings, each ring the opposite way to its neighbour.
   The widest rings run out past the edges of the picture. */
(function () {
  const box = document.querySelector("[data-orbit]");
  if (!box) return;
  const NS = "http://www.w3.org/2000/svg";
  const words = box.dataset.words.toUpperCase().split("|");
  const SEP = "\u00a0\u00a0\u00b7\u00a0\u00a0"; // between phrases that follow each other
  const SPEED = 11; // px per second along the ring

  const make = (name, attrs, parent) => {
    const el = document.createElementNS(NS, name);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    parent.appendChild(el);
    return el;
  };
  function layer(r, pad) {
    const size = 2 * (r + pad);
    const svg = make("svg", { width: size, height: size, viewBox: `${-r - pad} ${-r - pad} ${size} ${size}`, "aria-hidden": "true" }, box);
    svg.style.margin = `${-r - pad}px 0 0 ${-r - pad}px`;
    return svg;
  }

  function build() {
    const W = box.clientWidth, H = box.clientHeight, small = W < 500, big = W > 900;
    const font = small ? 12.5 : big ? 16 : 15;
    const step = small ? 23 : big ? 42 : 29, first = small ? 32 : big ? 62 : 44;
    const reach = Math.hypot(W, H) / 2; // to the corners
    box.textContent = "";
    let next = 0, seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // same breaks every visit
    for (let i = 0, r = first; r < reach - 4; i++, r += step) {
      const ring = layer(r, font * 1.5);
      ring.classList.add("orbit__ring");
      const length = 2 * Math.PI * r;
      make("path", { id: `orbit-${i}`, fill: "none", d: `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}` }, ring);
      // Only two distances on a ring: the same separator inside a run of phrases,
      // and a clearly wider break between runs (also where the circle closes).
      const text = (line) => {
        const t = make("text", { "font-size": font, dy: font * 0.35 }, ring);
        const path = make("textPath", { href: `#orbit-${i}` }, t);
        path.textContent = line;
        return { t, path, width: path.getComputedTextLength() };
      };
      const minBreak = Math.max(48, Math.min(76, length * 0.15));
      const runs = [];
      let used = 0;
      for (;;) {
        const room = length - used - minBreak * (runs.length + 1);
        const run = text(words[next % words.length]);
        if (run.width > room) { run.t.remove(); break; }
        next++;
        const wanted = 1 + Math.floor(random() * 3); // one to three phrases in a run
        for (let n = 1; n < wanted; n++) {
          const was = run.path.textContent;
          run.path.textContent = was + SEP + words[next % words.length];
          const longer = run.path.getComputedTextLength();
          if (longer > room) { run.path.textContent = was; break; }
          run.width = longer;
          next++;
        }
        runs.push(run);
        used += run.width;
      }
      // what is left over widens the breaks unevenly
      const shares = runs.map(() => 0.3 + random());
      const total = shares.reduce((a, b) => a + b, 0);
      const spare = length - used - minBreak * runs.length;
      let at = 0;
      runs.forEach((run, n) => {
        const gap = minBreak + spare * shares[n] / total;
        run.path.setAttribute("startOffset", at + gap / 2);
        at += gap + run.width;
      });
      // quieter towards the outside
      ring.style.opacity = Math.max(0.6, 1 - 0.45 * (r / reach));
      ring.style.animationDuration = `${Math.max(60 + i * 3, length / SPEED) /* the centre turns slowly */}s`;
      ring.style.animationDirection = i % 2 ? "reverse" : "normal";
      ring.style.animationDelay = `${-i * 7}s`;

      const guide = layer(r + step / 2, 2);
      make("circle", { r: r + step / 2, class: "orbit__guide" }, guide);
    }
  }

  document.fonts.ready.then(() => {
    build();
    let width = box.clientWidth;
    addEventListener("resize", () => {
      if (box.clientWidth === width) return;
      width = box.clientWidth;
      build();
    });
    if ("IntersectionObserver" in window) // rest while off screen
      new IntersectionObserver(([e]) => box.classList.toggle("is-paused", !e.isIntersecting)).observe(box);
  });
})();
