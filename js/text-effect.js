/* How a scene line appears and disappears. Reference: frequencybreathwork.com.
   Line by line: rises from below out of a strong blur with a slight tilt, then
   leaves upwards the same way. render(el, show, hide), both values 0 → 1. */
window.textEffect = (function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const DURATION = 2, STAGGER = 0.08; // per line, in timeline units, as on the reference
  const easeOut = (t) => 1 - Math.pow(1 - t, 4); // GSAP power3.out
  const easeIn = (t) => Math.pow(t, 4);          // GSAP power3.in

  const make = (tag, cls, text) => {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    return node;
  };

  // Wrap the sentence into one block per visual line. Safe to call again after a resize.
  function prepare(el) {
    const text = el.dataset.text || (el.dataset.text = el.textContent.trim().replace(/\s+/g, " "));
    // data-sentences: one sentence per line instead of wherever the text wraps
    if (el.hasAttribute("data-sentences")) {
      el.textContent = "";
      text.split(/(?<=[.?!])\s+/).forEach((row) => el.append(make("span", "line", row + " ")));
      return;
    }
    const words = text.split(" ").map((w) => make("span", "w", w));
    el.textContent = "";
    words.forEach((w, i) => el.append(w, i < words.length - 1 ? " " : ""));

    const rows = [];
    let top = null;
    words.forEach((w) => {
      if (w.offsetTop !== top) { rows.push([]); top = w.offsetTop; }
      rows[rows.length - 1].push(w.textContent);
    });
    el.textContent = "";
    rows.forEach((row) => el.append(make("span", "line", row.join(" ") + " ")));
  }

  function render(el, show, hide) {
    const lines = el.querySelectorAll(".line");
    const total = DURATION + STAGGER * (lines.length - 1);
    lines.forEach((line, i) => {
      const local = (v) => clamp((v * total - STAGGER * i) / DURATION);
      const a = easeOut(local(show));
      const b = easeIn(local(hide));
      line.style.opacity = a * (1 - b);
      if (reduce) return;
      const blur = 12 * (1 - a) + 8 * b;
      line.style.filter = blur > 0.05 ? `blur(${blur}px)` : "none";
      line.style.transform = `translateY(${50 * (1 - a) - 50 * b}%) rotateX(${10 * (1 - a) - 12 * b}deg)`;
    });
    el.style.visibility = show > 0 && hide < 1 ? "visible" : "hidden";
  }

  return { prepare, render };
})();
