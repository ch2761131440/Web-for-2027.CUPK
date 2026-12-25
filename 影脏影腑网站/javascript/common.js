/* ==========================================================================
   common.js —— 全站公共脚本
   统一处理本地资料、话题榜、话题弹窗、收藏、评论、个人中心列表与返回逻辑。
   页面只负责标记自身 data-page，具体交互都在这里绑定，避免各页重复实现。
   数据结构分两层：data.js 提供只读的公开内容，localStorage 保存游客自己的
   修改（资料、评论、话题、收藏、删除记录）；读取时把两者合并，
   所以 demo 数据不会被写坏，清掉本地存储就能回到初始状态。
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 基础数据与本地存储 ---------- */
  // D 指向 data.js 的全局数据；K 集中列所有 localStorage 键名，避免各处硬编码。
  // yz5_ 前缀用于和无障碍/演示状态（yzTour*、yz.entry-scroll）区分；
  // 删除记录单独存两份数组，避免把 data.js 里的公开评论整段复制进来。
  const D = window.YZ || { topics: [], sections: [], comments: {}, article: {} };
  const K = {
    cmts: "yz5_comments",
    topics: "yz5_topics",
    favs: "yz5_favs",
    seeded: "yz5_seeded",
    delc: "yz5_deleted_comments",
    delt: "yz5_deleted_topics",
    profile: "yz5_profile"
  };

  // 读写都吞掉异常：无痕模式或禁用存储时页面仍能正常展示。
  // 读 localStorage 并 JSON 解析，任何异常都退回 fallback；
  // 写同理，隐私模式写失败只静默丢弃，不影响当前页面交互。
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  
  /* ---------- 当前用户资料 ----------
     昵称、头像、签名、简介保存在本地；改名时把旧昵称收进 nicks，
     这样旧评论的署名也能继续跟当前昵称保持一致。 */
  // 昵称先读本地保存值，再退回 data.js 的默认名，最后兜底“cupk游客”；
  // 截到 12 字与 input 的 maxlength 一致，防止旧数据里带超长昵称。
  // 读取本地资料并做边界清洗：昵称最多 12 字、签名 40 字、简介 160 字。
  // 旧昵称列表去重后保留，用于识别旧评论和旧话题的作者。
  function loadProfile() {
    const p = read(K.profile, null) || {};
    const nick = String(p.nick || D.nick || "cupk游客").trim().slice(0, 12) || "cupk游客";
    const nicks = [];
    (p.nicks || []).forEach(n => {
      if (n && n !== nick && !nicks.includes(n)) nicks.push(n);
    });
    return {
      nick,
      nicks,
      // 自定义头像后固定不变；null 表示仍按昵称自动取字和底色。
      avatar: p.avatar && p.avatar.char ? { char: String(p.avatar.char).slice(0, 1), tone: p.avatar.tone || "" } : null,
      signature: String(p.signature || "").slice(0, 40),
      bio: String(p.bio || "").slice(0, 160)
    };
  }
  let PROFILE = loadProfile();
  let NICK = PROFILE.nick;
  const isMe = name => !!name && (name === NICK || PROFILE.nicks.includes(name));
  // 署名统一显示当前昵称，旧昵称留下的评论也跟着改名。
  const dispName = name => (isMe(name) ? NICK : (name || ""));

  // 保存时重新 loadProfile 取一份干净基线，防止未提交的旧字段被一起写回；
  // 头像只保留一个字符和色值，任何多余属性都不会进入存储。
  // 保存资料：新昵称不同于当前昵称时，把旧昵称压进 nicks 前部，最多留 20 个。
  // 保存后同步刷新内存里的 PROFILE 与 NICK，全站无需重新加载。
  function saveProfile(next) {
    const now = loadProfile();
    const nick = String(next.nick || "").trim().slice(0, 12) || now.nick;
    const nicks = now.nicks.slice();
    if (nick !== now.nick && !nicks.includes(now.nick)) nicks.unshift(now.nick);
    write(K.profile, {
      nick,
      nicks: nicks.slice(0, 20),
      avatar: next.avatar && next.avatar.char ? { char: String(next.avatar.char).slice(0, 1), tone: next.avatar.tone || "" } : null,
      signature: String(next.signature || "").slice(0, 40),
      bio: String(next.bio || "").slice(0, 160)
    });
    PROFILE = loadProfile();
    NICK = PROFILE.nick;
    return PROFILE;
  }

  /* ---------- 常用小工具 ---------- */
  // 生成本地评论或话题的短编号；时间戳加随机后缀，足够避免重复。
  const uid = prefix => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // 把日期补零成“YYYY-MM-DD HH:mm”，与 data.js 的时间字符串格式保持一致。
  // 直接用字符串比较即可排序，不需要转 Date。
  function nowStr() {
    const d = new Date();
    const p = n => (n < 10 ? "0" : "") + n;
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
      " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  // 创建元素：类名可选，文本用 TextNode 写入，天然转义尖括号等字符。
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.appendChild(document.createTextNode(text));
    return node;
  }
  // cut 截断长文本并补省略号；shortDate 去掉年份只留月日。
  // coverUrl 是封面文件名约定；两个 byTime 函数做稳定的字符串比较。
  const cut = (s, n) => {
    s = s || "";
    return s.length > n ? s.slice(0, n) + "…" : s;
  };
  const shortDate = s => (s || "").replace(/^\d{4}-/, "");
  const coverUrl = key => "images/discuss/cover-" + key + ".jpg";
  const byTimeAsc = (a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0);
  const byTimeDesc = (a, b) => (a.time < b.time ? 1 : a.time > b.time ? -1 : 0);

  // 删除只记录在本地，不修改 data.js；记录后同时撤掉相关收藏。
  const deletedComments = () => read(K.delc, []);
  const deletedTopics = () => read(K.delt, []);
  const isDeletedComment = id => deletedComments().includes(id);
  const isDeletedTopic = id => deletedTopics().includes(id);
  // 删除评论只往 delc 里追加 id，读取 commentsOf 时统一过滤；
  // 同时清掉指向它的收藏，避免收藏列表里点进去找不到内容。
  // 删除一条评论：记入删除表并从收藏里撤掉对应 key，不改动 data.js 原始数据。
  function deleteComment(id) {
    const list = deletedComments();
    if (!list.includes(id)) {
      list.push(id);
      write(K.delc, list);
    }
    write(K.favs, favList().filter(f => f.key !== "comment:" + id));
  }
  
  /* ---------- 首次写入演示数据 ----------
     新访客打开站点时补三条本地记录：本人评论、本人话题和两条收藏。 */
  // seeded 一旦写下就不再进入；下面三个 if 只在对应键为空时写入，
  // 允许用户只清空某一类数据时单独补回，而不会覆盖其它已有记录。
  // 只在首次访问时写入演示数据；已写过 seeded 就直接返回，避免覆盖用户后续操作。
  // 每类数据分别判断是否为空，用户只清掉其中一项时仍能补回演示内容。
  function seed() {
    if (read(K.seeded, false)) return;
    // 本人的发表引用公开影评，文本保留出处，不伪造原创内容。
    const mine = [
      { id: "c_local_1", pageId: "t02", user: NICK, source: "豆瓣", time: "2026-12-11 21:05", text: "“假霸王，真虞姬。”——豆瓣影评标题", quote: null },
      { id: "c_local_2", pageId: "t01", user: NICK, source: "豆瓣", time: "2026-12-11 21:12", text: "“盛代元音落幕，虞姬也倒在了冷月清辉之下。”——豆瓣影评《元音意气尽，蝶衣何聊生》", quote: null },
      { id: "c_local_3", pageId: "t03", user: NICK, source: "抖音百科", time: "2026-12-11 21:18", text: "“京胡主题音乐共出现了九次，从《启幕》到《落幕》。”——抖音百科", quote: null },
      { id: "c_local_4", pageId: "t05", user: NICK, source: "影片", time: "2026-12-11 21:25", text: "“不疯魔不成活。”——影片台词", quote: null }
    ];
    const mytopics = [{
      id: "u1", section: "台词", title: "他太过纯粹，纯粹到世界里只有戏剧和小楼", author: NICK, time: "2026-12-11 19:20",
      body: ["“他太过纯粹，纯粹到他的世界里就只有戏剧和小楼。”——豆瓣影评《颜色不一样的烟火》"],
      sources: ["豆瓣影评《颜色不一样的烟火》"]
    }];
    const favs = [
      { key: "comment:c_t01_2", type: "comment", title: "他入了戏，痴了情……", source: "话题：从“我本是男儿郎”到“我本是女娇娥”", url: "pages/discuss/board.html", time: "2026-12-12 09:00", text: "“他入了戏，痴了情，最后又在小楼口中一句‘错了，又错了’……”" },
      { key: "topic:u1", type: "topic", title: "他太过纯粹，纯粹到世界里只有戏剧和小楼", source: "影片：霸王别姬", url: "pages/discuss/board.html", time: "2026-12-12 09:10" }
    ];
    if (!read(K.cmts, []).length) write(K.cmts, mine);
    if (!read(K.topics, []).length) write(K.topics, mytopics);
    if (!read(K.favs, []).length) write(K.favs, favs);
    write(K.seeded, true);
  }

  /* ---------- 话题与收藏查询 ---------- */
  // concat 不改动 D.topics 原数组，filter 去掉已删的，sort 处理时间倒序；
  // 列表页和弹窗都调用同一函数，保证任何入口看到的话题顺序一致。
  // 站点话题与本地发起的话题合并后，按发布时间从新到旧排列。
  // 话题合并后统一按时间倒序，删掉的话题用过滤直接跳过。
  function allTopics() {
    return D.topics.concat(read(K.topics, []))
      .filter(t => !isDeletedTopic(t.id))
      .sort(byTimeDesc);
  }
  const topicById = id => allTopics().find(t => t.id === id) || null;
  
  // map 只重写旧地址这一种情况，其余记录原样返回；
  // 这样老访客浏览器里带 topic.html 的收藏不会变成死链。
  // 话题详情页已删除；旧收藏里的 topic.html 统一改回话题榜地址。
  function favList() {
    return read(K.favs, []).map(f => {
      if (!f || typeof f.url !== "string" || !f.url.startsWith("pages/discuss/topic.html")) return f;
      return { ...f, url: "pages/discuss/board.html" };
    });
  }
  const isFav = key => favList().some(f => f.key === key);
  // 先找是否存在：存在就 splice 删除，不存在则补上 time 后 unshift；
  // 收藏记录字段全部来自按钮 data 属性，页面不用维护额外状态。
  // 新收藏插到列表最前，取消则按 key 找到后 splice 掉。
  // 写回后立刻重画所有收藏按钮，并广播 yz:fav 让页面刷新局部状态。
  function toggleFav(rec) {
    const list = favList();
    const hit = list.findIndex(f => f.key === rec.key);
    if (hit >= 0) list.splice(hit, 1);
    else {
      rec.time = nowStr();
      list.unshift(rec);
    }
    write(K.favs, list);
    paintFav();
    document.dispatchEvent(new CustomEvent("yz:fav"));
  }
  // 区分两种按钮：星形按钮只改 is-on 和 aria-label，文字按钮改“收藏 / 已收藏”；
  // aria-pressed 统一写到所有按钮上，读屏能读出开关状态。
  // 全站所有收藏按钮共用一套状态绘制：星形按钮只切 is-on，文字按钮改文案。
  function paintFav() {
    document.querySelectorAll("[data-fav-key]").forEach(btn => {
      const on = isFav(btn.getAttribute("data-fav-key"));
      if (btn.classList.contains("fav-star")) {
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-label", on ? "已收藏" : "收藏");
      } else {
        btn.textContent = on ? "已收藏" : "收藏";
      }
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  // data-fav-text 是可选的，只有评论类收藏才带正文片段；
  // 先判空再写入，避免把空字符串当成有效字段存进收藏。
  // 事件委托绑定一次，之后动态生成的榜单行和话题卡也能直接收藏。
  // 只处理一次点击事件：从按钮的 data 属性还原收藏记录，
  // stopPropagation 防止榜单行或话题卡的整行点击也跟着触发。
  function bindFavClicks() {
    document.addEventListener("click", e => {
      const btn = e.target.closest("[data-fav-key]");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const rec = {
        key: btn.getAttribute("data-fav-key"),
        type: btn.getAttribute("data-fav-type") || "",
        title: btn.getAttribute("data-fav-title") || "",
        source: btn.getAttribute("data-fav-source") || "",
        url: btn.getAttribute("data-fav-url") || ""
      };
      const text = btn.getAttribute("data-fav-text");
      if (text) rec.text = text;
      toggleFav(rec);
    });
  }
  // 来源固定写“影片：霸王别姬”，和收藏页里的展示字段保持同名同格式；
  // 点击时 bindFavClicks 直接读取这些属性，不需要知道话题对象。
  // 给话题收藏按钮补上统一的 data-fav-* 属性，点击委托即可通用。
  function setTopicFav(btn, t) {
    btn.setAttribute("data-fav-key", "topic:" + t.id);
    btn.setAttribute("data-fav-type", "topic");
    btn.setAttribute("data-fav-title", t.title);
    btn.setAttribute("data-fav-source", "影片：" + (D.film && D.film.title ? D.film.title : "霸王别姬"));
    btn.setAttribute("data-fav-url", "pages/discuss/board.html");
  }

  /* ---------- 评论数据与对话树 ---------- */
  // fixed 是 data.js 里的初始评论，复制成新对象后再补 isMine，避免改到只读数据；
  // mine 是 localStorage 里的本地评论，按 pageId 过滤并排除已删项；
  // 两边都滤掉删除记录后拼接，保持固定评论在前、新评论在后的时间顺序。
  // 读取某个话题或文章下全部评论：固定评论里作者是“我”的也标成 isMine，
  // 再过滤已删除项、拼上本地新增评论，返回按时间正序的完整列表。
  function commentsOf(pageId) {
    const fixed = ((D.comments && D.comments[pageId]) || []).map(c => {
      if (c.isMine || !isMe(c.user)) return c;
      return { ...c, isMine: true };
    });
    const mine = read(K.cmts, [])
      .filter(c => c.pageId === pageId && !isDeletedComment(c.id))
      .map(c => ({ ...c, isMine: true }));
    return fixed.filter(c => !isDeletedComment(c.id)).concat(mine);
  }
  const commentById = (pageId, id) => commentsOf(pageId).find(c => c.id === id) || null;

  // 评论按引用关系归到顶层：顶层一条，回复挂到它下面；话题弹窗和文章评论区共用。
  // 最多向上找 8 层，防止损坏的数据形成循环引用导致死递归。
  // 返回顶层评论、顶层下的回复表、每条评论所属的对话根以及总数。
  function threadsOf(pageId) {
    const list = commentsOf(pageId);
    const byId = {};
    list.forEach(c => { byId[c.id] = c; });
    // byId 建一次索引，rootOf 通过 parent 或 quote.id 向上回溯；
// 返回 null 表示自己就是顶层；返回 id 表示归属的顶层评论。
    const rootOf = (c, depth) => {
      const up = c.parent ? byId[c.parent] : (c.quote && c.quote.id ? byId[c.quote.id] : null);
      if (!up || depth > 8) return null;
      return rootOf(up, depth + 1) || up.id;
    };
    // 遍历一遍把每条评论分到 tops 或 kids；rootBy 供通知定位时查根评论，
    // 两个列表各自按时间正序，保证楼中楼显示顺序稳定。
    const tops = [], kids = {}, rootBy = {};
    list.forEach(c => {
      const root = rootOf(c, 0);
      if (!root) {
        tops.push(c);
        rootBy[c.id] = c.id;
        return;
      }
      (kids[root] = kids[root] || []).push(c);
      rootBy[c.id] = root;
    });
    tops.sort(byTimeAsc);
    Object.keys(kids).forEach(k => kids[k].sort(byTimeAsc));
    return { tops, kids, rootBy, total: list.length };
  }
  // to 只在回复“楼中楼”时才有值：直接回复顶层时为空，
// 这样渲染时不会出现“回复 @楼主”这种多余的提示。
  // 创建一条回复对象时统一带上 root，提交时据此挂到同一对话下。
  function makeReply(target, root) {
    return {
      id: target.id,
      root,
      user: target.user,
      text: target.text,
      to: target.id === root ? null : target.user
    };
  }
  // 组合一条本地新评论：parent 指向所在对话根，quote 保存被回复的原文片段。
  // 这样无论回复多少次，都能挂到同一个顶层评论下面。
  function buildComment(pageId, text, reply) {
    return {
      id: uid("c_"),
      pageId,
      user: NICK,
      time: nowStr(),
      text,
      parent: reply ? reply.root : null,
      replyTo: reply ? reply.to : null,
      quote: reply ? { id: reply.id, user: reply.user, text: reply.text } : null
    };
  }
  // 删除按钮 “··· → 删除 → 确认删除” 三步状态；2.8 秒不操作自动收回。
  // 三步共享同一个计时器：切到第 1/2 步会重置 2.8 秒倒计时，
// 超时后若按钮还在页面上就自动收回“···”，避免停在危险状态。
  function makeStepper() {
    let timer = 0;
    return function setStep(btn, step) {
      btn.setAttribute("data-step", step);
      btn.textContent = step === "0" ? "···" : step === "1" ? "删除" : "确认删除";
      btn.classList.toggle("is-danger", step === "2");
      clearTimeout(timer);
      if (step !== "0") {
        timer = setTimeout(() => { if (btn.isConnected) setStep(btn, "0"); }, 2800);
      }
    };
  }
  // 给定位到的评论闪一下 .flash 并滚到视口内，1.6 秒后移除类。
  function flashNode(node, block) {
    if (!node) return;
    node.classList.add("flash");
    node.scrollIntoView({ block });
    setTimeout(() => node.classList.remove("flash"), 1600);
  }

  /* ---------- 文章页底部评论区 ---------- */
  const REPLY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  // 通过 data-page 找到对应的固定评论和本地评论后重新分组渲染，
  // 空列表只放一条 .cc-empty，不让 CSS 去猜空状态。
  // 文章页底部评论区总渲染：清空列表后按 threadsOf 的结果逐条建节点。
  // 评论数写在 #ccount，列表为空时放一条空状态提示。
  function renderComments(pageId, state) {
    const list = document.getElementById("clist");
    if (!list) return;
    list.textContent = "";
    const data = threadsOf(pageId);
    const countEl = document.getElementById("ccount");
    if (countEl) countEl.textContent = "共 " + data.total + " 条";
    if (!data.tops.length) {
      list.appendChild(el("li", "cc-empty", "还没有评论。"));
      return;
    }
    const expanded = (state && state.expanded) || {};

    // 头像、昵称、正文、时间、操作自上而下排；操作行里回复按钮带对话根 id，
// 点更多只对本人评论显示。顶层评论还会递归渲染回复和前一条展开按钮。
    // 一条评论节点：按是否回复加窄缩进类；正文前拼“回复 @某人”，
    function commentNode(c, parent, rootId, kidCount) {
      const li = el("li", parent ? "cc cc--reply" : "cc");
      li.id = c.id;
      const av = el("span", "cc-av", avChar(c.user));
      av.style.setProperty("--av", avTone(c.user));
      av.setAttribute("aria-hidden", "true");
      li.appendChild(av);

      const main = el("div", "cc-main");
      const who = el("div", "cc-who");
      who.appendChild(el("span", "cc-name", dispName(c.user) || NICK));
      main.appendChild(who);

      const text = el("p", "cc-text");
      const to = c.replyTo || (c.quote && c.quote.user) || "";
      if (parent && to && to !== parent.user) text.appendChild(el("span", "cc-to", "回复 @" + dispName(to)));
      text.appendChild(document.createTextNode(c.text));
      main.appendChild(text);
      main.appendChild(el("div", "cc-meta", shortDate(c.time) + (c.source ? " · 来源：" + c.source : "")));

      const ops = el("div", "cc-ops");
      const rb = el("button", "cc-op cc-reply");
      rb.type = "button";
      rb.setAttribute("data-reply", c.id);
      rb.setAttribute("data-root", rootId);
      rb.setAttribute("aria-label", "回复 " + (dispName(c.user) || ""));
      rb.innerHTML = REPLY_ICON + "<span>" + (kidCount ? String(kidCount) : "回复") + "</span>";
      ops.appendChild(rb);
      if (c.isMine) {
        const more = el("button", "cc-more", "···");
        more.type = "button";
        more.setAttribute("data-more", c.id);
        more.setAttribute("aria-label", "更多");
        ops.appendChild(more);
      }
      main.appendChild(ops);
      li.appendChild(main);

      // 顶层评论下挂回复，默认只露第一条，其余靠“展开”按钮控制。
      if (!parent && kidCount) {
        const kidsList = data.kids[c.id] || [];
        const ul = el("ul", "cc-replies");
        (expanded[c.id] ? kidsList : kidsList.slice(0, 1)).forEach(k => {
          ul.appendChild(commentNode(k, c, c.id, 0));
        });
        main.appendChild(ul);
        if (kidsList.length > 1) {
          const moreR = el("button", "cc-expand", expanded[c.id] ? "收起回复" : "展开 " + (kidsList.length - 1) + " 条回复");
          moreR.type = "button";
          moreR.setAttribute("data-expand", c.id);
          main.appendChild(moreR);
        }
      }
      return li;
    }

    data.tops.forEach(c => {
      const kidsList = data.kids[c.id] || [];
      list.appendChild(commentNode(c, null, c.id, kidsList.length));
    });
    paintFav();
  }

  // 先把函数本身在页面里缓存下来（页面只用一份），再进入状态初始化；
  // 评论数节点动态补在标题右侧，避免在多个 HTML 里重复写同一个空 span。
  // 评论区交互入口：读取容器上的 data-page，补评论数节点，再绑定回复、展开和删除。
  function initComments() {
    const box = document.getElementById("comments");
    if (!box) return;
    const pageId = box.getAttribute("data-page");
    const form = document.getElementById("cform");
    const input = document.getElementById("cinput");
    const preview = document.getElementById("quotePreview");
    const hint = document.getElementById("chint");
    if (!pageId || !form || !input || !preview) return;

    // 评论数放到标题右侧，只补一次。
    const head = box.querySelector(".chead");
    if (head && !document.getElementById("ccount")) {
      const cnt = el("span", "ccount");
      cnt.id = "ccount";
      head.appendChild(cnt);
    }

    // 评论区是同一份状态驱动：expanded 记展开的顶层 id，reply 记当前回复对象，
// paint 每次都整块重画，避免手动增删节点时漏掉计数或展开按钮。
    let reply = null;
    const expanded = {};
    const state = { expanded };
    const setStep = makeStepper();
    const paint = () => renderComments(pageId, state);

    // 回复预览条：显示被回复者和原文节选，取消后保留输入框里的草稿。
    function showPreview() {
      preview.textContent = "";
      if (!reply) {
        preview.className = "quote-preview";
        return;
      }
      preview.className = "quote-preview on";
      preview.appendChild(el("span", "qtext", "回复 @" + (dispName(reply.user) || "") + "：" + cut(reply.text, 70)));
      const cancel = el("button", "cancel", "取消");
      cancel.type = "button";
      cancel.addEventListener("click", () => {
        reply = null;
        showPreview();
        if (hint) hint.textContent = "";
      });
      preview.appendChild(cancel);
    }

    // 文章底部评论的“回复”按钮只对当前评论写 data-reply / data-root，
  // 点更多时按 data-step 走三步；顶层删除会连带删除 kids 里的全部回复。
  // 评论区按钮统一在容器上委托：回复、展开、删除三步都走这里。
    box.addEventListener("click", e => {
      const btn = e.target.closest ? e.target.closest("button") : null;
      if (!btn) return;
      const replyId = btn.getAttribute("data-reply");
      if (replyId) {
        const target = commentById(pageId, replyId);
        if (!target) return;
        reply = makeReply(target, btn.getAttribute("data-root"));
        showPreview();
        input.focus();
        return;
      }
      const expandId = btn.getAttribute("data-expand");
      if (expandId) {
        expanded[expandId] = !expanded[expandId];
        paint();
        return;
      }
      const moreId = btn.getAttribute("data-more");
      if (moreId) {
        const step = btn.getAttribute("data-step") || "0";
        if (step === "2") {
          const kids = threadsOf(pageId).kids[moreId] || [];
          [moreId].concat(kids.map(k => k.id)).forEach(deleteComment);
          paint();
        } else {
          setStep(btn, step === "0" ? "1" : "2");
        }
      }
    });

    // 发表评论：去首尾空白后存到本地列表最前；
  // 若正在回复，自动展开所属对话并闪一下新节点。
    form.addEventListener("submit", e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      // 新评论写入本地列表最前；若正在回复，自动展开所属对话并闪一下新节点。
      const rec = buildComment(pageId, text, reply);
      const mine = read(K.cmts, []);
      mine.unshift(rec);
      write(K.cmts, mine);
      input.value = "";
      if (reply) expanded[reply.root] = true;
      reply = null;
      showPreview();
      if (hint) hint.textContent = "";
      paint();
      flashNode(document.getElementById(rec.id), "nearest");
    });

    paint();
    flashFromHash();
  }

  // 从 hash 取评论 id；延迟 120ms 等布局稳定后再居中滚动并闪烁，
  // 保证从其他页面跳转过来时能准确落到目标评论。
  function flashFromHash() {
    let id = "";
    try { id = decodeURIComponent(location.hash.replace(/^#/, "")); } catch (e) { id = ""; }
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    setTimeout(() => flashNode(target, "center"), 120);
  }

  /* ---------- 话题榜：目录页与独立榜页共用 ----------
     两种榜单都复用 boardRow / paintHeat：热度 = commentsOf 的条数，
     排序用 sortByHeat，条宽用 --h 百分比。区别只在数据量：
     目录页取前 5 且不显示评论数气泡，独立榜页展示全部并带数字。 */
  // 热度就是评论条数；同热度时按发布时间从新到旧。
  const heatOf = id => commentsOf(id).length;
  // 排序前先 slice 复制一份，避免打乱调用方传入的原数组。
  function sortByHeat(list) {
    return list.slice().sort((a, b) => (heatOf(b.id) - heatOf(a.id)) || byTimeDesc(a, b));
  }
  // 用 SVG 画出评论气泡，不依赖图片或图标字体。
  function bubbleIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M4 5h16v11H9l-5 4z");
    svg.appendChild(path);
    return svg;
  }
  // 榜单行只用 DOM 拼装：data-topic-id 记录话题，收藏按钮复用全站委托；
  // withCount 控制是否显示带气泡图标的评论数字。
  function boardRow(t, i, withCount) {
    const bar = el("div", "bar");
    bar.style.setProperty("--i", i); // --i 控制逐行入场的错峰顺序
    bar.dataset.topicId = t.id;
    bar.appendChild(el("span", "rk", (i + 1 < 10 ? "0" : "") + (i + 1)));

    const link = el("a", "hit");
    link.setAttribute("role", "button");
    link.tabIndex = 0;
    link.appendChild(el("span", "tt", t.title));
    if (t.body && t.body.length) link.appendChild(el("span", "sm", t.body[0]));
    bar.appendChild(link);

    const meta = el("span", "meta");
    const heat = el("span", "heat");
    heat.setAttribute("role", "img");
    heat.appendChild(el("i"));
    meta.appendChild(heat);
    if (withCount) {
      const cnt = el("span", "cnt");
      cnt.appendChild(bubbleIcon());
      cnt.appendChild(el("b", null, String(heatOf(t.id))));
      meta.appendChild(cnt);
    }
    bar.appendChild(meta);

    const fav = el("button", "linkbtn fav");
    fav.type = "button";
    setTopicFav(fav, t);
    bar.appendChild(fav);
    return bar;
  }
  // 每行按“评论数 / 当前最高评论数”算比例，最高行永远是满格；
  // 用 Math.max(..., 1) 兜底全为 0 的情况，避免除以 0；
  // 同步写 aria-label 让读屏用户也能知道热度比例和具体条数。
  // 按当前最高评论数算比例，给热度条写 --h，并同步辅助说明。
  function paintHeat(board) {
    const rows = Array.from(board.querySelectorAll(".bar"));
    const counts = rows.map(row => heatOf(row.dataset.topicId));
    const max = Math.max(...counts, 1);
    rows.forEach((row, i) => {
      const heat = row.querySelector(".heat");
      const ratio = counts[i] / max;
      heat.style.setProperty("--h", ratio * 100 + "%");
      heat.setAttribute("aria-label", ratio ? "评论量为本榜最高值的 " + Math.round(ratio * 100) + "%" : "暂无评论");
      const cnt = row.querySelector(".cnt");
      if (cnt) {
        cnt.querySelector("b").textContent = String(counts[i]);
        cnt.setAttribute("aria-label", counts[i] + " 条评论");
      }
    });
  }

  /* ---------- 目录页：影片信息与 Top5 ----------
     影片标题与元信息来自 D.film，榜单取 allTopics 按热度排序的前五条；
     页面只预留空容器，所有行都在这里生成，所以 data.js 改内容不用改 HTML。 */
  // 目录页初始化：填影片标题与“年份 / 导演 / 片长”，
  // 取热度最高的五个话题画成榜单；从 bfcache 返回时重算热度条宽度。
  function initCatalog() {
    const board = document.getElementById("board");
    if (!board) return;
    const film = D.film || {};
    const fh = document.getElementById("filmtitle");
    const fm = document.getElementById("filmmeta");
    if (fh) fh.textContent = film.title || "霸王别姬";
    if (fm) {
      fm.textContent = "";
      [film.year && film.year + " 年", film.director && "导演 " + film.director, film.runtime]
        .filter(Boolean).forEach(value => fm.appendChild(el("span", null, value)));
      if (!fm.children.length) fm.textContent = film.meta || "";
    }
    const list = sortByHeat(allTopics()).slice(0, 5);
    board.textContent = "";
    if (!list.length) {
      board.appendChild(el("p", "empty", "还没有话题。"));
      return;
    }
    list.forEach((t, i) => board.appendChild(boardRow(t, i, false)));
    paintFav();
    paintHeat(board);
    window.addEventListener("pageshow", event => { if (event.persisted) paintHeat(board); });
  }

  /* ---------- 独立话题榜页 ----------
     页面由四块组成：排序下拉（热度/最新/最早）、右下角撰写弹层、
     整页滚动进度条与中部品牌位切换。状态只有 current 一个排序键，
     所有内容都从 allTopics 和本地存储实时计算，不在页面里缓存副本。 */
  // 用 overflow:hidden 锁滚动；记录滚动条宽度补到 body 右边距，防止内容跳动。
  let pageScrollPad = 0;
  // 解锁时清掉行内样式，恢复原状。
  // 页面滚动条消失后右侧会空出一条宽度，补 padding 让顶栏和内容不横向跳；
  // 关闭时把两个行内样式清空，让 CSS 自己接管。
  function lockPageScroll(on) {
    if (on) {
      pageScrollPad = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.overflow = "hidden";
      if (pageScrollPad) document.body.style.paddingRight = pageScrollPad + "px";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.paddingRight = "";
    }
  }

  // 独立榜页入口：承载全部话题，支持按热度 / 最新切换、发起话题和空状态提示。
  function initBoardPage() {
    const board = document.getElementById("board");
    if (!board) return;

    // SORTS 里存的是“怎么拿到列表”的函数而不是固定数组，
// 每次切换排序都重新读取本地评论和话题，保证刚收藏/刚发表后数字最新；
// 当前排序键单独放 current，渲染函数只认这一个状态。
    // 三种排序共用同一份 allTopics()；最早模式在原数组上反转。
    const SORTS = {
      heat: { label: "热度", list: () => sortByHeat(allTopics()) },
      new: { label: "最新", list: () => allTopics() },
      old: { label: "最早", list: () => allTopics().reverse() }
    };
    let current = "heat";

    // 重画前清空整个榜单，避免排序后残留旧行；
  // 每行写 --d 延迟并加 enter 类触发入场动画，行数超过 12 后延迟不再叠加，
  // 防止长列表后面要等很久才出现。
    // stagger 为逐行入场间隔：首次进入稍慢，切换排序更快。
    // 榜单重画：逐行设置 --d 延迟做错峰入场，最多累加到第 12 行；
  // 画完重算收藏状态与热度条。
    function render(stagger) {
      board.textContent = "";
      const list = SORTS[current].list();
      if (!list.length) {
        board.appendChild(el("p", "empty", "还没有话题。"));
        return;
      }
      list.forEach((t, i) => {
        const row = boardRow(t, i, true);
        row.style.setProperty("--d", Math.min(i, 12) * stagger + "ms");
        row.classList.add("enter");
        board.appendChild(row);
      });
      paintFav();
      paintHeat(board);
    }

    // 下拉菜单的显示由 hidden 属性控制，aria-expanded 同步给读屏；
  // 点按钮切换、点菜单项选择、点空白或按 Esc 收起，三种方式共用 setMenu。
    // 排序下拉：按钮和列表的展开状态由 hidden 与 aria-expanded 同步。
    const sortBtn = document.getElementById("sortBtn");
    const sortList = document.getElementById("sortList");
    const sortLabel = document.getElementById("sortLabel");
    const setMenu = open => {
      sortList.hidden = !open;
      sortBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    // 切换排序：更新按钮文案和高亮，再用较短间隔重画榜单。
    function setSort(key) {
      current = key;
      sortLabel.textContent = SORTS[key].label;
      sortList.querySelectorAll("button").forEach(b => {
        b.classList.toggle("is-on", b.getAttribute("data-sort") === key);
      });
      render(22);
    }
    sortBtn.addEventListener("click", e => {
      e.stopPropagation();
      setMenu(sortList.hidden);
    });
    sortList.addEventListener("click", e => {
      const item = e.target.closest("button[data-sort]");
      if (!item) return;
      setMenu(false);
      setSort(item.getAttribute("data-sort"));
    });
    document.addEventListener("click", () => setMenu(false));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

    // 撰写弹层是右下角圆形按钮与隐藏编辑框之间的变形：
// CSS 负责过渡，脚本只切 body.is-composing 并同步 aria-hidden；
// 打开时锁页面滚动，等 420ms 动画结束再把焦点放进标题输入框。
    // 撰写弹层：右下角按钮展开编辑框，关闭后把焦点还给按钮。
    const fab = document.getElementById("composeFab");
    const veil = document.getElementById("composeVeil");
    const form = document.getElementById("composer");
    const closeBtn = document.getElementById("composerClose");
    const title = document.getElementById("tTitle");
    const body = document.getElementById("tBody");
    const count = document.getElementById("tCount");
    // 用 body 上的 is-composing 驱动 CSS 变形动画；
  // 同步 aria 状态并在展开时锁住页面滚动。
    function setComposing(on) {
      document.body.classList.toggle("is-composing", on);
      fab.setAttribute("aria-expanded", on ? "true" : "false");
      form.setAttribute("aria-hidden", on ? "false" : "true");
      lockPageScroll(on);
    }
    function closeComposer() {
      setComposing(false);
      fab.focus();
    }
    fab.addEventListener("click", () => {
      setComposing(true);
      setTimeout(() => title.focus(), 420); // 等变形结束再聚焦，避免光标闪动
    });
    closeBtn.addEventListener("click", closeComposer);
    veil.addEventListener("click", closeComposer);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && document.body.classList.contains("is-composing")) closeComposer();
    });

    // 键盘焦点在编辑层内循环：Tab 到最后一个控件时回到第一个，
// Shift+Tab 到第一个时跳到最后一个；Ctrl/⌘+Enter 直接提交表单。
    // 焦点圈在弹层内；Ctrl / ⌘ + Enter 直接触发发布。
    form.addEventListener("keydown", e => {
      if (e.key === "Tab") {
        const stops = Array.from(form.querySelectorAll("button, input, textarea"));
        const first = stops[0], last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (form.requestSubmit) form.requestSubmit();
        else form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    });

    // 标题输入时清掉错误标记并刷新“n / 60”字数。
    const updateCount = () => {
      const n = (title.value || "").length;
      count.textContent = n + " / 60";
      count.classList.toggle("on", n > 0);
    };
    title.addEventListener("input", () => {
      title.removeAttribute("aria-invalid");
      updateCount();
    });

    // 发布话题：标题为空时只抖一下表单并聚焦；
  // 通过校验后把正文按换行拆成段落，随机配封面，切到“最新”并居中闪烁新行。
    form.addEventListener("submit", e => {
      e.preventDefault();
      const t = (title.value || "").trim();
      // 标题为空时不弹提示条，只给输入框加 aria-invalid、让表单抖一下再聚焦；
// 连续提交时先移除 is-shake 并强制一次重排，动画才能重新播放。
      if (!t) {
        // 标题为空：抖一下编辑框并聚焦输入框，不额外弹文字提示。
        title.setAttribute("aria-invalid", "true");
        form.classList.remove("is-shake");
        void form.offsetWidth; // 强制重排，让抖动动画能连续重播
        form.classList.add("is-shake");
        title.focus();
        return;
      }
      // 新话题先写本地数组最前，然后走 closeComposer 收起编辑框；
// 不跳页而是切到“最新”排序，等 400ms 重画完成后把新行滚到中间并闪 2.8 秒。
      const topic = {
        id: uid("u_"),
        title: t,
        author: NICK,
        time: nowStr(),
        cover: randomCover(),
        body: (body.value || "").split(/\n+/).map(s => s.trim()).filter(Boolean)
      };
      const mine = read(K.topics, []);
      mine.unshift(topic);
      write(K.topics, mine);
      title.value = "";
      body.value = "";
      updateCount();
      closeComposer();
      // 留在本页并切到“最新”，让新话题出现在榜首后闪烁。
      setSort("new");
      setTimeout(() => {
        const row = board.querySelector('[data-topic-id="' + topic.id + '"]');
        if (!row) return;
        row.classList.add("is-new");
        row.scrollIntoView({ block: "center", behavior: "smooth" });
        setTimeout(() => row.classList.remove("is-new"), 2800);
      }, 400);
    });

    // 顶部 2px 进度线用 --scroll 控制 scaleX；写之前先 requestAnimationFrame 合帧。
// 同时比较侧边大标题底边和顶栏底边，判断大标题是否已经滑出可视区，
// 是的话给品牌位加 is-scrolled，让站标换成“话题榜”字样。
    // 顶栏进度线和中部品牌位：侧边大标题滑出顶栏后，中央标题换成“话题榜”。
    const progress = document.getElementById("scrollbar");
    const brand = document.getElementById("boardBrand");
    const headTitle = document.getElementById("boardHeadTitle");
    const topbar = document.querySelector(".topbar");
    let pending = false;
    // 进度线用 CSS 变量 --scroll 控制，写入前先 requestAnimationFrame 合帧；
  // 同时判断侧边大标题是否滑出顶栏，决定中部品牌位是否切换为“话题榜”。
    function drawProgress() {
      pending = false;
      const doc = document.documentElement;
      const range = doc.scrollHeight - doc.clientHeight;
      const ratio = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      if (progress) progress.style.setProperty("--scroll", ratio.toFixed(4));
      if (brand && headTitle && topbar) {
        brand.classList.toggle("is-scrolled", headTitle.getBoundingClientRect().bottom <= topbar.getBoundingClientRect().bottom);
      }
    }
    // 用 requestAnimationFrame 合并短时间内的多次滚动事件：
// pending 置位后同一帧内的后续 scroll 不再重复登记回调。
    const queueProgress = () => {
      if (!pending) {
        pending = true;
        requestAnimationFrame(drawProgress);
      }
    };
    window.addEventListener("scroll", queueProgress, { passive: true });
    window.addEventListener("resize", queueProgress);

    render(45);
    drawProgress();
    window.addEventListener("pageshow", event => {
      if (event.persisted) {
        paintHeat(board);
        drawProgress();
      }
    });
  }

  /* ---------- 话题详情弹窗 ----------
     同一份弹窗代码服务目录页、独立榜页、个人中心三处：
     打开时从被点元素矩形放大成居中对话框，关闭时缩回原处。
     内部包含封面标题、作者信息、收藏、正文来源、评论对话树和回复表单。
     状态：topic 当前话题，origin 来源元素，reply 当前回复对象，
     expanded 已展开的顶层评论集合。 */
  // 六个低饱和底色都压低了明度，配白字有足够对比又不会抢封面；
  // 哈希只用于稳定分配，不做安全用途，所以简单求和取模即可。
  // 六个低饱和底色由昵称哈希决定，同一个人始终同色。
  const AV_TONES = ["#8f2a22", "#3f4a4f", "#5a4636", "#4b3d4f", "#3c4a3c", "#6b5a48"];
  // 给用户名做简单字符和取模，选一个低饱和底色；同名结果固定。
  function hashTone(name) {
    let sum = 0;
    const s = name || "";
    for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return AV_TONES[sum % AV_TONES.length];
  }
  // 未自定义头像时取昵称末字，自定义后固定使用保存的字和底色。
  const myAvatar = () => PROFILE.avatar
    ? { char: PROFILE.avatar.char, tone: PROFILE.avatar.tone || hashTone(NICK) }
    : { char: (NICK || "游").slice(-1), tone: hashTone(NICK) };
  const avChar = name => (isMe(name) ? myAvatar().char : (name || "游").slice(-1));
  const avTone = name => (isMe(name) ? myAvatar().tone : hashTone(name));
  // 头像节点：圆形色底 + 单字，颜色写到 --av 变量。
  function avNode(name) {
    const span = el("span", "tavatar", avChar(name));
    span.style.setProperty("--av", avTone(name));
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  // D.covers 的键就是文件名里的编号；used 用对象当集合，
  // 避免每个封面都开一次数组 includes；randomCover 只对用户自己发起的话题调用。
  // 用户话题随机配一张没用过的封面；站点话题必须命中封面表才可打开。
  // 过滤掉本地话题已占用的封面；全被占用时退回整个封面池随机取。
  function randomCover() {
    const table = D.covers || {};
    const keys = Object.keys(table);
    if (!keys.length) return "";
    const used = {};
    read(K.topics, []).forEach(x => { if (x.cover) used[x.cover] = 1; });
    const free = keys.filter(k => !used[k]);
    const pool = free.length ? free : keys;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  // 解析话题用哪张封面：站点话题查固定表，用户话题没有就随机补一张并写回。
  function coverKey(t) {
    const table = D.covers || {};
    if (t.cover && table[t.cover]) return t.cover;
    if (D.topics.some(x => x.id === t.id)) return null;
    const pick = randomCover();
    if (!pick) return null;
    // 配好就写回本地，免得每次打开都换成另一张。
    const mine = read(K.topics, []);
    mine.forEach(x => { if (x.id === t.id) x.cover = pick; });
    write(K.topics, mine);
    return pick;
  }
  // 封面留白不在角落时，按 data.js 的百分比坐标把标题写进留白并跟随纸片微转。
  // 每次应用封面前先清掉旧的定位变量，再写入新的百分比坐标、宽度、旋转和缩放；
  // 返回是否按坐标排版，调用方据此决定标题是否还要用默认角标。
  function applyCover(node, cov) {
    const placed = cov.x != null && cov.y != null;
    node.classList.toggle("is-light", cov.tone === "light");
    node.classList.toggle("is-bottom", cov.pos === "bottom");
    node.classList.toggle("is-right", cov.align === "right");
    node.classList.toggle("is-placed", placed);
    ["--px", "--py", "--pw", "--prot", "--pscale"].forEach(p => node.style.removeProperty(p));
    if (placed) {
      node.style.setProperty("--px", cov.x);
      node.style.setProperty("--py", cov.y);
      node.style.setProperty("--pw", cov.w || "60%");
      node.style.setProperty("--prot", (cov.rot || 0) + "deg");
      node.style.setProperty("--pscale", String(cov.scale || 1));
    }
    return placed;
  }

  // 个人中心没有静态弹窗标记，这里补一份同样的结构，样式和逻辑直接复用。
  // fill 里按 id 缓存的一串节点说明结构不能随意改：封面 img / 标题 h2、
// 右上作者行、滚动区里的正文/来源/计数/评论列表、底部引用条和表单。
  // 用模板字符串拼出话题弹窗的整段 DOM，再逐个挂到 body；
  // 放在脚本里创建，个人中心等没有静态弹窗的页面也能直接复用同一套样式与事件。
  function ensureTopicModal() {
    if (document.getElementById("tmodal")) return;
    const box = document.createElement("div");
    box.innerHTML = `
      <div class="tmodal-veil" id="tmodalVeil" aria-hidden="true"></div>
      <article class="tmodal" id="tmodal" role="dialog" aria-modal="true" aria-labelledby="tmodalHeadline" aria-hidden="true" tabindex="-1">
        <div class="tmodal__inner" id="tmodalInner">
          <div class="tmodal__cover" id="tmodalCover">
            <img id="tmodalImg" alt="" decoding="async">
            <h2 class="tmodal__poster" id="tmodalHeadline"></h2>
          </div>
          <div class="tmodal__side">
            <header class="tmodal__top">
              <span class="tavatar" id="tmodalAvatar" aria-hidden="true"></span>
              <span class="tmodal__author" id="tmodalAuthor"></span>
              <span class="tmodal__time" id="tmodalTime"></span>
              <button class="fav-star" id="tmodalFav" type="button" aria-label="收藏">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.6l6.1-.8z"/></svg>
              </button>
            </header>
            <div class="tmodal__scroll" id="tmodalScroll">
              <div class="tmodal__body" id="tmodalBody"></div>
              <p class="tmodal__src" id="tmodalSrc" hidden></p>
              <p class="tmodal__count" id="tmodalCount"></p>
              <ul class="tmodal__clist" id="tmodalClist"></ul>
            </div>
            <div class="tmodal__foot">
              <div class="tmodal__quote" id="tmodalQuote" hidden></div>
              <form class="tmodal__form" id="tmodalForm">
                <input id="tmodalInput" type="text" maxlength="200" autocomplete="off" placeholder="说点什么……">
                <button class="f-submit" type="submit">发送</button>
              </form>
            </div>
          </div>
        </div>
      </article>`;
    while (box.firstChild) document.body.appendChild(box.firstChild);
  }

  // 初始化话题弹窗：拿到全部节点后集中绑定打开后的评论、回复、收藏和关闭行为；
  // topic 保存当前打开的话题，origin 记录打开前聚焦的元素以便关闭后还原焦点。
  function initTopicModal() {
    const modal = document.getElementById("tmodal");
    const inner = document.getElementById("tmodalInner");
    if (!modal || !inner) return;
    const veil = document.getElementById("tmodalVeil");
    const cover = document.getElementById("tmodalCover");
    const img = document.getElementById("tmodalImg");
    const headline = document.getElementById("tmodalHeadline");
    const avatar = document.getElementById("tmodalAvatar");
    const author = document.getElementById("tmodalAuthor");
    const time = document.getElementById("tmodalTime");
    const fav = document.getElementById("tmodalFav");
    const scroll = document.getElementById("tmodalScroll");
    const bodyEl = document.getElementById("tmodalBody");
    const srcEl = document.getElementById("tmodalSrc");
    const countEl = document.getElementById("tmodalCount");
    const clist = document.getElementById("tmodalClist");
    const form = document.getElementById("tmodalForm");
    const input = document.getElementById("tmodalInput");
    const quoteBox = document.getElementById("tmodalQuote");
    const board = document.getElementById("board");

    let topic = null, origin = null, reply = null, timer = 0;
    let expanded = {};
    const setStep = makeStepper();

    // 宽屏时封面占左栏、正文占右栏；封面宽取 3:4 比例并限制在总宽 46% 内。
  // 窄屏改为上下排：封面只占上方约 42% 高度，宽度跟着弹窗满宽。
  // 弹窗尺寸：宽屏左封面右正文，窄屏上下分段；四周保留至少 20px 呼吸。
    function layout() {
      const vw = window.innerWidth, vh = window.innerHeight;
      const narrow = vw < 760;
      const mx = narrow ? 12 : Math.max(20, Math.min(56, Math.round(vw * 0.05)));
      const my = narrow ? 12 : Math.max(20, Math.min(56, Math.round(vh * 0.06)));
      const w = Math.min(1040, vw - mx * 2), h = Math.min(680, vh - my * 2);
      const cw = narrow ? w : Math.min(Math.round(h * 0.75), Math.round(w * 0.46));
      const ch = narrow ? Math.min(Math.round(h * 0.42), Math.round(w * 4 / 3)) : h;
      return { narrow, w, h, x: Math.round((vw - w) / 2), y: Math.round((vh - h) / 2), cw, ch };
    }
    // 把外框定位到计算结果，宽高与圆角都写成行内样式，供开合动画过渡。
    function place(r, radius) {
      modal.style.left = r.x + "px";
      modal.style.top = r.y + "px";
      modal.style.width = r.w + "px";
      modal.style.height = r.h + "px";
      modal.style.borderRadius = radius + "px";
    }
    // 内外两层配合变形：内层尺寸一次定死，外层从点中的行大小过渡到最终矩形，
// 溢出裁切由 CSS 完成，所以过渡期间只需要改 outer 的四个几何属性。
  // 内层一次定到最终尺寸，变形过程只由外框裁切，减少重排。
    function settle() {
      const L = layout();
      inner.style.width = L.w + "px";
      inner.style.height = L.h + "px";
      cover.style.width = L.cw + "px";
      cover.style.height = L.ch + "px";
      modal.classList.toggle("is-narrow", L.narrow);
      return L;
    }

    // 和文章区评论结构大致相同：头像、名字（话题作者加“作者”标记）、正文、
// 时间来源、回复按钮、本人可删的更多按钮。回复节点自己不再递归，
// 由 renderComments 统一放在顶层评论的 .tc__replies 列表里。
    // 弹窗评论节点：与文章区结构相近，但多“作者”标记并使用弹窗配色。
    function commentNode(c, parent, rootId, kidCount) {
      const li = el("li", parent ? "tc tc--reply" : "tc");
      li.id = "tm_" + c.id;
      li.appendChild(avNode(c.user));

      const main = el("div", "tc__main");
      const who = el("div", "tc__who");
      who.appendChild(el("span", "tc__name", dispName(c.user) || NICK));
      if (c.user === topic.author || (isMe(c.user) && isMe(topic.author))) who.appendChild(el("span", "tc__tag", "作者"));
      main.appendChild(who);

      const text = el("p", "tc__text");
      const to = c.replyTo || (c.quote && c.quote.user) || "";
      if (parent && to && to !== parent.user) text.appendChild(el("span", "tc__to", "回复 @" + dispName(to)));
      text.appendChild(document.createTextNode(c.text));
      main.appendChild(text);
      main.appendChild(el("div", "tc__meta", shortDate(c.time) + (c.source ? " · 来源：" + c.source : "")));

      const ops = el("div", "tc__ops");
      const rb = el("button", "tc__op tc__reply");
      rb.type = "button";
      rb.setAttribute("aria-label", "回复");
      rb.innerHTML = REPLY_ICON;
      rb.setAttribute("data-reply", c.id);
      rb.setAttribute("data-root", rootId);
      rb.appendChild(el("span", null, kidCount ? String(kidCount) : "回复"));
      ops.appendChild(rb);

      if (c.isMine) {
        const more = el("button", "tc__more", "···");
        more.type = "button";
        more.setAttribute("data-more", c.id);
        more.setAttribute("aria-label", "更多");
        ops.appendChild(more);
      }
      main.appendChild(ops);
      li.appendChild(main);
      return li;
    }

    // 每次先清空 ul 再重建，数据源始终是 threadsOf(topic.id)；
  // 顶层评论后追加 .tc__replies 和展开按钮，展示规则与文章区保持一致。
    // 弹窗评论列表：按 threadsOf 结果画顶层评论，回复默认露第一条；
// 展开状态记在 expanded 对象里，切换话题时重置。
    function renderComments() {
      clist.textContent = "";
      const data = threadsOf(topic.id);
      countEl.textContent = "共 " + data.total + " 条评论";
      if (!data.tops.length) {
        clist.appendChild(el("li", "tc-empty", "还没有评论。"));
        return;
      }
      data.tops.forEach(c => {
        const kids = data.kids[c.id] || [];
        const li = commentNode(c, null, c.id, kids.length);
        if (kids.length) {
          const main = li.querySelector(".tc__main");
          const ul = el("ul", "tc__replies");
          (expanded[c.id] ? kids : kids.slice(0, 1)).forEach(k => {
            ul.appendChild(commentNode(k, c, c.id, 0));
          });
          main.appendChild(ul);
          if (kids.length > 1) {
            const more = el("button", "tc__expand", expanded[c.id] ? "收起回复" : "展开 " + (kids.length - 1) + " 条回复");
            more.type = "button";
            more.setAttribute("data-expand", c.id);
            main.appendChild(more);
          }
        }
        clist.appendChild(li);
      });
    }

    // 回复状态下输入框的 placeholder 也替换成“回复 @某人……”，
  // 但输入框里已经打好的文字不动；点取消只退出回复态并重新聚焦输入框。
  // 底部的回复条：显示回复对象和取消按钮，取消不清输入内容。
    function showReply() {
      quoteBox.textContent = "";
      quoteBox.hidden = !reply;
      input.placeholder = reply ? "回复 @" + dispName(reply.user) + "……" : "说点什么……";
      if (!reply) return;
      quoteBox.appendChild(el("span", null, "回复 @" + dispName(reply.user)));
      const cancel = el("button", null, "取消");
      cancel.type = "button";
      cancel.addEventListener("click", () => {
        reply = null;
        showReply();
        input.focus();
      });
      quoteBox.appendChild(cancel);
    }

    // fill 先清掉上一次的内容和展开表，再按新话题重建；applyCover 决定封面标题位置，
// 收藏状态走全站星形按钮的同一套绘制；评论数由 renderComments 自己写入。
  // 用话题数据填充弹窗：封面、标题、作者、收藏状态、正文、来源和评论。
    function fill(t, key) {
      topic = t;
      const cov = (D.covers || {})[key] || {};
      applyCover(modal, cov);
      img.src = coverUrl(key);
      headline.textContent = t.title;
      avatar.textContent = avChar(t.author);
      avatar.style.setProperty("--av", avTone(t.author));
      author.textContent = dispName(t.author) || NICK;
      time.textContent = t.time || "";
      setTopicFav(fav, t);
      paintFav();

      bodyEl.textContent = "";
      (t.body || []).forEach(p => bodyEl.appendChild(el("p", null, p)));
      const hasSrc = !!(t.sources && t.sources.length);
      srcEl.hidden = !hasSrc;
      srcEl.textContent = hasSrc ? "资料：" + t.sources.join(" / ") : "";
      reply = null;
      expanded = {};
      showReply();
      renderComments();
    }

    // rootBy 找到目标评论所属的顶层；若目标本身是回复，先展开它所在的顶层，
// 重画后节点才能出现在 DOM 里，再滚动闪烁定位。
  // 打开通知或“我的评论”时，展开所属回复并把目标评论滚到视野中央闪烁。
    function focusComment(id) {
      if (!id || !topic) return;
      const data = threadsOf(topic.id);
      const root = data.rootBy[id];
      if (!root) return;
      if (root !== id) expanded[root] = true;
      renderComments();
      flashNode(document.getElementById("tm_" + id), "center");
    }

    // 关键在“先落回原尺寸再触发过渡”：settle 先算好终点，
// place 把外框放到被点元素的位置，强制一次重排后立刻改到终点，
// 浏览器才能补出中间的放大动画；同时加 is-reading 让背景变暗/模糊。
  // 从被点的那一行/卡片原地长成弹窗；关闭时再缩回原处。
    function open(row, focusId) {
      const t = topicById(row.getAttribute("data-topic-id") || row.getAttribute("data-topic-open"));
      const key = t && coverKey(t);
      if (!key) return;
      origin = row;
      fill(t, key);
      const L = settle();
      const from = row.getBoundingClientRect();
      clearTimeout(timer);
      place({ x: from.left, y: from.top, w: from.width, h: from.height }, 20);
      document.body.classList.add("is-reading");
      modal.setAttribute("aria-hidden", "false");
      lockPageScroll(true);
      void modal.offsetWidth; // 先落回行的大小，再触发过渡长到最终位置
      place({ x: L.x, y: L.y, w: L.w, h: L.h }, 28);
      scroll.scrollTop = 0;
      if (focusId) {
        focusComment(focusId);
        // 弹窗高度稳定后再定位一次，兼容字体和图片异步撑开。
        setTimeout(() => { if (topic) focusComment(focusId); }, 520);
      }
      setTimeout(() => modal.focus(), 460);
    }

    // 关闭方向反过来：先从当前矩形过渡回原点卡片的位置；
// topic 不立刻清空，等 580ms 动画结束再清，防止过渡期间内容先消失变空白。
  // 关闭弹窗：撤掉阅读态与滚动锁，把外框缩回 origin 卡片的位置，
// 等 580ms 过渡完再清空 topic；焦点回到原卡片里的可点标题。
    function close() {
      if (!topic) return;
      document.body.classList.remove("is-reading");
      modal.setAttribute("aria-hidden", "true");
      lockPageScroll(false);
      if (origin) {
        const to = origin.getBoundingClientRect();
        place({ x: to.left, y: to.top, w: to.width, h: to.height }, 20);
      }
      const back = origin && (origin.querySelector(".hit") || origin);
      clearTimeout(timer);
      timer = setTimeout(() => {
        topic = null;
        origin = null;
      }, 580);
      if (back) back.focus();
    }

    // 榜单行整行可点：barOf 只认 .bar 里的 a.hit，忽略带修饰键的点击
// （Cmd/Ctrl 点击仍允许浏览器新开标签页），键盘 Enter/空格同样触发打开。
  // 榜单行：点击和键盘（Enter / 空格）都打开弹窗。
    function barOf(e) {
      const link = e.target.closest ? e.target.closest("a.hit") : null;
      if (!link || !board) return null;
      const row = link.closest(".bar");
      if (!row) return null;
      const t = topicById(row.getAttribute("data-topic-id"));
      if (!t || !coverKey(t)) return null;
      return row;
    }
    if (board) {
      board.addEventListener("click", e => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const row = barOf(e);
        if (!row) return;
        e.preventDefault();
        open(row);
      });
      board.addEventListener("keydown", e => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const row = barOf(e);
        if (!row) return;
        e.preventDefault();
        open(row);
      });
    }

    // 通知行和“我的评论”行用 data-topic-open 指向话题，卡片可能本身不是链接，
// 所以同时补 role/tabindex 和键盘监听；文章目标仍是普通的 a[href]。
  // 个人中心的话题卡与通知行带 data-topic-open，也复用同一弹窗。
    function cardTarget(e) {
      const card = e.target.closest ? e.target.closest("[data-topic-open]") : null;
      if (!card) return null;
      const t = topicById(card.getAttribute("data-topic-open"));
      if (!t || !coverKey(t)) return null;
      return card;
    }
    // 个人中心话题卡和通知行的点击委托：从 data-topic-open 找话题，
  // data-topic-comment 若有则直接把对应评论滚到视野中央。
    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const card = cardTarget(e);
      if (!card) return;
      e.preventDefault();
      open(card, card.getAttribute("data-topic-comment") || "");
    });
    document.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = cardTarget(e);
      if (!card || card !== document.activeElement) return;
      e.preventDefault();
      open(card, card.getAttribute("data-topic-comment") || "");
    });
    veil.addEventListener("click", close);

    // 记录弹窗打开前的焦点来源，Tab 循环被限制在弹窗的按钮和输入框内，
