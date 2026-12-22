/* 五栏共用。红弧和分隔线共用标题的两枚伪元素。 */
(() => {
  "use strict";
  const heading = document.getElementById("featuredTitle");
  if (!heading) return;
  const progress = document.getElementById("scrollbar");
  const mark = document.createElement("i");
  mark.setAttribute("aria-hidden","true");
  heading.append(mark);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = value => {
    const x = Math.min(1, Math.max(0, value));
    return x * x * (3 - 2 * x);
  };
  let pending = false, last = -1;
  function draw() {
    pending = false;
    const viewport = document.documentElement.clientHeight;
    const range = document.documentElement.scrollHeight - viewport;
    const ratio = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
    if (progress) progress.style.setProperty("--scroll", ratio.toFixed(4));
    // 矮屏先让首屏末尾进入视口，再开始展开。反向滚动也用同一进度。
    const distance = Math.min(window.scrollY, viewport - heading.getBoundingClientRect().top);
    const duration = Math.min(128, Math.max(92, viewport * .132));
    const t = Math.min(1, Math.max(0, distance / duration));
    const p = reduce.matches ? Number(t > .12) : t;
    if (last === p) return;
    last = p;
    heading.style.setProperty("--flat", ease(p / .54));
    heading.style.setProperty("--part", ease((p - .32) / .54));
    heading.style.setProperty("--ink-in", ease((p - .61) / .36));
  }
  function update() {
    if (!pending) { pending = true; requestAnimationFrame(draw); }
  }
  window.addEventListener("scroll", update, { passive:true });
  window.addEventListener("resize", update);
  window.addEventListener("pageshow", update);
  reduce.addEventListener("change", update);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(update).observe(document.body);
  draw();
})();
