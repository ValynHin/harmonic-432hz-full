/* v3: the thoughts on the "Before" picture drop into a heap, once, when it comes into view.
   Without JavaScript the picture stays as in v2. */
(function () {
  const box = document.querySelector("[data-fall]");
  if (!box || !("IntersectionObserver" in window)) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GRAVITY = 1.4;  // px per frame², heavy
  const BOUNCE = 0.16;  // a thud, not a ball
  const SPAN = 200;     // frames over which they are let go (60 = 1 s)

  const words = [...new Set([...box.querySelectorAll(".chip")].map((c) => c.textContent))];
  let seed = 3;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  box.textContent = "";

  // DOM order = falling order, so each new chip lands on top of the older ones
  let chips = [], time = 0, frame = 0, prev = 0, started = false;

  function build() {
    const W = box.clientWidth, H = box.clientHeight, BIN = 8;
    const level = new Array(Math.ceil(W / BIN) + 1).fill(4); // covered height, from the bottom
    box.textContent = "";
    chips = [];
    seed = 3;
    let misses = 0;
    for (let i = 0; i < 500 && misses < 80; i++) {
      const el = document.createElement("span");
      el.className = "chip";
      el.textContent = words[(i * 13) % words.length];
      el.style.visibility = "hidden";
      box.appendChild(el);
      const w = el.offsetWidth, h = el.offsetHeight;
      let best = null;
      for (let k = 0; k < 12; k++) { // of a few random spots, take the lowest
        const x = random() * W;
        const from = Math.max(0, Math.floor((x - w / 2) / BIN));
        const to = Math.min(level.length - 1, Math.floor((x + w / 2) / BIN));
        let sum = 0;
        for (let b = from; b <= to; b++) sum += level[b];
        const base = sum / (to - from + 1);
        if (!best || base < best.base) best = { x, base, from, to };
      }
      if (best.base > H - h * 0.5) { el.remove(); misses++; continue; }
      for (let b = best.from; b <= best.to; b++) level[b] = Math.max(level[b], best.base + h * 0.88);
      chips.push({ el, w, h, x: best.x, y: H - best.base - h / 2,
                   rot: (random() - 0.5) * 46, spin: (random() - 0.5) * 50, extra: random() * 40 });
    }
    chips.forEach((c, i) => {
      c.at = Math.sqrt(i / chips.length) * SPAN; // one by one, then faster
      c.fall = -(c.y + c.h + c.extra);
      c.speed = 0; c.hits = 0; c.done = false;
    });
  }

  function place(c) {
    const turn = c.rot + c.spin * Math.min(1, -c.fall / 300);
    c.el.style.visibility = "visible";
    c.el.style.transform = `translate3d(${c.x - c.w / 2}px, ${c.y + c.fall - c.h / 2}px, 0) rotate(${turn}deg)`;
  }
  const settle = () => chips.forEach((c) => { c.fall = 0; c.done = true; place(c); });

  function tick(now) {
    const dt = prev ? Math.min((now - prev) / 16.667, 3) : 1;
    prev = now;
    time += dt;
    let busy = false;
    for (const c of chips) {
      if (c.done) continue;
      busy = true;
      if (time < c.at) continue;
      c.speed += GRAVITY * dt;
      c.fall += c.speed * dt;
      if (c.fall >= 0) {
        c.fall = 0;
        if (++c.hits > 1) c.done = true;
        else c.speed = -c.speed * BOUNCE;
      }
      place(c);
    }
    frame = busy ? requestAnimationFrame(tick) : 0;
  }

  document.fonts.ready.then(() => {
    build();
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      started = true;
      if (reduce) settle(); else frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 }).observe(box);

    let width = box.clientWidth;
    addEventListener("resize", () => {
      if (box.clientWidth === width) return;
      width = box.clientWidth;
      cancelAnimationFrame(frame);
      build();
      if (started) settle();
    });
  });
})();
