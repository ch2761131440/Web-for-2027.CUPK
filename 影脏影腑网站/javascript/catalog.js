/* 目录页交互：首屏、专题堆叠、话题榜、导航进度和背景音乐。 */
(function () {
  "use strict";

  // 下面经常要找页面元素，先简写一下
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }

  // 等片名填好后，再拆成单字做入场动画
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

  // CSS 负责视频与专题的相对位置。滚动仅驱动显影进度。
  var hero = $("#hero");
  var stage = $("#heroStage");
  var curtain = $("#heroCurtain");
  var veil = $(".hero-veil");
  var poster = $("#heroPoster");
  var hold = $(".hero-hold");
  var filmTitle = $("#filmtitle");
  var brand = $(".catalog-brand__identity");
  var copy = $(".hero-left");
  var windowPic = $(".hero-aperture");
  var video = $("#heroVideo");
  var origin = {};

  // 窗口从右边开始，最后移到屏幕中间
  function measure() {
    var style = getComputedStyle(stage);
    origin.x = parseFloat(style.getPropertyValue("--hx"));
    origin.y = parseFloat(style.getPropertyValue("--hy"));
    var shortSide = Math.min(stage.clientWidth, stage.clientHeight);
    origin.radius = parseFloat(style.getPropertyValue("--hr")) * shortSide / 100;
    // 最后要能盖住四个角，所以按对角线算
    origin.end = Math.hypot(stage.clientWidth, stage.clientHeight) / 2 + shortSide * .08;
    origin.range = Math.max(1, hero.offsetHeight - stage.clientHeight - hold.offsetHeight);
    origin.titleBottom = filmTitle.getBoundingClientRect().bottom + window.scrollY;
    origin.last = -1;
  }

  function updateHero(){
    var scroll=window.scrollY;
    var p=clamp(scroll/origin.range,0,1);
    brand.classList.toggle("is-film",scroll>=origin.titleBottom);
    if(p===origin.last)return;
    origin.last=p;
    curtain.style.opacity=clamp((1-p)/.28,0,1);
    // 图片宽 900，开口半径约 300，缩放时以孔的中心对齐
    var x = origin.x + (50 - origin.x) * p;
    var y = origin.y + (50 - origin.y) * p;
    var radius = origin.radius + (origin.end - origin.radius) * p;
    windowPic.style.transform = "translate(" + x + "vw," + y + "vh) translate(-50%,-50%) scale(" + radius / 300 + ")";

    // 先让片名停一会儿，再慢慢淡出
    var fade=clamp((p-.10)/.65,0,1);
    var opacity=1-fade*fade*(3-2*fade);
    copy.style.opacity=opacity;
    copy.inert=opacity<=.01;
    poster.style.setProperty("--po",clamp(1-p/.35,0,1));
    poster.style.setProperty("--ps",1+.1*p);
    veil.style.opacity=1-p;
    video.style.filter="brightness("+(0.92+.14*p).toFixed(3)+") saturate(1.04)";
  }
  function observeVideo(){
    var visible=true;
    function sync(){
      if(!visible||document.hidden)video.pause();
      else if(video.paused)video.play().catch(function(){});
    }
    new IntersectionObserver(function(entries){
      visible=entries[0].isIntersecting;
      sync();
    }).observe(stage);
    document.addEventListener("visibilitychange",sync);
  }

  // 下一张卡片靠近时，前一张稍微缩小
  var items = $$(".stack-item");
  var tops = [];

  function measureStack() {
    var heights = items.map(function(li){return li.offsetHeight;});
    items.forEach(function(li,i){li.style.setProperty('--card-h',heights[i]+'px');});
    tops = items.map(function (li) {
      return parseFloat(window.getComputedStyle(li).top) || 0;
    });
  }

  function updateStack() {
    if (!items.length) return;
    var vh = window.innerHeight;
    var positions = items.map(function(li){return li.getBoundingClientRect().top;});
    for (var i = 0; i < items.length - 1; i++) {

      var target = tops[i + 1] || 0;
      var dist = positions[i+1] - target;   /* 还差多少才吸顶 */
      var travel = Math.max(1, vh - target);                  /* 从视口底到吸顶的行程 */
      var p = clamp(1 - dist / travel, 0, 1);
      items[i].style.setProperty("--p", p.toFixed(3));
    }
    items[items.length - 1].style.setProperty("--p", "0");
  }

  function renderCardArticles() {
    var articles = (window.YZ.articles || []).filter(function (a) {
      return a && a.id && a.title && a.title.trim() && a.url && a.url.trim() && a.publishedAt;
    }).sort(function (a, b) {
      return b.publishedAt.localeCompare(a.publishedAt);
    });

    $$(".card[data-section-id]").forEach(function (card) {
      var entries = articles.filter(function (article) {
        return article.sectionId === card.dataset.sectionId;
      });
      var list = $(".card-articles", card);
      list.replaceChildren();
      if (!entries.length) {
        var empty=document.createElement("li");
        empty.className="no-articles";
        empty.textContent="暂未收录";
        list.appendChild(empty);
        return;
      }
      entries.forEach(function (article) {
        var item = document.createElement("li");
        var link = document.createElement("a");
        link.href = article.url;
        // 文字放在纸面上，标题长了可以换行
        var title = document.createElement("span");
        title.textContent = article.title;
        link.appendChild(title);
        item.appendChild(link);
        list.appendChild(item);
      });
    });
  }

  function initBoard() {
    var board = $("#board");
    if (!board) return;
    board.classList.add("is-armed");
    $$(".bar", board).forEach(function (bar, i) {
      bar.style.setProperty("--d", (i * 70) + "ms");
      bar.classList.add("in");
    });
  }

  // 顶部红线跟着页面滚动
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    // 只更新进度线，避免全页重复计算继承的变量。
    $("#scrollbar").style.setProperty("--scroll", p.toFixed(4));
  }

  // 标题进入视口后显示一次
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

  function initMusic() {
    var audio = $("#backgroundMusic");
    var button = $("#musicToggle");
    var status = $("#musicStatus");
    var source = audio.dataset.src;
    var configured = source && !source.includes("REPLACE-ME");
    var playPending = false;

    function sync() {
      button.classList.toggle("is-playing", !audio.paused);
      button.setAttribute("aria-label", audio.paused ? "播放背景音乐" : "暂停背景音乐");
    }

    function play() {
      if (playPending) return;
      playPending = true;
      audio.play().then(function () {
        status.textContent = "";
      }).catch(function (error) {
        status.textContent = error.name === "NotAllowedError"
          ? "点击音乐按钮播放。"
          : "背景音乐暂时无法播放。";
      }).finally(function () {
        playPending = false;
        sync();
      });
    }

    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    button.addEventListener("click", function () {
      if (!configured) {
        status.textContent = "背景音乐素材待替换。";
      } else if (audio.paused) {
        play();
      } else {
        audio.pause();
      }
    });

    if (configured) {
      audio.src = source;
      play();
    } else {
      button.title = "背景音乐素材待替换。";
      status.textContent = button.title;
    }
  }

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
    $(".catalog-brand__title").textContent = filmTitle.textContent;
    splitTitle();
    observeVideo();
    document.fonts.ready.then(function(){measure();onScroll();});
    renderCardArticles();
    initBoard();
    initReveal();
    initMusic();

    measure();
    measureStack();
    var stackObserver = new ResizeObserver(function(){measureStack();onScroll();});
    items.forEach(function(item){stackObserver.observe(item);});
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

