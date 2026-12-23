/* 专栏文章只在专栏页读取，沿用组内独立文章链接。 */
(function () {
  "use strict";
  // 读取 body 上的 data-section，五栏共用此文件。
  const section = document.body.dataset.section;
  const reel = document.querySelector(".reel");
  const viewport = reel.querySelector(".reel-view");
  const track = document.getElementById("featuredGrid");
  const more = document.getElementById("moreList");
  const prev = reel.querySelector(".turn-prev");
  const next = reel.querySelector(".turn-next");
  const live = reel.querySelector(".reel-status");
  // 每篇文章来自同一份清单。按栏目筛选，再按原始位置编号排序。
  const items = [];
  for (const article of window.YZ.articles || []) {
    if (article.sectionId !== section || !article.title) continue;
    // 只接收本工程 pages 目录下的相对路径。
    if (/^pages\/[\w/-]+\.html$/.test(article.url)) items.push(article);
  }
  items.sort(function (a, b) {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.slot - b.slot;
  });
  // 只把有真实链接的精选卡片放入数组，补位副本另外生成。
  const slides = [];
  const small = matchMedia("(max-width:900px)");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)");

  // 用 textContent 放置标题和摘要，避免把文章文字当作标签。
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    // 同一方法也能生成没有文字的图片容器。
    if (text) el.textContent = text;
    return el;
  }
  // 缺图时沿用本栏默认剧照，下方普通文章的封面延后加载。
  function image(path, cls) {
    const el = node("img", cls);
    el.src = /^images\/[\w/-]+\.(?:jpe?g|webp|png)$/i.test(path) ? path : "images/still-" + section + ".jpg";
    el.alt = "";
    // 封面只作展示，禁止把图片拖出页面。
    el.draggable = false;
    el.decoding = "async";
    if (cls === "row-art") el.loading = "lazy";
    return el;
  }
  // 两类入口都只在封面旁列出标题，精选摘要由图片内的遮罩显示。
  function caption(item) {
    return node("h3", "caption", item.cardTitle || item.title);
  }
  // 前三篇精选进入轮播，其他文章进入“探索更多”。
  items.forEach(function (item, index) {
    const featured = item.featured && slides.length < 3;
    const link = node("a", featured ? "card-link" : "row");
    link.href = item.url;
    // 序号供文章的返回链接使用，不随轮播顺序改变。
    const id = "slot-" + (item.slot || index + 1);
    if (featured) {
      const entry = node("article", "entry");
      entry.id = id;
      link.draggable = false;
      link.setAttribute("aria-label", item.title + "　" + item.summary);
      // 图片和遮罩放在同一个圆角容器内，避免红框超出。
      const frame = node("div", "frame");
      const peek = node("div", "peek");
      peek.append(node("span", "", item.summary), node("b", "", "阅读图文 →"));
      frame.append(image(item.cover, "first"), peek);
      link.append(frame, caption(item));
      entry.append(link);
      slides.push(entry);
    } else {
      // 普通文章直接使用链接作为返回位置，无须额外的卡片容器。
      link.id = id;
      const arrow = node("span", "row-arrow", "↗");
      arrow.setAttribute("aria-hidden", "true");
      link.append(image(item.cover, "row-art"), caption(item), arrow);
      more.append(link);
    }
  });
  // 某栏没有文章时，隐藏空标题和轮播按钮。
  document.querySelector(".featured").hidden = !slides.length;
  document.querySelector(".explore").hidden = !more.children.length;
  document.getElementById("empty").hidden = !!items.length;

  // 从文章返回时，根据 #slot-序号 定位原帖，并把对应精选帖放在中间。
  const target = /^#slot-\d+$/.test(location.hash) ? location.hash.slice(1) : "";
  const selected = slides.findIndex(s => s.id === target);
  if (slides.length === 3) startReel();
  else {
    // 内容不足时直接列出已有文章，不出现无效轮播。
    reel.classList.add("static");
    prev.hidden = next.hidden = true;
    track.append(...slides);
  }
  if (target) document.getElementById(target)?.scrollIntoView({block: "center"});

  // 一次移动一格。横排顺序为「补位、左、中、右、补位」。
  function startReel() {
    // 桌面三张并排，初始居中第二张。手机优先从第一张开始读。
    let center = selected >= 0 ? selected : (small.matches ? 0 : 1);

    // 两端的副本只填补移动时露出的空隙，不能带重复的文章编号。
    function copy(card) {
      const edge = card.cloneNode(true);
      edge.removeAttribute("id");
      edge.querySelector("a").removeAttribute("href");
      // inert 使副本不响应鼠标，也不会被 Tab 选中。
      edge.inert = true;
      return edge;
    }

    // 换屏幕尺寸时，按钮仍对准图片中央。
    function align() {
      const photo = slides[center].querySelector(".frame");
      // 箭头对准图片中线，不计下方标题。
      const top = parseFloat(getComputedStyle(viewport).paddingTop);
      reel.style.setProperty("--arrow-y", (top + photo.offsetHeight / 2) + "px");
      // 手机一次只读中间一张，旁边两张保留预览。
      slides.forEach((card, i) => card.inert = small.matches && i !== center);
    }

    // 真实链接始终只有三张。取余使第一张与第三张相邻。
    function arrange() {
      const left = slides[(center + 2) % 3];
      const middle = slides[center];
      const right = slides[(center + 1) % 3];
      // 左端补上最右一篇，右端补上最左一篇。
      track.replaceChildren(copy(right), left, middle, right, copy(left));
      align();
    }

    // 点箭头后先突出下一张。平移结束再调整顺序，画面不会跳回起点。
    function move(direction) {
      if (reel.dataset.move) return;
      slides[center].classList.remove("center");
      center = (center + direction + 3) % 3;
      slides[center].classList.add("center");

      // 系统要求减少动画时直接更新，正常情况下由 CSS 移动一格。
      if (reduce.matches) {
        arrange();
      } else {
        reel.dataset.move = direction === 1 ? "next" : "prev";
      }
      live.textContent = (center + 1) + " / 3　" + slides[center].querySelector("h3").textContent;
    }

    // 只接收轨道自身的过渡事件，忽略卡片内部的变色和缩放。
    track.ontransitionend = track.ontransitioncancel = function (e) {
      if (e.target !== track || !reel.dataset.move) return;
      delete reel.dataset.move;
      arrange();
    };
    prev.onclick = function () { move(-1); };
    next.onclick = function () { move(1); };
    window.addEventListener("resize", align);
    slides[center].classList.add("center");
    arrange();
  }
})();
