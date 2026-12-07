/* Hero parallax: the lake moves at 70% of the page speed, so it sits further away than the text. */
(function () {
  const photo = document.querySelector("[data-parallax]");
  if (!photo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = photo.closest(".hero");
  let ticking = false;
  function update() {
    ticking = false;
    const y = Math.min(Math.max(-hero.getBoundingClientRect().top, 0), hero.offsetHeight);
    photo.style.transform = `translate3d(0, ${y * 0.3}px, 0)`;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();
