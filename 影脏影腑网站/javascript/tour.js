/* ==========================================================================
   tour.js —— 新手演示（网页演示）
   首次打开网站时按页面类型给出一串气泡提示，同一标签页只演示一次。
   提示层用聚光、虚线气泡和引导箭头指向当前控件；用户可以随时跳过或继续。
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 基础查询与存储降级 ---------- */
  // find 只查第一个匹配节点；isFav 直接读 localStorage，失败时当作未收藏。
  const find = selector => document.querySelector(selector);
  // 收藏状态直接读 localStorage，用来挑一条尚未收藏的话题/文章作演示目标。
  // 不能调用 common.js，因为 tour.js 在部分页面可能先于业务初始化运行。
  function isFav(key) {
    try {
      const list = JSON.parse(localStorage.getItem("yz5_favs") || "[]");
      if (!Array.isArray(list)) return false;
      return list.some(item => item && item.key === key);
    } catch (e) { return false; }
  }
  // 存储不可用（隐私模式）时退回内存对象，演示在本页仍能继续。
  // 每次读写都包一层 try，防止 Safari 无痕模式抛 QuotaExceededError。
  function available(storage) {
    const memory = {};
    return {
      getItem(key) {
        try { return storage().getItem(key); } catch (e) { return memory[key] || null; }
      },
      setItem(key, value) {
        memory[key] = value;
        try { storage().setItem(key, value); } catch (e) {}
      },
      removeItem(key) {
        delete memory[key];
        try { storage().removeItem(key); } catch (e) {}
      }
    };
  }

  // 先探测当前页面属于哪类场景，再用它决定后续演示路线。
  const home = find("#filmSearch");
  const menu = find(".catalog-actions button");
  const panel = find("#contents");
  const composer = find("#composer");
  const key = "yzTour";
  const seen = "yzTourSeen";
  const paused = "yzTourPaused";
  const session = available(() => window.sessionStorage);

  /* ---------- 聚光、气泡与“继续演示”浮条 ---------- */
  // 高亮框和气泡都用脚本动态创建，不写进各个静态 HTML，方便全站复用。
  const light = document.createElement("div");
  light.id = "tour-light";
  light.setAttribute("aria-hidden", "true");

  // 气泡内是一次性写好的骨架：箭头 SVG、文字 span、下一步和退出两个按钮。
  const note = document.createElement("div");
  note.id = "tour-note";
  note.hidden = true;
  note.innerHTML = '<svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true"><path d="M26 27Q9 22 9 3M2 13L9 2L18 11" fill="none" stroke="#fff6df" stroke-width="2" stroke-linecap="round"/></svg><span role="status"></span><button type="button">下一步</button><button type="button">退出</button>';
  const next = note.querySelector("button");
  const exit = note.lastElementChild;
  const message = note.querySelector("span");

  // 暂停后的浮条挂在 body 底部，按钮事件在下面按引用直接绑定。
  const resume = document.createElement("div");
  resume.id = "tour-resume";
  resume.hidden = true;
  resume.innerHTML = '<button type="button">继续演示</button><button type="button" aria-label="退出演示">×</button>';
  document.body.appendChild(resume);

  // target 是当前指向的控件；advance 是下一步要做的事；sizeWatch 跟随尺寸变化。
  let target = null;
  let advance = null;
  let sizeWatch = null;
  let frame = 0;

  // 当前章节名写进 data-chapter，样式据此调整气泡的小标题。
  // 伪元素 content: attr(data-chapter) 读出文字，避免多建一个节点。
  const chapter = name => { message.dataset.chapter = name; };

  /* ---------- 暂停、继续与结束 ---------- */
  // 收起是“暂停”而不是结束：进度键保留，别的页面还能接着演示；
  // 首页没有其它内容可看，所以直接隐藏继续浮条，其它页留一个恢复入口。
  // 收起当前提示但保留演示进度；首页直接收起，其他页面留“继续演示”入口。
  // 停掉 ResizeObserver 并移除高亮框，防止后台继续计算位置。
  function collapse() {
    if (!session.getItem(key)) return;
    session.setItem(paused, "yes");
    note.hidden = true;
    sizeWatch.disconnect();
    light.remove();
    target = null;
    resume.hidden = !!home;
  }
  // 点“继续演示”：清掉暂停标记，若停在欢迎页则先进入正式步骤再重画。
  resume.firstChild.onclick = () => {
    session.removeItem(paused);
    resume.hidden = true;
    if (session.getItem(key) === "welcome") session.setItem(key, "on");
    show();
  };
  resume.lastChild.onclick = finish;
  // 首页提交搜索时收起欢迎气泡，防止跳转后还残留提示。
  if (home) {
    home.addEventListener("submit", () => {
      if (!note.hidden && !target) collapse();
    });
  }

  // 结束要同时清掉进度键和暂停键，下一次从全新状态开始；
  // 先断 ResizeObserver 再移除高亮，避免异步回调继续碰已删除的节点。
  // 结束演示：清掉进度与暂停标记，拆掉高亮和监听，本次标签页不再自动出现。
  function finish() {
    resume.hidden = true;
    session.removeItem(paused);
    session.removeItem(key);
    sizeWatch.disconnect();
    light.remove();
    target = null;
    note.hidden = true;
  }

  /* ---------- 气泡定位 ---------- */
  // 定位分三层：先算高亮框（目标外扩 6px，高控件用 24px 圆角）；
  // 再决定气泡放在上还是下——面板会被遮挡时选不挡的一侧，下拉菜单优先上方，
  // 其余按目标上半屏还是下半屏决定；最后把箭头位置夹在气泡圆角以内。
  // 气泡优先放在目标上方或下方，并处理撰写框、下拉菜单和窄屏边界。
  // 先看目标是否还在页面里（被弹窗替换后 isConnected 为假），不在就收起。
  function position() {
    if (!target) return;
    if (!target.isConnected) return collapse();
    const box = target.getBoundingClientRect();
    // 目标完全滚出视口时先隐藏提示，滚回来再出现。
    const off = box.bottom < 0 || box.top > innerHeight;
    note.classList.toggle("is-off", off);
    light.classList.toggle("is-off", off);
    if (off) return;

    // 亮区包围目标；遮罩不接管鼠标事件，页面仍可操作。
    const pad = 6;
    light.style.left = box.left - pad + "px";
    light.style.top = box.top - pad + "px";
    light.style.width = box.width + pad * 2 + "px";
    light.style.height = box.height + pad * 2 + "px";
    light.style.borderRadius = (box.height > 100 ? 24 : box.height / 2 + pad) + "px";

    // 横向夹在视口内，纵向比较上下两侧空间；面板与下拉另有避让规则。
    const W = note.offsetWidth, H = note.offsetHeight;
    const vw = innerWidth, vh = innerHeight;
    const gap = 30;
    const x = box.left + box.width / 2;
    const left = Math.max(12, Math.min(x - W / 2, vw - W - 12));
    const aboveY = box.top - gap - H;
    const belowY = box.bottom + gap;
    const aboveFits = aboveY >= 12;
    const belowFits = belowY + H <= vh - 12;

    // 撰写框这类面板里的控件：气泡放到面板外侧，不盖住面板内容。
    const composerPanel = target.closest("#composer");
    const panelRect = composerPanel && composerPanel.getAttribute("aria-hidden") === "false" ? composerPanel.getBoundingClientRect() : null;
    const coversPanel = y => {
      if (!panelRect) return false;
      return y < panelRect.bottom && y + H > panelRect.top;
    };
    // 下拉菜单向下展开，气泡优先放上方给选项让路。
    const hasMenu = target.matches('[aria-haspopup="true"]') || !!target.closest('[aria-haspopup="true"]');
    let above = false;
    if (aboveFits && belowFits) {
      if (panelRect && coversPanel(belowY) !== coversPanel(aboveY)) above = coversPanel(belowY);
      else if (hasMenu) above = true;
      else above = box.top > vh - box.bottom;
    } else if (aboveFits) {
      above = true;
    }
    // 箭头水平坐标写在 --tip 上，限制在气泡宽度内，避免跑出圆角。
    let y = above ? aboveY : belowY;
    y = Math.max(12, Math.min(y, vh - H - 12));
    note.classList.toggle("above", above);
    note.style.left = left + "px";
    note.style.top = y + "px";
    note.style.setProperty("--tip", Math.max(15, Math.min(W - 15, x - left + (above ? -6 : 6))) + "px");
  }

  /* ---------- 当前步骤提示 ---------- */
  // 提示节点只建一次，后续步骤全部复用；切步骤时先断开旧目标的尺寸监听，
