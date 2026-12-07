/* v5: the quiet room opens inside the frame, the frame then widens to the whole screen,
   and the next module slides up over it. Timings are in screen heights of scrolling. */
(function () {
  const tale = document.querySelector("[data-talex]");
  if (!tale || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  tale.classList.add("talex--live");
  const stage = tale.querySelector(".tale__stage");
  const lines = tale.querySelector(".tale__lines");
  const rings = tale.querySelector(".being__orbit");
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = (t) => Math.min(1, Math.max(0, t));
  let queued = false;

  function draw() {
    queued = false;
    const W = stage.clientWidth, H = stage.clientHeight, small = W < 600;
    const passed = -tale.getBoundingClientRect().top / H;
    const t = ease(clamp((passed - 0.3) / 1.05));  // the room opens
    const e = ease(clamp((passed - 1.6) / 0.7));   // the frame widens
    // 2.3 to 2.8 the full picture is held; after that the next module comes

    // the frame as it looks before widening
    const pad = small ? 20 : Math.min(60, Math.max(20, W * 0.0417));
    const fw = Math.min(1080, W - 2 * pad);
    const fh = small ? H * 0.5 : Math.min(H * 0.6, 600);
    // it starts right under the paragraph and drifts to the middle while the screen is held
    const middle = Math.max(16, (H - fh - 28 - lines.offsetHeight) / 2);
    const top = Math.min(32, middle) + (middle - Math.min(32, middle)) * ease(clamp(passed / 0.5));
    const dy = (top + fh / 2 - H / 2) * (1 - e);
    const fit = Math.max(fw / W, fh / H);
    const scale = (fit + (1 - fit) * e) * (1.12 - 0.12 * t);
    const open = t * (Math.hypot(fw, fh) / 2 + 2);

    const set = (name, value) => tale.style.setProperty(name, value);
    const px = (v) => `${v.toFixed(1)}px`;
    set("--side", px((W - fw) / 2 * (1 - e)));
    set("--top", px(top * (1 - e)));
    set("--bottom", px((H - top - fh) * (1 - e)));
    set("--round", px(6 * (1 - e)));
    set("--lines", px(top + fh + 28));
    set("--dy", px(dy));
    set("--scale", scale.toFixed(4));
    set("--open", px(open));
    set("--clip", px(open / scale));
    set("--ripple", Math.min(1, t * 6, (1 - t) * 3).toFixed(2));
    set("--under", clamp(1 - e * 5).toFixed(2));
    set("--dim", ease(clamp((e - 0.55) / 0.45)).toFixed(2));
    tale.classList.toggle("is-open", t >= 1);
    tale.classList.toggle("is-listening", t > 0.35);
    tale.classList.toggle("is-ending", e > 0.8);
    rings.classList.toggle("is-paused", t >= 1);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  draw();
  document.fonts.ready.then(ask);
})();
