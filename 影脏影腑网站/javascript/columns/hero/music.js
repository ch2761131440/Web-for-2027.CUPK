// 配乐首屏。七张封面共用右侧的一组文字，向右抽出的效果交给 music.css
(function () {
  const covers = document.querySelectorAll(".sleeve");
  const trackName = document.getElementById("trackName");
  const credit = document.getElementById("credit");

  function showTrack(cover) {
    // 只在当前封面内找图片，否则每次都会读到页面上的第一张图
    const image = cover.querySelector("img");

    // alt 已写有曲名。HTML 的 data-credit 可以直接用 dataset.credit 读取
    // textContent 按纯文本写入，署名中的换行由 CSS 排成多列
    trackName.textContent = image.alt;
    credit.textContent = cover.dataset.credit;
  }

  // 页面初始显示第一首。只在移入时更新，移出后仍能慢慢读完署名
  covers.forEach(function (cover) {
    cover.addEventListener("mouseenter", function () {
      showTrack(cover);
    });
  });
})();
