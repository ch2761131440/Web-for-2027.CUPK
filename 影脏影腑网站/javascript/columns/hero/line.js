// 台词首屏。箭头和定时器共用 changeLine，当前下标保存在 current 中
(function () {
  const rail = document.getElementById("rail");
  const lines = rail.querySelectorAll(".quote");
  const dots = document.querySelectorAll("#dots i");
  const previous = document.getElementById("prevLine");
  const next = document.getElementById("nextLine");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 按从新到旧的顺序排列，具体的字号、位置和透明度由 line.css 定义
  const places = ["now", "last", "older", "far", "faint", "exit"];
  const count = lines.length;
  // 定时器按毫秒计时，每组停留 5.5 秒
  const delay = 5500;
  let current = 0;
  let timer;

  // 同一次循环更新台词和圆点，二者在 HTML 中的顺序一一对应
  function updatePositions() {
    lines.forEach(function (line, index) {
      // 以第 1 组为当前组时，第 16 组在它之前，距离为 (0 - 15 + 16) % 16 = 1
      const distance = (current - index + count) % count;

      // 距离为 0 时标记 now，距离为 1 时标记 last，以此类推
      if (distance < places.length) {
        line.dataset.place = places[distance];
      } else if (distance === count - 1) {
        // 下一组先放在右侧画面外，轮到它时才有滑入的起点
        line.dataset.place = "next";
      } else {
        // 去掉 data-place 后，CSS 会隐藏远处用不到的台词
        delete line.dataset.place;
      }

      // 旧台词虽仍在画面中，读屏软件只需朗读当前组
      line.setAttribute("aria-hidden", index !== current);
      dots[index].classList.toggle("current", index === current);
    });
  }

  function restartTimer() {
    // 手动换句时清除旧计时器，保证新一组也能停留 5.5 秒
    window.clearTimeout(timer);
    if (reducedMotion.matches) return;

    // setTimeout 只执行一次，下一轮由 changeLine 重新计时
    timer = window.setTimeout(function () {
      changeLine(1);
    }, delay);
  }

  // step 取 1 切到下一组，取 -1 返回上一组
  function changeLine(step) {
    // 先加上总数，防止第一组向前退时出现负下标。末组再前进则回到 0
    current = (current + step + count) % count;

    // 点击右箭头和自动播放都前进一步，向左平移。返回上一组时直接定位
    rail.classList.toggle("slide", step === 1);
    updatePositions();
    restartTimer();
  }

  previous.addEventListener("click", function () {
    changeLine(-1);
  });
  next.addEventListener("click", function () {
    changeLine(1);
  });

  // 切换系统动画偏好时只调整计时，保留正在阅读的台词
  reducedMotion.addEventListener("change", restartTimer);
  updatePositions();
  restartTimer();
})();
