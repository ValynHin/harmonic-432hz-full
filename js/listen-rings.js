/* Spacing as on the thoughts picture, 42px, centred on the row of sound cards.
   They run on into "A simpler way to pause" (both sections draw the same circles, so the
   seam is invisible) and fade out towards the largest radii. */
(function () {
  const listen = document.querySelector(".listen"), ways = document.querySelector(".ways");
  if (!listen || !ways) return;
  const NS = "http://www.w3.org/2000/svg";
  const layers = [listen, ways].map((section) => {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "listen__rings");
    svg.setAttribute("aria-hidden", "true");
    section.prepend(svg);
    return { section, svg };
  });
  function draw() {
    const row = listen.querySelector(".sounds");
    const s = listen.getBoundingClientRect(), c = row.getBoundingClientRect();
    const cx = s.width / 2, cy = c.top - s.top + c.height / 2;
    const max = Math.min(476, Math.max(356, s.width * 0.34));
    layers.forEach(({ section, svg }) => {
      const dy = s.top - section.getBoundingClientRect().top;
      svg.textContent = "";
      // stop short of the "A simpler way to pause" heading
      const limit = ways.querySelector(".head").getBoundingClientRect().top - s.top - cy + 22; // one ring more, as the user asked
      for (let r = 83; r < max && r <= limit + 42; r += 42) {
        const fade = Math.min(1, (max - r) / (max * 0.45));
        const circle = document.createElementNS(NS, "circle");
        circle.setAttribute("cx", cx);
        circle.setAttribute("cy", cy + dy);
        circle.setAttribute("r", r);
        circle.setAttribute("stroke-opacity", (0.62 - 0.49 * Math.max(0, Math.min(1, (r - 167) / 210))).toFixed(3));
        // each ring turns the other way to its neighbour, at the pace of the thought rings
        circle.style.transformOrigin = `${cx}px ${cy + dy}px`;
        circle.style.animationDuration = `${(2 * Math.PI * r) / 11}s`;
        circle.style.animationDirection = Math.round((r - 83) / 42) % 2 ? "reverse" : "normal";
        svg.appendChild(circle);
      }
    });
  }
  const watch = new ResizeObserver(draw);
  watch.observe(listen);
  watch.observe(ways);
})();

// hero: four arcs of large circles, visible only at the left and right edges
(() => {
  const hero = document.querySelector('.wire .hero');
  const shade = hero && hero.querySelector('.hero__shade');
  if (!shade) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'hero__arcs');
  svg.setAttribute('aria-hidden', 'true');
  shade.after(svg);
  const circles = [0.5, 0.36, 0.22, 0.14].map((opacity, i) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('stroke-opacity', opacity);
    c.style.animationDirection = i % 2 ? 'reverse' : 'normal';
    svg.append(c);
    return c;
  });
  const draw = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    circles.forEach((c, i) => {
      const r = Math.max(0, w / 2 - (w >= 1600 ? 140 : w >= 1440 ? 120 : 24) - i * 42);
      c.setAttribute('cx', w / 2);
      c.setAttribute('cy', h / 2);
      c.setAttribute('r', r);
      // same arcs, just brighter and a bit heavier on big screens
      c.setAttribute('stroke-opacity', (w >= 1600 ? [0.54, 0.42, 0.31, 0.22] : w >= 1440 ? [0.66, 0.52, 0.39, 0.27] : [0.5, 0.38, 0.27, 0.18])[i]);
      c.style.strokeWidth = '';
      c.style.transformOrigin = `${w / 2}px ${h / 2}px`;
      c.style.animationDuration = `${(2 * Math.PI * r) / 11}s`;
    });
  };
  new ResizeObserver(draw).observe(hero);
  draw();
})();
