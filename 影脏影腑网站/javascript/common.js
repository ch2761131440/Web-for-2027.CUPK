/* ==========================================================================
   common.js —— 全站公共脚本
   负责：本地演示数据、话题榜（目录页前五 + 独立榜页）、收藏、评论与引用、个人中心三个列表。
   页面只调用 init，不在页面里重复写逻辑。
   ========================================================================== */

(function () {
  "use strict";

  var D = window.YZ || { topics: [], sections: [], comments: {}, article: {} };
  /* 当前昵称见下方「当前用户资料」：存在本地，可改 */

  var K = {
    cmts:   "yz5_comments",
    topics: "yz5_topics",
    favs:   "yz5_favs",
    seeded: "yz5_seeded",
    delc:   "yz5_deleted_comments",
    delt:   "yz5_deleted_topics",
    profile: "yz5_profile"
  };

  /* ---------- 基础工具 ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  /* ---------- 当前用户资料 ----------
     昵称、头像、签名、简介都存在本地。改名后旧昵称记进 nicks，
     全站评论与话题的署名、头像都跟着当前昵称走。 */
  function loadProfile() {
    var p = read(K.profile, null) || {};
    var nick = String(p.nick || D.nick || "cupk游客").trim().slice(0, 12) || "cupk游客";
    var nicks = [];
    (p.nicks || []).forEach(function (n) {
      if (n && n !== nick && nicks.indexOf(n) < 0) nicks.push(n);
    });
    return {
      nick: nick,
      nicks: nicks,
      /* 自定义过头像（首字 + 底色）之后，就不再跟着昵称变 */
      avatar: p.avatar && p.avatar.char ? { char: String(p.avatar.char).slice(0, 1), tone: p.avatar.tone || "" } : null,
      signature: String(p.signature || "").slice(0, 40),
      bio: String(p.bio || "").slice(0, 160)
    };
  }
  var PROFILE = loadProfile();
  var NICK = PROFILE.nick;
  function isMe(name) { return !!name && (name === NICK || PROFILE.nicks.indexOf(name) > -1); }
  /* 署名统一显示当前昵称：旧昵称留下的评论也跟着改名 */
  function dispName(name) { return isMe(name) ? NICK : (name || ""); }
  function saveProfile(next) {
    var now = loadProfile();
    var nick = String(next.nick || "").trim().slice(0, 12) || now.nick;
    var nicks = now.nicks.slice();
    if (nick !== now.nick && nicks.indexOf(now.nick) < 0) nicks.unshift(now.nick);
    write(K.profile, {
      nick: nick,
      nicks: nicks.slice(0, 20),
      avatar: next.avatar && next.avatar.char ? { char: String(next.avatar.char).slice(0, 1), tone: next.avatar.tone || "" } : null,
      signature: String(next.signature || "").slice(0, 40),
      bio: String(next.bio || "").slice(0, 160)
    });
    PROFILE = loadProfile();
    NICK = PROFILE.nick;
    return PROFILE;
  }
  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function nowStr() {
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : "" + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
           " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.appendChild(document.createTextNode(text));
    return node;
  }
  function cut(s, n) {
    s = s || "";
    return s.length > n ? s.slice(0, n) + "…" : s;
  }
  function sectionName(name) {
    var list = D.sections || [];
    for (var i = 0; i < list.length; i++) if (list[i].name === name) return list[i].name;
    return name || "";
  }

  /* ---------- 删除：只记在浏览器里，不改 data.js ---------- */
  function deletedComments() { return read(K.delc, []); }
  function deletedTopics() { return read(K.delt, []); }
  function isDeletedComment(id) { return deletedComments().indexOf(id) >= 0; }
  function isDeletedTopic(id) { return deletedTopics().indexOf(id) >= 0; }
  function deleteComment(id) {
    var list = deletedComments();
    if (list.indexOf(id) >= 0) return;
    list.push(id);
    write(K.delc, list);
    var favs = favList().filter(function (f) { return f.key !== "comment:" + id; });
    write(K.favs, favs);
  }
  function deleteTopic(id) {
    var list = deletedTopics();
    if (list.indexOf(id) >= 0) return;
    list.push(id);
    write(K.delt, list);
    var local = read(K.topics, []).filter(function (t) { return t.id !== id; });
    write(K.topics, local);
    var favs = favList().filter(function (f) { return f.key !== "topic:" + id; });
    write(K.favs, favs);
  }

  /* ---------- 首次写入演示数据 ---------- */
  function seed() {
    if (read(K.seeded, false)) return;
    /* 本人的“发表”用公开影评短引，文本里保留出处，避免伪造原创评论 */
    var mine = [
      { id: "c_local_1", pageId: "t02", user: NICK, source: "豆瓣", time: "2026-12-11 21:05",
        text: "“假霸王，真虞姬。”——豆瓣影评标题", quote: null },
      { id: "c_local_2", pageId: "t01", user: NICK, source: "豆瓣", time: "2026-12-11 21:12",
        text: "“盛代元音落幕，虞姬也倒在了冷月清辉之下。”——豆瓣影评《元音意气尽，蝶衣何聊生》", quote: null },
      { id: "c_local_3", pageId: "t03", user: NICK, source: "抖音百科", time: "2026-12-11 21:18",
        text: "“京胡主题音乐共出现了九次，从《启幕》到《落幕》。”——抖音百科", quote: null },
      { id: "c_local_4", pageId: "t05", user: NICK, source: "影片", time: "2026-12-11 21:25",
        text: "“不疯魔不成活。”——影片台词", quote: null }
    ];
    var mytopics = [
      { id: "u1", section: "台词", title: "他太过纯粹，纯粹到世界里只有戏剧和小楼", author: NICK,
        time: "2026-12-11 19:20",
        body: ["“他太过纯粹，纯粹到他的世界里就只有戏剧和小楼。”——豆瓣影评《颜色不一样的烟火》"],
        sources: ["豆瓣影评《颜色不一样的烟火》"] }
    ];
    var favs = [
      { key: "comment:c_t01_2", type: "comment", title: "他入了戏，痴了情……",
        source: "话题：从“我本是男儿郎”到“我本是女娇娥”", url: "pages/discuss/board.html",
        time: "2026-12-12 09:00", text: "“他入了戏，痴了情，最后又在小楼口中一句‘错了，又错了’……”" },
      { key: "topic:u1", type: "topic", title: "他太过纯粹，纯粹到世界里只有戏剧和小楼",
        source: "影片：霸王别姬", url: "pages/discuss/board.html", time: "2026-12-12 09:10" },
    ];
    if (!read(K.cmts, []).length) write(K.cmts, mine);
    if (!read(K.topics, []).length) write(K.topics, mytopics);
    if (!read(K.favs, []).length) write(K.favs, favs);
    write(K.seeded, true);
  }

  /* ---------- 话题 ---------- */
  function allTopics() {
    var list = (D.topics || []).concat(read(K.topics, [])).filter(function (t) {
      return !isDeletedTopic(t.id);
    });
    list.sort(function (a, b) { return a.time < b.time ? 1 : -1; });
    return list;
  }
  function topicById(id) {
    var list = allTopics();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function topicTitle(id) {
    var t = topicById(id);
    return t ? t.title : (D.article && D.article.id === id ? D.article.title : "话题");
  }

  /* ---------- 收藏 ---------- */
  /* 话题详情页已删除：早期收藏里残留的 topic.html 链接统一回到话题榜 */
  function favList() {
    return read(K.favs, []).map(function (f) {
      if (!f || typeof f.url !== "string" || f.url.indexOf("pages/discuss/topic.html") !== 0) return f;
      var copy = {};
      for (var k in f) if (Object.prototype.hasOwnProperty.call(f, k)) copy[k] = f[k];
      copy.url = "pages/discuss/board.html";
      return copy;
    });
  }
  function isFav(key) {
    var list = favList();
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return true;
    return false;
  }
  function toggleFav(rec) {
    var list = favList();
    var hit = -1;
    for (var i = 0; i < list.length; i++) if (list[i].key === rec.key) { hit = i; break; }
    if (hit >= 0) list.splice(hit, 1);
    else { rec.time = nowStr(); list.unshift(rec); }
    write(K.favs, list);
    paintFav();
    document.dispatchEvent(new CustomEvent("yz:fav"));
  }
  function paintFav() {
    var buttons = document.querySelectorAll("[data-fav-key]");
    Array.prototype.forEach.call(buttons, function (btn) {
      var on = isFav(btn.getAttribute("data-fav-key"));
      if (btn.classList.contains("fav-star")) {
        /* 星形收藏键：只切换点亮状态，文字交给 aria-label */
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-label", on ? "已收藏" : "收藏");
      } else {
        btn.textContent = on ? "已收藏" : "收藏";
      }
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* 所有“收藏”按钮统一在这里处理，页面不再各写一套 */
  function bindFavClicks() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-fav-key]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var rec = {
        key: btn.getAttribute("data-fav-key"),
        type: btn.getAttribute("data-fav-type") || "",
        title: btn.getAttribute("data-fav-title") || "",
        source: btn.getAttribute("data-fav-source") || "",
        url: btn.getAttribute("data-fav-url") || ""
      };
      var text = btn.getAttribute("data-fav-text");
      if (text) rec.text = text;
      toggleFav(rec);
    });
  }

  /* ---------- 评论 ---------- */
  function commentsOf(pageId) {
    var fixed = ((D.comments && D.comments[pageId]) ? D.comments[pageId] : []).map(function (c) {
      if (c.isMine || !isMe(c.user)) return c;
      var one = {};
      for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k)) one[k] = c[k];
      one.isMine = true;
      return one;
    });
    var mine = read(K.cmts, []).filter(function (c) {
      return c.pageId === pageId && !isDeletedComment(c.id);
    }).map(function (c) {
      var copy = {};
      for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k)) copy[k] = c[k];
      copy.isMine = true;
      return copy;
    });
    return fixed.filter(function (c) { return !isDeletedComment(c.id); }).concat(mine);
  }
  function commentById(pageId, id) {
    var list = commentsOf(pageId);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  /* 把评论理成对话：顶层一条，下面挂着对它的回复；话题弹窗与文章评论区共用 */
  function threadsOf(pageId) {
    var list = commentsOf(pageId);
    var byId = {};
    list.forEach(function (c) { byId[c.id] = c; });
    function rootOf(c, depth) {
      var up = c.parent ? byId[c.parent] : (c.quote && c.quote.id ? byId[c.quote.id] : null);
      if (!up || depth > 8) return null;
      return rootOf(up, depth + 1) || up.id;
    }
    var tops = [], kids = {}, rootBy = {};
    list.forEach(function (c) {
      var root = rootOf(c, 0);
      if (!root) { tops.push(c); rootBy[c.id] = c.id; return; }
      (kids[root] = kids[root] || []).push(c);
      rootBy[c.id] = root;
    });
    function byTime(a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; }
    tops.sort(byTime);
    Object.keys(kids).forEach(function (k) { kids[k].sort(byTime); });
    return { tops: tops, kids: kids, rootBy: rootBy, total: list.length };
  }

  /* ---------- 文章页底部评论区：对话结构照话题弹窗，配色换成纸面 ---------- */
  var CC_REPLY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  function shortDate(s) { return (s || "").replace(/^\d{4}-/, ""); }

  function renderComments(pageId, box, state) {
    var list = document.getElementById("clist");
    if (!list) return;
    list.textContent = "";
    var data = threadsOf(pageId);
    var countEl = document.getElementById("ccount");
    if (countEl) countEl.textContent = "共 " + data.total + " 条";

    if (!data.tops.length) {
      list.appendChild(el("li", "cc-empty", "还没有评论。"));
      return;
    }
    var expanded = (state && state.expanded) || {};

    /* 一条评论：头像在左，名字、正文、时间、回复与更多在右；楼中楼缩进一档 */
    function commentNode(c, top, rootId, kidCount) {
      var li = el("li", top ? "cc cc--reply" : "cc");
      li.id = c.id;

      var av = el("span", "cc-av", avChar(c.user));
      av.style.setProperty("--av", avTone(c.user));
      av.setAttribute("aria-hidden", "true");
      li.appendChild(av);

      var main = el("div", "cc-main");
      var who = el("div", "cc-who");
      who.appendChild(el("span", "cc-name", dispName(c.user) || NICK));
      main.appendChild(who);

      var text = el("p", "cc-text");
      var to = c.replyTo || (c.quote && c.quote.user) || "";
      if (top && to && to !== top.user) text.appendChild(el("span", "cc-to", "回复 @" + dispName(to)));
      text.appendChild(document.createTextNode(c.text));
      main.appendChild(text);

      main.appendChild(el("div", "cc-meta", shortDate(c.time) + (c.source ? " · 来源：" + c.source : "")));

      var ops = el("div", "cc-ops");
      var rb = el("button", "cc-op cc-reply");
      rb.type = "button";
      rb.setAttribute("data-reply", c.id);
      rb.setAttribute("data-root", rootId);
      rb.setAttribute("aria-label", "回复 " + (dispName(c.user) || ""));
      rb.innerHTML = CC_REPLY_ICON + "<span>" + (kidCount ? String(kidCount) : "回复") + "</span>";
      ops.appendChild(rb);

      if (c.isMine) {
        var more = el("button", "cc-more", "···");
        more.type = "button";
        more.setAttribute("data-more", c.id);
        more.setAttribute("aria-label", "更多");
        ops.appendChild(more);
      }
      main.appendChild(ops);
      li.appendChild(main);

      if (!top && kidCount) {
        var kidsList = data.kids[c.id] || [];
        var ul = el("ul", "cc-replies");
        (expanded[c.id] ? kidsList : kidsList.slice(0, 1)).forEach(function (k) {
          ul.appendChild(commentNode(k, c, c.id, 0));
        });
        main.appendChild(ul);
        if (kidsList.length > 1) {
          var moreR = el("button", "cc-expand", expanded[c.id] ? "收起回复" : "展开 " + (kidsList.length - 1) + " 条回复");
          moreR.type = "button";
          moreR.setAttribute("data-expand", c.id);
          main.appendChild(moreR);
        }
      }
      return li;
    }

    data.tops.forEach(function (c) {
      var kidsList = data.kids[c.id] || [];
      list.appendChild(commentNode(c, null, c.id, kidsList.length));
    });
    paintFav();
  }

  function initComments() {
    var box = document.getElementById("comments");
    if (!box) return;
    var pageId = box.getAttribute("data-page");
    var form = document.getElementById("cform");
    var input = document.getElementById("cinput");
    var preview = document.getElementById("quotePreview");
    var hint = document.getElementById("chint");
    if (!pageId || !form || !input || !preview) return;

    /* 评论数放到标题右侧 */
    var head = box.querySelector(".chead");
    if (head && !document.getElementById("ccount")) {
      var cnt = el("span", "ccount");
      cnt.id = "ccount";
      head.appendChild(cnt);
    }

    var reply = null, expanded = {}, stepTimer = 0;
    var state = { expanded: expanded };

    function paint() { renderComments(pageId, box, state); }

    function showPreview() {
      preview.textContent = "";
      if (!reply) { preview.className = "quote-preview"; return; }
      preview.className = "quote-preview on";
      preview.appendChild(el("span", "qtext", "回复 @" + (dispName(reply.user) || "") + "：" + cut(reply.text, 70)));
      var cancel = el("button", "cancel", "取消");
      cancel.type = "button";
      cancel.addEventListener("click", function () {
        reply = null;
        showPreview();
        if (hint) hint.textContent = "";
      });
      preview.appendChild(cancel);
    }

    /* “···”三步走：··· → 删除 → 确认删除；停手 2.8 秒自动收回 */
    function setStep(btn, step) {
      btn.setAttribute("data-step", step);
      btn.textContent = step === "0" ? "···" : step === "1" ? "删除" : "确认删除";
      btn.classList.toggle("is-danger", step === "2");
      clearTimeout(stepTimer);
      if (step !== "0") stepTimer = setTimeout(function () { if (btn.isConnected) setStep(btn, "0"); }, 2800);
    }

    box.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button") : null;
      if (!btn) return;

      var replyId = btn.getAttribute("data-reply");
      if (replyId) {
        var target = commentById(pageId, replyId);
        if (!target) return;
        var root = btn.getAttribute("data-root");
        reply = { id: target.id, root: root, user: target.user, text: target.text,
                  to: target.id === root ? null : target.user };
        showPreview();
        input.focus();
        return;
      }

      var expandId = btn.getAttribute("data-expand");
      if (expandId) {
        expanded[expandId] = !expanded[expandId];
        paint();
        return;
      }

      var moreId = btn.getAttribute("data-more");
      if (moreId) {
        var step = btn.getAttribute("data-step") || "0";
        if (step === "2") {
          var kids = threadsOf(pageId).kids[moreId] || [];
          [moreId].concat(kids.map(function (k) { return k.id; })).forEach(function (x) { deleteComment(x); });
          paint();
        } else {
          setStep(btn, step === "0" ? "1" : "2");
        }
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) { input.focus(); return; }

      var rec = {
        id: uid("c_"),
        pageId: pageId,
        user: NICK,
        time: nowStr(),
        text: text,
        parent: reply ? reply.root : null,
        replyTo: reply ? reply.to : null,
        quote: reply ? { id: reply.id, user: reply.user, text: reply.text } : null
      };
      var mine = read(K.cmts, []);
      mine.unshift(rec);
      write(K.cmts, mine);

      input.value = "";
      if (reply) expanded[reply.root] = true;
      reply = null;
      showPreview();
      if (hint) hint.textContent = "";
      paint();

      var li = document.getElementById(rec.id);
      if (li) {
        li.classList.add("flash");
        li.scrollIntoView({ block: "nearest" });
        setTimeout(function () { li.classList.remove("flash"); }, 1600);
      }
    });

    paint();
    flashFromHash();
  }

  /* ---------- 跳转后轻微闪烁 ---------- */
  function flashFromHash() {
    var id = "";
    try { id = decodeURIComponent(location.hash.replace(/^#/, "")); } catch (e) { id = ""; }
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    setTimeout(function () {
      target.classList.add("flash");
      target.scrollIntoView({ block: "center" });
      setTimeout(function () { target.classList.remove("flash"); }, 1600);
    }, 120);
  }

  /* ---------- 话题榜：目录页与独立榜页共用同一套排序、行结构与热度 ---------- */

  // 热度 = 该话题的评论条数。
  function heatOf(id) { return commentsOf(id).length; }

  // 热度从高到低；热度相同按发布时间从新到旧。
  function sortByHeat(list) {
    return list.slice().sort(function (a, b) {
      var diff = heatOf(b.id) - heatOf(a.id);
      if (diff) return diff;
      return a.time < b.time ? 1 : -1;
    });
  }

  // 榜页行尾的小图标：评论数前的对话气泡。
  function bubbleIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M4 5h16v11H9l-5 4z");
    svg.appendChild(path);
    return svg;
  }

  /* 一条话题：序号 / 标题与摘要 / 热度 / 收藏。
     整行可点开详情弹窗（.hit 的伪元素盖住整行），收藏按钮单独响应。
     withCount 为真时在热度条右侧附上评论条数。 */
  function boardRow(t, i, withCount) {
    var bar = el("div", "bar");
    /* --i 决定逐行入场的错峰顺序 */
    bar.style.setProperty("--i", i);
    bar.dataset.topicId = t.id;

    /* 序号：01、02…… */
    bar.appendChild(el("span", "rk", (i + 1 < 10 ? "0" : "") + (i + 1)));

    var link = el("a", "hit");
    /* 话题详情已改成弹窗，没有独立页面：这一行只负责打开弹窗，仍可用键盘操作 */
    link.setAttribute("role", "button");
    link.tabIndex = 0;
    link.appendChild(el("span", "tt", t.title));
    if (t.body && t.body.length) link.appendChild(el("span", "sm", t.body[0]));
    bar.appendChild(link);

    var meta = el("span", "meta");
    var heat = el("span", "heat");
    heat.setAttribute("role", "img");
    heat.appendChild(el("i"));
    meta.appendChild(heat);
    if (withCount) {
      var cnt = el("span", "cnt");
      cnt.appendChild(bubbleIcon());
      cnt.appendChild(el("b", null, String(heatOf(t.id))));
      meta.appendChild(cnt);
    }
    bar.appendChild(meta);

    var fav = el("button", "linkbtn fav");
    fav.type = "button";
    fav.setAttribute("data-fav-key", "topic:" + t.id);
    fav.setAttribute("data-fav-type", "topic");
    fav.setAttribute("data-fav-title", t.title);
    fav.setAttribute("data-fav-source", "影片：" + (D.film && D.film.title ? D.film.title : "霸王别姬"));
    fav.setAttribute("data-fav-url", "pages/discuss/board.html");
    bar.appendChild(fav);
    return bar;
  }

  /* 条长相对于当前最高评论数计算；返回页面时也更新。 */
  function paintHeat(board) {
    var rows = Array.from(board.querySelectorAll(".bar"));
    var counts = rows.map(function (row) { return heatOf(row.dataset.topicId); });
    var max = Math.max.apply(null, counts.concat([1]));
    rows.forEach(function (row, i) {
      var heat = row.querySelector(".heat");
      var ratio = counts[i] / max;
      heat.style.setProperty("--h", ratio * 100 + "%");
      heat.setAttribute("aria-label", ratio ? "评论量为本榜最高值的 " + Math.round(ratio * 100) + "%" : "暂无评论");
      var cnt = row.querySelector(".cnt");
      if (cnt) {
        cnt.querySelector("b").textContent = String(counts[i]);
        cnt.setAttribute("aria-label", counts[i] + " 条评论");
      }
    });
  }

  /* ---------- 目录页 ---------- */
  function initCatalog() {
    var board = document.getElementById("board");
    if (!board) return;

    /* 目录页只放当前影片的话题榜；搜索影片名的判断在首页完成 */
    var film = D.film || {};
    var fh = document.getElementById("filmtitle");
    var fm = document.getElementById("filmmeta");
    if (fh) fh.textContent = film.title || "霸王别姬";
    if (fm) {
      fm.textContent = "";
      [film.year && film.year + " 年", film.director && "导演 " + film.director, film.runtime]
        .filter(Boolean).forEach(function (value) { fm.appendChild(el("span", null, value)); });
      if (!fm.children.length) fm.textContent = film.meta || "";
    }

    /* 目录页只留热度前五；完整榜单在独立榜页 pages/discuss/board.html */
    var list = sortByHeat(allTopics()).slice(0, 5);
    board.textContent = "";
    if (!list.length) {
      board.appendChild(el("p", "empty", "还没有话题。"));
      return;
    }
    list.forEach(function (t, i) { board.appendChild(boardRow(t, i, false)); });
    paintFav();
    paintHeat(board);
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) paintHeat(board);
    });
  }

  /* ---------- 独立话题榜页 ---------- */
  function initBoardPage() {
    var board = document.getElementById("board");
    if (!board) return;

    /* 排序：热度 / 最新 / 最早。allTopics() 本身按时间从新到旧。 */
    var SORTS = {
      heat: { label: "热度", list: function () { return sortByHeat(allTopics()); } },
      new:  { label: "最新", list: function () { return allTopics(); } },
      old:  { label: "最早", list: function () { return allTopics().reverse(); } }
    };
    var current = "heat";

    /* stagger：每行的入场延迟（毫秒）。首次渲染慢一点，换排序时更快。 */
    function render(stagger) {
      board.textContent = "";
      var list = SORTS[current].list();
      if (!list.length) {
        board.appendChild(el("p", "empty", "还没有话题。"));
        return;
      }
      list.forEach(function (t, i) {
        var row = boardRow(t, i, true);
        row.style.setProperty("--d", Math.min(i, 12) * stagger + "ms");
        row.classList.add("enter");
        board.appendChild(row);
      });
      paintFav();
      paintHeat(board);
    }

    /* ---- 排序下拉：触发器 + 列表，开关全部由脚本控制 ---- */
    var sortBtn = document.getElementById("sortBtn");
    var sortList = document.getElementById("sortList");
    var sortLabel = document.getElementById("sortLabel");

    function setMenu(open) {
      sortList.hidden = !open;
      sortBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function setSort(key) {
      current = key;
      sortLabel.textContent = SORTS[key].label;
      Array.prototype.forEach.call(sortList.querySelectorAll("button"), function (b) {
        b.classList.toggle("is-on", b.getAttribute("data-sort") === key);
      });
      render(22);
    }
    sortBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setMenu(sortList.hidden);
    });
    sortList.addEventListener("click", function (e) {
      var item = e.target.closest("button[data-sort]");
      if (!item) return;
      setMenu(false);
      setSort(item.getAttribute("data-sort"));
    });
    document.addEventListener("click", function () { setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });

    /* ---- 撰写：右下角圆形按钮，点击后变形为编辑框 ---- */
    var fab = document.getElementById("composeFab");
    var veil = document.getElementById("composeVeil");
    var form = document.getElementById("composer");
    var closeBtn = document.getElementById("composerClose");
    var title = document.getElementById("tTitle");
    var body = document.getElementById("tBody");
    var count = document.getElementById("tCount");
    var scrollbar = 0;

    function setComposing(on) {
      document.body.classList.toggle("is-composing", on);
      fab.setAttribute("aria-expanded", on ? "true" : "false");
      form.setAttribute("aria-hidden", on ? "false" : "true");
      /* 打开时锁住页面滚动，并补上滚动条消失的那点宽度，避免整页横向抖一下 */
      if (on) {
        scrollbar = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.overflow = "hidden";
        if (scrollbar) document.body.style.paddingRight = scrollbar + "px";
      } else {
        document.documentElement.style.overflow = "";
        document.body.style.paddingRight = "";
      }
    }
    function openComposer() {
      setComposing(true);
      /* 等编辑框长开再落焦，避免光标在变形途中闪 */
      setTimeout(function () { title.focus(); }, 420);
    }
    function closeComposer() {
      setComposing(false);
      fab.focus();
    }

    fab.addEventListener("click", openComposer);
    closeBtn.addEventListener("click", closeComposer);
    veil.addEventListener("click", closeComposer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("is-composing")) closeComposer();
    });

    /* Tab 在编辑框内循环，不会跑到被遮住的页面上；Ctrl / ⌘ + Enter 直接发布 */
    form.addEventListener("keydown", function (e) {
      if (e.key === "Tab") {
        var stops = Array.prototype.slice.call(form.querySelectorAll("button, input, textarea"));
        var first = stops[0], last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (form.requestSubmit) form.requestSubmit();
        else form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    });

    function updateCount() {
      var n = (title.value || "").length;
      count.textContent = n + " / 60";
      count.classList.toggle("on", n > 0);
    }
    title.addEventListener("input", function () {
      title.removeAttribute("aria-invalid");
      updateCount();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = (title.value || "").trim();
      if (!t) {
        /* 标题为空：抖一下并把光标放回去，不弹文字提示 */
        title.setAttribute("aria-invalid", "true");
        form.classList.remove("is-shake");
        void form.offsetWidth;            // 强制重排，让动画可以连续重播
        form.classList.add("is-shake");
        title.focus();
        return;
      }

      var topic = {
        id: uid("u_"),
        title: t,
        author: NICK,
        time: nowStr(),
        cover: randomCover(),
        body: (body.value || "").split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean)
      };
      var mine = read(K.topics, []);
      mine.unshift(topic);
      write(K.topics, mine);

      title.value = "";
      body.value = "";
      updateCount();
      closeComposer();

      /* 留在本页：切到“最新”，让新话题出现在榜首并亮一下 */
      setSort("new");
      setTimeout(function () {
        var row = board.querySelector('[data-topic-id="' + topic.id + '"]');
        if (!row) return;
        row.classList.add("is-new");
        row.scrollIntoView({ block: "center", behavior: "smooth" });
        setTimeout(function () { row.classList.remove("is-new"); }, 2800);
      }, 400);
    });

    /* ---- 顶栏进度线 + 中部品牌位切换 ---- */
    var progress = document.getElementById("scrollbar");
    var brand = document.getElementById("boardBrand");
    var headTitle = document.getElementById("boardHeadTitle");
    var topbar = document.querySelector(".topbar");
    var pending = false;
    function drawProgress() {
      pending = false;
      var doc = document.documentElement;
      var range = doc.scrollHeight - doc.clientHeight;
      var ratio = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      if (progress) progress.style.setProperty("--scroll", ratio.toFixed(4));
      /* 侧边大标题完全滑出（藏到顶栏后面）后，顶栏中部由「霸王别姬」换成「话题榜」 */
      if (brand && headTitle && topbar) {
        brand.classList.toggle("is-scrolled", headTitle.getBoundingClientRect().bottom <= topbar.getBoundingClientRect().bottom);
      }
    }
    function queueProgress() {
      if (!pending) { pending = true; requestAnimationFrame(drawProgress); }
    }
    window.addEventListener("scroll", queueProgress, { passive: true });
    window.addEventListener("resize", queueProgress);

    render(45);
    drawProgress();
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) { paintHeat(board); drawProgress(); }
    });
  }

  /* ---------- 话题详情弹窗：点榜单行后，该行原地长成弹窗；弹窗外压暗并模糊 ---------- */

  // 头像：取用户名里的一个字，配一个低饱和底色；同一个名字永远是同一个颜色
  var AV_TONES = ["#8f2a22", "#3f4a4f", "#5a4636", "#4b3d4f", "#3c4a3c", "#6b5a48"];
  function hashTone(name) {
    var sum = 0, s = name || "";
    for (var i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return AV_TONES[sum % AV_TONES.length];
  }
  /* 我的头像：没自定义过就跟着昵称走（取昵称末字）；自定义过之后固定下来 */
  function myAvatar() {
    if (PROFILE.avatar) return { char: PROFILE.avatar.char, tone: PROFILE.avatar.tone || hashTone(NICK) };
    return { char: (NICK || "游").slice(-1), tone: hashTone(NICK) };
  }
  function avChar(name) { return isMe(name) ? myAvatar().char : (name || "游").slice(-1); }
  function avTone(name) { return isMe(name) ? myAvatar().tone : hashTone(name); }
  function avNode(name) {
    var span = el("span", "tavatar", avChar(name));
    span.style.setProperty("--av", avTone(name));
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  /* 封面：话题写了 cover 就用它；用户发起的话题（含演示用的话题）随机配一张，优先挑还没用过的 */
  function randomCover() {
    var table = D.covers || {};
    var keys = Object.keys(table);
    if (!keys.length) return "";
    var used = {};
    read(K.topics, []).forEach(function (x) { if (x.cover) used[x.cover] = 1; });
    var free = keys.filter(function (k) { return !used[k]; });
    var pool = free.length ? free : keys;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function coverKey(t) {
    var table = D.covers || {};
    if (t.cover && table[t.cover]) return t.cover;
    /* 站点自带话题都配好了封面；万一漏配，仍进原来的详情页 */
    if ((D.topics || []).some(function (x) { return x.id === t.id; })) return null;
    var pick = randomCover();
    if (!pick) return null;
    var mine = read(K.topics, []);                           // 配好就记下来，免得每次打开都换一张
    mine.forEach(function (x) { if (x.id === t.id) x.cover = pick; });
    write(K.topics, mine);
    return pick;
  }

  /* 没有弹窗标记的页面（个人中心）由脚本补一份：结构与榜页一致，弹窗逻辑与样式共用 */
  function ensureTopicModal() {
    if (document.getElementById("tmodal")) return;
    var box = document.createElement("div");
    box.innerHTML =
      '<div class="tmodal-veil" id="tmodalVeil" aria-hidden="true"></div>' +
      '<article class="tmodal" id="tmodal" role="dialog" aria-modal="true" aria-labelledby="tmodalHeadline" aria-hidden="true" tabindex="-1">' +
        '<div class="tmodal__inner" id="tmodalInner">' +
          '<div class="tmodal__cover" id="tmodalCover">' +
            '<img id="tmodalImg" alt="" decoding="async">' +
            '<h2 class="tmodal__poster" id="tmodalHeadline"></h2>' +
          '</div>' +
          '<div class="tmodal__side">' +
            '<header class="tmodal__top">' +
              '<span class="tavatar" id="tmodalAvatar" aria-hidden="true"></span>' +
              '<span class="tmodal__author" id="tmodalAuthor"></span>' +
              '<span class="tmodal__time" id="tmodalTime"></span>' +
              '<button class="fav-star" id="tmodalFav" type="button" aria-label="收藏">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.6l6.1-.8z"/></svg>' +
              '</button>' +
            '</header>' +
            '<div class="tmodal__scroll" id="tmodalScroll">' +
              '<div class="tmodal__body" id="tmodalBody"></div>' +
              '<p class="tmodal__src" id="tmodalSrc" hidden></p>' +
              '<p class="tmodal__count" id="tmodalCount"></p>' +
              '<ul class="tmodal__clist" id="tmodalClist"></ul>' +
            '</div>' +
            '<div class="tmodal__foot">' +
              '<div class="tmodal__quote" id="tmodalQuote" hidden></div>' +
              '<form class="tmodal__form" id="tmodalForm">' +
                '<input id="tmodalInput" type="text" maxlength="200" autocomplete="off" placeholder="说点什么……">' +
                '<button class="f-submit" type="submit">发送</button>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    while (box.firstChild) document.body.appendChild(box.firstChild);
  }

  function initTopicModal() {
    var modal = document.getElementById("tmodal");
    var inner = document.getElementById("tmodalInner");
    if (!modal || !inner) return;

    var veil = document.getElementById("tmodalVeil");
    var cover = document.getElementById("tmodalCover");
    var img = document.getElementById("tmodalImg");
    var headline = document.getElementById("tmodalHeadline");
    var avatar = document.getElementById("tmodalAvatar");
    var author = document.getElementById("tmodalAuthor");
    var time = document.getElementById("tmodalTime");
    var fav = document.getElementById("tmodalFav");
    var scroll = document.getElementById("tmodalScroll");
    var bodyEl = document.getElementById("tmodalBody");
    var srcEl = document.getElementById("tmodalSrc");
    var countEl = document.getElementById("tmodalCount");
    var clist = document.getElementById("tmodalClist");
    var form = document.getElementById("tmodalForm");
    var input = document.getElementById("tmodalInput");
    var quoteBox = document.getElementById("tmodalQuote");
    var board = document.getElementById("board");

    var BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';

    var topic = null, origin = null, reply = null, scrollbar = 0, timer = 0, stepTimer = 0;
    var expanded = {};

    /* 弹窗最终停在哪：四周留出呼吸；窄屏改成上下两段（封面上、正文与评论在下） */
    function layout() {
      var vw = window.innerWidth, vh = window.innerHeight;
      var narrow = vw < 760;
      var mx = narrow ? 12 : Math.max(20, Math.min(56, Math.round(vw * 0.05)));
      var my = narrow ? 12 : Math.max(20, Math.min(56, Math.round(vh * 0.06)));
      var w = Math.min(1040, vw - mx * 2), h = Math.min(680, vh - my * 2);
      var cw = narrow ? w : Math.min(Math.round(h * 0.75), Math.round(w * 0.46));
      var ch = narrow ? Math.min(Math.round(h * 0.42), Math.round(w * 4 / 3)) : h;
      return { narrow: narrow, w: w, h: h, x: Math.round((vw - w) / 2), y: Math.round((vh - h) / 2), cw: cw, ch: ch };
    }
    function place(r, radius) {
      modal.style.left = r.x + "px";
      modal.style.top = r.y + "px";
      modal.style.width = r.w + "px";
      modal.style.height = r.h + "px";
      modal.style.borderRadius = radius + "px";
    }
    /* 内层一次定到最终尺寸：变形途中不重排，只由外框裁切 */
    function settle() {
      var L = layout();
      inner.style.width = L.w + "px";
      inner.style.height = L.h + "px";
      cover.style.width = L.cw + "px";
      cover.style.height = L.ch + "px";
      modal.classList.toggle("is-narrow", L.narrow);
      return L;
    }
    function lockScroll(on) {
      if (on) {
        scrollbar = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.overflow = "hidden";
        if (scrollbar) document.body.style.paddingRight = scrollbar + "px";
      } else {
        document.documentElement.style.overflow = "";
        document.body.style.paddingRight = "";
      }
    }

    /* 把评论理成对话：顶层一条，下面挂着对它的回复（与文章评论区共用 threadsOf） */
    function threads() { return threadsOf(topic.id); }

    function shortTime(s) { return (s || "").replace(/^\d{4}-/, ""); }

    function opButton(cls, label, svg) {
      var b = el("button", "tc__op" + (cls ? " " + cls : ""));
      b.type = "button";
      b.setAttribute("aria-label", label);
      b.innerHTML = svg;
      return b;
    }

    /* 一条评论：头像、名字（作者带朱红标）、正文、时间、回复 / 更多 */
    function commentNode(c, top, rootId, kidCount) {
      var li = el("li", top ? "tc tc--reply" : "tc");
      li.id = "tm_" + c.id;
      li.appendChild(avNode(c.user));

      var main = el("div", "tc__main");
      var who = el("div", "tc__who");
      who.appendChild(el("span", "tc__name", dispName(c.user) || NICK));
      if (c.user === topic.author || (isMe(c.user) && isMe(topic.author))) who.appendChild(el("span", "tc__tag", "作者"));
      main.appendChild(who);

      var text = el("p", "tc__text");
      var to = c.replyTo || (c.quote && c.quote.user) || "";
      if (top && to && to !== top.user) text.appendChild(el("span", "tc__to", "回复 @" + dispName(to)));
      text.appendChild(document.createTextNode(c.text));
      main.appendChild(text);

      main.appendChild(el("div", "tc__meta", shortTime(c.time) + (c.source ? " · 来源：" + c.source : "")));

      var ops = el("div", "tc__ops");
      var rb = opButton("tc__reply", "回复", BUBBLE);
      rb.setAttribute("data-reply", c.id);
      rb.setAttribute("data-root", rootId);
      rb.appendChild(el("span", null, kidCount ? String(kidCount) : "回复"));
      ops.appendChild(rb);

      if (c.isMine) {
        var more = el("button", "tc__more", "···");
        more.type = "button";
        more.setAttribute("data-more", c.id);
        more.setAttribute("aria-label", "更多");
        ops.appendChild(more);
      }
      main.appendChild(ops);

      li.appendChild(main);
      return li;
    }

    function renderComments() {
      clist.textContent = "";
      var data = threads();
      countEl.textContent = "共 " + data.total + " 条评论";
      if (!data.tops.length) {
        clist.appendChild(el("li", "tc-empty", "还没有评论。"));
        return;
      }
      data.tops.forEach(function (c) {
        var kids = data.kids[c.id] || [];
        var li = commentNode(c, null, c.id, kids.length);
        if (kids.length) {
          var main = li.querySelector(".tc__main");
          var ul = el("ul", "tc__replies");
          (expanded[c.id] ? kids : kids.slice(0, 1)).forEach(function (k) {
            ul.appendChild(commentNode(k, c, c.id, 0));
          });
          main.appendChild(ul);
          if (kids.length > 1) {
            var more = el("button", "tc__expand", expanded[c.id] ? "收起回复" : "展开 " + (kids.length - 1) + " 条回复");
            more.type = "button";
            more.setAttribute("data-expand", c.id);
            main.appendChild(more);
          }
        }
        clist.appendChild(li);
      });
    }

    function showReply() {
      quoteBox.textContent = "";
      quoteBox.hidden = !reply;
      input.placeholder = reply ? "回复 @" + dispName(reply.user) + "……" : "说点什么……";
      if (!reply) return;
      quoteBox.appendChild(el("span", null, "回复 @" + dispName(reply.user)));
      var cancel = el("button", null, "取消");
      cancel.type = "button";
      cancel.addEventListener("click", function () {
        reply = null;
        showReply();
        input.focus();
      });
      quoteBox.appendChild(cancel);
    }

    function fill(t, key) {
      topic = t;
      var cov = (D.covers || {})[key] || {};
      /* 留白不在角上的照片：按坐标把字写进那块留白（x/y/w 为封面百分比），并跟着纸片微转、单独缩放 */
      var placed = cov.x != null && cov.y != null;
      modal.classList.toggle("is-light", cov.tone === "light");
      modal.classList.toggle("is-bottom", cov.pos === "bottom");
      modal.classList.toggle("is-right", cov.align === "right");
      modal.classList.toggle("is-placed", placed);
      ["--px", "--py", "--pw", "--prot", "--pscale"].forEach(function (p) { modal.style.removeProperty(p); });
      if (placed) {
        modal.style.setProperty("--px", cov.x);
        modal.style.setProperty("--py", cov.y);
        modal.style.setProperty("--pw", cov.w || "60%");
        modal.style.setProperty("--prot", (cov.rot || 0) + "deg");
        modal.style.setProperty("--pscale", String(cov.scale || 1));
      }
      img.src = "images/discuss/cover-" + key + ".jpg";
      headline.textContent = t.title;
      avatar.textContent = avChar(t.author);
      avatar.style.setProperty("--av", avTone(t.author));
      author.textContent = dispName(t.author) || NICK;
      time.textContent = t.time || "";

      fav.setAttribute("data-fav-key", "topic:" + t.id);
      fav.setAttribute("data-fav-type", "topic");
      fav.setAttribute("data-fav-title", t.title);
      fav.setAttribute("data-fav-source", "影片：" + (D.film && D.film.title ? D.film.title : "霸王别姬"));
      fav.setAttribute("data-fav-url", "pages/discuss/board.html");
      paintFav();

      bodyEl.textContent = "";
      (t.body || []).forEach(function (p) { bodyEl.appendChild(el("p", null, p)); });
      var hasSrc = !!(t.sources && t.sources.length);
      srcEl.hidden = !hasSrc;
      srcEl.textContent = hasSrc ? "资料：" + t.sources.join(" / ") : "";

      reply = null;
      expanded = {};
      showReply();
      renderComments();
    }

    /* 打开之后把某条评论滚到眼前闪一下：个人中心的通知、我的评论点进来时用 */
    function focusComment(id) {
      if (!id || !topic) return;
      var data = threads();
      var root = data.rootBy[id];
      if (!root) return;
      if (root !== id) expanded[root] = true;
      renderComments();
      var li = document.getElementById("tm_" + id);
      if (!li) return;
      li.scrollIntoView({ block: "center" });
      li.classList.add("flash");
      setTimeout(function () { li.classList.remove("flash"); }, 1700);
    }

    function open(row, focusId) {
      /* 榜页的行用 data-topic-id；个人中心的话题卡与通知行用 data-topic-open */
      var t = topicById(row.getAttribute("data-topic-id") || row.getAttribute("data-topic-open"));
      var key = t && coverKey(t);
      if (!key) return;
      origin = row;
      fill(t, key);
      var L = settle();
      var from = row.getBoundingClientRect();
      clearTimeout(timer);
      place({ x: from.left, y: from.top, w: from.width, h: from.height }, 20);
      document.body.classList.add("is-reading");
      modal.setAttribute("aria-hidden", "false");
      lockScroll(true);
      void modal.offsetWidth;                 // 先落回那一行的大小，再让它长开
      place({ x: L.x, y: L.y, w: L.w, h: L.h }, 28);
      scroll.scrollTop = 0;
      if (focusId) {
        focusComment(focusId);
        /* 弹窗长开后内容区才定好高度，再对一次位置 */
        setTimeout(function () { if (topic) focusComment(focusId); }, 520);
      }
      setTimeout(function () { modal.focus(); }, 460);
    }

    function close() {
      if (!topic) return;
      document.body.classList.remove("is-reading");
      modal.setAttribute("aria-hidden", "true");
      lockScroll(false);
      if (origin) {
        var to = origin.getBoundingClientRect();
        place({ x: to.left, y: to.top, w: to.width, h: to.height }, 20);
      }
      var back = origin && (origin.querySelector(".hit") || origin);
      clearTimeout(timer);
      timer = setTimeout(function () { topic = null; origin = null; }, 580);
      if (back) back.focus();
    }

    /* 所有话题都走弹窗：站点话题按封面表，用户话题随机配一张封面 */
    if (board) {
      board.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var link = e.target.closest ? e.target.closest("a.hit") : null;
        if (!link) return;
        var row = link.closest(".bar");
        if (!row) return;
        var t = topicById(row.getAttribute("data-topic-id"));
        if (!t || !coverKey(t)) return;
        e.preventDefault();
        open(row);
      });
    }
    /* 键盘：焦点在一行上时按回车或空格也能打开 */
    if (board) {
      board.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        var link = e.target.closest ? e.target.closest("a.hit") : null;
        if (!link) return;
        var row = link.closest(".bar");
        if (!row) return;
        var t = topicById(row.getAttribute("data-topic-id"));
        if (!t || !coverKey(t)) return;
        e.preventDefault();
        open(row);
      });
    }
    /* 页面上的话题卡（个人中心）也走同一个弹窗：封面原地长成弹窗 */
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var card = e.target.closest ? e.target.closest("[data-topic-open]") : null;
      if (!card) return;
      var t = topicById(card.getAttribute("data-topic-open"));
      if (!t || !coverKey(t)) return;
      e.preventDefault();
      open(card, card.getAttribute("data-topic-comment") || "");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest ? e.target.closest("[data-topic-open]") : null;
      if (!card || card !== document.activeElement) return;
      var t = topicById(card.getAttribute("data-topic-open"));
      if (!t || !coverKey(t)) return;
      e.preventDefault();
      open(card, card.getAttribute("data-topic-comment") || "");
    });
    veil.addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (!topic) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      var stops = Array.prototype.slice.call(modal.querySelectorAll("button, input"));
      var first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", function () {
      if (!topic) return;
      var L = settle();
      place({ x: L.x, y: L.y, w: L.w, h: L.h }, 28);
    });

    /* “···”三步走：··· → 删除 → 确认删除；停手 2.8 秒自动收回 */
    function setStep(btn, step) {
      btn.setAttribute("data-step", step);
      btn.textContent = step === "0" ? "···" : step === "1" ? "删除" : "确认删除";
      btn.classList.toggle("is-danger", step === "2");
      clearTimeout(stepTimer);
      if (step !== "0") {
        stepTimer = setTimeout(function () { if (btn.isConnected) setStep(btn, "0"); }, 2800);
      }
    }

    /* 删一条评论：它下面的回复一起删 */
    function removeComment(id) {
      var kids = threads().kids[id] || [];
      [id].concat(kids.map(function (k) { return k.id; })).forEach(function (x) {
        deleteComment(x);
      });
      renderComments();
      if (board) paintHeat(board);
    }

    clist.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button") : null;
      if (!btn || !topic) return;

      var replyId = btn.getAttribute("data-reply");
      if (replyId) {
        var target = commentById(topic.id, replyId);
        if (!target) return;
        var root = btn.getAttribute("data-root");
        reply = { id: target.id, root: root, user: target.user, text: target.text, to: target.id === root ? null : target.user };
        showReply();
        input.focus();
        return;
      }

      var expandId = btn.getAttribute("data-expand");
      if (expandId) {
        expanded[expandId] = !expanded[expandId];
        renderComments();
        return;
      }

      var moreId = btn.getAttribute("data-more");
      if (moreId) {
        var step = btn.getAttribute("data-step") || "0";
        if (step === "2") removeComment(moreId);
        else setStep(btn, step === "0" ? "1" : "2");
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!topic) return;
      var text = (input.value || "").trim();
      if (!text) { input.focus(); return; }

      var rec = {
        id: uid("c_"), pageId: topic.id, user: NICK, time: nowStr(), text: text,
        parent: reply ? reply.root : null,
        replyTo: reply ? reply.to : null,
        quote: reply ? { id: reply.id, user: reply.user, text: reply.text } : null
      };
      var mine = read(K.cmts, []);
      mine.unshift(rec);
      write(K.cmts, mine);

      input.value = "";
      if (reply) expanded[reply.root] = true;
      reply = null;
      showReply();
      renderComments();
      if (board) paintHeat(board);

      var li = document.getElementById("tm_" + rec.id);
      if (li) {
        li.classList.add("flash");
        li.scrollIntoView({ block: "nearest" });
        setTimeout(function () { li.classList.remove("flash"); }, 1600);
      }
    });
  }

  /* ---------- 个人中心 ---------- */
  /* 资料、收藏、发表、通知都由页面脚本渲染，这里只补上弹窗标记，让话题卡与通知行能直接弹窗 */
  function initPersonal() { ensureTopicModal(); }

  /* 通知与我的评论：从已有的话题、评论里推导，不另存一份，改了昵称也自然跟着变 */
  function wrapTitle(a) {
    var s = a.cardTitle || a.title || "";
    return /^[《「“]/.test(s) ? s : "《" + s + "》";
  }
  /* 一条评论挂在哪：话题 → 弹窗；文章 → 文章页 + 评论锚点 */
  function commentPlace(pageId) {
    var art = articleForCommentPage(pageId);
    if (!art && pageId === "article") art = D.article || null;
    if (art) {
      var cover = art.cover || "";
      if (!/^images\/[\w/-]+\.(?:jpe?g|webp|png)$/i.test(cover)) cover = "images/still-" + (art.sectionId || "plot") + ".jpg";
      return {
        kind: "article",
        url: art.url || "pages/columns/article.html",
        where: wrapTitle(art),
        cover: cover,
        coverKind: "article"
      };
    }
    var t = topicById(pageId);
    if (!t) return null;
    var key = coverKey(t);
    if (!key) return null;
    return {
      kind: "topic",
      topicId: t.id,
      where: "「" + t.title + "」",
      cover: "images/discuss/cover-" + key + ".jpg",
      coverKind: "topic"
    };
  }
  function allCommentPages() {
    var ids = allTopics().map(function (t) { return t.id; });
    ids.push("article");
    (D.articles || []).forEach(function (a) { ids.push("article:" + a.id); });
    return ids;
  }
  function byTimeDesc(a, b) { return a.time < b.time ? 1 : a.time > b.time ? -1 : 0; }
  function targetOf(place, commentId) {
    return place.kind === "topic"
      ? { kind: "topic", topicId: place.topicId, commentId: commentId }
      : { kind: "article", url: place.url, commentId: commentId };
  }

  /* 通知三种：收藏了你的话题、评论了你的话题、回复了你的评论 */
  function noticeList() {
    var out = [];
    (window.YZ.notices || []).forEach(function (n) {
      var t = n && topicById(n.topic);
      if (!t || !isMe(t.author)) return;
      var key = coverKey(t);
      if (!key) return;
      out.push({
        kind: "fav", actor: n.actor, act: "收藏了你的话题", time: n.time || "",
        text: t.title, ctx: "",
        target: { kind: "topic", topicId: t.id, commentId: "" },
        cover: "images/discuss/cover-" + key + ".jpg", coverKind: "topic"
      });
    });
    allTopics().forEach(function (t) {
      if (!isMe(t.author)) return;
      var key = coverKey(t);
      if (!key) return;
      commentsOf(t.id).forEach(function (c) {
        if (isMe(c.user)) return;
        out.push({
          kind: "comment", actor: c.user, act: "评论了你的话题", time: c.time || "",
          text: c.text, ctx: "「" + t.title + "」",
          target: { kind: "topic", topicId: t.id, commentId: c.id },
          cover: "images/discuss/cover-" + key + ".jpg", coverKind: "topic"
        });
      });
    });
    allCommentPages().forEach(function (pid) {
      var place = commentPlace(pid);
      if (!place) return;
      commentsOf(pid).forEach(function (c) {
        if (isMe(c.user)) return;
        if (!(c.quote && isMe(c.quote.user))) return;
        out.push({
          kind: "reply", actor: c.user, act: "回复了你的评论", time: c.time || "",
          text: c.text, ctx: "你：" + (c.quote.text || ""),
          target: targetOf(place, c.id),
          cover: place.cover, coverKind: place.coverKind
        });
      });
    });
    out.sort(byTimeDesc);
    return out;
  }

  /* 我发表的评论：本地评论 + 挂在我名下的固定评论 */
  function myCommentList() {
    var out = [];
    allCommentPages().forEach(function (pid) {
      var place = commentPlace(pid);
      if (!place) return;
      commentsOf(pid).forEach(function (c) {
        if (!isMe(c.user)) return;
        var to = c.replyTo || (c.quote && c.quote.user) || "";
        out.push({
          id: c.id, actor: c.user, time: c.time || "", text: c.text,
          act: to ? "回复了 " + dispName(to) : (place.kind === "article" ? "评论了文章" : "评论了话题"),
          ctx: place.where,
          target: targetOf(place, c.id),
          cover: place.cover, coverKind: place.coverKind
        });
      });
    });
    out.sort(byTimeDesc);
    return out;
  }

  /* ---------- 我的发表 ---------- */
  function articleForCommentPage(pageId) {
    if (!pageId.startsWith("article:")) return null;
    var id = pageId.slice("article:".length);
    return (D.articles || []).find(function (article) { return article.id === id; });
  }

  function pageSource(pageId) {
    var article = articleForCommentPage(pageId);
    if (article) return article.title;
    if (pageId === "article") return (D.article ? D.article.title : "文章标题待组员填写");
    return topicTitle(pageId);
  }
  function pageUrl(pageId, hash) {
    var article = articleForCommentPage(pageId);
    if (article) return article.url + (hash || "");
    if (pageId === "article") return "pages/columns/article.html" + (hash || "");
    /* 话题没有独立页面，详情在话题榜的弹窗里 */
    return "pages/discuss/board.html";
  }

  function mineItems() {
    var items = [];
    read(K.cmts, []).filter(function (c) { return !isDeletedComment(c.id); }).forEach(function (c) {
      items.push({
        kind: "comment", id: c.id, time: c.time, text: c.text,
        quote: c.quote, pageId: c.pageId,
        cat: "评论",
        source: pageSource(c.pageId),
        url: pageUrl(c.pageId, "#" + c.id)
      });
    });
    read(K.topics, []).filter(function (t) { return !isDeletedTopic(t.id); }).forEach(function (t) {
      items.push({
        kind: "topic", id: t.id, time: t.time, text: t.title,
        quote: null, pageId: t.id,
        cat: "话题",
        source: "影片：" + ((D.film && D.film.title) || "霸王别姬"),
        url: pageUrl(t.id)
      });
    });
    items.sort(function (a, b) { return a.time < b.time ? 1 : -1; });
    return items;
  }

  function wrapOf(opts) { return opts.wrap || document.getElementById("postList"); }

  function cardFor(item, opts) {
    var card = el("article", "card");
    card.appendChild(el("div", "content", item.text));

    var detail = el("div", "detail");
    var cat = el("span", "cat");
    cat.appendChild(el("b", null, item.cat));
    if (item.quote) cat.appendChild(document.createTextNode(" · 引用 @" + dispName(item.quote.user) + "："));
    if (item.quote) cat.appendChild(document.createTextNode(cut(item.quote.text, 40)));
    cat.appendChild(document.createTextNode(" · " + item.source));
    detail.appendChild(cat);

    var ops = el("div", "ops");
    if (opts.allowDelete) {
      var del = el("button", "mini del", "删除");
      del.type = "button";
      del.setAttribute("aria-label", "删除这条" + (item.kind === "topic" ? "话题" : "评论"));
      del.addEventListener("click", function () {
        if (!confirm("删除这条" + (item.kind === "topic" ? "话题" : "评论") + "？")) return;
        if (item.kind === "topic") deleteTopic(item.id);
        else deleteComment(item.id);
        card.remove();
        var left = wrapOf(opts).querySelector(".card");
        if (!left) {
          var box = wrapOf(opts);
          box.textContent = "";
          box.appendChild(el("p", "empty", "还没有发表。"));
        }
      });
      ops.appendChild(del);
    }
    var go = el("a", "mini", opts.jumpText);
    go.href = item.url;
    ops.appendChild(go);
    detail.appendChild(ops);

    card.appendChild(detail);
    return card;
  }

  function initMyPosts() {
    var wrap = document.getElementById("postList");
    if (!wrap) return;
    var items = mineItems();
    if (!items.length) { wrap.appendChild(el("p", "empty", "还没有发表。")); return; }
    items.forEach(function (it) {
      wrap.appendChild(cardFor(it, { allowDelete: true, jumpText: "转到", wrap: wrap }));
    });
  }

  /* ---------- 回复我的 ---------- */
  function initReplies() {
    var wrap = document.getElementById("replyList");
    if (!wrap) return;

    var mineIds = {};
    read(K.cmts, []).filter(function (c) { return !isDeletedComment(c.id); }).forEach(function (c) { mineIds[c.id] = true; });

    var rows = [];
    allTopics().forEach(function (t) {
      commentsOf(t.id).forEach(function (c) {
        if (c.quote && mineIds[c.quote.id] && !isMe(c.user)) {
          rows.push({
            kind: "comment", id: c.id, time: c.time, text: c.text,
            cat: "评论", source: t.title,
            url: pageUrl(t.id, "#" + c.id)
          });
        }
      });
    });
    var articlePageIds = ["article"].concat((D.articles || []).map(function (article) {
      return "article:" + article.id;
    }));
    articlePageIds.forEach(function (pageId) {
      commentsOf(pageId).forEach(function (c) {
        if (c.quote && mineIds[c.quote.id] && !isMe(c.user)) {
          rows.push({
            kind: "comment", id: c.id, time: c.time, text: c.text,
            cat: "评论", source: pageSource(pageId),
            url: pageUrl(pageId, "#" + c.id)
          });
        }
      });
    });

    rows.sort(function (a, b) { return a.time < b.time ? 1 : -1; });
    if (!rows.length) { wrap.appendChild(el("p", "empty", "还没有回复。")); return; }

    rows.forEach(function (it) {
      wrap.appendChild(cardFor(it, { allowDelete: false, jumpText: "跳回原文" }));
    });
  }

  /* ---------- 我的收藏 ---------- */
  function initFavorites() {
    var wrap = document.getElementById("favList");
    var btn = document.getElementById("favFilterBtn");
    var menu = document.getElementById("favMenu");
    if (!wrap || !btn || !menu) return;

    var current = "all";
    var labels = { all: "全部收藏", comment: "评论", topic: "话题", article: "文章" };

    function render() {
      wrap.textContent = "";
      var list = favList();
      if (current !== "all") list = list.filter(function (f) { return f.type === current; });
      list.sort(function (a, b) { return a.time < b.time ? 1 : -1; });

      if (!list.length) { wrap.appendChild(el("p", "empty", "没有收藏。")); return; }

      list.forEach(function (f) {
        if (f.type === "comment" || f.type === "topic") {
          var card = el("article", "card");
          card.appendChild(el("div", "content", f.type === "comment" ? (f.text || f.title) : f.title));
          var detail = el("div", "detail");
          detail.appendChild(el("span", "cat", (f.type === "comment" ? "评论" : "话题") + " · " + (f.source || "影片")));
          var ops = el("div", "ops");
          var go = el("a", "mini", "跳转");
          go.href = f.url || "#";
          ops.appendChild(go);
          var off = el("button", "mini del", "取消收藏");
          off.type = "button";
          off.addEventListener("click", function () { toggleFav(f); render(); });
          ops.appendChild(off);
          detail.appendChild(ops);
          card.appendChild(detail);
          wrap.appendChild(card);
        } else {
          var link = el("a", "plainfav", "文章：" + f.title);
          link.href = f.url || "#";
          wrap.appendChild(link);
        }
      });
    }

    Array.prototype.forEach.call(menu.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () {
        current = b.getAttribute("data-type");
        btn.textContent = labels[current] + " ▾";
        Array.prototype.forEach.call(menu.querySelectorAll("button"), function (x) {
          x.classList.toggle("is-on", x === b);
        });
        menu.classList.remove("on");
        menu.style.display = "none";
        render();
      });
    });

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.style.display === "block";
      menu.style.display = open ? "none" : "block";
    });
    document.addEventListener("click", function () { menu.style.display = "none"; });

    render();
  }

  /* ---------- 文章页 ---------- */
  function initArticle() {
    // 复用同一模板时，以登记的静态文件路径定位文章。搜索参数和评论锚点不影响身份。
    var current = new URL(location.pathname, location.href).href;
    var article = (D.articles || []).find(function (entry) {
      return new URL(entry.url, document.baseURI).href === current;
    });

    // 未登记的原模板继续使用 article，保留浏览器已有的评论和收藏。
    var pageId = article ? "article:" + article.id : "article";
    var title = article ? article.title : pageSource("article");
    var url = article ? article.url : pageUrl("article");
    var box = document.getElementById("comments");
    if (box) {
      box.setAttribute("data-page", pageId);
      box.setAttribute("data-source", "文章：" + title);
      box.setAttribute("data-url", url);
    }

    if (article) {
      var fav = document.querySelector('[data-fav-type="article"]');
      if (fav) {
        fav.setAttribute("data-fav-key", pageId);
        fav.setAttribute("data-fav-title", title);
        fav.setAttribute("data-fav-url", url);
      }
    }
  }

  /* ---------- 专题入口：记下目录页最初点进专题时的页面位置，专题页的返回键据此回位 ---------- */
  var COLUMN_LINK = /pages\/columns\/(plot|role|music|image|line)\.html(?:[?#]|$)/;
  // 专题与站内文章算同一段浏览：专题之间互跳、点开文章再回来都保留最初那次入口
  var KEEPS_ENTRY = { column: 1, article: 1 };
  var ENTRY_KEYS = ["yz.entry-scroll", "yz.return-scroll"];

  function storeGet(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
  }

  function storeSet(key, value) {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, String(value));
    } catch (e) {}
  }

  function restoreCatalogScroll(y) {
    // 回到目录页时直接落到离开时的位置，不做平滑滚动
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    requestAnimationFrame(function () {
      window.scrollTo(0, y);
      root.style.scrollBehavior = prev;
    });
    window.addEventListener("load", function () { window.scrollTo(0, y); }, { once: true });
  }

  function initColumnEntry() {
    var page = document.body.getAttribute("data-page") || "";
    if (page === "catalog") {
      // 从专题页按「返回」回来：恢复离开目录页时的滚动位置
      var backY = storeGet("yz.return-scroll");
      if (backY !== null) {
        storeSet("yz.return-scroll", null);
        restoreCatalogScroll(parseInt(backY, 10) || 0);
      }
      // 在目录页点进专题（专题卡片或目录弹层里的专题链接）时记下当时的位置；本地 file:// 也有效
      document.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        var link = event.target.closest ? event.target.closest("a[href]") : null;
        if (!link || (link.target && link.target !== "_self")) return;
        if (!COLUMN_LINK.test(String(link.getAttribute("href") || ""))) return;
        storeSet("yz.entry-scroll", Math.round(window.scrollY));
      }, true);
      return;
    }
    // 从首页、话题榜、个人页等别处进来时清掉旧记录，免得返回键指向很久以前的入口
    if (!KEEPS_ENTRY[page]) ENTRY_KEYS.forEach(function (key) { storeSet(key, null); });
  }

  /* ---------- 返回键：专题页回目录页最初点进时的位置；其它页从哪页点进来就回哪页 ---------- */
  function initSmartBack() {
    var back = document.querySelector(".topbar .back");
    if (!back || back.onclick || window.top !== window) return;
    var isColumn = document.body.getAttribute("data-page") === "column";
    back.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (isColumn) {
        var y = storeGet("yz.entry-scroll");
        if (y === null) return; // 直接打开专题页：走 href 自带的 #card-xxx
        event.preventDefault();
        storeSet("yz.return-scroll", y);
        location.href = back.href.replace(/#.*$/, "");
        return;
      }
      // 本地 file:// 打开时浏览器不带 referrer，所以只看当前标签页有没有上一页
      if (history.length < 2) return;
      event.preventDefault();
      history.back();
    });
  }

  /* 个人中心：点站内任何指向 personal.html 的链接时把当时那页记下来，个人中心的「返回」据此原路返回 */
  function initPersonalEntry() {
    document.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      var link = event.target.closest ? event.target.closest("a[href]") : null;
      if (!link) return;
      var href = String(link.getAttribute("href") || "");
      if (!/(^|\/)personal\.html(?:[?#]|$)/.test(href)) return;
      storeSet("yz.pc-from", location.href);
    }, true);
  }

  /* 页面脚本（个人中心）用到的入口：读写资料、渲染收藏、通知与发表 */
  if (window.YZ) {
    window.YZ.api = {
      profile: function () { return PROFILE; },
      saveProfile: saveProfile,
      isMe: isMe,
      dispName: dispName,
      avChar: avChar,
      avTone: avTone,
      avNode: avNode,
      tones: AV_TONES,
      favList: favList,
      isFav: isFav,
      topics: allTopics,
      topicById: topicById,
      coverKey: coverKey,
      commentsOf: commentsOf,
      articles: function () { return D.articles || []; },
      sections: function () { return D.sections || []; },
      notices: noticeList,
      myComments: myCommentList
    };
  }

  /* ---------- 启动 ---------- */
  function init() {
    seed();
    var page = document.body.getAttribute("data-page") || "";

    if (page === "catalog") initCatalog();
    if (page === "personal") initPersonal();
    if (page === "myposts") initMyPosts();
    if (page === "replies") initReplies();
    if (page === "favorites") initFavorites();
    if (page === "board") initBoardPage();
    if (page === "article") initArticle();

    bindFavClicks();
    initColumnEntry();
    initPersonalEntry();
    initSmartBack();
    initTopicModal();
    if (document.getElementById("comments")) initComments();
    paintFav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
