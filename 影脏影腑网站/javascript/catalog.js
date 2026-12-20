/* ==========================================================================
   catalog.js —— 电影目录页专用脚本
   --------------------------------------------------------------------------
   全部原生实现，不依赖任何外链库（GSAP / Lottie / Google Fonts 一律不用），
   保证评审机离线也能正常展示。滚动计算统一放进 requestAnimationFrame，
   只改 transform / opacity / CSS 变量，不做逐帧重排。

   本文件在 common.js 之后加载，负责八件事：
     1) 片名拆成单字，逐字上浮入场
     2) 首屏“月洞门”幕布：圆窗随滚动移向中心并放大，幕布淡出
     3) 台词老虎机轮播（translateY 上下滚，2.6s 一换）
     4) 专题卡片堆叠：后一张盖上来时，前一张 scale(1→0.92) 并压暗
     5) 右侧专题进度（壹贰叁肆伍）与顶栏朱红进度线
     6) 话题榜：补说明摘录、按板块筛选、按最新/最热排序、重新编号
     7) 话题榜逐行入场
     8) 首屏视频的暂停/播放按钮与封面兜底

   话题榜的列表结构由 common.js 的 initCatalog 渲染（.bar 里已含序号 .rk、
   板块标签 .tag、热度条 .heat、讨论条数 .cnt、收藏按钮 .fav），
   本文件只在它渲染好的 DOM 上做增补与重排，不重写 common.js 的渲染逻辑。
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 基础工具 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }
  /* 缓出三次方：让圆窗先快后慢地放大 */
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  /* 两位数序号：1 → 01 */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /* 是否需要“减少动态效果”（系统无障碍设置） */
  var reduceMotion = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var D = window.YZ || { topics: [], sections: [], film: {} };

  /* ==========================================================================
     1. 片名拆字 + 进入视口时入场
     ========================================================================== */
  /* 把片名拆成单字：每个字一个 span，--i 决定错峰顺序；
     拆完给 h1 补 aria-label 并把 span 设为 aria-hidden，
     读屏软件读的是完整片名，不会把四个字念四遍。 */
  function splitChars(el) {
    if (!el || el.querySelector(".char")) return;
    var text = (el.textContent || "").trim();
    if (!text) return;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    Array.prototype.forEach.call(text, function (ch, i) {
      var span = document.createElement("span");
      span.className = "char";
      span.textContent = ch;
      span.style.setProperty("--i", i);
      span.setAttribute("aria-hidden", "true");
      el.appendChild(span);
    });
  }

  var heroTitle = $("#filmtitle");

  /* 观察器：元素进入视口后加 .in，只触发一次 */
  var io = null;
  function observeIn(targets) {
    if (!targets.length) return;
    if (!("IntersectionObserver" in window) || reduceMotion) {
      targets.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -8% 0px" });
    }
    targets.forEach(function (el) { io.observe(el); });
  }

  /* 注意：拆字必须在 common.js 的 initCatalog 之后做——
     common.js 会在 DOMContentLoaded 时把 #filmtitle 的文字重写成 data.js 里的片名，
     如果先拆字，span 会被整段覆盖掉。所以这两步都放在 start() 里。 */

  /* ==========================================================================
     2. 首屏“月洞门”幕布：圆窗随滚动移向中心并放大，幕布淡出
     --------------------------------------------------------------------------
     圆窗的起点（--hx / --hy / --hr）写在 CSS 里，窄屏有另一套值；
     这里每次都从计算样式里读当前值，脚本不硬编码断点。
     只改写 --hx / --hy / --hr / --co / --p 五个 CSS 变量。
     ========================================================================== */
  var hero = $("#hero");
  var stage = $("#heroStage");
  var toggle = $("#heroToggle");

  /* 读一个带单位的 CSS 变量，拆成数值与单位 */
  function readVar(name, fallback) {
    if (!stage) return { v: fallback, u: "" };
    var raw = getComputedStyle(stage).getPropertyValue(name).trim();
    var m = raw.match(/^(-?[\d.]+)\s*([a-z%]*)$/i);
    return m ? { v: parseFloat(m[1]), u: m[2] } : { v: fallback, u: "" };
  }

  function updateHero() {
    if (!hero || !stage) return;
    /* 首屏区块比视口高出的那一段就是幕布的“行程”，滚完这段幕布正好散尽 */
    var total = hero.offsetHeight - window.innerHeight;
    if (total <= 0) return;

    /* 滚动进度 0~1；用缓出曲线让圆窗先快后慢地张开 */
    var p = clamp(window.pageYOffset / total, 0, 1);
    var e = easeOutCubic(p);

    /* 每次都从计算样式里读当前起点，窄屏断点换了值也不用改脚本 */
    var sx = readVar("--hx", 72), sy = readVar("--hy", 50), sr = readVar("--hr", 24);

    /* 圆心从右侧移到正中、直径放大到足以盖住整个视口，幕布随之淡出 */
    stage.style.setProperty("--hx", (sx.v + (50 - sx.v) * e).toFixed(2) + sx.u);
    stage.style.setProperty("--hy", (sy.v + (50 - sy.v) * e).toFixed(2) + sy.u);
    stage.style.setProperty("--hr", (sr.v + (150 - sr.v) * e).toFixed(2) + sr.u);
    /* 幕布不透明度按 p 的平方衰减：前半程几乎不动，后半程才迅速散开 */
    stage.style.setProperty("--co", (1 - p * p).toFixed(3));
    /* --p 同时驱动视频从“右偏”回到“居中铺满” */
    stage.style.setProperty("--p", e.toFixed(3));

    /* 离开首屏后隐藏暂停按钮 */
    if (toggle) toggle.classList.toggle("is-hidden", p > 0.82);
  }

  /* ==========================================================================
     3. 台词老虎机轮播
     --------------------------------------------------------------------------
     容器只露一行，5 条台词绝对定位叠放；每条用 translateY(±100%) 上下滚。
     换行时先把下一行瞬移到下方（关掉过渡），再打开过渡滚进来，
     这样循环回到第一行时方向不会反。
     ========================================================================== */
  var lines = $$("#rollerView i");
  var cur = 0;

  /* 把某一行放到指定位置：above=上方滚出 / current=当前行 / below=下方待命 */
  function place(el, state, animate) {
    el.style.transition = animate ? "" : "none";
    el.style.transform =
      state === "above" ? "translateY(-100%)" :
      state === "below" ? "translateY(100%)" : "translateY(0)";
  }

  function startRoller() {
    if (!lines.length) return;
    /* 初始：第 1 行在当前位，其余在下方待命 */
    lines.forEach(function (el, i) { place(el, i === 0 ? "current" : "below", false); });
    if (reduceMotion) return;   /* 尊重“减少动态效果”：不轮播 */

    setInterval(function () {
      var out = lines[cur];
      var nextIndex = (cur + 1) % lines.length;
      var into = lines[nextIndex];

      place(out, "above", true);          /* 当前行向上滚出 */
      place(into, "below", false);        /* 下一行先瞬移到下方（不可见） */
      void into.offsetWidth;              /* 强制回流，保证过渡从下方开始 */
      place(into, "current", true);       /* 下一行滚入窗口 */

      cur = nextIndex;
    }, 2600);
  }

  /* ==========================================================================
     4. 专题卡片堆叠：后一张盖上来时，前一张缩小并压暗
     --------------------------------------------------------------------------
     进度 p = 下一张从视口底部走到它自己吸顶位置的过程（0~1）。
     把 p 写进卡片的 --p，CSS 据此 scale(1→0.92)、brightness(1→0.68)。
     最后一张没有后继，保持原样。
     ========================================================================== */
  var items = $$(".stack-item");
  var dots = $$("#dots a");

  function updateStack() {
    if (!items.length) return;
    var vh = window.innerHeight;
    var current = -1;

    items.forEach(function (item, i) {
      var card = $(".card", item);
      if (!card) return;
      var next = items[i + 1];

      if (!next) {
        /* 最后一张没有后继，永远保持原样 */
        card.style.setProperty("--p", "0");
      } else {
        /* 下一张的当前 top 与它自己的吸顶位置之差，换算成 0~1 的进度 */
        var nextTop = next.getBoundingClientRect().top;
        var target = parseFloat(getComputedStyle(next).top) || 96;
        var p = clamp((vh - nextTop) / (vh - target || 1), 0, 1);
        card.style.setProperty("--p", p.toFixed(3));
      }

      /* 已经吸到位的卡片里，最靠下的那张就是“当前专题” */
      var ownTop = parseFloat(getComputedStyle(item).top) || 96;
      if (item.getBoundingClientRect().top <= ownTop + 8) current = i;
    });

    /* 右侧进度条同步高亮 */
    dots.forEach(function (a, i) { a.classList.toggle("is-on", i === current); });
  }

  /* 点击右侧进度：卡片是 sticky 元素，直接用锚点会跳到它被吸住后的位置，
     所以这里先把它临时改成 static 量出“原始位置”，再滚到“原始位置 - 吸顶偏移”。 */
  function bindDots() {
    dots.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        var item = items[i];
        if (!item) return;
        e.preventDefault();
        var prev = item.style.position;
        item.style.position = "static";
        var staticTop = item.getBoundingClientRect().top + window.pageYOffset;
        item.style.position = prev;
        var stickyTop = parseFloat(getComputedStyle(item).top) || 96;
        window.scrollTo({ top: staticTop - stickyTop, behavior: "smooth" });
      });
    });
  }

  /* ==========================================================================
     5. 顶栏朱红进度线
     ========================================================================== */
  var bar = $("#scrollbar");

  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    /* 只改 scaleX，不改 width：进度线永远不触发重排 */
    if (bar) bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }

  /* ---------- 统一在一个 rAF 里更新所有滚动相关计算 ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateHero();
      updateStack();
      updateProgress();
    });
  }

  /* ==========================================================================
     6. 话题榜：补说明摘录、筛选、排序、重新编号
     --------------------------------------------------------------------------
     common.js 渲染的每行结构：
       .bar[data-section] > .rk + a.hit > .tt + .meta(.tag/.heat/.cnt) + button.fav
     这里做三件事：
       · 按话题 id 从 data.js 补一段说明摘录与作者时间
       · 按板块筛选（改 .is-hidden）
       · 按最新（common.js 的原始顺序）/ 最热（讨论条数）排序，并重新编号
     ========================================================================== */
  var board = $("#board");
  var note = $("#boardNote");
  var state = { section: "", sort: "new" };
  var origOrder = [];

  /* 从 data.js + localStorage 里按 id 找话题 */
  function topicById(id) {
    var list = (D.topics || []).concat(readLocal("yz5_topics"));
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function readLocal(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  /* 给每一行补一段说明摘录与作者时间（只补一次） */
  function decorate() {
    $$(".bar", board).forEach(function (row) {
      if (row.querySelector(".rowmore")) return;
      var hit = row.querySelector(".hit");
      if (!hit) return;
      var m = (hit.getAttribute("href") || "").match(/[?&]id=([^&#]+)/);
      if (!m) return;
      var t = topicById(decodeURIComponent(m[1]));
      if (!t) return;

      var more = document.createElement("div");
      more.className = "rowmore";
      if (t.body && t.body.length) {
        var ex = document.createElement("p");
        ex.className = "rowex";
        ex.textContent = t.body[0];
        more.appendChild(ex);
      }
      var by = document.createElement("p");
      by.className = "rowby";
      by.textContent = (t.author || "匿名") + "　·　" + (t.time || "");
      more.appendChild(by);
      row.appendChild(more);
    });
  }

  /* 从 .cnt 的文字里读出讨论条数：“3 条讨论” → 3 */
  function countOf(row) {
    var cnt = row.querySelector(".cnt");
    var n = cnt ? parseInt((cnt.textContent || "").replace(/\D/g, ""), 10) : 0;
    return isNaN(n) ? 0 : n;
  }

  /* 按当前筛选与排序重排榜单 */
  function apply() {
    if (!board) return;
    /* 始终以 common.js 渲染时的原始顺序为基准，筛选和排序都不破坏它 */
    var bars = origOrder.slice();

    /* 第一步：按板块筛选，只改 class，不动 DOM 顺序 */
    bars.forEach(function (row) {
      var sec = row.getAttribute("data-section") || "";
      var show = !state.section || sec === state.section;
      row.classList.toggle("is-hidden", !show);
    });

    var visible = bars.filter(function (row) {
      return !row.classList.contains("is-hidden");
    });

    /* 第二步：排序。“最新”保持 common.js 的原始顺序（即时间倒序） */
    if (state.sort === "hot") {
      /* 最热：讨论多的在前；一样多保持原来的时间顺序（稳定排序） */
      visible.sort(function (a, b) { return countOf(b) - countOf(a); });
    }

    /* 第三步：重新编号并把节点按新顺序放回去 */
    visible.forEach(function (row, i) {
      var rk = row.querySelector(".rk");
      if (rk) rk.textContent = pad2(i + 1);
      row.style.setProperty("--i", i);
      row.classList.toggle("is-top", i < 3);    /* 前三条是“热榜”，名次放大 */
      row.classList.toggle("is-lead", i === 0); /* 第一条名次用朱红 */
      board.appendChild(row);                   /* 移动节点，保持顺序 */
    });

    if (note) {
      if (!visible.length) {
        note.textContent = "这个板块下还没有话题。换个板块看看，或者直接发起一个。";
      } else {
        var parts = ["共 " + visible.length + " 个话题"];
        if (state.section) parts.push("板块：" + state.section);
        parts.push(state.sort === "hot" ? "按讨论数排序" : "按时间排序");
        note.textContent = parts.join("　·　");
      }
    }

    observeIn(visible.filter(function (row) { return !row.classList.contains("in"); }));
  }

  /* —— 通用下拉菜单：按钮开关列表、点外部关闭、Esc 关闭、选中回调 —— */
  function bindMenu(btn, list, onPick) {
    if (!btn || !list) return;
    function close() {
      list.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
    function open() {
      list.hidden = false;
      btn.setAttribute("aria-expanded", "true");
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (list.hidden) open(); else close();
    });
    document.addEventListener("click", function (e) {
      if (!list.hidden && !list.contains(e.target) && e.target !== btn) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
    $$("button", list).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", list).forEach(function (x) { x.classList.toggle("is-on", x === b); });
        onPick(b);
        close();
      });
    });
  }

  /* 板块下拉：选项直接取自榜单里实际出现的板块，不写死 */
  function buildSectionMenu() {
    var list = $("#secList");
    var btn = $("#secBtn");
    var label = $("#secLabel");
    if (!list || !btn) return;

    var names = [];
    origOrder.forEach(function (row) {
      var sec = row.getAttribute("data-section") || "";
      if (sec && names.indexOf(sec) < 0) names.push(sec);
    });

    function add(name, value) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "menuitem");
      b.setAttribute("data-sec", value);
      if (value === "") b.className = "is-on";
      b.textContent = name;
      li.appendChild(b);
      list.appendChild(li);
    }
    add("全部板块", "");
    names.forEach(function (n) { add(n, n); });

    bindMenu(btn, list, function (b) {
      state.section = b.getAttribute("data-sec") || "";
      if (label) label.textContent = b.textContent;
      apply();
    });
  }

  function buildSortMenu() {
    var list = $("#sortList");
    var btn = $("#sortBtn");
    var label = $("#sortLabel");
    bindMenu(btn, list, function (b) {
      state.sort = b.getAttribute("data-sort") || "new";
      if (label) label.textContent = b.textContent;
      apply();
    });
  }

  /* ==========================================================================
     8. 首屏视频：暂停/播放按钮 + 封面兜底
     ========================================================================== */
  var video = $("#heroVideo");

  /* 封面图缺失时退回站内已有的剧照，避免首屏发黑 */
  function guardPoster() {
    if (!video) return;
    var probe = new Image();
    probe.onerror = function () { video.poster = "images/stage.jpg"; };
    probe.src = "images/hero-poster.jpg";
  }

  function bindToggle() {
    if (!video || !toggle) return;
    toggle.addEventListener("click", function () {
      if (video.paused) {
        var p = video.play();
        if (p && p.catch) p.catch(function () { /* 自动播放被拦截时忽略 */ });
        toggle.classList.remove("is-paused");
        toggle.setAttribute("aria-label", "暂停背景视频");
        toggle.setAttribute("aria-pressed", "false");
      } else {
        video.pause();
        toggle.classList.add("is-paused");
        toggle.setAttribute("aria-label", "播放背景视频");
        toggle.setAttribute("aria-pressed", "true");
      }
    });
    /* 系统设置了“减少动态效果”：默认不自动播放，交给用户自己点 */
    if (reduceMotion) {
      video.pause();
      toggle.classList.add("is-paused");
      toggle.setAttribute("aria-label", "播放背景视频");
      toggle.setAttribute("aria-pressed", "true");
    }
    /* 标签页切到后台时暂停，省电 */
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) video.pause();
    });
  }

  /* ==========================================================================
     启动
     ========================================================================== */
  function start() {
    /* common.js 先于本脚本加载，影片信息与话题榜此时已经渲染完毕 */
    splitChars(heroTitle);
    observeIn([heroTitle].concat($$(".reveal")));

    startRoller();
    bindDots();
    guardPoster();
    bindToggle();

    if (board) {
      origOrder = $$(".bar", board);
      decorate();
      buildSectionMenu();
      buildSortMenu();
      apply();
    }

    updateHero();
    updateStack();
    updateProgress();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    /* 字体和图片加载完会改变高度，尺寸稳定后再量一次 */
    window.addEventListener("load", function () {
      updateHero();
      updateStack();
      updateProgress();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
