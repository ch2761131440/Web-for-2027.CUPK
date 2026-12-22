/* 影片目录是单独的页面。这里保留链接的原生跳转与浏览器返回行为。 */
(() => {
  "use strict";
  const key = document.getElementById("openContents");
  const panel = document.getElementById("contents");
  if (!key || !panel) return;
  key.addEventListener("click", () => {
    if (!panel.showModal) {
      location.href = document.querySelector(".column-title a").href;
      return;
    }
    panel.showModal();
    key.setAttribute("aria-expanded", "true");
  });
  panel.addEventListener("close", () => key.setAttribute("aria-expanded", "false"));
  panel.querySelector("button").addEventListener("click", () => panel.close());
  panel.addEventListener("click", e => {
    if (e.target.closest("a") || e.clientX > panel.getBoundingClientRect().right) panel.close();
  });
  // 让浏览器处理对话框的 Esc，避免同时关闭已选中的章节或剧照。
  panel.addEventListener("keydown", e => {
    if (e.key === "Escape") e.stopPropagation();
  });
})();