// 防止键盘焦点跑到被遮住的背景页面上。
  // 弹窗打开期间用 document 级监听捕获键盘：Esc 关闭，Tab 在按钮/输入框间循环；
  // 打开前会打开 is-reading 并锁滚动，关闭时按 origin 节点还原位置。
  // 弹窗内 Esc 关闭；Tab 焦点在弹窗按钮之间循环。
    document.addEventListener("keydown", e => {
      if (!topic) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const stops = Array.from(modal.querySelectorAll("button, input"));
      const first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    // 窗口尺寸改变时重新算一次布局并直接落位，不播过渡；
// 窄屏/宽屏切换会改 is-narrow 类，封面与正文从左右排切成上下排。
    window.addEventListener("resize", () => {
      if (!topic) return;
      const L = settle();
      place({ x: L.x, y: L.y, w: L.w, h: L.h }, 28);
    });

    // 删除后弹窗评论列表重画；榜页上还要重算热度条与计数，
// 这样关闭弹窗时背后的榜单排名和数字已经同步。
    // 删除评论时连同挂在其下的回复一起删；榜单页还要刷新热度条。
    function removeComment(id) {
      const kids = threadsOf(topic.id).kids[id] || [];
      [id].concat(kids.map(k => k.id)).forEach(deleteComment);
      renderComments();
      if (board) paintHeat(board);
    }
    // 弹窗评论区统一委托：回复、展开和“···”三步删除都在这个监听里分流。
    clist.addEventListener("click", e => {
      const btn = e.target.closest ? e.target.closest("button") : null;
      if (!btn || !topic) return;
      const replyId = btn.getAttribute("data-reply");
      if (replyId) {
        const target = commentById(topic.id, replyId);
        if (!target) return;
        reply = makeReply(target, btn.getAttribute("data-root"));
        showReply();
        input.focus();
        return;
      }
      const expandId = btn.getAttribute("data-expand");
      if (expandId) {
        expanded[expandId] = !expanded[expandId];
        renderComments();
        return;
      }
      const moreId = btn.getAttribute("data-more");
      if (moreId) {
        const step = btn.getAttribute("data-step") || "0";
        if (step === "2") removeComment(moreId);
        else setStep(btn, step === "0" ? "1" : "2");
      }
    });

    // 弹窗发送评论：写入本地后清空输入框，若是回复则展开所属对话；
  // 重画弹窗与榜单热度条，最后让新评论闪一下。
    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!topic) return;
      const text = (input.value || "").trim();
      if (!text) {
        input.focus();
        return;
      }
      const rec = buildComment(topic.id, text, reply);
      const mine = read(K.cmts, []);
      mine.unshift(rec);
      write(K.cmts, mine);
      input.value = "";
      if (reply) expanded[reply.root] = true;
      reply = null;
      showReply();
      renderComments();
      if (board) paintHeat(board);
      flashNode(document.getElementById("tm_" + rec.id), "nearest");
    });
  }

  /* ---------- 个人中心：通知、我的评论与发表 ----------
     个人中心脚本 personal.js 只负责渲染，这里提供它需要的统一数据口径：
     评论落在哪个话题/文章、通知由哪些互动构成、我的评论如何筛选。
     两边共用同一份 allTopics 和 commentsOf，保证列表数字与弹窗评论数一致。 */
  // 个人中心入口只做一件事：确保动态话题弹窗已经挂到页面上；
  // 具体的资料编辑和栏位切换由 personal.js 接管。
  function initPersonal() { ensureTopicModal(); }

  // 标题若没有书名号/引号，就统一补一层《》。
  function wrapTitle(a) {
    const s = a.cardTitle || a.title || "";
    return /^[《「“]/.test(s) ? s : "《" + s + "》";
  }
  // 先尝试按 “article:xx” 查文章；主文章页的 pageId 固定是 article，
