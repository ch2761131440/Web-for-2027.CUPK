// 人物首屏。五个人共用一个选择函数，传入的按钮决定要显示哪位演员
(function () {
  const stage = document.querySelector(".role-scene");
  const buttons = stage.querySelectorAll(".player");

  function selectPerson(activeButton) {
    // 有选中项时，role.css 淡出舞台背景和其他人物。null 表示恢复群像
    stage.classList.toggle("is-active", activeButton !== null);

    buttons.forEach(function (button) {
      // 直接比较按钮对象。同一次遍历也会清除上一个人的选中状态
      const selected = button === activeButton;
      // 图片和按钮都在同一个 .figure 中，从按钮向上查找即可
      const figure = button.closest(".figure");

      // 姓名和演员信息在另一层。根据按钮给出的 id 找到配对的文字
      const bioId = button.getAttribute("aria-controls");
      const bio = document.getElementById(bioId);

      // toggle 的第二个参数为 true 时添加类，为 false 时移除类
      figure.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", selected);
      bio.setAttribute("aria-hidden", !selected);
    });
  }

  function showGroup() {
    selectPerson(null);
  }

  // 头像区域与下方姓名同属一个按钮，进入任一位置都会选中同一个人
  buttons.forEach(function (button) {
    function showPerson() {
      selectPerson(button);
    }

    button.addEventListener("mouseenter", showPerson);
    button.addEventListener("click", showPerson);

    // 鼠标移出按钮后恢复群像
    button.addEventListener("mouseleave", showGroup);
  });
})();
