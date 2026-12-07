/* v5: while the frame stays on screen, the quiet room opens from the middle of the circling thoughts. */
(function () {
  const tale = document.querySelector("[data-tale]");
  if (!tale || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  tale.classList.add("tale--live");
  const frame = tale.querySelector(".tale__frame");
  const rings = tale.querySelector(".being__orbit");
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = (t) => Math.min(1, Math.max(0, t));
  let queued = false;

  function draw() {
    queued = false;
    const box = tale.getBoundingClientRect();
    const p = clamp(-box.top / (box.height - innerHeight));
    const t = ease(clamp((p - 0.18) / 0.62)); // thoughts alone first, the room alone at the end
    const corner = Math.hypot(frame.clientWidth, frame.clientHeight) / 2;
    tale.style.setProperty("--open", `${(t * (corner + 2)).toFixed(1)}px`);
    tale.style.setProperty("--zoom", (1.12 - 0.12 * t).toFixed(3));
    tale.style.setProperty("--ripple", Math.min(1, t * 6, (1 - t) * 3).toFixed(2));
    rings.classList.toggle("is-paused", t >= 1); // nothing of them is left to see
    tale.classList.toggle("is-listening", t > 0.35);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  draw();
})();