// 所以单独用 D.article 兜底；都不是就按话题查，查不到封面返回 null 表示不可定位。
  // 一条评论的落点：话题进弹窗，文章回原文页并带评论锚点。
  function commentPlace(pageId) {
    const art = articleForCommentPage(pageId) || (pageId === "article" ? D.article || null : null);
    if (art) return commentPlaceArticle(art);
    const t = topicById(pageId);
    const key = t && coverKey(t);
    if (!key) return null;
    return {
      kind: "topic",
      topicId: t.id,
      where: "「" + t.title + "」",
      cover: coverUrl(key),
      coverKind: "topic"
    };
  }
  // 从 “article:编号” 形式的 pageId 反查文章记录；普通话题 id 返回 null。
  // 通知和“我的评论”拿到的评论落点如果是文章，就靠这个函数补标题与封面。
  function articleForCommentPage(pageId) {
    if (!pageId.startsWith("article:")) return null;
    const id = pageId.slice("article:".length);
    return (D.articles || []).find(article => article.id === id);
  }
  // 地址用白名单正则校验：只允许 images/ 下的 jpg/jpeg/webp/png，
  // 防止 data.js 里写错路径或出现外链；不合规就回退到 still-专题名.jpg。
  // 文章型落点：封面路径不合规时退回对应专栏的剧照，保证通知卡有图。
  function commentPlaceArticle(art) {
    let cover = art ? (art.cover || "") : "";
    if (!/^images\/[\w/-]+\.(?:jpe?g|webp|png)$/i.test(cover)) {
      cover = "images/still-" + ((art && art.sectionId) || "plot") + ".jpg";
    }
    return {
      kind: "article",
      url: (art && art.url) || "pages/columns/article.html",
      where: wrapTitle(art || {}),
      cover,
      coverKind: "article"
    };
  }
  // 汇总全站可评论页面：所有话题 + 主文章页 + 文章清单里的每篇文章。
  function allCommentPages() {
    return allTopics().map(t => t.id)
      .concat("article", (D.articles || []).map(a => "article:" + a.id));
  }
  const targetOf = (place, commentId) => place.kind === "topic"
    ? { kind: "topic", topicId: place.topicId, commentId }
    : { kind: "article", url: place.url, commentId };

  // 三类通知来源：
