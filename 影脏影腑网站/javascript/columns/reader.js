// 阅读进度线。正文底边进入窗口时达到 100%，评论区不计入
(function () {
  const article = document.querySelector(".sheet > article");
  const bar = document.querySelector(".reading-progress");

  function updateProgress() {
    // 已经从页顶滚过的距离。向上滚过头时按 0 计算
    const scrolled = Math.max(0, window.scrollY);

    // bottom 是文章底边相对窗口顶部的位置。减去窗口高度，得到还需滚动的距离
    const bottom = article.getBoundingClientRect().bottom;
    const remaining = bottom - window.innerHeight;

    // 正文全部可见时直接记为 100%，短文也不会发生除以 0 的情况
    let progress = 1;
    if (remaining > 0) {
      // 例如已滚动 300 像素，还剩 700 像素，进度就是 300 / 1000
      progress = scrolled / (scrolled + remaining);
    }

    // masthead.css 把缩放原点放在左端。scaleX(0.3) 画出全宽的三成
    bar.style.transform = "scaleX(" + progress + ")";
  }

  // 页面显示、滚动或改变窗口大小时，按当前正文高度更新进度
  window.addEventListener("scroll", updateProgress);
  window.addEventListener("resize", updateProgress);
  window.addEventListener("pageshow", updateProgress);
  updateProgress();
})();
