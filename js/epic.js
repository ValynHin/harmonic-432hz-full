/* v6: a full-screen story. The frame widens to the edges, the room opens from the middle of the
   thoughts, the last line lands on it, and the next module slides up over the held picture. */
(function () {
  const epic = document.querySelector("[data-epic]");
  if (!epic || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  epic.classList.add("epic--live");
  const frame = epic.querySelector(".epic__frame");
  const rings = epic.querySelector(".being__orbit");
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = (t) => Math.min(1, Math.max(0, t));
  let queued = false;

  function draw() {
    queued = false;
    const box = epic.getBoundingClientRect();
    const screen = frame.clientHeight;
    // the last screen of the section belongs to the module sliding over it
    const p = clamp(-box.top / (box.height - 2 * screen));
    const wide = ease(clamp(1 - box.top / (screen * 0.75)));
    const t = ease(clamp((p - 0.16) / 0.48));
    const set = (name, value) => epic.style.setProperty(name, value);
    const side = Math.min(60, frame.clientWidth * 0.05);
    set("--inset", `${(side * (1 - wide)).toFixed(1)}px`);
    set("--round", `${(12 * (1 - wide)).toFixed(1)}px`);
    set("--open", `${(t * (Math.hypot(frame.clientWidth, screen) / 2 + 2)).toFixed(1)}px`);
    set("--zoom", (1.12 - 0.12 * t).toFixed(3));
    set("--ripple", Math.min(1, t * 6, (1 - t) * 3).toFixed(2));
    set("--dim", ease(clamp((p - 0.64) / 0.12)).toFixed(2));
    rings.classList.toggle("is-paused", t >= 1); // nothing of them is left to see
    epic.classList.toggle("is-opening", t > 0.12);
    epic.classList.toggle("is-ending", p > 0.68);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  draw();
})();
