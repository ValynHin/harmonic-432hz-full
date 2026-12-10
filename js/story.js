/* Variant 1 of modules 1 + 2. One pinned screen, told in four steps by scrolling:
   quiet room → thoughts fall and build a huge heap → they blur away → a clear screen.
   The words on the chips come from Figma 2210:7828; the text effect is js/text-effect.js. */
(function () {
  const scene = document.querySelector("[data-scene]");
  if (!scene) return;
  const stage = scene.querySelector("[data-scene-stage]");
  const layer = scene.querySelector("[data-chips]");
  const texts = [...scene.querySelectorAll("[data-scene-text]")];

  const DATA = [
    ["reply to Anna", 578.85, 679.14, 139.805, 54.447, 4, 1],
    ["buy milk", 327.02, 479.7, 103.217, 50.224, -3, 0.85],
    ["deadline Fri", 269.32, 575.64, 130.454, 63.785, -8.89, 1],
    ["did I send it?", -14.58, 781.77, 135.489, 49.649, -2, 0.9],
    ["book dentist", -39.84, 602.37, 138.888, 74.851, -13.64, 0.8],
    ["unread (47)", -76.52, 664.96, 131.913, 84.377, 19.82, 1],
    ["call mum", 1405.21, 595.36, 113.612, 74.04, 17.2, 1],
    ["laundry", 463.45, 798.67, 97.564, 53.021, -5, 0.8],
    ["tomorrow's plan", 287.65, 795.05, 159.14, 53.155, 3, 1],
    ["renew passport", 397.96, 565.83, 155.477, 50.347, -2, 0.9],
    ["emails", 441.77, 630.81, 88.93, 50.889, 4, 0.85],
    ["why did I say that", 613.73, 798.23, 171.124, 53.783, -3, 0.8],
    ["meeting at 9", 848.04, 530.82, 135.42, 56.333, 5, 1],
    ["what's for dinner", 708.66, 761.84, 163.747, 56.121, -4, 0.9],
    ["phone at 3%", 150.42, 624.88, 132.69, 53.493, 3.79, 1],
    ["feedback to Tom", 891.39, 738.44, 163.551, 47.039, 0.72, 0.85],
    ["pick up kids at 4", 454.86, 458.13, 165.874, 77.482, -12.08, 0.8],
    ["unsubscribe", 278.08, 536.41, 137.421, 79.954, 16.44, 0.8],
    ["pay the invoice", 281.94, 701.54, 155.183, 62.12, 6.62, 1],
    ["buy batteries", 1062.5, 685.96, 141.08, 55.589, -4.46, 1],
    ["clean the fridge", 988.23, 576.17, 157.16, 57.423, -4.68, 1],
    ["so much to do", 758.12, 513.58, 151.911, 72.091, 11.03, 1],
    ["take vitamins", 1076.71, 638.46, 143.593, 74.492, 12.92, 1],
    ["need more sleep", 368.76, 512.81, 168.913, 79.882, -12.76, 1],
    ["slow down?", 313.97, 639.24, 132.853, 84.359, 19.62, 0.9],
    ["gym again?", 528.08, 511.94, 129.02, 71.448, 13.08, 1],
    ["print tickets", 864.26, 479.88, 129.228, 48.621, -1.63, 1],
    ["wedding RSVP", 763.38, 593.02, 147.594, 58.345, 5.4, 0.9],
    ["order flowers", 83.6, 754.45, 142.964, 77.992, -14.68, 1],
    ["where's my charger", 121.5, 533.62, 182.843, 53.104, 2.58, 1],
    ["sort the photos", 56.36, 609.96, 156.952, 61.19, -6.17, 0.8],
    ["was that rude?", 1390.17, 624.31, 154.662, 83.658, -15.83, 1],
    ["flight check-in", 399.33, 705.31, 148.115, 52.425, 2.94, 0.85],
    ["email from boss", 1040.64, 763.86, 160.539, 59.578, 5.4, 1],
    ["meal plan", 986.39, 627.43, 114.652, 58.029, 6.98, 0.8],
    ["too many tabs", 749.68, 487.31, 150.557, 63.306, 7.35, 0.8],
    ["fix the shelf", 36.37, 722.39, 131.582, 77.227, -15.89, 0.8],
    ["rent due", 199.58, 563.21, 106.634, 59.726, -8.68, 1],
    ["check the weather", 1266.62, 541.89, 181.506, 80.512, -11.97, 0.9],
    ["is she mad at me?", 959.94, 661.98, 177.506, 68.059, 7.8, 1],
    ["sign the contract", 620.14, 557.59, 170.322, 73.112, -10.05, 0.9],
    ["renew licence", 1033.51, 499.2, 143.669, 54.232, 3.79, 1],
    ["insurance renewal", 1374.2, 776.21, 177.621, 80.242, -12.17, 1],
    ["wifi bill", 972.98, 473.98, 98.765, 71.338, 18.85, 0.85],
    ["tidy desk", 769.08, 792.54, 111.012, 55.618, -5.82, 0.9],
    ["plan the trip", 1211.8, 580.42, 136.616, 86.096, -19.83, 1],
    ["water the plants", 483.47, 632.65, 165.172, 90.748, -17.51, 1],
    ["log the hours", 414.12, 766.22, 137.823, 54.356, -4.02, 1],
    ["iron shirts", 1047.02, 796.26, 116.378, 57.403, -6.51, 1],
    ["I should've said no", 964.39, 688.21, 178.384, 76.845, 10.88, 0.9],
    ["text Sam back", 568.64, 744.78, 145.726, 50.872, -2.35, 0.8],
    ["check the oven", 1153.23, 698.87, 158.253, 78.415, -13.16, 0.9],
    ["bins out", 550.5, 795.49, 105.007, 60.522, -9.37, 0.9],
    ["oil change", 97.65, 579.38, 119.142, 60.387, 7.98, 0.9],
    ["post the letter", 487.24, 742.85, 148.558, 58.294, 5.34, 1],
    ["school form", 23.67, 647.75, 133.009, 73.058, -13.44, 1],
    ["walk the dog", 1297.13, 685.69, 139.456, 86.016, -19.26, 0.85],
    ["am I doing enough?", 1171.01, 624.02, 188.254, 79.667, 11.19, 1],
    ["why am I tired", -66.77, 733.25, 149.89, 83.648, -16.45, 1],
    ["save the file", 47.5, 701.2, 128.334, 48.917, 1.78, 0.85],
    ["buy stamps", 620.99, 478.55, 131.696, 65.165, 9.49, 0.8],
    ["forgot her name", 1265.77, 795.2, 160.572, 59.747, -5.46, 0.9],
    ["call landlord", 1192.29, 757.69, 135.01, 73.985, -13.67, 0.85],
    ["budget for May", 1291.74, 648.56, 155.668, 64.825, 7.7, 0.9],
    ["who am I forgetting?", 695.16, 734.98, 189.8, 48.487, 1.06, 0.8],
    ["dentist again", 64.53, 540.32, 136.858, 54.404, 4.07, 1],
    ["lost my keys?", 1384.95, 674.44, 142.268, 65.408, -8.79, 0.85],
    ["what did he mean", 260.36, 741.51, 176.5, 96.162, -18.2, 1],
    ["pack the bag", 1182.47, 672.39, 137, 51.412, 2.74, 1],
    ["ring the plumber", 214.89, 515.65, 161.786, 47.898, -1.03, 0.8],
    ["late again", 110, 801.05, 109.956, 47.368, -1.25, 0.8],
    ["forgot to reply", 1187.36, 519.11, 150.566, 77.901, -13.73, 0.8],
    ["that awkward moment", 1250.55, 726.4, 209.371, 74.423, 8.39, 0.8],
    ["cancel subscription", 177.9, 795.4, 184.942, 49.02, -1.26, 0.85],
    ["book a table", 613.08, 421.45, 135.642, 65.825, -9.49, 0.8],
    ["apologise to Ben", 799.35, 438.6, 164.124, 57.931, -4.66, 0.9],
    ["finish the report", 852.02, 772.2, 162.603, 73.157, -10.62, 0.8],
    ["backup photos", 172.32, 743.73, 156.602, 87.014, -17.05, 1],
    ["did I lock the door?", 710.31, 549.98, 185.446, 69.263, -7.84, 1],
    ["send photos", 1105.04, 579.84, 138.431, 81.286, 16.98, 1],
    ["new password", 690.41, 423.15, 150.341, 75.254, -12.57, 1],
    ["return parcel", 1123.97, 799.17, 136.481, 53.037, -3.47, 0.8],
    ["empty inbox?", 917.19, 568.78, 140.964, 51.491, -2.7, 1],
    ["reply all?", 765.34, 657.62, 106.816, 51.959, 3.89, 1],
    ["tax return", 387.17, 587.37, 119.226, 74.801, 16.58, 1],
    ["dishes", 555.01, 606.56, 93.763, 60.153, 10.54, 1],
    ["fix the sink", 741.56, 699.72, 119.075, 47.901, -1.42, 0.85],
    ["what's the password", 523.44, 563.32, 191.115, 49.969, -1.5, 0.85],
    ["car service", -47.74, 701.11, 127.827, 77.098, 16.43, 1],
    ["what if it rains", 1062.72, 726.17, 146.472, 62.198, 7.1, 0.85],
    ["call the bank", 857.04, 639.9, 134.625, 53.413, -3.69, 0.8],
    ["thank-you note", 883.27, 694.24, 154.411, 50.058, -1.9, 0.9],
    ["ask for a raise", 150.21, 700.16, 147.285, 73.423, -12.04, 0.9],
    ["mum's birthday", 157.68, 671.76, 155.851, 55.937, 4.14, 1],
    ["visa forms", 572.41, 699.62, 123.439, 81.153, -19.71, 1],
    ["pay council tax", 592.48, 504.56, 157.509, 89.652, 18.09, 0.9],
    ["email Mark", 1306.55, 584.05, 125.476, 72.878, -14.37, 0.85],
    ["did I thank her?", 943.47, 510.97, 159.479, 86.947, 16.65, 0.85],
    ["next week's list", 284.88, 620.53, 149.147, 45.489, 0.19, 1],
    ["set alarm", 1389.77, 727.53, 115.65, 75.693, 17.89, 1],
    ["haircut", 1124.24, 550.05, 97.892, 64.344, -13.19, 0.9],
    ["too many tabs", 745.84, 634.03, 152.702, 89.939, -18.93, 0.8],
    ["did I lock the door?", 651.59, 665.99, 185.877, 100.612, 18.68, 1],
    ["tomorrow's list?", 572.12, 668.57, 160.387, 70.642, -9.77, 0.9],
    ["forgot to reply", 529.21, 615.93, 150.732, 80.572, -14.93, 1],
    ["what did he mean", 724.74, 553.21, 176.497, 77.547, -11.27, 1],
  ];

  /* When each thing happens: p = 0 → 1 while the screen is pinned. */
  const SHOW = [null, [0.12, 0.19], [0.48, 0.56], [0.73, 0.81]]; // phrase 1 has its own start, see render()
  const HIDE = [[0.08, 0.135], [0.43, 0.48], [0.68, 0.73], null];
  const PILE = [0.21, 0.39];  // they fall once phrase 2 is there
  const POOF = 0.88;          // the heap stays until the last scrolls, then blurs away on the final line
  const POOF_FRAMES = 24;     // how long that takes (60 frames = 1 s)
  const RESET = 0.12;         // only scrolling back above phrase 2 empties the heap
  const HEAP = 0.56;          // height of the heap, share of the screen
  const MAX_CHIPS = 480;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const range = (r, v) => clamp((v - r[0]) / (r[1] - r[0]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const GRAVITY = 2.3; // px per frame², heavy
  const BOUNCE = 0.16; // share of speed kept on landing: a thud, not a ball

  // repeatable pseudo-random numbers, so the heap looks the same on every visit
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // DOM order = falling order, so every new chip lands on top of the older ones
  const pool = Array.from({ length: MAX_CHIPS }, (_, i) => {
    const [text, , , , , , op] = DATA[(i * 37) % DATA.length];
    const el = document.createElement("span");
    el.className = "chip";
    el.textContent = text;
    layer.appendChild(el);
    return { el, op: Math.max(op, 0.92), rot: 0, hx: 0, hy: 0, w: 0, h: 0, m: 1,
             x: 0, y: 0, vx: 0, vy: 0, at: 0, fall: null, speedY: 0, hits: 0, spin: 0 };
  });

  /* ---- build the heap: drop each chip onto whatever already lies under it ---- */
  let W = 0, H = 0, S = 1, heap = [];
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    S = parseFloat(getComputedStyle(layer).getPropertyValue("--chip-s")) || 1;
    const BIN = 16;
    const level = new Array(Math.ceil(W / BIN) + 1).fill(-14 * S); // height already covered, from the bottom
    // a broad mound, highest in the middle
    const crest = (x) => H * HEAP * (1 - 0.3 * Math.pow((x - W / 2) / (W / 2), 2));

    seed = 7;
    heap = [];
    let misses = 0;
    for (const c of pool) {
      c.w = c.el.offsetWidth; c.h = c.el.offsetHeight;
      let best = null;
      for (let k = 0; k < 14; k++) { // of a few random spots, take the emptiest
        const x = random() * W;
        const from = Math.max(0, Math.floor((x - c.w / 2) / BIN));
        const to = Math.min(level.length - 1, Math.floor((x + c.w / 2) / BIN));
        let sum = 0;
        for (let b = from; b <= to; b++) sum += level[b];
        const base = sum / (to - from + 1);
        const fill = (base + c.h) / crest(x);
        if (!best || fill < best.fill) best = { x, base, from, to, fill };
      }
      if (best.fill > 1) { if (++misses > 40) break; continue; } // the mound is full
      for (let b = best.from; b <= best.to; b++) level[b] = Math.max(level[b], best.base + c.h * 0.36);
      c.hx = best.x;
      c.hy = H - best.base - c.h / 2;
      c.rot = (random() - 0.5) * 30;
      c.spin = (random() - 0.5) * 36;
      c.m = (c.w * c.h) / (130 * 46 * S * S) || 1;
      heap.push(c);
    }
    // arrival: the count grows faster and faster
    heap.forEach((c, i) => (c.at = Math.sqrt(i / heap.length)));
    pool.forEach((c) => { c.fall = null; c.el.style.visibility = "hidden"; });
  }

  /* ---- cursor: a slight push and a spring back ---- */
  const mouse = { x: 0, y: 0, inside: false };
  function physics(c, dt) {
    let fx = 0, fy = 0;
    if (mouse.inside) {
      const dx = c.hx + c.x - mouse.x, dy = c.hy + c.y - mouse.y;
      const d = Math.hypot(Math.max(0, Math.abs(dx) - c.w / 2), Math.max(0, Math.abs(dy) - c.h / 2));
      if (d < 80 * S) {
        const f = 0.22 * Math.pow(1 - d / (80 * S), 2), len = Math.hypot(dx, dy) || 1;
        fx = (dx / len) * f; fy = (dy / len) * f * 0.35;
      }
    }
    const friction = Math.pow(0.84, dt);
    c.vx = (c.vx + ((fx - 0.03 * c.x) / c.m) * dt) * friction;
    c.vy = (c.vy + ((fy - 0.03 * c.y) / c.m) * dt) * friction;
    c.x = clamp(c.x + c.vx * dt, -14, 14);
    c.y = clamp(c.y + c.vy * dt, -14, 14);
  }
  if (finePointer && !reduce) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.inside = true;
    });
    stage.addEventListener("pointerleave", () => { mouse.inside = false; });
  }

  /* ---- scroll position, followed softly ---- */
  function target() {
    const r = scene.getBoundingClientRect();
    const travel = r.height - innerHeight;
    // enter: the screen still coming up from below (0 → 1)
    return { enter: clamp(1 - r.top / innerHeight), p: travel > 0 ? clamp(-r.top / travel) : 0 };
  }
  const now_ = { enter: 0, p: 0 };
  let instant = true; // opened mid-scene: the heap is already lying there
  let poof = null;

  function render(dt) {
    const { enter, p } = now_;
    texts.forEach((el, i) => {
      // phrase 1 starts just before the screen has fully arrived
      const show = i === 0 ? 0.6 * range([0.72, 1], enter) + 0.4 * range([0, 0.03], p) : range(SHOW[i], p);
      textEffect.render(el, show, HIDE[i] ? range(HIDE[i], p) : 0);
    });

    const arrived = range(PILE, p);
    // time since the poof started; null while the thoughts are still there
    if (p < POOF) poof = null;
    else poof = instant || poof === null && reduce ? 1e4 : (poof === null ? 0 : poof + dt);
    const gone = poof === null ? 0 : clamp(poof / POOF_FRAMES);

    for (const c of heap) {
      if (p < RESET) c.fall = null;
      const due = arrived > 0 && arrived * 1.02 > c.at;
      // once a chip has fallen it stays, whatever falls after it
      if (c.fall === null && !due) { c.el.style.visibility = "hidden"; continue; }
      if (c.fall === null) { // let go from just above the screen
        c.fall = reduce || instant ? 0 : -(c.hy + c.h + random() * 80);
        c.speedY = 0; c.hits = 0;
      }
      if (c.fall !== 0 || c.speedY !== 0) {
        c.speedY += GRAVITY * dt;
        c.fall += c.speedY * dt;
        if (c.fall >= 0) {
          c.fall = 0;
          c.speedY = ++c.hits > 1 ? 0 : -c.speedY * BOUNCE;
        }
      }
      if (!reduce && c.fall === 0) physics(c, dt);
      // the chip turns as it falls and settles at its angle on landing
      const turn = c.rot + c.x * 0.12 + c.spin * Math.min(1, -c.fall / 300);
      c.el.style.visibility = gone < 1 ? "visible" : "hidden";
      c.el.style.opacity = c.op;
      c.el.style.transform =
        `translate3d(${c.hx + c.x - c.w / 2}px, ${c.hy + c.y + c.fall - c.h / 2}px, 0) rotate(${turn}deg)`;
    }
    instant = false;
    // poof: the whole heap dissolves into blur
    layer.style.opacity = 1 - gone * gone;
    layer.style.filter = gone > 0 && gone < 1 && !reduce ? `blur(${24 * (1 - Math.pow(1 - gone, 2))}px)` : "none";
  }

  // one loop, running only while the scene is on screen
  let frame = 0, prev = 0, visible = false;
  function tick(time) {
    const dt = prev ? Math.min((time - prev) / 16.667, 3) : 1;
    prev = time;
    const goal = target();
    const k = reduce ? 1 : 1 - Math.exp(-dt / 8); // a short glide
    now_.enter += (goal.enter - now_.enter) * k;
    now_.p += (goal.p - now_.p) * k;
    render(dt);
    frame = visible ? requestAnimationFrame(tick) : 0;
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) { prev = 0; Object.assign(now_, target()); frame = requestAnimationFrame(tick); }
  }).observe(scene);

  function rebuild() { texts.forEach(textEffect.prepare); layout(); Object.assign(now_, target()); instant = true; poof = null; render(0); }
  let size = "";
  addEventListener("resize", () => {
    const next = innerWidth + "x" + stage.clientHeight;
    if (next !== size) { size = next; rebuild(); }
  });
  rebuild();
  document.fonts.ready.then(rebuild);
})();
