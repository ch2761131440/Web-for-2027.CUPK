/* ==========================================================================
   personal.js —— 个人中心
   处理资料编辑、三栏切换、话题卡、收藏筛选、通知与我的评论列表。
   数据读取与话题弹窗都在 common.js，这里只负责把当前用户看到的内容画出来。
   ========================================================================== */
(function () {
  "use strict";

  const api = window.YZ && window.YZ.api;
  if (!api) return;

  /* ---------- 小工具 ---------- */
  // $ 只按 id 查节点；el 统一建节点并补类名与文本；shortTime 去掉年份。
  // 列表卡片全部用 createElement 拼装，避免把用户输入的标题当成 HTML 解析。
  const $ = id => document.getElementById(id);
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null && text !== "") node.textContent = text;
    return node;
  }
  const shortTime = s => (s || "").replace(/^\d{4}-/, "");

  /* ---------- 记住上次停留的栏目与位置 ----------
     从文章页返回时恢复上次的标签和滚动距离；存储损坏时退回默认值。 */
  // 用 sessionStorage 保存五个维度的选择与滚动位置。
  // 只接受白名单里的值，旧数据或损坏的 JSON 会退回默认状态。
  const VIEW_KEY = "yz.pc-view";
  const state = { tab: "favs", favKind: "topic", section: "all", postKind: "topic", noticeKind: "reply" };
  let viewSaved = null;
  try {
    const v = JSON.parse(sessionStorage.getItem(VIEW_KEY) || "null");
    if (v && typeof v === "object") {
      viewSaved = v;
      if (["posts", "favs", "notice"].includes(v.tab)) state.tab = v.tab;
      if (["topic", "article"].includes(v.favKind)) state.favKind = v.favKind;
      if (["topic", "comment"].includes(v.postKind)) state.postKind = v.postKind;
      if (["reply", "fav"].includes(v.noticeKind)) state.noticeKind = v.noticeKind;
      if (typeof v.section === "string") state.section = v.section;
    }
  } catch (e) { viewSaved = null; }
  // 离页时写回状态；禁用存储的环境直接跳过。
  function saveView() {
    try {
      sessionStorage.setItem(VIEW_KEY, JSON.stringify({
        tab: state.tab, favKind: state.favKind, section: state.section,
        postKind: state.postKind, noticeKind: state.noticeKind, y: Math.round(window.scrollY)
      }));
    } catch (e) {}
  }
  window.addEventListener("pagehide", saveView);

  /* ---------- 个人资料与编辑弹层 ---------- */
  // 资料面板是只读展示，数据源统一取自 api.profile()；
  // 保存后 common.js 会同步内存里的资料，所以这里重画一次就能全站生效。
  // 把 common.js 里的资料写进首屏：头像字与底色、昵称、签名、简介。
  // 签名留空时显示占位文字并加 is-empty；简介为空则整行隐藏。
  function paintProfile() {
    const p = api.profile();
    const avatar = $("pcAvatar");
    avatar.textContent = api.avChar(p.nick);
    avatar.style.setProperty("--av", api.avTone(p.nick));
    $("pcNick").textContent = p.nick;
    const sign = $("pcSign");
    sign.textContent = p.signature || "写一句签名";
    sign.classList.toggle("is-empty", !p.signature);
    const bio = $("pcBio");
    bio.textContent = p.bio;
    bio.hidden = !p.bio;
  }

  // 草稿头像：未自定义时随输入的昵称变化（末字 + 底色）；自定义后固定。
  // custom 标记是否已经自定义；tone 为空表示沿用当前昵称的哈希底色。
  let draft = null;
  // derive 取昵称末字和哈希底色；draftNick 取输入框里的昵称，缺省用当前昵称。
  const derive = nick => ({ char: (nick || "游").slice(-1), tone: api.toneOf(nick) });
  const draftNick = () => ($("pcNickInput").value || "").trim().slice(0, 12) || api.profile().nick;
  // 输入一个字就视为自定义：只改字时保留当前底色，只点色块时保留自动字；
  // 每次变化都重画色板与预览，用户能立刻看到结果。
  // 计算草稿头像：未自定义时跟着昵称变，自定义后固定字与色，但可只改其中一个。
  function draftAvatar() {
    const base = derive(draftNick());
    if (!draft || !draft.custom) return base;
    const typed = ($("pcCharInput").value || "").trim().slice(0, 1);
    return { char: typed || base.char, tone: draft.tone || base.tone };
  }
  // 色板按 api.tones 重建，当前色用 aria-pressed 标出；点击即切为自定义。
  function paintTones() {
    const box = $("pcTones");
    box.textContent = "";
    const current = draftAvatar().tone;
    api.tones.forEach(tone => {
      const b = el("button");
      b.type = "button";
      b.style.setProperty("--av", tone);
      b.setAttribute("aria-label", "头像底色 " + tone);
      b.setAttribute("aria-pressed", tone === current ? "true" : "false");
      b.addEventListener("click", () => {
        draft.custom = true;
        draft.tone = tone;
        paintTones();
        paintPreview();
      });
      box.appendChild(b);
    });
  }
  // 头像预览同步草稿里的字和底色。
  function paintPreview() {
    const a = draftAvatar();
    const pv = $("pcAvPreview");
    pv.textContent = a.char;
    pv.style.setProperty("--av", a.tone);
  }
  // 编辑层打开时先把输入框预填为当前资料，再聚焦昵称并全选，
  // 方便直接改写；preventScroll 防止聚焦把顶部的皮肤区域顶出视口。
  // 打开编辑层：用当前资料初始化输入框和草稿，加 is-on 同时唤出遮罩与面板。
  function openEditor() {
    const p = api.profile();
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
  // 关闭编辑层只移除 is-on 并清空草稿，不写任何数据；
  // 再打开时会重新从 api.profile() 取值，放弃的修改不会残留。
  // 关闭只移除类并丢掉草稿，不保存任何输入；下次打开会重新从资料初始化。
  function closeEditor() {
    $("pcVeil").classList.remove("is-on");
    $("pcEdit").classList.remove("is-on");
    draft = null;
  }

  // 点击编辑层外的遮罩或按 Esc 都走同一个 closeEditor，不产生两份关闭逻辑；
  // 昵称和头像字输入事件只负责更新草稿预览，真正写入要等表单提交。
  // 头像、昵称、签名都能打开编辑弹层；遮罩和 Esc 关闭。
  // 三个入口都走 openEditor，点击昵称或签名不会进入行内编辑，统一在一个面板里改。
  // 昵称输入会立刻重算头像；头像字输入则强制进入自定义状态。
  $("pcAvatar").addEventListener("click", openEditor);
  $("pcNick").addEventListener("click", openEditor);
  $("pcSign").addEventListener("click", openEditor);
  $("pcCancel").addEventListener("click", closeEditor);
  $("pcVeil").addEventListener("click", closeEditor);
  $("pcNickInput").addEventListener("input", () => {
    paintTones();
    paintPreview();
  });
  $("pcCharInput").addEventListener("input", () => {
    if (!draft) return;
    draft.custom = true;
    paintTones();
    paintPreview();
  });
  // “恢复跟随”会清掉自定义头像，之后改名头像继续自动变化。
  $("pcAvReset").addEventListener("click", () => {
    if (!draft) return;
    draft.custom = false;
    draft.tone = "";
    $("pcCharInput").value = "";
    paintTones();
    paintPreview();
  });
  // Esc 只在编辑层已打开时拦截，避免影响页面其它快捷键。
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !$("pcEdit").classList.contains("is-on")) return;
    e.preventDefault();
    closeEditor();
  });
  // 提交资料：昵称必填并截到 12 字；头像只在自定义时存字和底色，否则存 null 继续跟随昵称。
  // 保存后关面板，重画资料区和当前列表，使全站署名、头像同步。
  $("pcEdit").addEventListener("submit", e => {
    e.preventDefault();
    const nick = ($("pcNickInput").value || "").trim().slice(0, 12);
    if (!nick) {
      $("pcNickInput").focus();
      return;
    }
    const a = draftAvatar();
    api.saveProfile({
      nick,
      avatar: draft && draft.custom ? { char: a.char, tone: a.tone } : null,
      signature: ($("pcSignInput").value || "").trim(),
      bio: ($("pcBioInput").value || "").trim()
    });
    closeEditor();
    paintProfile();
    renderActive();
  });

  /* ---------- 主栏与二级筛选 ---------- */
  // 三条主栏的按钮与面板在 HTML 里一次性生成，这里只缓存引用；
