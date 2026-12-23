// 五个专栏共用。判断标题是否已进入可见区域，展开与收起由 CSS 完成。
(function () {
  const title = document.getElementById("featuredTitle");
  const bar = document.getElementById("scrollbar");

  // 红色半圆中的小箭头只作装饰。
  const arrow = document.createElement("i");
  arrow.setAttribute("aria-hidden", "true");
  title.appendChild(arrow);

  function update() {
    // 标题露出一行时展开，往回滚动时收起。矮屏也按实际位置判断。
    const height = document.documentElement.clientHeight;
    const bottom = title.getBoundingClientRect().bottom;
    title.classList.toggle("open", bottom <= height);

    // 顶栏细线表示本页阅读进度，和唱片的播放进度无关。
    const distance = document.documentElement.scrollHeight - height;
    // 页面不足一屏时没有可滚动距离，进度保持为零。
    const percent = distance > 0 ? window.scrollY / distance : 0;
    bar.style.setProperty("--scroll", Math.max(0, Math.min(1, percent)));
  }

  // 初次打开、从文章返回以及调整窗口后，都要对齐页面位置。
  window.addEventListener("scroll", update);
  window.addEventListener("resize", update);
  window.addEventListener("pageshow", update);
  update();
})();
