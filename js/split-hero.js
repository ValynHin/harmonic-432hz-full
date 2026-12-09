/* v11 hero: Play opens a peaceful view from the middle of the rings and starts a sample. */
(function () {
  const side = document.querySelector(".split__view");
  if (!side) return;
  const btn = side.querySelector(".split__play");
  const audio = new Audio("assets/audio/descents.mp3");
  audio.preload = "none";
  let timer;
  function set(on) {
    clearTimeout(timer);
    side.classList.toggle("is-open", on);
    btn.setAttribute("aria-label", on ? "Pause The Descents" : "Play The Descents");
    const rings = side.querySelector(".split__rings");
    // the rings rest once the picture covers them
    if (on) timer = setTimeout(() => rings.classList.add("is-paused"), 2600);
    else rings.classList.remove("is-paused");
    if (on) {
      dispatchEvent(new CustomEvent("sound:play", { detail: audio }));
      audio.play().catch(() => {});
    } else audio.pause();
  }
  btn.addEventListener("click", () => set(!side.classList.contains("is-open")));
  audio.addEventListener("ended", () => set(false));
  addEventListener("sound:play", (e) => { if (e.detail !== audio && !audio.paused) set(false); });
})();

/* The dotted rings stay on the picture, without the words: same radii as in orbit-split.js. */
(function () {
  const view = document.querySelector(".split__view");
  if (!view) return;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "split__guides");
  svg.setAttribute("aria-hidden", "true");
  view.insertBefore(svg, view.querySelector(".split__play"));
  function draw() {
    const W = view.clientWidth, H = view.clientHeight, small = W < 500;
    const step = small ? 30 : 42, first = small ? 66 : 88;
    svg.textContent = "";
    for (let r = first + step / 2; r < Math.hypot(W, H) / 2; r += step) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", "50%");
      c.setAttribute("cy", "50%");
      c.setAttribute("r", r);
      svg.appendChild(c);
    }
  }
  new ResizeObserver(draw).observe(view);
})();