// 二级筛选读取每个面板自己的按钮，避免为三个栏位各写一套监听。
  // 三个主栏各自记住一个二级筛选键；按钮的 aria 状态全部由状态对象推导。
  const tabButtons = Array.from(document.querySelectorAll(".pc-tabs button"));
  const panels = Array.from(document.querySelectorAll(".pc-panel"));
  const SUB_KEY = { posts: "postKind", favs: "favKind", notice: "noticeKind" };
  const subButtons = panel => Array.from(document.querySelectorAll('.pc-panel[data-panel="' + panel + '"] .pc-sub button'));
  // 主栏只显示 data-panel 与 state.tab 相同的面板，其余加 hidden。
  // 状态完全由 state 驱动，不在 DOM 上存临时标记，方便离开页面后原样恢复。
  function paintTabs() {
    tabButtons.forEach(btn => {
      btn.setAttribute("aria-selected", btn.getAttribute("data-tab") === state.tab ? "true" : "false");
    });
    panels.forEach(panel => {
      panel.hidden = panel.getAttribute("data-panel") !== state.tab;
    });
  }
  // 二级筛选按钮只改 state 对应的键（由 SUB_KEY 映射到具体字段），
// 重画该栏面板后把整份状态写回 sessionStorage。
  // 二级筛选同理，每栏只给当前选择标 aria-pressed。
  // 发表栏的“话题 / 评论”，收藏栏的“话题 / 文章”，通知栏的“回复 / 收藏”共用一套键。
  function paintSubs() {
    Object.keys(SUB_KEY).forEach(panel => {
      const key = SUB_KEY[panel];
      subButtons(panel).forEach(btn => {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-sub") === state[key] ? "true" : "false");
      });
    });
  }
  // 切换主栏与二级筛选后都重画当前栏，并把状态记到会话存储。
  // 点当前已选中的按钮直接返回，避免无意义地重绘和滚动位置抖动。
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const next = btn.getAttribute("data-tab");
      if (next === state.tab) return;
      state.tab = next;
      paintTabs();
      renderActive();
      saveView();
    });
  });
  Object.keys(SUB_KEY).forEach(panel => {
    const key = SUB_KEY[panel];
    subButtons(panel).forEach(btn => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-sub");
        if (next === state[key]) return;
        state[key] = next;
        paintSubs();
        renderActive();
        saveView();
      });
    });
  });

  // 话题卡：收藏与发表共用
  // 结构与话题弹窗左半侧一致，点击整张卡由 common.js 的弹窗接管。
  // 卡片自身不绑点击，只写 data-topic-open；这样动态换列表也不用重新委托。
  // createElement 逐节点拼装而不是 innerHTML，标题文字不会当作 HTML 解析。
  function topicCard(t) {
    const key = api.coverKey(t);
    const cov = (window.YZ.covers || {})[key] || {};
    const card = el("article", "pcard");
    if (key) {
      card.setAttribute("data-topic-open", t.id);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", "查看话题：" + t.title);
    }
    // 封面图按 key 懒加载；留白位置与纸片微转由 applyCover 写 CSS 变量。
    const cover = el("div", "pcard__cover");
    api.applyCover(cover, cov);
    if (key) {
      const img = el("img");
      img.src = "images/discuss/cover-" + key + ".jpg";
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      cover.appendChild(img);
    }
    cover.appendChild(el("h3", "pcard__poster", t.title));
    card.appendChild(cover);

    // 卡片底部的评论数直接数 commentsOf 返回的评论总数，
// 包含楼中楼回复，与话题弹窗顶部“共 N 条评论”保持一致。
    const meta = el("div", "pcard__meta");
    meta.appendChild(api.avNode(t.author));
    meta.appendChild(el("span", "pcard__author", api.dispName(t.author) || api.profile().nick));
    const count = el("span", "pcard__count");
    count.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
    count.appendChild(el("span", null, String(api.commentsOf(t.id).length)));
    meta.appendChild(count);
    card.appendChild(meta);
    return card;
  }

  /* ---------- 收藏：话题卡与文章行 ---------- */
  // 收藏列表只存 "topic:id" 或 "article:id"，这里反查回完整对象。
  // 找不到目标（被删除或数据变更）就跳过，收藏列表不会出现空卡。
  // 返回话题与文章两组，交给 renderFavs 按当前二级筛选分别展示。
  function favItems() {
    const topics = [], articles = [];
    api.favList().forEach(f => {
      if (!f || typeof f.key !== "string") return;
      if (f.key.startsWith("topic:")) {
        const t = api.topicById(f.key.slice(6));
        if (t) topics.push(t);
      } else if (f.key.startsWith("article:")) {
        const id = f.key.slice(8);
        const hit = api.articles().find(a => a.id === id);
        if (hit) articles.push(hit);
      }
    });
    return { topics, articles };
  }

  // 文章行：封面、标题和箭头，点击直达文章页。
  // 只接受站内 images/ 目录下的图片路径，否则退回对应专题的剧照；
  // 图片全部懒加载并禁用拖拽，减少首屏请求又不影响点击整行。
  function articleRow(a) {
    const link = el("a", "row");
    link.href = a.url;
    const img = el("img", "row-art");
    const cover = a.cover || "";
    img.src = /^images\/[\w/-]+\.(?:jpe?g|webp|png)$/i.test(cover)
      ? cover
      : "images/still-" + (a.sectionId || "plot") + ".jpg";
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    link.appendChild(img);
    link.appendChild(el("h3", "caption", a.cardTitle || a.title));
    const arrow = el("span", "row-arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    link.appendChild(arrow);
    return link;
  }

  // 事件委托让动态插入的话题卡也能响应；筛选按钮重画时只重建按钮文本，
// 每次点击后写回会话，刷新页面仍停在刚选中的专题。
  function filterButton(id, name) {
    const b = el("button", null, name);
    b.type = "button";
    b.setAttribute("data-section", id);
    b.setAttribute("aria-pressed", id === state.section ? "true" : "false");
    b.addEventListener("click", () => {
      state.section = id;
      renderFavs();
      saveView();
    });
    return b;
  }

  // 收藏栏总入口：先清空显示状态，再按话题或文章渲染。
  // 两个数量写在胶囊按钮里；没有内容时只显示空状态文案。
  // 话题视图直接复用 topicCard 网格；文章视图先算跨了哪些专题，
  // 只有两个以上专题时才展示筛选行，删掉失效的 section 选项后回落“全部”。
  function renderFavs() {
    const items = favItems();
    $("pcTopicCount").textContent = String(items.topics.length);
    $("pcArticleCount").textContent = String(items.articles.length);
    const topics = $("pcTopics"), articles = $("pcArticles"), empty = $("pcEmpty"), filter = $("pcFilter");
    const showTopics = state.favKind === "topic";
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
      items.topics.forEach(t => topics.appendChild(topicCard(t)));
      return;
    }

    // 收藏文章只跨一个专题时隐藏筛选行，避免没有意义的选择；
// 先过滤出当前收藏里实际出现的专题，再校正已失效的 state.section。
    // 收藏文章只跨一个专题时隐藏筛选行，避免没有意义的选择。
    const list = items.articles;
    const sections = api.sections().filter(s => list.some(a => a.sectionId === s.id));
    if (state.section !== "all" && !sections.some(s => s.id === state.section)) state.section = "all";
    if (sections.length > 1) {
      filter.hidden = false;
      filter.textContent = "";
      filter.appendChild(filterButton("all", "全部"));
      sections.forEach(s => filter.appendChild(filterButton(s.id, s.name)));
    }
    const shown = state.section === "all" ? list : list.filter(a => a.sectionId === state.section);
    articles.textContent = "";
    if (!shown.length) {
      empty.textContent = "还没有收藏的文章";
      empty.hidden = false;
      return;
    }
    shown.forEach(a => articles.appendChild(articleRow(a)));
  }

  // 通知与我的评论共用行
  // 话題行是弹窗入口（data-topic-open + data-topic-comment），
  // 文章行是带评论锚点的普通链接。
  // 通知行与评论行统一长成一条：左侧头像，中间动作与正文，右侧封面。
  // 话题目标是可点的 div（接 data-topic-open），文章目标是带锚点的 a 链接。
  // 返回的 li 包一层列表项，调用方直接 append 到对应的 ul 即可。
  function feedRow(item) {
    const isTopic = item.target.kind === "topic";
    const row = el(isTopic ? "div" : "a", "prow" + (item.kind === "fav" ? " prow--fav" : ""));
    if (isTopic) {
      row.setAttribute("data-topic-open", item.target.topicId);
      if (item.target.commentId) row.setAttribute("data-topic-comment", item.target.commentId);
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
    } else {
      row.href = item.target.url + "#" + item.target.commentId;
    }

    const av = api.avNode(item.actor);
    av.className = "tavatar prow__av";
    row.appendChild(av);

    const main = el("div", "prow__main");
    const top = el("div", "prow__top");
    top.appendChild(el("span", "prow__name", api.dispName(item.actor) || api.profile().nick));
    top.appendChild(el("span", "prow__act", item.act));
    top.appendChild(el("span", "prow__time", shortTime(item.time)));
    main.appendChild(top);
    main.appendChild(el("p", "prow__text", item.text));
    if (item.ctx) main.appendChild(el("p", "prow__ctx", item.ctx));
    row.appendChild(main);

    const thumb = el("span", "prow__thumb" + (item.coverKind === "article" ? " is-art" : ""));
    const img = el("img");
    img.src = item.cover;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    thumb.appendChild(img);
    row.appendChild(thumb);
    const li = el("li", "pitem");
    li.appendChild(row);
    return li;
  }

  /* ---------- 发表：我的话题与我的评论 ---------- */
  // 我的话题筛 author 是否是当前用户，我的评论由 common.js 汇总。
  // 两种二级视图互斥显示，文章用列表、话题用卡片网格。
  // 先清空两个容器，再按 postKind 决定显示哪一边并同步数量胶囊；
  // 空列表只留对应文案，不保留隐藏的 ul 占位。
  function renderPosts() {
    const topics = api.topics().filter(t => api.isMe(t.author));
    const comments = api.myComments();
    $("pcPostTopicCount").textContent = String(topics.length);
    $("pcPostCommentCount").textContent = String(comments.length);
    const grid = $("pcPostTopics"), ul = $("pcPostComments"), empty = $("pcPostEmpty");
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
      topics.forEach(t => grid.appendChild(topicCard(t)));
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
    comments.forEach(c => ul.appendChild(feedRow(c)));
  }

  /* ---------- 通知：评论回复与收藏两类 ---------- */
  // 全文列表为空时隐藏 ul 只显示空状态；有内容时反过来，