// 1) data.js 的 notices 只保留“我”是话题作者的那部分，视为收藏通知；
// 2) 遍历我的话题下的评论，别人发的就是“评论了你的话题”；
// 3) 遍历全站评论，别人 quote 了我的评论就是“回复了你的评论”。
// 最后统一按时间倒序，personal.js 再按 kind 分成两组展示。
  // 通知从话题和评论反推：有人收藏/评论我的话题，或回复了我的评论。
  function noticeList() {
    const out = [];
    (D.notices || []).forEach(n => {
      const t = n && topicById(n.topic);
      if (!t || !isMe(t.author)) return;
      const key = coverKey(t);
      if (!key) return;
      out.push({
        kind: "fav", actor: n.actor, act: "收藏了你的话题", time: n.time || "", text: t.title, ctx: "",
        target: { kind: "topic", topicId: t.id, commentId: "" },
        cover: coverUrl(key), coverKind: "topic"
      });
    });
    allTopics().forEach(t => {
      if (!isMe(t.author)) return;
      const key = coverKey(t);
      if (!key) return;
      commentsOf(t.id).forEach(c => {
        if (isMe(c.user)) return;
        out.push({
          kind: "comment", actor: c.user, act: "评论了你的话题", time: c.time || "", text: c.text, ctx: "「" + t.title + "」",
          target: { kind: "topic", topicId: t.id, commentId: c.id },
          cover: coverUrl(key), coverKind: "topic"
        });
      });
    });
    allCommentPages().forEach(pid => {
      const place = commentPlace(pid);
      if (!place) return;
      commentsOf(pid).forEach(c => {
        if (isMe(c.user) || !(c.quote && isMe(c.quote.user))) return;
        out.push({
          kind: "reply", actor: c.user, act: "回复了你的评论", time: c.time || "", text: c.text, ctx: "你：" + (c.quote.text || ""),
          target: targetOf(place, c.id), cover: place.cover, coverKind: place.coverKind
        });
      });
    });
    return out.sort(byTimeDesc);
  }

  // 对每条属于我的评论，按 replyTo/quote 判断是回复还是直接评论，
