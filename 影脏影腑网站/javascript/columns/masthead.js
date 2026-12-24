// 专栏和文章共用的侧边目录。链接用 HTML 的 href 跳转，脚本只负责开关目录
(function () {
  const openButton = document.getElementById("openContents");
  const dialog = document.getElementById("contents");
  // 只在同时提供按钮和目录的页面上绑定事件
  if (!openButton || !dialog) return;

  const closeButton = dialog.querySelector("button");

  function openMenu() {
    // 旧浏览器如果不能弹出 dialog，就沿栏目的标题链接回到电影目录
    if (!dialog.showModal) {
      window.location.href = document.querySelector(".column-title a").href;
      return;
    }

    // 弹出模态窗口后，键盘焦点留在目录内。同步告知读屏软件目录已展开
    dialog.showModal();
    openButton.setAttribute("aria-expanded", "true");
  }

  function handleMenuClick(event) {
    // 点击链接里面的文字或图标时，从点击位置向上找最近的 a
    const link = event.target.closest("a");
    // 目录贴在窗口左侧，鼠标横坐标超过面板右边缘就表示点击了遮罩
    const outside = event.clientX > dialog.getBoundingClientRect().right;
    // 保留链接默认跳转，点击面板内的空白处则保持打开
    if (link || outside) dialog.close();
  }

  openButton.addEventListener("click", openMenu);
  closeButton.addEventListener("click", function () {
    dialog.close();
  });
  dialog.addEventListener("click", handleMenuClick);

  // Esc 也能关闭原生对话框。把状态复位放在 close 事件里，可覆盖所有关闭方式
  dialog.addEventListener("close", function () {
    openButton.setAttribute("aria-expanded", "false");
  });
})();