// 从卡片标题建立页内导航，按堆叠前的自然位置定位，支持向上回看。
(function () {
  const panel = document.querySelector('#contents');
  const trigger = document.querySelector('.topbar button.contents-key');
  const cards = [...document.querySelectorAll('.stack-item')];
  const list = panel.querySelector('.contents-list');
  cards.forEach(card => {
    const title = card.querySelector('.card-name');
    const link = document.createElement('a');
    link.href = card.querySelector('.section-link').href;
    link.textContent = title.textContent;
    list.append(link);
  });
  // 已经滚过的卡片会吸顶，取最后一张到达吸顶位置的卡片
  function markCurrent() {
    var current = panel.querySelector('a[href="#hero"]');
    if (document.getElementById('columns').getBoundingClientRect().top <= 72) {
      current = panel.querySelector('a[href="#columns"]');
      cards.forEach(function (card, i) {
        var top = parseFloat(getComputedStyle(card).top);
        if (card.getBoundingClientRect().top <= top + 8) current = list.children[i];
      });
    }
    if (document.getElementById('boardSec').getBoundingClientRect().top <= 72) current = panel.querySelector('a[href="#boardSec"]');
    var previous = panel.querySelector('[aria-current]');
    if (previous) previous.removeAttribute('aria-current');
    current.setAttribute('aria-current', 'location');
  }
  trigger.onclick = () => {
    markCurrent();
    trigger.setAttribute('aria-expanded','true');
    panel.showModal();
  };
  window.addEventListener('pagehide', () => { if (panel.open) panel.close(); });
  panel.onclose = () => trigger.setAttribute('aria-expanded','false');
  panel.querySelector('button').onclick = () => panel.close();
  panel.onclick = e => {
    if (e.clientX > panel.getBoundingClientRect().right) panel.close();
  };
  // 站内锚点滚到对应区域，专题链接直接打开新页面
  panel.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.onclick = function (event) {
      event.preventDefault();
      panel.close();
      var target = document.querySelector(link.hash);
      target.tabIndex = -1;
      target.focus({preventScroll:true});
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({behavior:reduce ? 'instant' : 'smooth'});
    };
  });
})();