// 若目标在屏幕外先居中滚过去，再调用 position 算位置。
  // 指向 selector 对应元素，写明文字并设置“下一步”动作；元素不存在时直接结束。
  // 先重置欢迎态与按钮文案，再观察目标尺寸；最后把高亮和气泡挪进弹层或 body。
  function hint(selector, text, action) {
    sizeWatch.disconnect();
    note.classList.remove("welcome");
    next.textContent = "下一步";
    target = typeof selector === "string" ? find(selector) : selector;
    if (!target) return finish();
    sizeWatch.observe(target);
    sizeWatch.observe(note);
    advance = action;
    next.hidden = !action;
    exit.textContent = action === finish ? "完成" : "退出";
    if (action === finish) next.hidden = true;
    note.hidden = false;
    (panel && panel.open ? panel : document.body).append(light, note);
    message.textContent = text;
    const rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight) {
      target.scrollIntoView({ block: "center", behavior: "instant" });
    }
    position();
  }

  // 窗口滚动或缩放时重新计算气泡位置；passive 让滚动不被监听阻塞。
  next.onclick = () => { if (advance) advance(); };
  exit.onclick = finish;
  window.addEventListener("resize", position);
  window.addEventListener("scroll", position, { passive: true });

  // 点击被指示的控件只操作页面本身，不自动跳下一步；收藏点亮后更新提示文案。
  document.addEventListener("yz:fav", () => {
    if (note.hidden || !target || !target.matches(".save-slot")) return;
    message.textContent = target.getAttribute("aria-pressed") === "true"
      ? "已收藏。慢慢看看文章，准备好了就点「下一步」。"
      : "点「收藏」试一试，这篇文章会收进个人中心。";
  });

  /* ---------- 各页面的演示路线 ---------- */
  // 欢迎卡是全屏居中的独立样式，不用聚光灯，所以先移掉高亮框；
  // 点“开始体验”才把进度从 welcome 改成 on，之后刷新不会重复弹欢迎。
  // 首页欢迎气泡：欢迎页把进度设为 on，然后进入“找到电影”。
  // 欢迎卡改用居中布局和全屏暗幕，所以先清掉高亮框。
  function welcome() {
    sizeWatch.disconnect();
    light.remove();
    target = null;
    document.body.appendChild(note);
    note.classList.add("welcome");
    note.hidden = next.hidden = false;
    chapter("Hello!");
    message.textContent = "我们是第5组，欢迎来到影脏影腑，我们现在来带您逛一下吧！对了，我们的制作过程在搜索页logo中，不要忘记呀！";
    next.textContent = "开始体验";
    exit.textContent = "跳过演示";
    advance = () => {
      session.setItem(key, "on");
      homeStep();
    };
  }
  // 欢迎卡点“开始体验”后只指搜索框，不自动代填片名。
  function homeStep() {
    chapter("找到电影");
    hint("#filmSearch", "输入「霸王别姬」，点相机进入电影目录。");
  }

  // 文章页：先引导收藏，再点返回回到专题目录。
  // 若已经收藏过这篇文章，直接跳到“返回目录”一步。
  function article() {
    const save = find(".save-slot");
    if (!save || save.getAttribute("aria-pressed") === "true") return backToColumn();
    chapter("试试收藏");
    hint(".save-slot", "点「收藏」试一试，这篇文章会收进个人中心。", backToColumn);
  }
  // 返回目录这一步把进度写成 read，目录页据此继续到话题榜。
  function backToColumn() {
    chapter("回到电影目录");
    session.setItem(key, "read");
    hint(".back", "点返回，回到人物专题。");
  }
  // 成员页上的演示：指向顶栏“个人”，把用户引到个人中心。
  function personal() {
    chapter("我的记录");
    hint('.topnav a[href*="personal.html"]', "点「个人」，看看去哪里找自己的发言和回复。");
  }

  // 专题页：优先挑一篇还没收藏的文章，保留“点收藏试一试”的体验。
  // 用文章地址里的编号拼出收藏 key，判断是否已在本地收藏。
  function posts() {
    const links = document.querySelectorAll("#featuredGrid a.card-link, #moreList a.row");
    let pick = null;
    for (const link of links) {
      const href = link.getAttribute("href") || "";
      const m = href.match(/essays\/([a-z]+-\d+)\.html/);
      if (!pick) pick = link;
      if (!m || !isFav("article:fmc-" + m[1])) {
        pick = link;
        break;
      }
    }
    if (!pick) return finish();
    chapter("阅读专题");
    hint(pick, "点开这一篇，读一读，也可以收藏。");
  }

  // 榜页：挑一条还没收藏的话题，保证弹窗里的星标是未点亮状态。
  // 全都收藏过时退回第一条，至少还能演示打开弹窗。
  function pickTopic() {
    const rows = document.querySelectorAll("#board .bar[data-topic-id]");
    let fallback = null;
    for (const row of rows) {
      const hit = row.querySelector(".hit");
      if (!hit) continue;
      if (!fallback) fallback = hit;
      if (!isFav("topic:" + row.getAttribute("data-topic-id"))) return hit;
    }
    return fallback;
  }
  // 榜页的三个步骤：去榜尾按钮 → 打开目录 → 右下角撰写。
  function board() {
    chapter("参与讨论");
    hint(".board-foot a", "想聊整部电影？点「全部话题」进入话题榜。");
  }
  function sidebar() {
    hint(".catalog-actions button", "打开目录，从「人物」读起。");
  }
  function write() {
    hint("#composeFab", "想发起新话题，点右下角的铅笔。");
  }

  /* ---------- 话题榜与个人中心路线 ---------- */
  // 弹窗里先引导点亮收藏星标，关闭后接到个人中心入口。
  // 点“下一步”时替用户关掉弹窗，再切到顶栏个人入口。
  function modalStep() {
    chapter("话题弹窗");
    hint("#tmodalFav", "点亮五角星，把这个话题收进收藏；往下滑，还能看评论、写回复。", () => {
      const veil = find("#tmodalVeil");
      if (veil) veil.click();
      toPersonal();
    });
  }
  // 把进度记成 personal，进入个人中心后走完整导览。
  function toPersonal() {
    session.setItem(key, "personal");
    chapter("个人中心");
    hint('.topnav a[href*="personal.html"]', "收藏、发表和通知，都在「个人」里。点进去看看。");
  }
  // 第一次直接进个人中心的短导览：只指收藏栏，点完成结束。
  function personalIntro() {
    chapter("个人中心");
    hint('.pc-tabs [data-tab="favs"]', "收藏、发表和通知都在这里。演示到这里，欢迎自由浏览！", finish);
  }
  // 完整导览用四层嵌套回调串起四步：每步先替用户切换对应栏位，
