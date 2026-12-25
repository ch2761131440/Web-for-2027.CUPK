/* ==========================================================================
   soundtrack.js —— 全站背景音乐
   多页共用同一首背景乐：播放进度和暂停状态记在 sessionStorage，
   离开页面时淡出，进入个人中心或首页时避免声音突然中断。
   ========================================================================== */
(function () {
  "use strict";

  // 页面自带音频节点就直接用；成员页等没有的页面在这里补齐节点与按钮。
  let audio = document.getElementById("backgroundMusic");
  let button = document.getElementById("musicToggle");
  const sample = document.getElementById("recordSample");

  // 没有音频标记的页面（例如成员页）由脚本补一个音频节点和圆形按钮。
  // 新建的按钮插到顶栏导航最前面，样式由 tour.css 的 .site-music 接住。
  if (!audio) {
    audio = document.createElement("audio");
    audio.id = "backgroundMusic";
    audio.loop = true;
    document.body.appendChild(audio);
    button = document.createElement("button");
    button.id = "musicToggle";
    button.className = "site-music";
    button.type = "button";
    button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 18V5l11-2v13M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 16a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0"/><path d="M9 5v14M15 5v14" stroke-width="4"/></svg>';
  }
  document.querySelector(".topbar .topnav").prepend(button);
  const status = document.getElementById("musicStatus");

  // 图标由 CSS 根据 is-playing 在音符与暂停条之间切换，
// 标题与 aria-label 也一起改，鼠标悬停和读屏都能得到当前状态。
  // 按钮状态同时控制 class、提示文字和无障碍标签。
  // 所有状态变化都从这里走，避免图标和实际播放状态不同步。
  function sync() {
    button.classList.toggle("is-playing", !audio.paused);
    button.title = audio.paused ? "播放背景音乐" : "暂停背景音乐";
    button.setAttribute("aria-label", button.title);
  }
  // 播放前先暂停专栏唱片机里的试听音轨，避免两路声音叠在一起。
  // play() 被浏览器拦截时按错误类型改按钮提示，不抛未处理异常。
  function play() {
    if (sample && !sample.paused) sample.pause();
    audio.play().then(() => {
      if (status) status.textContent = "";
    }).catch(e => {
      sync();
      if (e.name === "AbortError") return;
      button.title = e.name === "NotAllowedError" ? "点击播放背景音乐" : "背景音乐暂时无法播放";
      if (status) status.textContent = button.title;
    });
  }
  // 记住当前播放位置与用户是否主动暂停，供下一页 pageshow 恢复。
  // 无痕模式禁用 sessionStorage 时静默跳过，当前页仍可控制。
  function remember(paused) {
    try {
      sessionStorage.setItem("yzMusicTime", audio.currentTime);
      sessionStorage.setItem("yzMusicPaused", paused ? "yes" : "no");
    } catch (e) { /* 禁用存储时仍能在当前页控制播放 */ }
  }
  // 播放与暂停事件都会触发 sync，用属性赋值保持只有一个监听器。
  audio.onplay = audio.onpause = sync;

  // 用户手动点音乐键：暂停时先记“未暂停”再播放，播放中则暂停并记状态。
  let resumeAfterSample = false;
  button.onclick = () => {
    resumeAfterSample = false;
    if (audio.paused) {
      remember(false);
      play();
    } else {
      audio.pause();
      remember(true);
    }
  };

  // 唱片机试听开始时让出播放权；试听自然结束或加载失败后再恢复背景乐。
  // resumeAfterSample 防止试听结束覆盖用户手动暂停的选择。
  let fade = null;
  if (sample) {
    sample.addEventListener("play", () => {
      if (sample.paused || audio.paused) return;
      resumeAfterSample = true;
      audio.pause();
    });
    const restore = () => {
      if (!resumeAfterSample || fade) return;
      resumeAfterSample = false;
      play();
    };
    sample.addEventListener("ended", restore);
    sample.addEventListener("error", restore);
  }

  // 只拦截当前标签页里进入个人中心或返回首页的普通链接：先淡出 360ms 再跳转。
  // 修复键、新标签页打开和带 download 的链接不做拦截。
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || link.target || link.hasAttribute("download")) return;
    const path = new URL(link.href).pathname;
    if (!path.includes("/pages/account/") && !path.endsWith("/index.html")) return;
    const sound = sample && !sample.paused ? sample : audio;
    if (sound.paused) return;
    event.preventDefault();
    if (fade) return;
    // 淡出用 20ms 定时器逐步乘音量系数，结束时还原音量再跳转。
    const volume = sound.volume;
    const start = performance.now();
    fade = setInterval(() => {
      const remaining = Math.max(0, 1 - (performance.now() - start) / 360);
      sound.volume = volume * remaining;
      if (!remaining) {
        clearInterval(fade);
        fade = null;
        sound.pause();
        sound.volume = volume;
        location.href = link.href;
      }
    }, 20);
  });

  // 音频地址优先读 data-src，方便不同目录下共用同一个脚本。
  audio.src = audio.dataset.src || "music/catalog-background.mp3";
  sync();
  // 从缓存恢复页面时按记录的时间点续播；用户主动暂停过的保持暂停。
  // 恢复动作放在 pageshow 里，刷新或 bfcache 返回都会经过这里。
  window.addEventListener("pageshow", () => {
    let paused = false;
    try {
      audio.currentTime = Number(sessionStorage.getItem("yzMusicTime")) || 0;
      paused = sessionStorage.getItem("yzMusicPaused") === "yes";
    } catch (e) {}
    if (!paused) play();
    sync();
  });
  // 离页前保存播放位置并暂停所有音轨；返回后由 pageshow 恢复。
  // pagehide 比 beforeunload 更兼容移动端返回缓存。
  window.addEventListener("pagehide", () => {
    resumeAfterSample = false;
    try { sessionStorage.setItem("yzMusicTime", audio.currentTime); } catch (e) {}
    audio.pause();
    if (sample) sample.pause();
  });
})();