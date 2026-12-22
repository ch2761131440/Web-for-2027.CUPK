/* 正文末尾进入视口时读完。评论的增减不影响进度。 */
(() => {
  "use strict";
  const article = document.querySelector(".sheet > article");
  const line = document.querySelector(".reading-progress");
  if (!article || !line) return;

  let end = 0;
  function update() {
    const ratio = end > 0 ? Math.min(1, Math.max(0, window.scrollY / end)) : 1;
    line.style.transform = "scaleX(" + ratio.toFixed(5) + ")";
  }
  function measure() {
    end = article.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
    update();
  }
  // 字体、插图和窗口变动时重算终点。滚动时只缩放进度线。
  new ResizeObserver(measure).observe(article);
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", measure);
  window.addEventListener("scroll", update, {passive: true});
  measure();
})();
