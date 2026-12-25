/* ==========================================================================
   home.js —— 首页搜索
   从 data.js 的影片清单匹配片名（支持别名、忽略空格与大小写），
   命中后播放快门动画并进入对应影片目录。
   ========================================================================== */
(function () {
  "use strict";

  // 缓存表单、输入框与提示节点，submitting 防止快门动画期间重复提交。
  const form = document.getElementById("filmSearch");
  const input = document.getElementById("filmQuery");
  const message = document.getElementById("searchMsg");
  let submitting = false;

  // 去掉所有空白再转小写，片名中间多打空格也能匹配。
  const normalize = value => value.replace(/\s+/g, "").toLowerCase();

  // 遍历每部影片的正式名和别名；多个命中时优先更长的名称。
  // 用“查询串包含片名”做模糊匹配，因此输入“霸王别姬1993”也能命中。
  function findFilm(query) {
    const films = window.YZ.films;
    let match = null;
    let longest = 0;
    films.forEach(film => {
      [film.title].concat(film.aliases || []).forEach(raw => {
        const name = normalize(raw);
        if (name.length > longest && query.includes(name)) {
          match = film;
          longest = name.length;
        }
      });
    });
    return match;
  }

  // 快门闪光结束后跳转；动画事件没触发时由 600ms 定时器兜底。
  // 跳转前把时间戳写进 sessionStorage，目录页据此决定是否接白场。
  function openCatalog(path) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      location.href = path;
      return;
    }
    const flash = document.querySelector(".cut-flash");
    const timer = setTimeout(finish, 600);
    flash.onanimationend = finish;
    document.body.classList.add("cut");
    function finish() {
      clearTimeout(timer);
      flash.onanimationend = null;
      try { sessionStorage.setItem("yz:cameraCut", Date.now()); } catch (e) {}
      location.href = path;
    }
  }

  // 浏览器后退恢复页面时，把快门状态复位，允许再次搜索。
  // 监听 pageshow 而不是 load，是因为 bfcache 恢复不会重新执行脚本。
  window.addEventListener("pageshow", () => {
    submitting = false;
    document.body.classList.remove("cut");
  });

  // 回车和相机按钮都提交表单；提交期间锁住重复触发。
  // 未命中时只改提示文字并聚焦输入框，不播放快门动画。
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (submitting) return;
    const query = normalize(input.value);
    const film = query ? findFilm(query) : null;
    if (!film) {
      message.textContent = query ? "暂未收录这部影片。" : "请输入片名。";
      input.focus();
      return;
    }
    message.textContent = "";
    submitting = true;
    openCatalog(film.catalogPath);
  });

  // 用户重新输入时立即清掉上一次的未收录提示。
  input.addEventListener("input", () => {
    message.textContent = "";
  });
})();