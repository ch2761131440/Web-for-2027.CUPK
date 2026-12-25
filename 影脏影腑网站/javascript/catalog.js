/* ==========================================================================
   catalog.js —— 目录页交互
   负责首屏显影、专题堆叠、文章条目、目录弹层、滚动进度和背景视频。
   视觉位置由 CSS 控制，这里只随滚动写 CSS 变量与少量样式。
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 查询与定位工具 ---------- */
  // 三个小工具：单节点查询、节点数组、把数值夹在区间内。
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clamp = (v, min, max) => (v < min ? min : (v > max ? max : v));

  /* ---------- 首屏 ---------- */
  // 等 common.js 填好片名后再拆成单字，让每个字按 --i 依次入场。
  // 已经拆过（已有 span）就跳过，避免重复执行把文字打散。
  function splitTitle() {
    const h1 = $("#filmtitle");
    if (!h1) return;
    const text = (h1.textContent || "").trim();
    if (!text || h1.querySelector("span")) return;
    h1.textContent = "";
    Array.from(text).forEach((ch, i) => {
      const span = document.createElement("span");
      span.textContent = ch;
      span.style.setProperty("--i", i);
      h1.appendChild(span);
    });
  }

  // 读取镜头开口的起点/终点，供滚动过程换算位置与半径。
  // 这里缓存所有首屏节点，避免滚动回调里反复查询 DOM。
  const hero = $("#hero");
  const stage = $("#heroStage");
  const curtain = $("#heroCurtain");
  const veil = $(".hero-veil");
  const poster = $("#heroPoster");
  const hold = $(".hero-hold");
  const filmTitle = $("#filmtitle");
  const brand = $(".catalog-brand__identity");
  const copy = $(".hero-left");
  const windowPic = $(".hero-aperture");
  const video = $("#heroVideo");
  const origin = {};

  // 开窗动画把 --hx / --hy / --hr（百分比）换算成像素；
  // 舞台宽高变化后要重测一次，范围取“首屏总高减舞台和尾部占位”，
  // titleBottom 用来判断竖排片名是否已完全滚出视口，从而切换顶栏片名。
  // 窗口从右侧小孔开始，滚到末尾时封盖整个首屏；按对角线计算最终半径。
  // range 是去掉舞台和尾部留白后真正用于动画的滚动距离。
  function measure() {
    const style = getComputedStyle(stage);
    origin.x = parseFloat(style.getPropertyValue("--hx"));
    origin.y = parseFloat(style.getPropertyValue("--hy"));
    const shortSide = Math.min(stage.clientWidth, stage.clientHeight);
    origin.radius = parseFloat(style.getPropertyValue("--hr")) * shortSide / 100;
    origin.end = Math.hypot(stage.clientWidth, stage.clientHeight) / 2 + shortSide * 0.08;
    origin.range = Math.max(1, hero.offsetHeight - stage.clientHeight - hold.offsetHeight);
    origin.titleBottom = filmTitle.getBoundingClientRect().bottom + window.scrollY;
    origin.last = -1;
  }

  // 滚动驱动首屏：片名淡出、镜头放大、底图变亮并切换品牌字。
  // 进度 p 相同的帧直接返回；其余属性都按 p 线性或平滑插值。
  function updateHero() {
    const scroll = window.scrollY;
    const p = clamp(scroll / origin.range, 0, 1);
    brand.classList.toggle("is-film", scroll >= origin.titleBottom);
    if (p === origin.last) return;
    origin.last = p;
    curtain.style.opacity = clamp((1 - p) / 0.28, 0, 1);
    // 素材宽 900、开口半径约 300，所以缩放倍率按半径 / 300 计算。
    const x = origin.x + (50 - origin.x) * p;
    const y = origin.y + (50 - origin.y) * p;
    const radius = origin.radius + (origin.end - origin.radius) * p;
    windowPic.style.transform = "translate(" + x + "vw," + y + "vh) translate(-50%,-50%) scale(" + radius / 300 + ")";
    // 片名先停一下再平滑淡出；同步 inert，避免透明后仍被键盘点到。
    const fade = clamp((p - 0.10) / 0.65, 0, 1);
    const opacity = 1 - fade * fade * (3 - 2 * fade);
    copy.style.opacity = opacity;
    copy.inert = opacity <= 0.01;
    poster.style.setProperty("--po", clamp(1 - p / 0.35, 0, 1));
    poster.style.setProperty("--ps", 1 + 0.1 * p);
    veil.style.opacity = 1 - p;
    video.style.filter = "brightness(" + (0.92 + 0.14 * p).toFixed(3) + ") saturate(1.04)";
  }

  // 舞台一旦滚出视口就暂停视频，重新进入且标签页可见再 play；
  // play() 可能被浏览器策略拒绝，用 catch 静默处理，不影响页面其它动画。
  // 首屏离开视口或标签页隐藏时暂停视频，回来再继续播放。
  // IntersectionObserver 看舞台可见性，visibilitychange 看标签页切换。
  function observeVideo() {
    let visible = true;
    const sync = () => {
      if (!visible || document.hidden) video.pause();
      else if (video.paused) video.play().catch(() => {});
    };
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    }).observe(stage);
    document.addEventListener("visibilitychange", sync);
  }

  /* ---------- 专题卡片堆叠 ---------- */
  const items = $$(".stack-item");
  let tops = [];

  // 把每张卡的真实高度和吸顶偏移写进数组，供下一张逼近时计算缩小比例。
  // --card-h 同时被 CSS 的 sticky top 用来避免卡片占满整屏。
  function measureStack() {
    const heights = items.map(li => li.offsetHeight);
    items.forEach((li, i) => li.style.setProperty("--card-h", heights[i] + "px"));
    tops = items.map(li => parseFloat(window.getComputedStyle(li).top) || 0);
  }
  // 以“下一张卡逼近当前卡吸顶位置”的进度作为 --p：