// 并带上它所在的位置（话题弹窗或文章锚点）；结果同样倒序。
  // “我的评论”同样从全站评论里筛出署名是我的记录，再排序。
  function myCommentList() {
    const out = [];
    allCommentPages().forEach(pid => {
      const place = commentPlace(pid);
      if (!place) return;
      commentsOf(pid).forEach(c => {
        if (!isMe(c.user)) return;
        const to = c.replyTo || (c.quote && c.quote.user) || "";
        out.push({
          id: c.id, actor: c.user, time: c.time || "", text: c.text,
          act: to ? "回复了 " + dispName(to) : (place.kind === "article" ? "评论了文章" : "评论了话题"),
          ctx: place.where, target: targetOf(place, c.id),
          cover: place.cover, coverKind: place.coverKind
        });
      });
    });
    return out.sort(byTimeDesc);
  }

  /* ---------- 文章页：用路径匹配文章清单 ---------- */
  // 路径匹配用 new URL 归一化后再比较，相对路径、查询参数都不会影响结果；
  // 已登记文章用 article:编号 作为 pageId，模板页文章没有独立 id，
  // 仍沿用 article，这样老浏览器里存的评论和收藏不会丢。
  // 文章页入口：给底部评论区写入 data-page / data-source / data-url，
  // 并同步文章收藏按钮的 key、标题和地址，使评论与收藏都能按文章归档。
  function initArticle() {
    // 同一模板以登记的文件路径定位文章；查询参数和 # 评论锚点不影响身份。
    const current = new URL(location.pathname, location.href).href;
    const article = (D.articles || []).find(entry => new URL(entry.url, document.baseURI).href === current);
    // 未登记的模板继续使用 article，保留浏览器里已有的评论和收藏。
    const pageId = article ? "article:" + article.id : "article";
    const title = article ? article.title : (D.article ? D.article.title : "文章标题待组员填写");
    const url = article ? article.url : "pages/columns/article.html";
    const box = document.getElementById("comments");
    if (box) {
      box.setAttribute("data-page", pageId);
      box.setAttribute("data-source", "文章：" + title);
      box.setAttribute("data-url", url);
    }
    if (article) {
      const fav = document.querySelector('[data-fav-type="article"]');
      if (fav) {
        fav.setAttribute("data-fav-key", pageId);
        fav.setAttribute("data-fav-title", title);
        fav.setAttribute("data-fav-url", url);
      }
    }
  }

  /* ---------- 专题入口位置记录 ----------
     在目录页点进专题时记下滚动位置，专题页返回时据此回到最初入口；
     专题与文章之间互跳继续沿用同一条记录。
     两个键分工：entry-scroll 记“从目录进专题”的位置，return-scroll 是
     专题页点返回时临时带出的位置，目录页读一次就清掉。 */
  // 这两个键都只在 sessionStorage，关掉标签页就失效；
  // 这样同一标签页里前进后退能回到原位置，新开的标签页从头开始。
  const COLUMN_LINK = /pages\/columns\/(plot|role|music|image|line)\.html(?:[?#]|$)/;
  const KEEPS_ENTRY = { column: 1, article: 1 };
  const ENTRY_KEYS = ["yz.entry-scroll", "yz.return-scroll"];
  // 只在 sessionStorage 不可用时退回 null，调用方用 null 表示“无记录”；
  // 传 null 给 storeSet 就是删除键，避免写入字符串 "null"。
  // sessionStorage 的读写同样吞异常；value 传 null 表示删除该项。
  function storeGet(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, value) {
    try {
      if (value === null) sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, String(value));
    } catch (e) {}
  }
  // 分三次滚动尝试：先立即定位，再在下一帧和 load 后各补一次，
  // 抵消图片或字体后加载造成的页面高度变化；滚动期间临时禁用平滑效果。
  function restoreCatalogScroll(y) {
    // 直接跳到离开时的位置，临时关掉平滑滚动，避免页面先滑一段。
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    requestAnimationFrame(() => {
      window.scrollTo(0, y);
      root.style.scrollBehavior = prev;
    });
    window.addEventListener("load", () => window.scrollTo(0, y), { once: true });
  }
  // 判断是否进入专题用白名单正则匹配路径，忽略查询串和 hash；
  // 只有左键、无修饰键、非 _blank 的点击才记录，避免新标签页也覆盖入口位置。
  // 目录页：加载时消费返回滚动记录，并在捕获阶段监听专题链接点击以记住入口位置。
  // 其它非专题页进入时清掉残记录，专题页、文章页则保留链条。
  function initColumnEntry() {
    const page = document.body.getAttribute("data-page") || "";
    if (page === "catalog") {
      const backY = storeGet("yz.return-scroll");
      if (backY !== null) {
        storeSet("yz.return-scroll", null);
        restoreCatalogScroll(parseInt(backY, 10) || 0);
      }
      // 捕获阶段记录专题链接点击：专题卡片和目录弹层共用这一处判断。
      document.addEventListener("click", event => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest ? event.target.closest("a[href]") : null;
        if (!link || (link.target && link.target !== "_self")) return;
        if (!COLUMN_LINK.test(String(link.getAttribute("href") || ""))) return;
        storeSet("yz.entry-scroll", Math.round(window.scrollY));
      }, true);
      return;
    }
    // 从首页、榜页或个人页进入时清掉旧记录，免得返回键指向很久以前的入口。
    if (!KEEPS_ENTRY[page]) ENTRY_KEYS.forEach(key => storeSet(key, null));
  }

  /* ---------- 返回键：专题回目录入口，其它页按浏览历史返回 ----------
     判断页面类型的是 body[data-page]；只在没有内联 onclick 且不在 iframe 时接管，
     避免覆盖个别页面自己定义的返回逻辑。 */
  // 专题页有 yz.entry-scroll 时，先把它转存成 return-scroll 再回目录页（去掉 hash）；
