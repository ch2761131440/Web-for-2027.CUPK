// 台词按 HTML 顺序轮播。字号、红字、两列的出现间隔都由样式表控制。
(function () {
  const rail = document.getElementById("rail");
  const lines = rail.querySelectorAll(".quote");
  const dots = document.getElementById("dots");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const count = lines.length;
  const places = ["now", "last", "older", "far", "faint", "exit"];
  let current = 0;
  let timer;

  // 每组台词对应一个按钮，名称直接取自两列原文。
  lines.forEach(function (line, i) {
    const dot = document.createElement("button");
    dot.type = "button";
    const text = line.children[0].textContent + "　" + line.children[1].textContent;
    dot.setAttribute("aria-label", "第" + (i + 1) + "句　" + text);
    dot.onclick = function () { show(i); };
    dots.appendChild(dot);
  });

  function show(index) {
    // 轮播前进一格时向左移动。点选不相邻的句子直接定位。
    clearTimeout(timer);
    rail.classList.toggle("slide", index === (current + 1) % count);
    current = index;
    lines.forEach(function (line, i) {
      // 当前位置为 0，上一组为 1。加上总数再取余，首尾自然相接。
      const distance = (current - i + count) % count;
      if (distance < places.length) line.dataset.place = places[distance];
      else if (distance === count - 1) line.dataset.place = "next";
      else line.removeAttribute("data-place");
      dots.children[i].setAttribute("aria-current", i === current);
    });

    // 自动和手动选句都从这一刻起计时，始终只有一个定时器。
    if (!reduce.matches) {
      timer = setTimeout(function () { show((current + 1) % count); }, 5500);
    }
  }

  // 系统开启减少动态效果时，只用圆点选句。
  reduce.onchange = function () { show(current); };
  show(0);
})();
