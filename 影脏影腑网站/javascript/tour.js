// 打开网站时自动演示一次；同一标签页里回到首页不再弹出，关掉网站重新打开才会再出现。
(function () {
  function find(selector) { return document.querySelector(selector); }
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
  var timer;
  var resume = document.createElement('div');
  resume.id = 'tour-resume';
  resume.hidden = true;
  resume.innerHTML = '<button type="button">继续演示</button><button type="button" aria-label="退出演示">×</button>';
  document.body.appendChild(resume);
  function idle() {
    clearTimeout(timer);
    if (!note.hidden) timer = setTimeout(collapse, note.classList.contains('welcome') ? 12000 : 25000);
  }
  function collapse() {
    if (!sessionStorage.getItem(key)) return;
    clearTimeout(timer);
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
  window.addEventListener('pagehide',function () { clearTimeout(timer); });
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
    idle();
    chapter('Hello!');
    message.textContent = '我们是第 5 组的成员。\n欢迎来到影脏影腑。我们带您逛逛吧！';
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
    if (box.bottom < 0 || box.top > innerHeight) return collapse();
    // 亮区跟随按钮，遮罩不接管鼠标事件。
    var pad = 6;
    light.style.left = box.left - pad + 'px';
    light.style.top = box.top - pad + 'px';
    light.style.width = box.width + pad * 2 + 'px';
    light.style.height = box.height + pad * 2 + 'px';
    light.style.borderRadius = (box.height > 100 ? 24 : box.height / 2 + pad) + 'px';
    var x = box.left + box.width / 2;
    var left = Math.max(12, Math.min(x - note.offsetWidth / 2, innerWidth - note.offsetWidth - 12));
    var above = box.bottom + note.offsetHeight + 40 > innerHeight;
    var y = above ? box.top - note.offsetHeight - 32 : box.bottom + 32;
    note.classList.toggle('above', above);
    note.style.left = left + 'px';
    note.style.top = Math.max(12, Math.min(y, innerHeight - note.offsetHeight - 12)) + 'px';
    note.style.setProperty('--tip', Math.max(15,Math.min(note.offsetWidth-15,x-left+(above ? -6 : 6))) + 'px');
  }

  var sizeWatch = new ResizeObserver(position);
  function hint(selector, text, action) {
    sizeWatch.disconnect();
    note.classList.remove('welcome');
    next.textContent = '下一步';
    target = find(selector);
    if (!target) return finish();
    sizeWatch.observe(target);
    sizeWatch.observe(note);
    advance = action;
    next.hidden = !action;
    exit.textContent = action === finish ? '完成' : '退出';
    if (action === finish) next.hidden = true;
    note.hidden = false;
    idle();
    (panel && panel.open ? panel : document.body).append(light, note);
    note.querySelector('span').textContent = text;
    var rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > innerHeight)
      target.scrollIntoView({block:'center',behavior:'instant'});
    position();
  }

  function finish() {
    clearTimeout(timer);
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
  document.addEventListener('click', function (event) {
    if (!target || !target.contains(event.target) || !advance || advance === finish) return;
    if (target.id === 'sortBtn' || target.matches('.save-slot')) return;
    advance();
  });
  // 收藏按钮点亮后，自动进入「回到人物专题」这一步。
  document.addEventListener('yz:fav', function () {
    if (note.hidden || !target || !target.matches('.save-slot')) return;
    if (target.getAttribute('aria-pressed') === 'true') backToColumn();
  });
  // 文章页不要再造演示文章：直接指到那一页现成的文章。
  function article() {
    var save = find('.save-slot');
    if (!save || save.getAttribute('aria-pressed') === 'true') return backToColumn();
    chapter('试试收藏');
    hint('.save-slot','点「收藏」试一试，这篇文章会收进个人中心。',backToColumn);
    next.textContent = '跳过';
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
    var sel = find('#moreList a.row') ? '#moreList a.row' : '#featuredGrid a.card-link';
    if (!find(sel)) return finish();
    chapter('阅读专题');
    hint(sel,'点开这一篇，读一读，也可以收藏。');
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
        clearTimeout(timer);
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
  if (find('#sortBtn')) find('#sortBtn').addEventListener('click',function () {
    if (target === find('#sortBtn')) write();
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
      hint('#composerClose',find('#composeFab') ? '试写后，点这里收起，无需发布。' : '点这里收起评论框。');
      var until = performance.now() + 600;
      function follow(now) {
        if (target !== find('#composerClose')) return;
        position();
        if (now < until) frame = requestAnimationFrame(follow);
      }
      frame = requestAnimationFrame(follow);
    } else if (find('#composeFab')) {
      hint('#board .bar .hit','点一条话题，看看大家的讨论。');
    } else personal();
  }
  if (composer && find('#composerClose')) {
    composer.addEventListener('submit', function () {
      if (!note.hidden) collapse();
    },true);
    composer.addEventListener('input', function () {
      if (!note.hidden) collapse();
    });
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
    idle();
    if (!target) return collapse();
    if (target.contains(e.target)) return;
    if (e.target.closest('#composer, #composeVeil, #composeFab, #sortList, #favFilterBtn, .contents-key, #musicToggle, #filmSearch, #tmodal, #tmodalVeil, .pc-tabs, .pc-sub, #pcNick, #pcAvatar, #pcFilter')) return;
    if (e.target.closest('a,button,input,textarea,select')) collapse();
  },true);
  document.addEventListener('keydown',function (e) {
    if (note.hidden) return;
    idle();
    if (e.key === 'Escape' && !(panel && panel.open) && !find('#composer[aria-hidden="false"]')) collapse();
  },true);
})();
