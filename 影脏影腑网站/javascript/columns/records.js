// 七张封面共用右侧的曲目信息。封面移出后仍保留上次的文字。
(function () {
  const covers = document.querySelectorAll(".sleeve");
  const name = document.getElementById("trackName");
  const credit = document.getElementById("credit");

  // 封面的移动由 CSS 完成，这里只更新曲名和署名。
  covers.forEach(function (cover) {
    cover.onmouseenter = function () {
      // 触屏点按不触发封面预览。
      if (!matchMedia("(hover: hover)").matches) return;
      name.textContent = cover.querySelector("img").alt;
      credit.textContent = cover.dataset.credit;
    };
  });
})();
