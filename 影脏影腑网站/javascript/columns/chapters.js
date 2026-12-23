// 剧情专栏。每个章节按钮的 aria-controls 指向对应的剧照。
(function () {
  const stage = document.querySelector(".chapter-scene");
  const list = stage.querySelector(".chapter-list");
  const buttons = list.querySelectorAll(".chapter");
  // 按钮从 0 开始编号，首屏保留完整目录。
  let current = -1;

  // 章名始终等高。用该行的中心位置作为剧照向上下展开的起点。
  function align() {
    if (current < 0) return;
    const button = buttons[current];
    // 列表相对舞台定位，按钮相对列表定位，两段距离需要相加。
    const middle = list.offsetTop + button.offsetTop + button.offsetHeight / 2;
    stage.style.setProperty("--origin", middle + "px");
  }

  // -1 表示没有选中。当前一行高亮，序号相差 1 的两行只保留描边。
  function select(index) {
    current = index;
    stage.classList.toggle("is-active", index >= 0);
    buttons.forEach(function (button, i) {
      // 按按钮写明的编号找面板，让章名和剧照一一对应。
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      // 样式表根据两个属性决定章号、红底和剧照的显示。
      button.setAttribute("aria-pressed", i === index);
      button.classList.toggle("neighbor", index >= 0 && Math.abs(i - index) === 1);
      panel.setAttribute("aria-hidden", i !== index);
    });
    align();
  }

  // 悬停与点选共用同一套显示逻辑。
  buttons.forEach(function (button, i) {
    button.onpointerenter = function (e) { if (e.pointerType === "mouse") select(i); };
    button.onclick = function (e) {
      // 触屏没有鼠标移出动作，因此再次轻点可以收起。
      const touch = e.pointerType === "touch" || e.pointerType === "pen";
      select(touch && current === i ? -1 : i);
    };
  });
  // 鼠标移出目录或点击空白处，恢复十章全貌。
  list.onpointerleave = function (e) { if (e.pointerType === "mouse") select(-1); };
  stage.onclick = function (e) { if (!list.contains(e.target)) select(-1); };
  window.addEventListener("resize", align);
})();
