/* v7: the line is drawn from the first thought to the second once the captions come into view. */
(function () {
  const pair = document.querySelector("[data-thread]");
  if (!pair || !("IntersectionObserver" in window)) return;
  const phrase = pair.querySelector(".being__phrase");
  pair.classList.add("is-waiting");
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    pair.classList.remove("is-waiting");
  }, { rootMargin: "0px 0px -12% 0px" }).observe(phrase);
})();
