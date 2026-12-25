// 打开网站时自动演示一次；同一标签页里回到首页不再弹出，关掉网站重新打开才会再出现。
(function () {
  function find(selector) { return document.querySelector(selector); }
  function isFav(key) {
    try {
      var list = JSON.parse(localStorage.getItem('yz5_favs') || '[]');
      if (!Array.isArray(list)) return false;
      for (var i = 0; i < list.length; i++) if (list[i] && list[i].key === key) return true;
    } catch (e) {}
    return false;
  }
  var home = find('#filmSearch');
  var menu = find('.catalog-actions button');
  var panel = find('#contents');
  var key = 'yzTour';
  var seen = 'yzTourSeen';
  var target, advance;
  // 存储不可用时仍能在本页开始演示。
  function available(storage) {
    var memory = {};
    return {
      getItem: function (key) { try { return storage().getItem(key); } catch (e) { return memory[key] || null; } },
      setItem: function (key,value) { memory[key] = value; try { storage().setItem(key,value); } catch (e) {} },
      removeItem: function (key) { delete memory[key]; try { storage().removeItem(key); } catch (e) {} }
    };
  }
  var sessionStorage = available(function () { return window.sessionStorage; });

  var light = document.createElement('div');
  light.id = 'tour-light';
  light.setAttribute('aria-hidden','true');
  var note = document.createElement('div');
  note.id = 'tour-note';
  note.hidden = true;
  note.innerHTML = '<svg width="30" height="28" viewBox="0 0 30 28" aria-hidden="true"><path d="M26 27Q9 22 9 3M2 13L9 2L18 11" fill="none" stroke="#fff6df" stroke-width="2" stroke-linecap="round"/></svg><span role="status"></span><button type="button">下一步</button><button type="button">退出</button>';
  var next = note.querySelector('button');
  var exit = note.lastElementChild;

  var message = note.querySelector('span');
  function chapter(name) {
    message.dataset.chapter = name;
  }
  var paused = 'yzTourPaused';
  var resume = document.createElement('div');
  resume.id = 'tour-resume';
  resume.hidden = true;
  resume.innerHTML = '<button type="button">继续演示</button><button type="button" aria-label="退出演示">×</button>';
  document.body.appendChild(resume);
  function collapse() {
    if (!sessionStorage.getItem(key)) return;
    sessionStorage.setItem(paused,'yes');
    note.hidden = true;
    sizeWatch.disconnect();
    light.remove();
    target = null;
    resume.hidden = !!home;
  }
  resume.firstChild.onclick = function () {
    sessionStorage.removeItem(paused);
    resume.hidden = true;
    if (sessionStorage.getItem(key) === 'welcome') sessionStorage.setItem(key,'on');
    show();
  };
  resume.lastChild.onclick = finish;
  if (home) home.addEventListener('submit',function () {
    if (!note.hidden && !target) collapse();
  });
  function welcome() {
    sizeWatch.disconnect();
    light.remove();
    target = null;
    document.body.appendChild(note);
    note.classList.add('welcome');
    note.hidden = next.hidden = false;
    chapter('Hello!');
    message.textContent = '我们是第5组，欢迎来到影脏影腑，我们现在来带您逛一下吧！对了，我们的制作过程在搜索页logo中，不要忘记呀！';
    next.textContent = '开始体验';
    exit.textContent = '跳过演示';
    advance = function () {
      sessionStorage.setItem(key,'on');
      homeStep();
    };
  }
  function homeStep() {
    chapter('找到电影');
    hint('#filmSearch','输入「霸王别姬」，点相机进入电影目录。');
  }
  function position() {
    if (!target) return;
    if (!target.isConnected) return collapse();
    var box = target.getBoundingClientRect();
    // 指示目标滚出视野时先不打扰用户，滚回来再接着显示。
    var off = box.bottom < 0 || box.top > innerHeight;
    note.classList.toggle('is-off', off);
    light.classList.toggle('is-off', off);
    if (off) return;
    // 亮区跟随按钮，遮罩不接管鼠标事件。
    var pad = 6;
    light.style.left = box.left - pad + 'px';
    light.style.top = box.top - pad + 'px';
    light.style.width = box.width + pad * 2 + 'px';
    light.style.height = box.height + pad * 2 + 'px';
    light.style.borderRadius = (box.height > 100 ? 24 : box.height / 2 + pad) + 'px';
    var W = note.offsetWidth, H = note.offsetHeight;
    var vw = innerWidth, vh = innerHeight;
    var gap = 30;
    var x = box.left + box.width / 2;
    var left = Math.max(12, Math.min(x - W / 2, vw - W - 12));
    var aboveY = box.top - gap - H;
    var belowY = box.bottom + gap;
    var aboveFits = aboveY >= 12;
    var belowFits = belowY + H <= vh - 12;
    /* 撰写框这类面板里的控件：气泡放到面板外侧，不盖住面板里的内容 */
    var panel = target.closest('#composer');
    var panelRect = panel && panel.getAttribute('aria-hidden') === 'false' ? panel.getBoundingClientRect() : null;
    function coversPanel(y) {
      if (!panelRect) return false;
      return y < panelRect.bottom && y + H > panelRect.top;
    }
    /* 下拉菜单的选项在按钮下方展开，气泡放到上方给菜单让位 */
    var hasMenu = target.matches('[aria-haspopup="true"]') || !!target.closest('[aria-haspopup="true"]');
    var above = false;
    if (aboveFits && belowFits) {
      if (panelRect && coversPanel(belowY) !== coversPanel(aboveY)) above = coversPanel(belowY);
      else if (hasMenu) above = true;
      else above = box.top > vh - box.bottom;
    } else if (aboveFits) above = true;
    var y = above ? aboveY : belowY;
    y = Math.max(12, Math.min(y, vh - H - 12));
    note.classList.toggle('above', above);
    note.style.left = left + 'px';
    note.style.top = y + 'px';
    note.style.setProperty('--tip', Math.max(15, Math.min(W - 15, x - left + (above ? -6 : 6))) + 'px');
  }

  var sizeWatch = new ResizeObserver(position);
  function hint(selector, text, action) {
    sizeWatch.disconnect();
    note.classList.remove('welcome');
    next.textContent = '下一步';
    target = typeof selector === 'string' ? find(selector) : selector;
    if (!target) return finish();
    sizeWatch.observe(target);
    sizeWatch.observe(note);
    advance = action;
    next.hidden = !action;
    exit.textContent = action === finish ? '完成' : '退出';
    if (action === finish) next.hidden = true;
    note.hidden = false;
    (panel && panel.open ? panel : document.body).append(light, note);
    note.querySelector('span').textContent = text;
    var rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight)
      target.scrollIntoView({block:'center',behavior:'instant'});
    position();
  }

  function finish() {
    resume.hidden = true;
    sessionStorage.removeItem(paused);
    sessionStorage.removeItem(key);
    sizeWatch.disconnect();
    light.remove();
    target = null;
    note.hidden = true;
  }
  next.onclick = function () { if (advance) advance(); };
  exit.onclick = finish;
  window.addEventListener('resize', position);
  window.addEventListener('scroll', position, {passive:true});
  // 下一步完全交给用户点按钮决定：点击被指示的控件只操作页面本身，不再自动跳到下一步。
  // 收藏按钮点亮后留在本步，等用户看完星星的反馈再点「下一步」。
  document.addEventListener('yz:fav', function () {
    if (note.hidden || !target || !target.matches('.save-slot')) return;
    if (target.getAttribute('aria-pressed') === 'true')
      message.textContent = '已收藏。慢慢看看文章，准备好了就点「下一步」。';
    else
      message.textContent = '点「收藏」试一试，这篇文章会收进个人中心。';
  });
  // 文章页不要再造演示文章：直接指到那一页现成的文章。
  function article() {
    var save = find('.save-slot');
    if (!save || save.getAttribute('aria-pressed') === 'true') return backToColumn();
    chapter('试试收藏');
    hint('.save-slot','点「收藏」试一试，这篇文章会收进个人中心。',backToColumn);
  }
  function backToColumn() {
    chapter('回到电影目录');
    sessionStorage.setItem(key,'read');
    hint('.back','点返回，回到人物专题。');
  }
  function personal() {
    chapter('我的记录');
    hint('.topnav a[href*="personal.html"]','点「个人」，看看去哪里找自己的发言和回复。');
  }
  function posts() {
    /* 优先挑一篇还没收藏的文章，留出「点收藏试一试」的体验 */
    var links = document.querySelectorAll('#featuredGrid a.card-link, #moreList a.row');
    var pick = null;
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      var m = href.match(/essays\/([a-z]+-\d+)\.html/);
      if (!pick) pick = links[i];
      if (!m || !isFav('article:fmc-' + m[1])) { pick = links[i]; break; }
    }
    if (!pick) return finish();
    chapter('阅读专题');
    hint(pick,'点开这一篇，读一读，也可以收藏。');
  }
  function pickTopic() {
    /* 挑一条还没收藏过的话题，弹窗里的五角星才是未点亮的状态 */
    var rows = document.querySelectorAll('#board .bar[data-topic-id]');
    var fallback = null;
    for (var i = 0; i < rows.length; i++) {
      var hit = rows[i].querySelector('.hit');
      if (!hit) continue;
      if (!fallback) fallback = hit;
      if (!isFav('topic:' + rows[i].getAttribute('data-topic-id'))) return hit;
    }
    return fallback;
  }
  function board() {
    chapter('参与讨论');
    hint('.board-foot a','想聊整部电影？点「全部话题」进入话题榜。');
  }
  function sidebar() {
    hint('.catalog-actions button','打开目录，从「人物」读起。');
  }
  function show() {
    var step = sessionStorage.getItem(key);
    if (sessionStorage.getItem(paused)) return collapse();
    resume.hidden = true;
    if (find('#composer[aria-hidden="false"]')) return composerChanged();
    if (menu && panel.open) return hint('#contents a[href$="role.html"]','点人物，进入人物专题');
    if (home) {
      if (step === 'welcome') return welcome();
      return finish();
    }
    if (menu) {
      chapter('电影目录');
      if (step === 'board' && location.hash.startsWith('#card-')) {
        hint(location.hash+' .section-link','这里是刚才的专题。继续往下，还能参加全片讨论。',board);
        next.textContent = '去话题榜';
      } else if (step === 'board') board();
      else hint('#musicToggle','点这里播放或暂停背景音乐。',sidebar);
    } else if (find('#composeFab')) {
      chapter('参与讨论');
      hint('#sortBtn','在这里按热度或时间找话题，也可以自己发起。',write);
    } else if (find('#favFilterBtn')) {
      chapter('找回收藏');
      hint('#favFilterBtn','按类型筛选这个浏览器里保存的文章、话题或评论。',finish);
    } else if (find('body[data-page="personal"]')) {
      if (step === 'personal') personalTour();
      else personalIntro();
    } else if (find('.save-slot')) {
      article();
    } else if (find('#featuredGrid')) {
      chapter('阅读专题');
      if (step === 'read') {
        sessionStorage.setItem(key,'board');
        hint('.back','返回电影目录，去看看大家的讨论。');
      } else if (find('.yu .hotspot')) hint('.yu .hotspot','把鼠标移到程蝶衣的头像上，看看角色介绍。',posts);
      else posts();
    } else if (find('.members-table')) personal();
    else if (find('.back')) hint('.back','点这里返回上一页。');
    else finish();
  }
  function write() {
    hint('#composeFab','想发起新话题，点右下角的铅笔。');
  }
  // —— 话题榜：弹窗 ——
  function modalStep() {
    chapter('话题弹窗');
    hint('#tmodalFav','点亮五角星，把这个话题收进收藏；往下滑，还能看评论、写回复。',function () {
      var veil = find('#tmodalVeil');
      if (veil) veil.click();
      toPersonal();
    });
  }
  function toPersonal() {
    sessionStorage.setItem(key,'personal');
    chapter('个人中心');
    hint('.topnav a[href*="personal.html"]','收藏、发表和通知，都在「个人」里。点进去看看。');
  }
  // —— 个人中心 ——
  function personalIntro() {
    chapter('个人中心');
    hint('.pc-tabs [data-tab="favs"]','收藏、发表和通知都在这里。演示到这里，欢迎自由浏览！',finish);
  }
  function personalTour() {
    chapter('个人中心');
    hint('[data-panel="favs"] [data-sub="article"]','点「文章」，你收藏的文章就收在这里。',function () {
      var art = find('[data-panel="favs"] [data-sub="article"]');
      if (art) art.click();
      hint('.pc-tabs [data-tab="notice"]','「通知」：谁收藏了你的话题，谁评论或回复了你。',function () {
        var notice = find('.pc-tabs [data-tab="notice"]');
        if (notice) notice.click();
        hint('.pc-tabs [data-tab="posts"]','「发表」：你发过的话题和评论。',function () {
          var posts = find('.pc-tabs [data-tab="posts"]');
          if (posts) posts.click();
          hint('#pcNick','点头像或昵称，可以改名字、头像、签名和简介。演示到这里，欢迎自由浏览！',finish);
        });
      });
    });
  }
  window.addEventListener('pageshow', function () {
    try {
      if (!sessionStorage.getItem(seen)) {
        sessionStorage.setItem(seen,'yes');
        if (!sessionStorage.getItem(key)) sessionStorage.setItem(key,'welcome');
      }
      if (home && sessionStorage.getItem(key) !== 'welcome') {
        // 回到首页不再弹出：收起气泡，路线留着，去别的页面还能继续。
        sizeWatch.disconnect();
        light.remove();
        target = null;
        note.hidden = true;
        resume.hidden = true;
        return;
      }
      if (sessionStorage.getItem(key)) show();
      else finish();
    } catch (error) { note.hidden = true; }
  });
  if (menu) {
    menu.addEventListener('click',function () {
      if (target) hint('#contents a[href$="role.html"]','点人物，进入人物专题');
    });
    panel.addEventListener('animationend',position);
    panel.addEventListener('scroll',position);
    panel.addEventListener('close',function () {
      if (target && panel.contains(target)) sidebar();
    });
  }
  // 撰写框的关闭键在展开时也会移动。只在过渡期间跟踪它。
  var composer = find('#composer');
  var frame;
  function composerChanged() {
    cancelAnimationFrame(frame);
    if (composer.getAttribute('aria-hidden') === 'false') {
      hint('#composerClose',find('#composeFab') ? '试写后，点这里收起即可。' : '点这里收起评论框。');
      var until = performance.now() + 600;
      function follow(now) {
        if (target !== find('#composerClose')) return;
        position();
        if (now < until) frame = requestAnimationFrame(follow);
      }
      frame = requestAnimationFrame(follow);
    } else if (find('#composeFab')) {
      var hit = pickTopic();
      if (hit) hint(hit,'点一条话题，看看大家的讨论。');
      else finish();
    } else personal();
  }
  if (composer && find('#composerClose')) {
    composer.addEventListener('submit', function () {
      if (!note.hidden) collapse();
    },true);
    new MutationObserver(function () {
      if (!note.hidden) composerChanged();
    }).observe(composer,{attributes:true,attributeFilter:['aria-hidden']});
  }
  // 榜单行点开后会原地长成弹窗：等弹窗展开到位再指五角星；弹窗关掉就接上个人中心。
  var tmodal = find('#tmodal');
  if (tmodal) new MutationObserver(function () {
    if (note.hidden) return;
    if (tmodal.getAttribute('aria-hidden') === 'false') {
      if (find('#composeFab') && target && target.matches('#board .bar .hit')) setTimeout(function () {
        if (!note.hidden && tmodal.getAttribute('aria-hidden') === 'false' && target && target.matches('#board .bar .hit')) modalStep();
      }, 620);
    } else if (target && tmodal.contains(target)) {
      toPersonal();
    }
  }).observe(tmodal,{attributes:true,attributeFilter:['aria-hidden']});
  // 用户选择别的入口时让出页面，不阻止链接、表单或浏览器返回。
  document.addEventListener('click',function (e) {
    if (note.hidden || note.contains(e.target) || resume.contains(e.target)) return;
    if (!target) return collapse();
    if (target.contains(e.target)) return;
    if (e.target.closest('#composer, #composeVeil, #composeFab, #sortList, #favFilterBtn, .contents-key, #musicToggle, #filmSearch, #tmodal, #tmodalVeil, .pc-tabs, .pc-sub, #pcNick, #pcAvatar, #pcFilter')) return;
    if (e.target.closest('a,button,input,textarea,select')) collapse();
  },true);
  document.addEventListener('keydown',function (e) {
    if (note.hidden) return;
    if (e.key === 'Escape' && !(panel && panel.open) && !find('#composer[aria-hidden="false"]')) collapse();
  },true);
})();
