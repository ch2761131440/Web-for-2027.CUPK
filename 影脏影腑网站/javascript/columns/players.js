/* 同一张图片从静态群像切换到整幅剧照，不改变人物的位置。 */
(() => {
  "use strict";
  const stage = document.querySelector(".role-scene");
  if (!stage) return;
  const group = stage.querySelector(".players");
  const people = Array.from(group.querySelectorAll(".player"));
  let current = null;

  function select(button) {
    if (current === button) return;
    current = button;
    stage.classList.toggle("is-active", !!current);
    people.forEach(person => {
      const active = current === person;
      person.setAttribute("aria-pressed", String(active));
      person.closest(".figure").classList.toggle("selected", active);
      const bio = document.getElementById(person.getAttribute("aria-controls"));
      bio.setAttribute("aria-hidden", String(!active));
    });
  }

  people.forEach(person => {
    person.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse") select(person);
    });
    person.addEventListener("pointerleave", e => {
      if (e.pointerType === "mouse" && current === person) select(null);
    });
    person.addEventListener("focus", () => {
      if (person.matches(":focus-visible")) select(person);
    });
    person.addEventListener("click", e => {
      const toggle = e.pointerType === "touch" || e.pointerType === "pen";
      select(toggle && current === person ? null : person);
    });
  });
  group.addEventListener("focusout", e => {
    if (!group.contains(e.relatedTarget)) select(null);
  });
  stage.addEventListener("click", e => { if (!e.target.closest(".player")) select(null); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") select(null); });
})();
