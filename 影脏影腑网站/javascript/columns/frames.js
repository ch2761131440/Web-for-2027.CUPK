// 画面专栏。滚动一屏对应进度 0 到 1，两条胶片共用该数值。
(function () {
  const stage = document.getElementById("stage");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  function rollFilm() {
    // 顶栏吸顶，首屏移出多少像素就读取多少像素。
    let progress = window.scrollY / stage.clientHeight;
    if (progress > 1) progress = 1;
    if (progress < 0 || reduce.matches) progress = 0;
    // 正负方向、齿孔大小和两幅剧照的位置都由 image.css 指定。
    stage.style.setProperty("--scroll-film", progress);
  }

  // 从文章返回、改变窗口大小时也要对应当前阅读位置。
  window.addEventListener("scroll", rollFilm);
  window.addEventListener("resize", rollFilm);
  window.addEventListener("pageshow", rollFilm);
  reduce.onchange = rollFilm;
  rollFilm();
})();