// 没有记录时保留原始 href，让锚点直接定位到对应专题卡。
// 其它页面只有在 history.length >= 2 时才接管，单页打开仍走原链接。
  // 顶栏返回键：专题页有入口记录时先存 return-scroll 再回目录页，
  // 否则保持原有 href 行为；普通页面若有浏览历史就 history.back()。
  function initSmartBack() {
    const back = document.querySelector(".topbar .back");
    if (!back || back.onclick || window.top !== window) return;
    const isColumn = document.body.getAttribute("data-page") === "column";
    back.addEventListener("click", event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (isColumn) {
        const y = storeGet("yz.entry-scroll");
        if (y === null) return; // 直接打开专题页时仍走 href 自带的卡片锚点
        event.preventDefault();
        storeSet("yz.return-scroll", y);
        location.href = back.href.replace(/#.*$/, "");
        return;
      }
      if (history.length < 2) return;
      event.preventDefault();
      history.back();
    });
  }

  // 记录进入个人中心前所在的页面，个人中心的“返回”据此原路返回。
  // 用 event.target.closest 找链接，兼容点击内部图标/文字；
  // href 用正则判断是否指向 personal.html，带查询参数或 hash 也算；
  // 地址取 location.href 全量，返回时可以原样恢复筛选态和滚动。
  // 全站监听个人中心链接点击，保存当前完整地址供个人页的“返回”使用。
  function initPersonalEntry() {
    document.addEventListener("click", event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest ? event.target.closest("a[href]") : null;
      if (!link) return;
      const href = String(link.getAttribute("href") || "");
      if (!/(^|\/)personal\.html(?:[?#]|$)/.test(href)) return;
      storeSet("yz.pc-from", location.href);
    }, true);
  }

  /* ---------- 导出给个人中心页脚本的接口 ----------
     personal.js 通过 window.YZ.api 读取公共能力，不直接访问 common.js 内部变量。
     接口分三类：资料（profile/saveProfile/isMe/dispName/头像相关）、
     内容（topics/topicById/commentsOf/文章与专题列表）、
     个人数据（favList/isFav/notices/myComments）。
     全部传函数引用而不是拷贝数据，页面每次调用拿到的都是最新结果。 */
  if (window.YZ) {
    window.YZ.api = {
      profile: () => PROFILE,
      saveProfile,
      isMe,
      dispName,
      avChar,
      avTone,
      avNode,
      tones: AV_TONES,
      favList,
      isFav,
      topics: allTopics,
      topicById,
      coverKey,
      commentsOf,
      articles: () => D.articles || [],
      sections: () => D.sections || [],
      notices: noticeList,
      myComments: myCommentList,
      applyCover,
      toneOf: hashTone
    };
  }

  /* ---------- 启动：按 data-page 分派对应页面初始化 ---------- */
  // 先跑 seed 补演示数据，再按 body[data-page] 只触发当前页的渲染器；
// 之后绑定全站共用委托（收藏、滚动记录、返回、弹窗），
// 最后才画一次收藏状态，保证动态生成的按钮也能拿到正确文案。
// 启动顺序有依赖：先分派页面渲染，再统一委托收藏、返回和弹窗；
  // 评论初始化放在弹窗之后，保证同页两种评论交互都能拿到节点。
  function init() {
    seed();
    const page = document.body.getAttribute("data-page") || "";
    if (page === "catalog") initCatalog();
    if (page === "personal") initPersonal();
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

  // 脚本一般放在 body 末尾，此时 DOM 已就绪可直接 init；
  // 若被提前加载进 head，就等 DOMContentLoaded 再执行，避免查不到页面节点。
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();