// 再指向下一步要看的控件；最后一步用 finish 作为按钮动作，文案自动变“完成”。
  // 完整导览：依次指“文章 / 通知 / 发表 / 昵称”，每步顺手切到对应栏位。
  function personalTour() {
    chapter("个人中心");
    hint('[data-panel="favs"] [data-sub="article"]', "点「文章」，你收藏的文章就收在这里。", () => {
      const art = find('[data-panel="favs"] [data-sub="article"]');
      if (art) art.click();
      hint('.pc-tabs [data-tab="notice"]', "「通知」：谁收藏了你的话题，谁评论或回复了你。", () => {
        const notice = find('.pc-tabs [data-tab="notice"]');
        if (notice) notice.click();
        hint('.pc-tabs [data-tab="posts"]', "「发表」：你发过的话题和评论。", () => {
          const posts = find('.pc-tabs [data-tab="posts"]');
          if (posts) posts.click();
          hint("#pcNick", "点头像或昵称，可以改名字、头像、签名和简介。演示到这里，欢迎自由浏览！", finish);
        });
      });
    });
  }

  /* ---------- 根据当前页面决定演示步骤 ---------- */
  // 模板里先按页面类型从宽到窄判断：首页、独立榜页、旧版收藏、个人中心、
// 文章页、专题页、成员页、带返回键的旧子页。每个分支只读取本页独有的锚点。
  // show 按“已暂停 → 撰写框 → 目录抽屉 → 场景分支”的顺序判断。
  // 每个分支只做一件事，避免页面改版后一处判断牵连多处。
  function show() {
    const step = session.getItem(key);
    if (session.getItem(paused)) return collapse();
    resume.hidden = true;
    if (find('#composer[aria-hidden="false"]')) return composerChanged();
    if (menu && panel.open) return hint('#contents a[href$="role.html"]', "点人物，进入人物专题");
    if (home) {
      if (step === "welcome") return welcome();
      return finish();
    }
    if (menu) {
      chapter("电影目录");
      if (step === "board" && location.hash.startsWith("#card-")) {
        hint(location.hash + " .section-link", "这里是刚才的专题。继续往下，还能参加全片讨论。", board);
        next.textContent = "去话题榜";
      } else if (step === "board") {
        board();
      } else {
        hint("#musicToggle", "点这里播放或暂停背景音乐。", sidebar);
      }
    } else if (find("#composeFab")) {
      chapter("参与讨论");
      hint("#sortBtn", "在这里按热度或时间找话题，也可以自己发起。", write);
    } else if (find('body[data-page="personal"]')) {
      if (step === "personal") personalTour();
      else personalIntro();
    } else if (find(".save-slot")) {
      article();
    } else if (find("#featuredGrid")) {
      chapter("阅读专题");
      if (step === "read") {
        session.setItem(key, "board");
        hint(".back", "返回电影目录，去看看大家的讨论。");
      } else if (find(".yu .hotspot")) {
        hint(".yu .hotspot", "把鼠标移到程蝶衣的头像上，看看角色介绍。", posts);
      } else {
        posts();
      }
    } else if (find(".members-table")) {
      personal();
    } else if (find(".back")) {
      hint(".back", "点这里返回上一页。");
    } else {
      finish();
    }
  }

  // 变形期间每秒都在移动，rAF 只在 600ms 内且目标仍是关闭键时继续；
  // 过渡结束后自动停掉，不会留一个永久运行的动画循环。
  // 撰写框展开时实时跟随关闭键
  // 面板在 600ms 变形期间尺寸一直在变，用 rAF 每帧重算气泡位置。
  function composerChanged() {
    cancelAnimationFrame(frame);
    if (composer && composer.getAttribute("aria-hidden") === "false") {
      hint("#composerClose", find("#composeFab") ? "试写后，点这里收起即可。" : "点这里收起评论框。");
      // 只跟 600ms，目标变了立即停下，避免长驻 rAF 耗电。
      const until = performance.now() + 600;
      const follow = now => {
        if (target !== find("#composerClose")) return;
        position();
        if (now < until) frame = requestAnimationFrame(follow);
      };
      frame = requestAnimationFrame(follow);
    } else if (find("#composeFab")) {
      const hit = pickTopic();
      if (hit) hint(hit, "点一条话题，看看大家的讨论。");
      else finish();
    } else {
      personal();
    }
  }

  /* ---------- 事件监听：滚动、窗口变化与弹层状态 ---------- */
  // 首次进入用 seen 标记“本标签页已经看过欢迎”，之后只恢复已有进度；
  // 回到首页且进度不是 welcome 时主动隐藏提示，避免演示停在搜索框上。
  // 首次打开（或刷新）时初始化进度；欢迎页只出现一次，之后回首页不再自动弹。
  window.addEventListener("pageshow", () => {
    try {
      if (!session.getItem(seen)) {
        session.setItem(seen, "yes");
        if (!session.getItem(key)) session.setItem(key, "welcome");
      }
      if (home && session.getItem(key) !== "welcome") {
        // 回到首页不再自动弹出；演示进度保留，去别的页面仍可继续。
        sizeWatch.disconnect();
        light.remove();
        target = null;
        note.hidden = true;
        resume.hidden = true;
        return;
      }
      if (session.getItem(key)) show();
      else finish();
    } catch (error) { note.hidden = true; }
  });

  // 打开目录时把目标从目录键改到抽屉里的“人物”链接；
