/* v4 and v10: the forest path behind the last call to action drifts slower than the page.
   The photo is taller than the block (css/v2.css sets how much, and so how far it travels), so no edge ever shows. */
(function () {
  const section = document.querySelector(".cta");
  const photo = section && section.querySelector(".cta__bg");
  if (!photo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let ticking = false;
  function update() {
    ticking = false;
    const box = section.getBoundingClientRect();
    // 0 as the block peeks in, 1 where its scroll ends (the page bottom comes first here),
    // so the whole travel happens while it can actually be seen
    const start = box.top + scrollY - innerHeight;
    const end = Math.min(start + innerHeight + box.height, document.documentElement.scrollHeight - innerHeight);
    const t = Math.max(0, Math.min(1, (scrollY - start) / Math.max(1, end - start)));
    photo.style.transform = `translate3d(0, ${((t * 2 - 1) * (photo.offsetHeight - box.height) * 0.48).toFixed(1)}px, 0)`;
  }
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  update();
})();
