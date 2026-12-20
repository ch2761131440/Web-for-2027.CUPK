/* ==========================================================================
   catalog.js —— 电影目录页专用脚本
   --------------------------------------------------------------------------
   全部原生实现，不依赖任何外链库（GSAP / Lottie / Google Fonts 一律不用），
   保证评审机离线也能正常展示。滚动计算统一放进 requestAnimationFrame，
   只改 transform / opacity / CSS 变量，不做逐帧重排。

   本文件在 common.js 之后加载，负责七件事：
     1) 片名拆成单字，逐字上浮入场
     2) 首屏“月洞门”幕布：圆窗随滚动匀速移向中心并放大，幕布最后淡出
     3) 台词老虎机轮播（translateY 上下滚，2.6s 一换）
     4) 专题卡片堆叠：后一张接近时，前一张缩小并压暗
     5) 话题榜：补摘要、按板块筛选（JS 下拉菜单）、按最新/最热排序、逐行入场
     6) 顶栏 2px 进度线
     7) 首屏视频的暂停/播放按钮

   【关键约束】第 2 项的起点值只在 measure() 里读一次，写入的是另一个元素，
   所以圆窗的半径、圆心永远是 scrollY 的纯函数：往下滚多大，往回滚就一定
   缩回多大，不会出现“滚下去就回不来”的棘轮效应。
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 小工具 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /* 是否需要“减少动态效果”（系统无障碍设置） */
  var reduceMotion = !!(window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ==========================================================================
     1. 片名拆字：把 #filmtitle 拆成单字 span，CSS 用 --i 做错峰入场
     --------------------------------------------------------------------------
     common.js 会在 DOMContentLoaded 时把 #filmtitle 的文字重写成 data.js 里的
     片名，所以这一步必须放在 DOMContentLoaded 之后做，否则 span 会被整段覆盖。
     ========================================================================== */
  function splitTitle() {
    var h1 = $("#filmtitle");
    if (!h1) return;
    var text = (h1.textContent || "").trim();
    if (!text || h1.querySelector("span")) return;

    h1.textContent = "";
    Array.prototype.forEach.call(text, function (ch, i) {
      var span = document.createElement("span");
      span.textContent = ch;
      span.style.setProperty("--i", i);
      h1.appendChild(span);
    });
  }

  /* ==========================================================================
     2. 首屏“月洞门”幕布
     --------------------------------------------------------------------------
     起点值（--hx / --hy / --hr / --feather）写在 CSS 的 .hero-stage 上，
     脚本每帧把计算结果写到 .hero-curtain 的行内样式上。
     读和写落在两个不同元素上，起点永远不会被自己改掉 —— 这是“可逆”的关键。

     进度映射：p = scrollY / (首屏高度 − 视口高度)，全程线性，不做缓动。
     线性意味着“每滚 1px，圆窗就大一圈”，从小到大的过程是连续可见的；
     之前用 easeOutCubic，滚 20% 就走完一半行程，所以一滑就快到最大。

     行程走完之后（p=1）舞台不再固定：脚本把超出的滚动量写进 .hero-stage 的
     translate3d，整块舞台跟着页面往上滚，视频底边和下面的板块自然接上，
     不会出现“到顶突然消失 / 滚回来突然出现”。
     ========================================================================== */
  var hero = $("#hero");
  var stage = $("#heroStage");
  var curtain = $("#heroCurtain");
  var veil = $(".hero-veil");
  var poster = $("#heroPoster");
  var toggle = $("#heroToggle");
  var video = $("#heroVideo");

  /* 起点：单位一并读出来，窄屏断点换了写法也不用改脚本 */
  var origin = { hx: 78, hy: 50, hr: 26, feather: 6, u: "%", ru: "vmin" };
  /* 终点半径：刚好把视口四个角露出为止（对角线一半 + 羽化宽度） */
  var rMax = 110;
  /* 用户是否手动按过暂停键 */
  var userPaused = false;

  function readVar(el, name, fallback) {
    if (!el) return { v: fallback, u: "" };
    var raw = (window.getComputedStyle(el).getPropertyValue(name) || "").trim();
    var m = raw.match(/^(-?[\d.]+)\s*([a-z%]*)$/i);
    return m ? { v: parseFloat(m[1]), u: m[2] } : { v: fallback, u: "" };
  }

  function measure() {
    if (!stage) return;
    var hx = readVar(stage, "--hx", 78);
    var hy = readVar(stage, "--hy", 50);
    var hr = readVar(stage, "--hr", 26);
    var fe = readVar(stage, "--feather", 6);
    origin.hx = hx.v; origin.hy = hy.v; origin.hr = hr.v; origin.feather = fe.v;
    origin.u = hx.u || "%";
    origin.ru = hr.u || "vmin";

    /* 终点半径换算成与 --hr 相同的单位 */
    var vminPx = Math.min(window.innerWidth, window.innerHeight) || 1;
    var halfDiag = Math.sqrt(window.innerWidth * window.innerWidth +
                             window.innerHeight * window.innerHeight) / 2;
    rMax = (halfDiag / vminPx) * 100 + origin.feather + 2;
  }

  function updateHero() {
    if (!hero || !curtain) return;
    var range = hero.offsetHeight - window.innerHeight;
    var p = range > 0 ? clamp(window.pageYOffset / range, 0, 1) : 1;

    /* 圆心从右侧移到正中，半径从起点匀速放大到刚好铺满视口 */
    var hx = origin.hx + (50 - origin.hx) * p;
    var hy = origin.hy + (50 - origin.hy) * p;
    var hr = origin.hr + (rMax - origin.hr) * p;
    curtain.style.setProperty("--hx", hx.toFixed(2) + origin.u);
    curtain.style.setProperty("--hy", hy.toFixed(2) + origin.u);
    curtain.style.setProperty("--hr", hr.toFixed(2) + origin.ru);

    /* 幕布只在最后 28% 的行程里淡出，前面的明暗对比交给圆窗本身 */
    var co = p < 0.72 ? 1 : 1 - (p - 0.72) / 0.28;
    curtain.style.setProperty("--co", co.toFixed(3));

    /* 海报在文案层里跟着页面一起滚走；前 35% 的行程里边放大边淡出，
       把画面让给视频。它不跟圆心走，所以不会盖住挖孔。 */
    if (poster) {
      poster.style.setProperty("--po", clamp(1 - p / 0.35, 0, 1).toFixed(3));
      poster.style.setProperty("--ps", (1 + 0.1 * p).toFixed(3));
    }

    /* 视频在首屏开头只压一点点暗，随滚动亮到全亮 */
    if (video) {
      video.style.filter = "brightness(" + (0.92 + 0.14 * p).toFixed(3) + ") saturate(1.04)";
    }

    /* 压暗层跟着文案一起退场：文案滚走后把左侧压暗减到 40%，让完整视频亮起来 */
    if (veil) veil.style.opacity = (1 - 0.6 * p).toFixed(3);

    /* 行程走完（p=1，圆窗已经铺满视口）之后，舞台不再钉死在视口上：
       它跟着页面一起往上滚 —— 视频变成首屏的最后一块内容，底边和下面的板块接上，
       继续往下滑它就继续走；滚回来按同样的量往回退。
       所以不会再出现“到顶突然消失 / 滚回来突然出现”。
       整个舞台滚出视口之后才真正隐藏并暂停解码，省显卡。 */
    var over = range > 0 ? window.pageYOffset - range : 0;
    var lift = over > 0 ? over : 0;
    /* range <= 0（窗口比首屏还高，压根没有行程）时沿用旧做法：直接不显示舞台 */
    var gone = lift >= window.innerHeight || range <= 0;
    stage.style.transform = "translate3d(0," + (-lift).toFixed(1) + "px,0)";
    stage.style.visibility = gone ? "hidden" : "visible";
    if (video && !userPaused) {
      if (gone && !video.paused) video.pause();
      if (!gone && video.paused) video.play();
    }
    /* 暂停键：视频铺满后隐藏；舞台开始往上滚之后也收起，
       免得它孤零零地浮在下面的板块上 */
    if (toggle) toggle.classList.toggle("is-hidden", p > 0.9 || lift > 0);
  }

  /* ==========================================================================
     3. 台词老虎机：5 条台词上下滚动，2.6s 一换
     ========================================================================== */
  function initRoller() {
    var view = $("#rollerView");
    if (!view) return;
    var lines = $$("i", view);
    if (lines.length < 2) return;

    var idx = 0;
    lines[0].classList.add("is-on");
    if (reduceMotion) return;

    window.setInterval(function () {
      var cur = lines[idx];
      var next = lines[(idx + 1) % lines.length];
      cur.classList.remove("is-on");
      cur.classList.add("is-out");
      next.classList.remove("is-out");
      next.classList.add("is-on");
      idx = (idx + 1) % lines.length;
    }, 2600);
  }

  /* ==========================================================================
     4. 卡片堆叠：后一张接近时，把前一张缩小到 0.94 并压暗
     --------------------------------------------------------------------------
     进度 = 1 −（后一张距离它自己吸顶位置还有多远）/（视口底到吸顶位置的行程）。
     最后一张不参与缩放。全部由 scrollY 决定，往回滚同样可逆。
     ========================================================================== */
  var items = $$(".stack-item");
  var tops = [];

  function measureStack() {
    tops = items.map(function (li) {
      return parseFloat(window.getComputedStyle(li).top) || 0;
    });
  }

  function updateStack() {
    if (!items.length) return;
    var vh = window.innerHeight;
    for (var i = 0; i < items.length - 1; i++) {
      var next = items[i + 1];
      var target = tops[i + 1] || 0;
      var dist = next.getBoundingClientRect().top - target;   /* 还差多少才吸顶 */
      var travel = Math.max(1, vh - target);                  /* 从视口底到吸顶的行程 */
      var p = clamp(1 - dist / travel, 0, 1);
      items[i].style.setProperty("--p", p.toFixed(3));
    }
    items[items.length - 1].style.setProperty("--p", "0");
  }

  /* ==========================================================================
     5. 话题榜：补摘要 + 板块下拉 + 最热排序 + 逐行入场
     ========================================================================== */
  var board = $("#board");
  var boardNote = $("#boardNote");
  var allBars = [];                       /* common.js 渲染出来的全部行，只收集一次 */
  var state = { sec: "", sort: "new" };

  function topicById(id) {
    var list = (window.YZ && window.YZ.topics) || [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    /* 本地新增的话题不在 data.js 里，落在 localStorage，一并查 */
    try {
      var extra = JSON.parse(window.localStorage.getItem("yz5_topics") || "[]");
      for (i = 0; i < extra.length; i++) {
        if (extra[i].id === id) return extra[i];
      }
    } catch (e) { /* 隐私模式下 localStorage 不可用，忽略 */ }
    return null;
  }

  function idOf(bar) {
    var a = $(".hit", bar);
    var m = a && a.getAttribute("href").match(/[?&]id=([^&]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  /* 给每行补一句摘要（取话题正文第一段），让榜单不是只有标题 */
  function addSummaries() {
    $$(".bar", board).forEach(function (bar) {
      var hit = $(".hit", bar);
      if (!hit || $(".sm", hit)) return;
      var topic = topicById(idOf(bar));
      if (!topic || !topic.body || !topic.body.length) return;
      var sm = document.createElement("span");
      sm.className = "sm";
      sm.textContent = topic.body[0];
      hit.appendChild(sm);
    });
  }

  function countOf(bar) {
    var c = $(".cnt", bar);
    var m = c && c.textContent.match(/(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }

  /* 按当前筛选与排序重排榜单，并重新编号、重新错峰入场 */
  function applyBoard() {
    if (!board) return;
    var list = allBars.filter(function (bar) {
      return !state.sec || bar.getAttribute("data-section") === state.sec;
    });
    if (state.sort === "hot") {
      list.sort(function (a, b) { return countOf(b) - countOf(a); });
    }

    board.textContent = "";
    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "这个板块下还没有话题。";
      board.appendChild(empty);
    }
    list.forEach(function (bar, i) {
      var rk = $(".rk", bar);
      if (rk) rk.textContent = pad2(i + 1);
      bar.style.setProperty("--i", i);
      bar.style.setProperty("--d", (i * 70) + "ms");
      board.appendChild(bar);
      /* 先摘掉 .in 再强制回流，让重新排序后的入场动画能再播一次 */
      bar.classList.remove("in");
      void bar.offsetWidth;
      bar.classList.add("in");
    });

    if (boardNote) {
      boardNote.textContent = "共 " + list.length + " 个话题 · 板块：" +
        (state.sec || "全部") + " · 排序：" + (state.sort === "hot" ? "最热" : "最新");
    }
  }

  /* JS 下拉菜单：按板块筛选 */
  function initMenu() {
    var btn = $("#secBtn");
    var list = $("#secList");
    var label = $("#secLabel");
    if (!btn || !list) return;

    /* 板块名单直接取自行上的 data-section，数据变了菜单自动跟着变 */
    var secs = [];
    allBars.forEach(function (bar) {
      var s = bar.getAttribute("data-section") || "综合";
      if (secs.indexOf(s) < 0) secs.push(s);
    });

    function close() { list.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    function open() { list.hidden = false; btn.setAttribute("aria-expanded", "true"); }

    list.textContent = "";
    ["全部板块"].concat(secs).forEach(function (name, i) {
      var li = document.createElement("li");
      var item = document.createElement("button");
      item.type = "button";
      item.setAttribute("role", "menuitem");
      item.textContent = name;
      if (i === 0) item.className = "is-on";
      item.addEventListener("click", function () {
        state.sec = i === 0 ? "" : name;
        if (label) label.textContent = name;
        $$("button", list).forEach(function (b) { b.classList.remove("is-on"); });
        item.classList.add("is-on");
        close();
        applyBoard();
      });
      li.appendChild(item);
      list.appendChild(li);
    });

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (list.hidden) open(); else close();
    });
    document.addEventListener("click", function (e) {
      if (!list.hidden && !list.contains(e.target)) close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* 分段药丸：最新 / 最热 */
  function initSeg() {
    var seg = $("#sortSeg");
    if (!seg) return;
    $$("button", seg).forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.sort = btn.getAttribute("data-sort") === "hot" ? "hot" : "new";
        $$("button", seg).forEach(function (b) { b.classList.toggle("is-on", b === btn); });
        applyBoard();
      });
    });
  }

  function initBoard() {
    if (!board) return;
    allBars = $$(".bar", board);
    addSummaries();
    board.classList.add("is-armed");
    initMenu();
    initSeg();
    applyBoard();
  }

  /* ==========================================================================
     6. 顶栏进度线：只改一个 CSS 变量，transform 在合成层完成
     ========================================================================== */
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    /* 写在 body 上：catalog.css 在 body.catalog 上声明了 --scroll 的初值，
       写在 html 上会被它盖掉 */
    document.body.style.setProperty("--scroll", p.toFixed(4));
  }

  /* ==========================================================================
     7. 区块标题入场 + 视频暂停键
     ========================================================================== */
  function initReveal() {
    var els = $$(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.25 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initToggle() {
    if (!video || !toggle) return;
    toggle.addEventListener("click", function () {
      if (video.paused) {
        userPaused = false;
        video.play();
        toggle.classList.remove("is-paused");
        toggle.setAttribute("aria-label", "暂停背景视频");
        toggle.setAttribute("aria-pressed", "false");
      } else {
        userPaused = true;
        video.pause();
        toggle.classList.add("is-paused");
        toggle.setAttribute("aria-label", "播放背景视频");
        toggle.setAttribute("aria-pressed", "true");
      }
    });
  }

  /* ==========================================================================
     统一在一个 rAF 里更新所有滚动相关计算
     ========================================================================== */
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

  function start() {
    splitTitle();
    initRoller();
    initBoard();
    initReveal();
    initToggle();

    measure();
    measureStack();
    updateHero();
    updateStack();
    updateProgress();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      measure();
      measureStack();
      onScroll();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
