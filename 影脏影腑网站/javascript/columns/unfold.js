// 五个专栏共用的“精选帖子”标题。只切换 folded 类，半圆和横线由 stage.css 绘制
(function () {
  const title = document.getElementById("featuredTitle");

  function updateTitle() {
    // bottom 和 innerHeight 都从浏览器可视区域的顶部开始量，单位是像素
    const bottom = title.getBoundingClientRect().bottom;
    const belowWindow = bottom > window.innerHeight;

    // 标题下沿还在窗口外就保持半圆。等整行进入窗口，再让红线向两边展开
    title.classList.toggle("folded", belowWindow);
  }

  // 下滚和上滚共用一个判断。调整窗口或从文章返回时也要按当前位置判断
  window.addEventListener("scroll", updateTitle);
  window.addEventListener("resize", updateTitle);
  window.addEventListener("pageshow", updateTitle);
  updateTitle();
})();
