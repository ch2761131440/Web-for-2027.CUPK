/* ==========================================================================
   personal.js —— 个人中心
   资料（昵称 / 头像 / 签名 / 简介）存在本地，改完全站署名与头像跟着变；
   三个主栏：发表（话题 / 评论）、收藏（话题 / 文章）、通知（评论与回复 / 收藏）。
   话题与评论都指向弹窗（打开后定位到那条评论）；文章类目标去文章页并定位到评论。
   ========================================================================== */
(function () {
  "use strict";

  var api = window.YZ && window.YZ.api;
  if (!api) return;

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }
  function shortTime(s) { return (s || "").replace(/^\d{4}-/, ""); }

  /* ---------- 看到哪儿了：从文章页按返回回来时接着看 ---------- */
  var VIEW_KEY = "yz.pc-view";
  var state = { tab: "favs", favKind: "topic", section: "all", postKind: "topic", noticeKind: "reply" };
  var viewSaved = null;
  (function () {
    try {
      var v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || "null");
      if (!v || typeof v !== "object") return;
      viewSaved = v;
      if (v.tab === "posts" || v.tab === "favs" || v.tab === "notice") state.tab = v.tab;
      if (v.favKind === "topic" || v.favKind === "article") state.favKind = v.favKind;
      if (v.postKind === "topic" || v.postKind === "comment") state.postKind = v.postKind;
      if (v.noticeKind === "reply" || v.noticeKind === "fav") state.noticeKind = v.noticeKind;
      if (typeof v.section === "string") state.section = v.section;
    } catch (e) { viewSaved = null; }
  })();
  function saveView() {
    try {
      sessionStorage.setItem(VIEW_KEY, JSON.stringify({
        tab: state.tab, favKind: state.favKind, section: state.section,
        postKind: state.postKind, noticeKind: state.noticeKind, y: Math.round(window.scrollY)
      }));
    } catch (e) {}
  }
  window.addEventListener("pagehide", saveView);

  /* ---------- 资料 ---------- */
  function paintProfile() {
    var p = api.profile();
    var avatar = $("pcAvatar");
    avatar.textContent = api.avChar(p.nick);
    avatar.style.setProperty("--av", api.avTone(p.nick));
    $("pcNick").textContent = p.nick;
    var sign = $("pcSign");
    sign.textContent = p.signature || "写一句签名";
    sign.classList.toggle("is-empty", !p.signature);
    var bio = $("pcBio");
    bio.textContent = p.bio;
    bio.hidden = !p.bio;
  }

  /* 没自定义过头像时，头像跟着昵称走：取昵称末字，底色由名字算出来 */
  function derive(nick) {
    var sum = 0;
    for (var i = 0; i < nick.length; i++) sum += nick.charCodeAt(i);
    return { char: (nick || "游").slice(-1), tone: api.tones[sum % api.tones.length] };
  }
  function draftNick() {
    return ($("pcNickInput").value || "").trim().slice(0, 12) || api.profile().nick;
  }
  /* 自定义过（写了字或挑了底色）就固定下来，保存后不再随昵称变 */
  function draftAvatar() {
    var base = derive(draftNick());
    if (!draft || !draft.custom) return base;
    var typed = ($("pcCharInput").value || "").trim().slice(0, 1);
    return { char: typed || base.char, tone: draft.tone || base.tone };
  }

  var draft = null;

  function paintTones() {
    var box = $("pcTones");
    box.textContent = "";
    var current = draftAvatar().tone;
    api.tones.forEach(function (tone) {
      var b = el("button");
      b.type = "button";
      b.style.setProperty("--av", tone);
      b.setAttribute("aria-label", "头像底色 " + tone);
      b.setAttribute("aria-pressed", tone === current ? "true" : "false");
      b.addEventListener("click", function () {
        draft.custom = true;
        draft.tone = tone;
        paintTones();
        paintPreview();
      });
      box.appendChild(b);
    });
  }
  function paintPreview() {
    var a = draftAvatar();
    var pv = $("pcAvPreview");
    pv.textContent = a.char;
    pv.style.setProperty("--av", a.tone);
  }
  function openEditor() {
    var p = api.profile();
    draft = { custom: !!p.avatar, tone: p.avatar ? p.avatar.tone : "" };
    $("pcNickInput").value = p.nick;
    $("pcCharInput").value = p.avatar ? p.avatar.char : "";
    $("pcSignInput").value = p.signature;
    $("pcBioInput").value = p.bio;
    paintTones();
    paintPreview();
    $("pcVeil").classList.add("is-on");
    $("pcEdit").classList.add("is-on");
    $("pcNickInput").focus({ preventScroll: true });
    $("pcNickInput").select();
  }
  function closeEditor() {
    $("pcVeil").classList.remove("is-on");
    $("pcEdit").classList.remove("is-on");
    draft = null;
  }

  $("pcAvatar").addEventListener("click", openEditor);
  $("pcNick").addEventListener("click", openEditor);
  $("pcSign").addEventListener("click", openEditor);
  $("pcCancel").addEventListener("click", closeEditor);
  $("pcVeil").addEventListener("click", closeEditor);
  $("pcNickInput").addEventListener("input", function () { paintTones(); paintPreview(); });
  $("pcCharInput").addEventListener("input", function () {
    if (!draft) return;
    draft.custom = true;
    paintTones();
    paintPreview();
  });
  /* 恢复跟随：清掉自定义头像，之后改名头像继续跟着变 */
  $("pcAvReset").addEventListener("click", function () {
    if (!draft) return;
    draft.custom = false;
    draft.tone = "";
    $("pcCharInput").value = "";
    paintTones();
    paintPreview();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !$("pcEdit").classList.contains("is-on")) return;
    e.preventDefault();
    closeEditor();
  });
  $("pcEdit").addEventListener("submit", function (e) {
    e.preventDefault();
    var nick = ($("pcNickInput").value || "").trim().slice(0, 12);
    if (!nick) { $("pcNickInput").focus(); return; }
    var a = draftAvatar();
    api.saveProfile({
      nick: nick,
      avatar: draft && draft.custom ? { char: a.char, tone: a.tone } : null,
      signature: ($("pcSignInput").value || "").trim(),
      bio: ($("pcBioInput").value || "").trim()
    });
    closeEditor();
    paintProfile();
    renderActive();
  });

  /* ---------- 主栏与二级 ---------- */
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll(".pc-tabs button"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".pc-panel"));
  var SUB_KEY = { posts: "postKind", favs: "favKind", notice: "noticeKind" };

  function subButtons(panel) {
    return Array.prototype.slice.call(document.querySelectorAll('.pc-panel[data-panel="' + panel + '"] .pc-sub button'));
  }
  function paintTabs() {
    tabButtons.forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.getAttribute("data-tab") === state.tab ? "true" : "false");
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-panel") !== state.tab;
    });
  }
  function paintSubs() {
    Object.keys(SUB_KEY).forEach(function (panel) {
      var key = SUB_KEY[panel];
      subButtons(panel).forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-sub") === state[key] ? "true" : "false");
      });
    });
  }
  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-tab");
      if (next === state.tab) return;
      state.tab = next;
      paintTabs();
      renderActive();
      saveView();
    });
  });
  Object.keys(SUB_KEY).forEach(function (panel) {
    var key = SUB_KEY[panel];
    subButtons(panel).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("data-sub");
        if (next === state[key]) return;
        state[key] = next;
        paintSubs();
        renderActive();
        saveView();
      });
    });
  });

  /* ---------- 话题卡：收藏与发表共用（封面就是弹窗左半侧那张） ---------- */
  function topicCard(t) {
    var key = api.coverKey(t);
    var cov = (window.YZ.covers || {})[key] || {};
    var card = el("article", "pcard");
    if (key) {
      card.setAttribute("data-topic-open", t.id);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", "查看话题：" + t.title);
    }

    /* 封面：位置与字色跟着这张照片的留白走，和弹窗左半侧完全一致 */
    var cover = el("div", "pcard__cover");
    var placed = cov.x != null && cov.y != null;
    cover.classList.toggle("is-light", cov.tone === "light");
    cover.classList.toggle("is-bottom", cov.pos === "bottom");
    cover.classList.toggle("is-right", cov.align === "right");
    cover.classList.toggle("is-placed", placed);
    if (placed) {
      cover.style.setProperty("--px", cov.x);
      cover.style.setProperty("--py", cov.y);
      cover.style.setProperty("--pw", cov.w || "60%");
      cover.style.setProperty("--prot", (cov.rot || 0) + "deg");
      cover.style.setProperty("--pscale", String(cov.scale || 1));
    }
    if (key) {
      var img = el("img");
      img.src = "images/discuss/cover-" + key + ".jpg";
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      cover.appendChild(img);
    }
    cover.appendChild(el("h3", "pcard__poster", t.title));
    card.appendChild(cover);

    var meta = el("div", "pcard__meta");
    meta.appendChild(api.avNode(t.author));
    meta.appendChild(el("span", "pcard__author", api.dispName(t.author) || api.profile().nick));
    var count = el("span", "pcard__count");
    count.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
    count.appendChild(el("span", null, String(api.commentsOf(t.id).length)));
    meta.appendChild(count);
    card.appendChild(meta);
    return card;
  }

  /* ---------- 收藏 ---------- */
  function favItems() {
    var topics = [], articles = [];
    api.favList().forEach(function (f) {
      if (!f || typeof f.key !== "string") return;
      if (f.key.indexOf("topic:") === 0) {
        var t = api.topicById(f.key.slice(6));
        if (t) topics.push(t);
      } else if (f.key.indexOf("article:") === 0) {
        var id = f.key.slice(8);
        var hit = api.articles().filter(function (a) { return a.id === id; })[0];
        if (hit) articles.push(hit);
      }
    });
    return { topics: topics, articles: articles };
  }

  /* 文章行：和专栏「探索更多」一样，封面 + 标题 + 箭头 */
  function articleRow(a) {
    var link = el("a", "row");
    link.href = a.url;
    var img = el("img", "row-art");
    var cover = a.cover || "";
    img.src = /^images\/[\w/-]+\.(?:jpe?g|webp|png)$/i.test(cover) ? cover : "images/still-" + (a.sectionId || "plot") + ".jpg";
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    link.appendChild(img);
    link.appendChild(el("h3", "caption", a.cardTitle || a.title));
    var arrow = el("span", "row-arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    link.appendChild(arrow);
    return link;
  }

  function filterButton(id, name) {
    var b = el("button", null, name);
    b.type = "button";
    b.setAttribute("data-section", id);
    b.setAttribute("aria-pressed", id === state.section ? "true" : "false");
    b.addEventListener("click", function () {
      state.section = id;
      renderFavs();
      saveView();
    });
    return b;
  }

  function renderFavs() {
    var items = favItems();
    $("pcTopicCount").textContent = String(items.topics.length);
    $("pcArticleCount").textContent = String(items.articles.length);

    var topics = $("pcTopics"), articles = $("pcArticles"), empty = $("pcEmpty"), filter = $("pcFilter");
    var showTopics = state.favKind === "topic";
    topics.hidden = !showTopics;
    articles.hidden = showTopics;
    empty.hidden = true;
    filter.hidden = true;

    if (showTopics) {
      topics.textContent = "";
      if (!items.topics.length) {
        empty.textContent = "还没有收藏的话题";
        empty.hidden = false;
        return;
      }
      items.topics.forEach(function (t) { topics.appendChild(topicCard(t)); });
      return;
    }

    /* 文章：只有一个专题时不出现筛选行，避免多余的选择 */
    var list = items.articles;
    var sections = api.sections().filter(function (s) {
      return list.some(function (a) { return a.sectionId === s.id; });
    });
    if (state.section !== "all" && !sections.some(function (s) { return s.id === state.section; })) state.section = "all";
    if (sections.length > 1) {
      filter.hidden = false;
      filter.textContent = "";
      filter.appendChild(filterButton("all", "全部"));
      sections.forEach(function (s) { filter.appendChild(filterButton(s.id, s.name)); });
    }
    var shown = state.section === "all" ? list : list.filter(function (a) { return a.sectionId === state.section; });
    articles.textContent = "";
    if (!shown.length) {
      empty.textContent = "还没有收藏的文章";
      empty.hidden = false;
      return;
    }
    shown.forEach(function (a) { articles.appendChild(articleRow(a)); });
  }

  /* ---------- 通知与我的评论共用的一行 ----------
     头像 | 名字 · 动作 · 时间 / 正文 / 引文 | 右侧封面
     话题类：整行是弹窗的入口（data-topic-open + data-topic-comment）；
     文章类：整行是一个链接，去文章页的 #评论锚点。 */
  function feedRow(item) {
    var isTopic = item.target.kind === "topic";
    var row = el(isTopic ? "div" : "a", "prow" + (item.kind === "fav" ? " prow--fav" : ""));
    if (isTopic) {
      row.setAttribute("data-topic-open", item.target.topicId);
      if (item.target.commentId) row.setAttribute("data-topic-comment", item.target.commentId);
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
    } else {
      row.href = item.target.url + "#" + item.target.commentId;
    }

    var av = api.avNode(item.actor);
    av.className = "tavatar prow__av";
    row.appendChild(av);

    var main = el("div", "prow__main");
    var top = el("div", "prow__top");
    top.appendChild(el("span", "prow__name", api.dispName(item.actor) || api.profile().nick));
    top.appendChild(el("span", "prow__act", item.act));
    top.appendChild(el("span", "prow__time", shortTime(item.time)));
    main.appendChild(top);
    main.appendChild(el("p", "prow__text", item.text));
    if (item.ctx) main.appendChild(el("p", "prow__ctx", item.ctx));
    row.appendChild(main);

    var thumb = el("span", "prow__thumb" + (item.coverKind === "article" ? " is-art" : ""));
    var img = el("img");
    img.src = item.cover;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    thumb.appendChild(img);
    row.appendChild(thumb);

    var li = el("li", "pitem");
    li.appendChild(row);
    return li;
  }

  /* ---------- 发表 ---------- */
  function renderPosts() {
    var topics = api.topics().filter(function (t) { return api.isMe(t.author); });
    var comments = api.myComments();
    $("pcPostTopicCount").textContent = String(topics.length);
    $("pcPostCommentCount").textContent = String(comments.length);

    var grid = $("pcPostTopics"), ul = $("pcPostComments"), empty = $("pcPostEmpty");
    grid.textContent = "";
    ul.textContent = "";
    empty.hidden = true;

    if (state.postKind === "topic") {
      ul.hidden = true;
      grid.hidden = false;
      if (!topics.length) {
        grid.hidden = true;
        empty.textContent = "还没有发表的话题";
        empty.hidden = false;
        return;
      }
      topics.forEach(function (t) { grid.appendChild(topicCard(t)); });
      return;
    }

    grid.hidden = true;
    ul.hidden = false;
    if (!comments.length) {
      ul.hidden = true;
      empty.textContent = "还没有发表的评论";
      empty.hidden = false;
      return;
    }
    comments.forEach(function (c) { ul.appendChild(feedRow(c)); });
  }

  /* ---------- 通知 ---------- */
  function renderNotices() {
    var all = api.notices();
    var replies = all.filter(function (n) { return n.kind !== "fav"; });
    var favs = all.filter(function (n) { return n.kind === "fav"; });
    $("pcNoticeReplyCount").textContent = String(replies.length);
    $("pcNoticeFavCount").textContent = String(favs.length);

    var list = state.noticeKind === "fav" ? favs : replies;
    var ul = $("pcNoticeList"), empty = $("pcNoticeEmpty");
    ul.textContent = "";
    if (!list.length) {
      ul.hidden = true;
      empty.hidden = false;
      empty.textContent = state.noticeKind === "fav" ? "还没有人收藏你的话题" : "还没有评论与回复";
      return;
    }
    empty.hidden = true;
    ul.hidden = false;
    list.forEach(function (n) { ul.appendChild(feedRow(n)); });
  }

  /* ---------- 重画当前这一栏 ---------- */
  var lastKey = "";
  function viewKey() {
    var p = api.profile();
    return [state.tab, state.favKind, state.section, state.postKind, state.noticeKind,
      p.nick, p.signature, p.bio, p.avatar ? p.avatar.char + p.avatar.tone : "",
      api.favList().length, api.myComments().length, api.notices().length,
      api.topics().filter(function (t) { return api.isMe(t.author); }).length].join("|");
  }
  function renderActive() {
    lastKey = viewKey();
    if (state.tab === "posts") renderPosts();
    else if (state.tab === "notice") renderNotices();
    else renderFavs();
  }

  /* 弹窗里收藏、评论、删评论之后回来，内容有变才重画（没变就不动，焦点还在原处） */
  function refresh() {
    if (document.body.classList.contains("is-reading")) return;
    if (viewKey() !== lastKey) renderActive();
  }
  document.addEventListener("yz:fav", refresh);
  new MutationObserver(function () {
    if (document.body.classList.contains("is-reading")) return;
    setTimeout(refresh, 620);
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* ---------- 返回：原路返回 ----------
     同一标签页里从哪儿点进来的就退回哪儿（history.back() 连滚动位置一起还原）；
     新标签页或直接打开时没有上一页，用 referrer 或点链接时记下的来路；都没有才回首页。 */
  (function () {
    var back = $("pcBack");
    var root = new URL(document.baseURI);
    var fromCatalog = new URLSearchParams(location.search).get("from") === "catalog";
    function clean(u) {
      if (!u) return "";
      try {
        var url = new URL(u, location.href);
        if (url.origin !== location.origin) return "";
        var p = url.pathname.slice(root.pathname.length);
        if (!/^(index|catalog|pages\/[\w/-]+)\.html$/.test(p)) return "";
        if (p === "pages/account/personal.html") return "";
        return url.href;
      } catch (e) { return ""; }
    }
    var stored = "";
    try { stored = sessionStorage.getItem("yz.pc-from") || ""; } catch (e) {}
    var target = clean(document.referrer) || clean(stored) || (fromCatalog ? new URL("catalog.html", root).href : "");
    if (target) back.href = target;
    back.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (history.length > 1) { e.preventDefault(); history.back(); return; }
      if (target) { e.preventDefault(); location.href = target; }
    });
  })();

  paintProfile();
  paintTabs();
  paintSubs();
  renderActive();

  /* 从文章页按返回回来（没有走缓存时）：回到离开时的位置 */
  if (viewSaved && typeof viewSaved.y === "number" && viewSaved.y > 0) {
    var nav = null;
    try { nav = performance.getEntriesByType("navigation")[0]; } catch (e) {}
    if (nav && nav.type === "back_forward") {
      requestAnimationFrame(function () { window.scrollTo(0, viewSaved.y); });
    }
  }
})();