// 这样屏幕阅读器不会同时读到一个空列表和一段提示。
  // 通知由 common.js 从全站互动反推；这里只按 kind 把收藏单列一组。
  // 数量由过滤结果实时计算，切换回复 / 收藏时只替换一份列表。
  function renderNotices() {
    const all = api.notices();
    const replies = all.filter(n => n.kind !== "fav");
    const favs = all.filter(n => n.kind === "fav");
    $("pcNoticeReplyCount").textContent = String(replies.length);
    $("pcNoticeFavCount").textContent = String(favs.length);
    const list = state.noticeKind === "fav" ? favs : replies;
    const ul = $("pcNoticeList"), empty = $("pcNoticeEmpty");
    ul.textContent = "";
    if (!list.length) {
      ul.hidden = true;
      empty.hidden = false;
      empty.textContent = state.noticeKind === "fav" ? "还没有人收藏你的话题" : "还没有评论与回复";
      return;
    }
    empty.hidden = true;
    ul.hidden = false;
    list.forEach(n => ul.appendChild(feedRow(n)));
  }

  /* ---------- 重画当前栏 ---------- */
  // 使用“特征串”而非深比较：只要影响可见内容的字段有一个变了，
// 下次 refresh 就会整栏重画；完全相同则什么都不做，避免弹窗关闭时无谓重排。
  // 用一份特征串比较数据是否变化：弹窗里收藏、评论后只在内容真变时重画。
  // 把当前筛选、资料、收藏、评论、通知、我的话题数量拼在一起，省掉深比较。
  let lastKey = "";
  function viewKey() {
    const p = api.profile();
    return [
      state.tab, state.favKind, state.section, state.postKind, state.noticeKind,
      p.nick, p.signature, p.bio, p.avatar ? p.avatar.char + p.avatar.tone : "",
      api.favList().length, api.myComments().length, api.notices().length,
      api.topics().filter(t => api.isMe(t.author)).length
    ].join("|");
  }
  // 重画当前栏并记下特征串；供初次渲染与筛选切换共用。
  function renderActive() {
    lastKey = viewKey();
    if (state.tab === "posts") renderPosts();
    else if (state.tab === "notice") renderNotices();
    else renderFavs();
  }
  // 话题弹窗打开时（body.is-reading）不重画，避免背后列表变化导致弹窗位移。
  function refresh() {
    if (document.body.classList.contains("is-reading")) return;
    if (viewKey() !== lastKey) renderActive();
  }
  // 收藏事件直接刷新；弹窗开关改 body 类时延迟 620ms，等变形结束再刷新。
  // MutationObserver 监听的是弹窗开关写上的 is-reading 类，
  // YZ.api 数据在弹窗内变化时不会抛事件，只能靠类变化触发一次内容校验。
  document.addEventListener("yz:fav", refresh);
  new MutationObserver(() => {
    if (document.body.classList.contains("is-reading")) return;
    setTimeout(refresh, 620);
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });

  /* ---------- 返回：优先历史返回，其次 referrer / 进入前记录 ----------
     同标签页从哪点进来就 history.back()，连滚动位置一起还原；
     新标签页或直接打开时退回记录下来的来源，都没有才回首页。 */
  (function () {
    const back = $("pcBack");
    const root = new URL(document.baseURI);
    const fromCatalog = new URLSearchParams(location.search).get("from") === "catalog";
    // clean 只放行站内页面地址，排除个人中心自身，防止返回键原地打转。
    function clean(u) {
      if (!u) return "";
      try {
        const url = new URL(u, location.href);
        if (url.origin !== location.origin) return "";
        const p = url.pathname.slice(root.pathname.length);
        if (!/^(index|catalog|pages\/[\w/-]+)\.html$/.test(p)) return "";
        if (p === "pages/account/personal.html") return "";
        return url.href;
      } catch (e) { return ""; }
    }
    // 返回目标按可信度排序：站内 referrer 最准，其次是进入前 common.js 记的地址，
// 再其次是带 ?from=catalog 的显式入口；三者都没有就保留 HTML 里的默认 href。
    // 来源优先级：referrer → 进入前记录 → ?from=catalog → 不覆盖默认链接。
    let stored = "";
    try { stored = sessionStorage.getItem("yz.pc-from") || ""; } catch (e) {}
    const target = clean(document.referrer) || clean(stored) || (fromCatalog ? new URL("catalog.html", root).href : "");
    if (target) back.href = target;
    // 同标签页且存在历史记录时优先 history.back()，这样滚动位置也能还原；
    // 新标签页没有可退历史，才跳到上面算出的来源。
    back.addEventListener("click", e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (history.length > 1) {
        e.preventDefault();
        history.back();
        return;
      }
      if (target) {
        e.preventDefault();
        location.href = target;
      }
    });
  })();

  // 初次进入按保存的状态逐层渲染：资料 → 主栏 → 二级筛选 → 当前内容。
  // 顺序不能换：paintTabs 决定哪个面板可见，renderActive 再往可见面板里填内容。
  paintProfile();
  paintTabs();
  paintSubs();
  renderActive();

  // 离开后再回来时，如果浏览器判定为 back_forward 却没有自动恢复滚动，
// 就等首屏布局完成后的下一帧补一次 scrollTo，位置来自 pagehide 时写入的 y。
  // 从文章页返回时，浏览器若未恢复历史滚动位置，就按离开前记录的距离还原。
  if (viewSaved && typeof viewSaved.y === "number" && viewSaved.y > 0) {
    let nav = null;
    try { nav = performance.getEntriesByType("navigation")[0]; } catch (e) {}
    if (nav && nav.type === "back_forward") {
      requestAnimationFrame(() => window.scrollTo(0, viewSaved.y));
    }
  }
})();