// 抽屉关闭且当前目标还在抽屉里时，把提示交还给顶栏目录键。
// 目录抽屉：打开时改指“人物”，滑出时重算位置，关闭后把提示还给目录键。
  if (menu) {
    menu.addEventListener("click", () => {
      if (target) hint('#contents a[href$="role.html"]', "点人物，进入人物专题");
    });
    panel.addEventListener("animationend", position);
    panel.addEventListener("scroll", position);
    panel.addEventListener("close", () => {
      if (target && panel.contains(target)) sidebar();
    });
  }

  // 撰写框打开/关闭会改变关闭键位置，只在过渡期用 rAF 连续跟踪。
  // 撰写框提交时收起提示；用捕获阶段，先于表单自身的提交逻辑。
  if (composer && find("#composerClose")) {
    composer.addEventListener("submit", () => {
      if (!note.hidden) collapse();
    }, true);
    // 卡片换位移动后重新定位气泡；观察属性变化而不是轮询。
    new MutationObserver(() => {
      if (!note.hidden) composerChanged();
    }).observe(composer, { attributes: true, attributeFilter: ["aria-hidden"] });
  }

  // 弹窗由 hidden→显示时，如果当前指的还是榜单行，说明用户刚点开话题；
  // 等 620ms 变形完再换成弹窗里的收藏步骤。弹窗关闭时若目标已被带走，直接接个人中心。
  // 榜单行点开后原地长成弹窗：等展开到位再指星标，弹窗关闭后接个人中心。
  // 延迟 620ms 是为了等弹窗变形结束，星标已能接收点击。
  const tmodal = find("#tmodal");
  if (tmodal) {
    new MutationObserver(() => {
      if (note.hidden) return;
      if (tmodal.getAttribute("aria-hidden") === "false") {
        if (find("#composeFab") && target && target.matches("#board .bar .hit")) {
          setTimeout(() => {
            if (!note.hidden && tmodal.getAttribute("aria-hidden") === "false" && target && target.matches("#board .bar .hit")) modalStep();
          }, 620);
        }
      } else if (target && tmodal.contains(target)) {
        toPersonal();
      }
    }).observe(tmodal, { attributes: true, attributeFilter: ["aria-hidden"] });
  }

  // 白名单里的控件属于当前步骤允许用户操作的范围，点它们不算“离开引导”；
  // 其它链接和表单控件一旦被点就收起提示，避免气泡挡在新页面上。
  // 用户选择其他入口时收起提示，不阻止链接、表单或浏览器返回。
  // 点击目标以外的交互控件时收起提示；点当前目标或提示内部不收起。
  document.addEventListener("click", e => {
    if (note.hidden || note.contains(e.target) || resume.contains(e.target)) return;
    if (!target) return collapse();
    if (target.contains(e.target)) return;
    if (e.target.closest("#composer, #composeVeil, #composeFab, #sortList, .contents-key, #musicToggle, #filmSearch, #tmodal, #tmodalVeil, .pc-tabs, .pc-sub, #pcNick, #pcAvatar, #pcFilter")) return;
    if (e.target.closest("a,button,input,textarea,select")) collapse();
  }, true);
  // Esc 收起提示；目录抽屉或撰写框打开时留给它们自己处理。
  document.addEventListener("keydown", e => {
    if (note.hidden) return;
    if (e.key === "Escape" && !(panel && panel.open) && !find('#composer[aria-hidden="false"]')) collapse();
  }, true);

  // ResizeObserver 在脚本末尾才赋值：guarded 的调用都在 pageshow 之后发生。
  sizeWatch = new ResizeObserver(position);
})();
