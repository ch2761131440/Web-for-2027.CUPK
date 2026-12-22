/* 章节序号仅由按钮顺序决定，画面上只显示标题、剧照与梗概。 */
(() => {
  "use strict";
  const stage = document.querySelector(".chapter-scene");
  if (!stage) return;
  const list = stage.querySelector(".chapter-list");
  const buttons = Array.from(list.querySelectorAll(".chapter"));
  const panels = buttons.map(button => document.getElementById(button.getAttribute("aria-controls")));
  let current = -1;

  function align() {
    if (current < 0) return;
    const frame = stage.getBoundingClientRect();
    const row = buttons[current].getBoundingClientRect();
    const origin = (row.top - frame.top + row.height / 2) / frame.height;
    panels[current].style.setProperty("--origin", (origin * 100) + "%");
  }

  function select(index) {
    if (index === current) return;
    current = index;
    stage.classList.toggle("is-active", index >= 0);
    buttons.forEach((button, i) => {
      const chosen = index === i;
      const adjacent = index >= 0 && Math.abs(index - i) === 1;
      button.setAttribute("aria-pressed", String(chosen));
      button.classList.toggle("neighbor", adjacent);
      panels[i].setAttribute("aria-hidden", String(!chosen));
    });
    align();
  }

  buttons.forEach((button, i) => {
    button.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse") select(i);
    });
    button.addEventListener("focus", () => {
      if (button.matches(":focus-visible")) select(i);
    });
    button.addEventListener("click", e => {
      const tap = e.pointerType === "touch" || e.pointerType === "pen";
      select(tap && current === i ? -1 : i);
    });
    button.addEventListener("keydown", e => {
      const next = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: buttons.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const target = (next + buttons.length) % buttons.length;
      buttons[target].focus();
      select(target);
    });
  });
  list.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") select(-1); });
  list.addEventListener("focusout", e => { if (!list.contains(e.relatedTarget)) select(-1); });
  stage.addEventListener("click", e => { if (!list.contains(e.target)) select(-1); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") select(-1); });
  new ResizeObserver(align).observe(stage);
})();
