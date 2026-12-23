// 人物专栏。五人共享一个选中状态，空值代表显示群像。
(function () {
  const stage = document.querySelector(".role-scene");
  const people = stage.querySelectorAll(".player");
  let current = null;

  // 每个按钮连着一幅剧照和一组姓名，JS 只切换显示状态。
  function select(button) {
    current = button;
    stage.classList.toggle("is-active", current !== null);
    people.forEach(function (person) {
      const chosen = person === current;
      // 通过 aria-controls 找到角色名和演员名，显示与否由 aria-hidden 控制。
      const bio = document.getElementById(person.getAttribute("aria-controls"));
      // 外层控制剧照淡入，内层按钮和姓名同步更新。
      person.parentElement.classList.toggle("selected", chosen);
      person.setAttribute("aria-pressed", chosen);
      bio.setAttribute("aria-hidden", !chosen);
    });
  }

  // 鼠标移入选中，移出还原。触屏再次点同一个人返回群像。
  people.forEach(function (person) {
    person.onpointerenter = function (e) { if (e.pointerType === "mouse") select(person); };
    person.onpointerleave = function (e) {
      if (e.pointerType === "mouse" && current === person) select(null);
    };
    person.onclick = function (e) {
      // 触屏上手指离开后仍显示姓名，直到再次选择或点空白。
      const touch = e.pointerType === "touch" || e.pointerType === "pen";
      select(touch && current === person ? null : person);
    };
  });

  // 点舞台空白处退出单人画面。
  stage.onclick = function (e) { if (!e.target.closest(".player")) select(null); };
})();
