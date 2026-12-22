/* 目录页交互：首屏、专题堆叠、话题榜、导航进度和背景音乐。 */
(function () {
  "use strict";

  /* ---------- 小工具 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function clamp(v, min, max) { return v < min ? min : (v > max ? max : v); }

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
  var aperture = $("#heroAperture");
  var aperturePath = $("#aperturePath");
  var featherFilter = $("#apertureFeather");
  var featherBlur = $("#apertureBlur");
  var video = $("#heroVideo");

  /* 起点：单位一并读出来，窄屏断点换了写法也不用改脚本 */
  var origin = { hx: 78, hy: 50, hr: 26, feather: 6, u: "%", ru: "vmin" };
  /* 终点半径：刚好把视口四个角露出为止（对角线一半 + 羽化宽度） */
  var rMax = 110;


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
    origin.range = Math.max(1,hero.offsetHeight-stage.clientHeight-hold.offsetHeight);
    origin.vmin = vminPx;
    origin.titleBottom = filmTitle.getBoundingClientRect().bottom + window.scrollY;
    origin.last = -1;
    measureAperture(stage.clientWidth, stage.clientHeight, origin.feather * vminPx / 100);
  }

  // 羽化只需要低分辨率的透明度图。保留原 SVG，供不支持 Canvas 滤镜的浏览器使用。
  var mask = document.createElement("canvas");
  var ctx = mask.getContext("2d");
  var outline = ctx && "filter" in ctx && window.Path2D
    ? new Path2D(aperturePath.getAttribute("d")) : null;
  if (outline) {
    mask.className = "hero-aperture";
    aperture.style.display = "none";
    curtain.appendChild(mask);
  }
  function measureAperture(width, height, featherPx) {
    origin.width=width;
    origin.height=height;
    if(outline){
      origin.ratio=Math.min(1,480/Math.max(width,height));
      mask.width=Math.ceil(width*origin.ratio);
      mask.height=Math.ceil(height*origin.ratio);
      origin.blur="blur("+(featherPx*.48*origin.ratio)+"px)";
      origin.color=getComputedStyle(aperture).color;
      return;
    }
    var spread=featherPx*2;
    aperture.setAttribute("viewBox", "0 0 "+width+" "+height);
    featherFilter.setAttribute("x",-spread);
    featherFilter.setAttribute("y",-spread);
    featherFilter.setAttribute("width",width+2*spread);
    featherFilter.setAttribute("height",height+2*spread);
    featherBlur.setAttribute("stdDeviation",featherPx*.48);
  }
  function paintHole(x,y,radius){
    if(!outline){
      aperturePath.setAttribute("transform","translate("+x+" "+y+") scale("+radius+")");
      return;
    }
    ctx.fillStyle=origin.color;
    ctx.fillRect(0,0,mask.width,mask.height);
    ctx.save();
    var k=origin.ratio;
    ctx.setTransform(radius*k,0,0,radius*k,x*k,y*k);
    ctx.globalCompositeOperation="destination-out";
    ctx.filter=origin.blur;
    ctx.fill(outline);
    ctx.restore();
  }
  function updateHero(){
    var scroll=window.scrollY;
    var p=clamp(scroll/origin.range,0,1);
    brand.classList.toggle("is-film",scroll>=origin.titleBottom);
    if(p===origin.last)return;
    origin.last=p;
    curtain.style.opacity=clamp((1-p)/.28,0,1);
    if(p<1)paintHole(
      (origin.hx+(50-origin.hx)*p)*origin.width/100,
      (origin.hy+(50-origin.hy)*p)*origin.height/100,
      (origin.hr+(rMax-origin.hr)*p)*origin.vmin/100
    );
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

  /* ==========================================================================
     4. 卡片堆叠：后一张接近时，把前一张缩小到 0.94 并压暗
     --------------------------------------------------------------------------
     进度 = 1 −（后一张距离它自己吸顶位置还有多远）/（视口底到吸顶位置的行程）。
     最后一张不参与缩放。全部由 scrollY 决定，往回滚同样可逆。
     ========================================================================== */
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
      entries.forEach(function (article,index) {
        var item = document.createElement("li");
        var link = document.createElement("a");
        link.href = article.url;
        link.textContent = article.title;
        window.styleClipping(item,link,article,index);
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

  /* ==========================================================================
     6. 顶栏进度线：只改一个 CSS 变量，transform 在合成层完成
     ========================================================================== */
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    // 只更新进度线，避免全页重复计算继承的变量。
    $("#scrollbar").style.setProperty("--scroll", p.toFixed(4));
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
  const links = [...panel.querySelectorAll('a')];
  function positions() {
    const y = el => el.getBoundingClientRect().top + scrollY;
    let top = y(listOfCards);
    const stops = cards.map(card => {
      const style = getComputedStyle(card);
      const stop = top - Math.max(68, parseFloat(style.top));
      top += card.offsetHeight + parseFloat(style.marginBottom);
      return stop;
    });
    return [0, y(document.querySelector('#columns')) - 64, ...stops,
      y(document.querySelector('#boardSec')) - 64];
  }
  const listOfCards = document.querySelector('#stackList');
  trigger.onclick = () => {
    const stops = positions();
    const current = stops.reduce((n, y, i) => scrollY + 8 >= y ? i : n, 0);
    links.forEach((a,i) => i === current ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    trigger.setAttribute('aria-expanded','true');
    panel.showModal();
  };
  window.addEventListener('pagehide', () => { if (panel.open) panel.close(); });
  panel.onclose = () => trigger.setAttribute('aria-expanded','false');
  panel.querySelector('button').onclick = () => panel.close();
  panel.onclick = e => {
    if (e.clientX > panel.getBoundingClientRect().right) panel.close();
  };
  links.forEach((link,i) => link.onclick = e => {
    if (!link.hash) return; // 专题沿用卡片的独立页面地址和原生链接行为
    e.preventDefault();
    panel.close();
    const target = document.querySelector(link.hash);
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    window.scrollTo({top:positions()[i], behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
})();