// 距离越小 p 越接近 1，CSS 据此把当前卡缩小 6% 并压暗 34%。
  // 每帧根据下一张卡离吸顶位置的距离算 --p，写回前一张卡。
  // 最后一张永远不缩小，保持 --p 为 0。
  function updateStack() {
    if (!items.length) return;
    const vh = window.innerHeight;
    const positions = items.map(li => li.getBoundingClientRect().top);
    for (let i = 0; i < items.length - 1; i++) {
      const target = tops[i + 1] || 0;           // 下一张卡的吸顶位置
      const dist = positions[i + 1] - target;    // 还差多少才到位
      const travel = Math.max(1, vh - target);   // 从视口底到吸顶的完整行程
      const p = clamp(1 - dist / travel, 0, 1);
      items[i].style.setProperty("--p", p.toFixed(3));
    }
    items[items.length - 1].style.setProperty("--p", "0");
  }

  /* ---------- 专题卡里的文章列表 ---------- */
  // 只展示已发布且标题、地址齐全的文章，按发布时间从新到旧排列。
  // 每个专题卡按 data-section-id 过滤文章，没有内容时补一条“暂未收录”。
  function renderCardArticles() {
    const articles = (window.YZ.articles || [])
      .filter(a => a && a.id && a.title && a.title.trim() && a.url && a.url.trim() && a.publishedAt)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    $$(".card[data-section-id]").forEach(card => {
      const entries = articles.filter(article => article.sectionId === card.dataset.sectionId);
      const list = $(".card-articles", card);
      list.replaceChildren();
      if (!entries.length) {
        const empty = document.createElement("li");
        empty.className = "no-articles";
        empty.textContent = "暂未收录";
        list.appendChild(empty);
        return;
      }
      entries.forEach(article => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = article.url;
        const title = document.createElement("span");
        title.textContent = article.title;
        link.appendChild(title);
        item.appendChild(link);
        list.appendChild(item);
      });
    });
  }

  // 目录页榜单由 common.js 渲染完成后再逐行错峰入场。
  // 先加 is-armed 把行藏起来，再逐行加 in 并写 --d 延迟。
  function initBoard() {
    const board = $("#board");
    if (!board) return;
    board.classList.add("is-armed");
    $$(".bar", board).forEach((bar, i) => {
      bar.style.setProperty("--d", (i * 70) + "ms");
      bar.classList.add("in");
    });
  }

  /* ---------- 滚动进度与出现动画 ---------- */
  // 顶部红线只写 --scroll，避免对整页重新计算样式。
  // 滚动高度可能为 0（内容不足一屏），这里兜底为 0。
  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    $("#scrollbar").style.setProperty("--scroll", p.toFixed(4));
  }
  // 元素进入视口后加 .in 播一次入场动画，随后取消观察。
  // 浏览器不支持 IntersectionObserver 时直接全部显示，保证内容可见。
  function initReveal() {
    const els = $$(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- 滚动调度与启动 ---------- */
  // 滚动事件只负责登记一帧；多个 scroll / resize 回调合并到同一次 rAF，
// 在帧内统一更新首屏开窗、卡片堆叠和阅读进度，避免重复读写布局属性。
  // 滚动、缩放和尺寸变化都只排一个 rAF 任务，合并成每帧一次更新。
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      updateHero();
      updateStack();
      updateProgress();
    });
  }

  // 启动顺序：品牌字与拆字 → 视频观察 → 等字体加载后测量 → 文章与榜单 → 监听。
  // ResizeObserver 监听每张专题卡，高度变化时重算 --card-h 和堆叠进度。
  function start() {
    $(".catalog-brand__title").textContent = filmTitle.textContent;
    splitTitle();
    observeVideo();
    document.fonts.ready.then(() => {
      measure();
      onScroll();
    });
    renderCardArticles();
    initBoard();
    initReveal();

    measure();
    measureStack();
    // 卡片高度变化（字体、图片或窗口变化）时重新测量并刷新滚动状态。
    const stackObserver = new ResizeObserver(() => {
      measureStack();
      onScroll();
    });
    items.forEach(item => stackObserver.observe(item));
    updateHero();
    updateStack();
    updateProgress();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      measure();
      measureStack();
      onScroll();
    });
  }

  // 脚本在 body 末尾加载，通常已解析完；若仍处于 loading 则等 DOMContentLoaded。
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

