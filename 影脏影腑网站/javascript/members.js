/* ==========================================================================
   members.js —— 幕后花絮页交互
   维护六组“手稿/骨架 vs 成品”对照数据，并驱动页面上的对照滑块、部位按钮、
   左右翻页、日期标题与 GitHub 提交列表。页面加载后从第一组“首页”开始展示。

   数据结构：
   pages 每项 = [成品图, 标题, 说明, 提交记录[]]；
   提交记录每项 = [commit hash, 日期, 作者, 说明]。
   earlier 与 pages 等长，存放另一张对照图的文件名（不含扩展名）；
   positions 与 pages 等长，保存六组滑块的初始位置和拖动后的新位置。

   实现步骤：
   1. 页面解析后由 show(0) 渲染首页这一组；
   2. 切换组时更新两幅图片、滑块、标题日期、部位按钮和提交列表；
   3. 拖动滑块只改 CSS 变量 --x，由 clip-path 实时裁切上层手稿图。
   ========================================================================== */
(function(){
 // 六组对照数据，每组依次为：[成品图文件名, 标题, 说明, 提交记录数组]
 // 每条提交记录是 [完整 commit hash, 日期, 作者, 提交说明]，
 // 页面只显示 hash 前 7 位，链接指向该提交在 GitHub 上的详情页。
 // 顺序与页面六个部位按钮一致：首页、目录、专栏、阅读、话题、个人；
 // 增删对照时只改这张表，渲染函数会按相同字段读取，不需要改 HTML。
 // 1. 首页：首页手稿 sketch.jpg 对成品 search.jpg，记录字标与片名搜索相关提交。
 // 首页组还会给上层图加 sketch 类，启用 CSS 遮罩做出纸面边缘渐隐效果。
 const pages=[
  [
    "search.jpg",
    "首页手稿与成品",
    "拖动分界线对照",
    [
      [
        "69518f84bb74d6eeb58c118359860d8658ba78ce",
        "12.21",
        "陈昊",
        "接入片名搜索与电影目录"
      ],
      [
        "6ae7f0ada4d345dae97e488e1eb344e5b3b40c3b",
        "12.21",
        "陈昊",
        "调整字标，GO 换成相机"
      ],
      [
        "7052d4ff24e596c4a32947e019eaae3422677b82",
        "12.23",
        "陈昊",
        "简化片名匹配和切镜代码"
      ],
      [
        "f901f386bb897c3b94c217a451a51d2a45c440bd",
        "12.23",
        "陈昊",
        "首页保留演示入口"
      ]
    ]
  ],
  // 2. 目录：drawer.png 对目录手稿，记录侧栏、卡片堆叠和返回定位的提交。
  // 这组提交最多，右侧列表会同时出现五位成员的改动，按时间顺序排列。
  [
    "drawer.png",
    "影片目录与侧栏",
    "目录手稿",
    [
      [
        "e6f4ee613d69d405453e1f14c6f81bb66abcd36e",
        "12.20",
        "韩景博",
        "搭建视频窗口与堆叠卡片"
      ],
      [
        "cd56c236b375e83043698f89c232cebf332e5222",
        "12.20",
        "韩景博",
        "调整视频与卡片的滚动衔接"
      ],
      [
        "53c4cb219e23cab14df5b9ce9e079546f606893e",
        "12.22",
        "陈燊哲",
        "接入五个专题和文章"
      ],
      [
        "eab044dcfc595f6fde59dfeb2484d37b8ea5b498",
        "12.22",
        "陈昊",
        "调整纸条颜色和标题位置"
      ],
      [
        "34019af03a83a5ac3e098038554183bb4497e25d",
        "12.23",
        "陈昊",
        "返回时定位到对应卡片"
      ]
    ]
  ],
  // 3. 专栏：五人群像成品对应 base-role 骨架图，记录群像与演示亮区调整。
  // earlier 里以 base- 开头，页面来源文字会自动显示成“骨架”而不是“手稿”。
  [
    "cast25.jpg",
    "五人群像",
    "人物专题",
    [
      [
        "790c69d1ff9a11c39f33409695588d04fb2ddd82",
        "12.23",
        "陈燊哲",
        "编排五人群像与悬停剧照"
      ],
      [
        "7bec8f86308508a1ac2ef9f14f2e8a3010c0be0f",
        "12.24",
        "陈昊",
        "演示亮区对准人物头像"
      ],
      [
        "0dd40c69aaaa05486a3732b91ed74441a87ae7cb",
        "12.25",
        "陈燊哲",
        "更新人物群像和专题布局"
      ]
    ]
  ],
  // 4. 阅读：文章页成品对应 base-read 骨架图，记录文章整理与评论区改版。
  // 该组标题里带中点，说明文字会原样显示在标题下方。
  [
    "read25.jpg",
    "文章阅读页",
    "人物专题 · 第一篇",
    [
      [
        "53c4cb219e23cab14df5b9ce9e079546f606893e",
        "12.22",
        "陈燊哲",
        "整理五个专题的 25 篇文章"
      ],
      [
        "3cf19786f9a601bb2884857838e3c8d0e839bf31",
        "12.24",
        "韩景博",
        "改版文章评论区"
      ],
      [
        "0dd40c69aaaa05486a3732b91ed74441a87ae7cb",
        "12.25",
        "陈燊哲",
        "更新阅读页与文章列表"
      ],
      [
        "919b0d34a6b49718e165b2064451f61ccc22905f",
        "12.25",
        "陈燊哲",
        "统一配图命名和引用"
      ]
    ]
  ],
  // 5. 话题：榜页成品对应 base-board 骨架图，记录排序、弹窗与目录联动。
  // 该组说明只写“话题排序”，滑块默认位置由 positions[4] 单独指定。
  [
    "board.jpg",
    "话题榜与讨论",
    "话题排序",
    [
      [
        "e28c8f6201c18cd8968a411d442db7fe4f5d1107",
        "12.23",
        "韩景博",
        "建立独立话题榜"
      ],
      [
        "4874cb8c184708a3aea31076ef6ceccd31fd0aad",
        "12.24",
        "韩景博",
        "在一条话题上试做弹窗"
      ],
      [
        "ed1a2dc2f82fb124068f7f26b10e0710b61ed560",
        "12.24",
        "韩景博",
        "全部话题和目录共用弹窗"
      ]
    ]
  ],
  // 6. 个人：个人中心成品对应 plan-account 骨架图，记录三栏、评论定位和演示步骤。
  // 这张骨架原图方向相反，show() 会给 #draft 加 account-plan 旋转 180° 对齐。
  [
    "account.jpg",
    "发表、收藏与通知",
    "个人中心",
    [
      [
        "eab044dcfc595f6fde59dfeb2484d37b8ea5b498",
        "12.22",
        "陈昊",
        "修正从个人页返回的路径"
      ],
      [
        "f0b7db39d8f1ddc11004907877005be1a52b5aea",
        "12.24",
        "韩景博",
        "整合三栏与评论定位"
      ],
      [
        "3cf19786f9a601bb2884857838e3c8d0e839bf31",
        "12.24",
        "韩景博",
        "更新个人中心演示步骤"
      ]
    ]
  ]
];
 // 缓存页面节点与六个部位按钮，避免切换时反复查询 DOM。
 const byId=id=>document.getElementById(id);
 const tabs=[...document.querySelectorAll('#parts button')];
 // 扫描稿第 1、3、2 页，其余为 79f36ad 原始骨架。
 // earlier 与 pages 一一对应：每组的另一张对照图文件名（不含 .jpg），
 // positions 是六组滑块默认停留的百分比位置，拖动后会回写当前项。
 const earlier=['sketch','plan-catalog','base-role','base-read','base-board','plan-account'];
 const positions=[48,30,42,46,30,50];
 let current=0;
 // 切换到第 i 组对照，i 会先对组数取模，因此首尾按钮可以循环翻页。
 // 更新两幅图片和滑块后，再刷新标题、日期、部位按钮与提交列表。
 // 渲染顺序：定位当前组 → 换成品的 #still 与手稿/骨架的 #draft →
 // 同步滑块值与 --x 裁切 → 写标题/日期/说明 →
 // 更新六个部位按钮的按下态 → 清空并重建提交链接列表。
 // 所有状态都按 current 从 pages/earlier/positions 三个并行数组读取，
 // 翻页、点部位按钮都走同一个入口，图片和右侧文字不会错位。
 function show(i){
  current=(i+pages.length)%pages.length;
  const [file,title,caption,records]=pages[current];
  // 成品图放在底层 #still，文件名直接取当前组的 file；alt 同步为画面标题。
  byId('still').src='images/credits/'+file;
  byId('still').alt=title;
  const draft=byId('draft'), slider=byId('wipe');
  // 上层 #draft 用 earlier 里的手稿/骨架图，文件名前缀决定页面显示“手稿”还是“骨架”。
  draft.src='images/credits/'+earlier[current]+'.jpg';
  const source=earlier[current].startsWith('base-')?'骨架':'手稿';
  draft.alt=tabs[current].textContent+source;
  // 个人页骨架图需要旋转 180° 才能和成品同方向；首页手稿则启用遮罩渐隐。
  draft.classList.toggle('account-plan',current===5);
  slider.dataset.source=source;
  draft.classList.toggle('sketch',current===0);
  // 滑块 aria-label 跟当前标题走，滑块值写回当前组并立刻触发一次 input，
  // 让 clip-path 的 --x 和 aria-valuetext 与当前组同步。
  slider.setAttribute('aria-label','拖动对比'+title);
  slider.value=positions[current];
  slider.oninput();
  // 日期取该组第一条到最新一条提交的日期区间，标题和说明一并写入右侧说明区。
  // when 只显示“最早 — 最晚”，caption 用全角箭头提示可以左右拖动对比，
  // 数值都来自 pages 当前项，切换组后会被新值整体覆盖。
  for(const [id,value] of Object.entries({when:records[0][1]+" — "+records[records.length-1][1],heading:title,caption:source+'　←　拖动对比　→　成品'}))byId(id).textContent=value;
  // 当前部位按钮加 aria-pressed，CSS 据此显示底部红线。
  // 六个按钮与六组数据下标一一对应，因此用 j===current 即可同步按下态。
  tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===current));
  // 每次切换先清空旧列表，再按记录逐条生成指向 GitHub 提交详情的链接；
  // innerHTML 只拼接本文件内置的固定数据，不接收用户输入。
  // 每条链接内部用 time/strong/span/code 四个元素配合 CSS 网格分列，
  // 最后的 code 只截取 hash 前 7 位，完整 hash 仍保留在 href 中。
  byId('log').replaceChildren();
  for(const [hash,date,name,change] of records){
   const a=document.createElement('a');
   a.href='https://github.com/ch2761131440/Web-for-2027.CUPK/commit/'+hash;
   a.target='_blank';a.rel='noopener';
   a.innerHTML='<time>'+date+'</time><strong>'+name+'</strong><span>'+change+'</span><code>'+hash.slice(0,7)+' ↗</code>';
   byId('log').append(a);
  }
 }
 // 拖动滑块时把百分比写进当前组的 positions，方便切走再切回保留位置；
 // 同时更新 --x 让 CSS 裁切上层图片，并写 aria-valuetext 供读屏读出当前比例。
 // 这里直接操作 style 变量而不是重画节点，所以拖动过程中不会反复触发整组渲染。
 byId('wipe').oninput=function(){
  positions[current]=this.value;
  byId('draft').style.setProperty('--x',this.value+'%');
  this.setAttribute('aria-valuetext',this.dataset.source+'占 '+this.value+'%');
 };
 // 六个部位按钮直接切到对应组；左右按钮循环切换上一组/下一组。
 // 监听只绑一次，按钮本身不再保存状态，当前组统一由 current 记录。
 tabs.forEach((t,i)=>t.onclick=()=>show(i));
 byId('prev').onclick=()=>show(current-1);
 byId('next').onclick=()=>show(current+1);
 // 首次进入固定在“首页”这一组，之后每次切换都复用 show() 渲染整页。
 show(0);
})();