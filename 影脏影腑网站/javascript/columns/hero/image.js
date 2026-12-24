// 画面首屏。把滚动距离换算成 0 到 1 的进度，两条胶片共用这个数
(function () {
  const stage = document.getElementById("stage");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function updateFilm() {
    // scrollY 是页面向上滚过的像素数。首屏高 800 像素时，滚过 400 就是 0.5
    let progress = window.scrollY / stage.clientHeight;

    // 首屏离开后停止移动。越过页顶或启用减少动态效果时保留初始画面
    if (progress > 1) progress = 1;
    if (progress < 0 || reducedMotion.matches) progress = 0;

    // image.css 用同一个位移量，上方胶片取正值，下方取负值
    stage.style.setProperty("--scroll-film", progress);
  }

  // 滚动改变分子，窗口缩放可能改变分母，两种情况都要重新计算
  window.addEventListener("scroll", updateFilm);
  window.addEventListener("resize", updateFilm);

  // 浏览器后退时可能恢复原来的滚动位置。设置变化时也立即更新
  window.addEventListener("pageshow", updateFilm);
  reducedMotion.addEventListener("change", updateFilm);
  updateFilm();
})();