/* ==========================================================================
   目录弹层（原生 dialog）
   根据专题卡标题生成目录导航，滚动时标记当前所在卡片。
   ========================================================================== */
(function () {
  const panel = document.querySelector("#contents");
  const trigger = document.querySelector(".topbar button.contents-key");
  const cards = [...document.querySelectorAll(".stack-item")];
  const list = panel.querySelector(".contents-list");

  // 每张专题卡在目录里生成同名的跳转链接，目标取卡片上的“进入专题”。
  cards.forEach(card => {
    const title = card.querySelector(".card-name");
    const link = document.createElement("a");
    link.href = card.querySelector(".section-link").href;
    link.textContent = title.textContent;
    list.append(link);
  });

  // 目录弹层每次打开前先定位当前章节：首屏/专题区/榜区三个区段，
// 专题区内再按“哪张卡已贴住自己的吸顶线”找最后一张；
// 用 aria-current="location" 标记，CSS 据此给当前项加朱红下划线。
  // 通过比较卡片 top 与它自己的吸顶值判断是否已停靠。
  function markCurrent() {
    let current = panel.querySelector('a[href="#hero"]');
    if (document.getElementById("columns").getBoundingClientRect().top <= 72) {
      current = panel.querySelector('a[href="#columns"]');
      cards.forEach((card, i) => {
        const top = parseFloat(getComputedStyle(card).top);
        if (card.getBoundingClientRect().top <= top + 8) current = list.children[i];
      });
    }
    if (document.getElementById("boardSec").getBoundingClientRect().top <= 72) current = null;
    const previous = panel.querySelector("[aria-current]");
    if (previous) previous.removeAttribute("aria-current");
    if (current) current.setAttribute("aria-current", "location");
  }

  trigger.onclick = () => {
    markCurrent();
    trigger.setAttribute("aria-expanded", "true");
    panel.showModal();
  };
  window.addEventListener("pagehide", () => { if (panel.open) panel.close(); });
  panel.onclose = () => trigger.setAttribute("aria-expanded", "false");
  panel.querySelector("button").onclick = () => panel.close();
  // 遮罩点击判断用坐标而非 event.target，因为原生 dialog 的 ::backdrop
// 在 DOM 里仍表现为点击 dialog 本身，只能靠点击位置区分面板内外。
  panel.onclick = e => {
    if (e.clientX > panel.getBoundingClientRect().right) panel.close();
  };

  // 站内锚点平滑滚动并转移焦点；专题链接保持普通跳转。
  // 先把焦点挪到目标并设 tabIndex=-1，键盘用户不会留在已关闭的抽屉里。
  panel.querySelectorAll('a[href^="#"]').forEach(link => {
    link.onclick = event => {
      event.preventDefault();
      panel.close();
      const target = document.querySelector(link.hash);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
    };
  });
})();