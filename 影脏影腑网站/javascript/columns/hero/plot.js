// 剧情首屏。选中章名后，剧照从这一行的中心向上下展开
// 函数定义后立即执行，把本文件的变量留在函数内部，避免影响同页的其他脚本
(function () {
  const stage = document.querySelector(".chapter-scene");
  const list = stage.querySelector(".chapter-list");
  const buttons = list.querySelectorAll(".chapter");

  // 下标从 0 开始，所以用 -1 表示没有选中任何一章
  let currentIndex = -1;

  // 计算展开线到舞台上边缘的距离。改变窗口大小时，目录可能会重新居中
  function updateOrigin() {
    if (currentIndex === -1) return;

    const button = buttons[currentIndex];
    // 按钮到目录顶端、目录到舞台顶端的两段距离需要相加
    const rowTop = list.offsetTop + button.offsetTop;
    const center = rowTop + button.offsetHeight / 2;

    // CSS 的 clip-path 需要长度值，所以把像素单位也写进去
    stage.style.setProperty("--origin", center + "px");
  }

  // 选中和还原共用同一套更新过程，避免离开后还保留上一章的描边
  function selectChapter(index) {
    currentIndex = index;
    const hasSelection = index !== -1;
    stage.classList.toggle("is-active", hasSelection);

    buttons.forEach(function (button, i) {
      // 例如第三个按钮的 aria-controls 是 act-3，正好是第三幅剧照的 id
      const panelId = button.getAttribute("aria-controls");
      const panel = document.getElementById(panelId);
      const selected = i === index;

      // 相邻两行的下标差为 1。先判断是否有选中项，避免还原时误选第 1 行
      const neighbor = hasSelection && Math.abs(i - index) === 1;
      button.classList.toggle("neighbor", neighbor);

      // plot.css 读取这两个属性。按钮按下时，配对的剧照就取消隐藏
      button.setAttribute("aria-pressed", selected);
      panel.setAttribute("aria-hidden", !selected);
    });

    updateOrigin();
  }

  // 每个按钮保留自己的下标。键盘激活按钮时也会触发 click
  buttons.forEach(function (button, index) {
    function activate() {
      selectChapter(index);
    }

    button.addEventListener("mouseenter", activate);
    button.addEventListener("click", activate);
  });

  // 监听整个目录，鼠标从一行移到下一行时不必先恢复全景
  function resetChapters() {
    selectChapter(-1);
  }

  list.addEventListener("mouseleave", resetChapters);
  window.addEventListener("resize", updateOrigin);
})();
