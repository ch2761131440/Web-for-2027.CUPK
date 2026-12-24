/* ==========================================================================
   data.js —— 站点内容数据（v0.5）
   默认影片：霸王别姬（1993，陈凯歌）
   说明：话题与评论分两类——
        1) 带 sources / source 的条目：取自公开资料、公开影评的短引，页面标注来源；
        2) 没有来源字段的条目：站内讨论（课程作业自撰的演示内容），不冒充他人原话。
   ========================================================================== */

window.YZ = {

  nick: "cupk游客",

  /* 话题详情弹窗的封面表：每张照片按留白位置定好标题落在哪、字用黑还是白。
     默认贴四角（pos: top/bottom + align: left/right）；
     留白不在角上的照片，直接给落点坐标（x/y/w 为封面宽高的百分比，rot 跟纸片微转，scale 单独缩放字号）。
     话题写了 cover 就用它；用户自己发起的话题不写，随机配一张。 */
  covers: {
    a6: { tone: "dark",  pos: "top",    align: "left"  },
    a3: { tone: "dark",  pos: "top",    align: "left"  },
    w4: { tone: "light", pos: "top",    align: "right" },
    f1: { tone: "dark",  pos: "top",    align: "right" },
    o6: { tone: "dark",  pos: "top",    align: "left"  },
    l3: { tone: "dark",  pos: "top",    align: "left"  },
    d1: { tone: "light", pos: "top",    align: "left"  },
    w3: { tone: "light", pos: "top",    align: "left"  },
    c1: { tone: "light", x: "5.6%", y: "45%", w: "50%", rot: -10, scale: 1 },
    b1: { tone: "light", pos: "bottom", align: "left"  },
    k3: { tone: "dark",  pos: "bottom", align: "left"  }
  },

  // 每部影片使用唯一 ID。aliases 可省略，catalogPath 相对于首页。
  // 首条记录是现有内容页使用的默认影片。
  films: [
    {
      id: "farewell-my-concubine",
      title: "霸王别姬",
      catalogPath: "catalog.html",
      year: "1993",
      director: "陈凯歌",
      runtime: "171 分钟",
      meta: "1993 · 陈凯歌 · 171 分钟"
    }
  ],

  sections: [
    { id: "plot",  name: "剧情" },
    { id: "role",  name: "人物" },
    { id: "music", name: "配乐" },
    { id: "image", name: "画面" },
    { id: "line",  name: "台词" }
  ],

  // 已发布文章。id 必须唯一且持久，sectionId 使用 sections 的 id。
  // url 相对于站点根目录，publishedAt 使用 YYYY-MM-DD；有正式文章页后再录入。
  articles: [
    {"id": "fmc-plot-01", "sectionId": "plot", "title": "《霸王别姬》电影浅析", "url": "pages/columns/essays/plot-01.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-plot-02", "sectionId": "plot", "title": "关于《霸王别姬》", "url": "pages/columns/essays/plot-02.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-plot-03", "sectionId": "plot", "title": "原著好，但还不够好，陈凯歌的改编确实该吹一辈子。", "url": "pages/columns/essays/plot-03.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-plot-04", "sectionId": "plot", "title": "在《霸王别姬》中，为何段小楼在被日军抓捕时宁死不屈，却在后期动乱中不惜出卖蝶衣菊仙以求自保？", "url": "pages/columns/essays/plot-04.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-plot-05", "sectionId": "plot", "title": "虞兮奈若何", "url": "pages/columns/essays/plot-05.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-role-01", "sectionId": "role", "title": "戏即人生——浅谈《霸王别姬》中程蝶衣的人物形象", "url": "pages/columns/essays/role-01.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-role-02", "sectionId": "role", "title": "菊仙小姐的角色很有层次感", "url": "pages/columns/essays/role-02.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-role-03", "sectionId": "role", "title": "《霸王别姬》的段小楼到底有没有爱过程蝶衣，还是对他只有兄弟情？", "url": "pages/columns/essays/role-03.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-role-04", "sectionId": "role", "title": "站在时间的岸边—《霸王别姬》", "url": "pages/columns/essays/role-04.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-role-05", "sectionId": "role", "title": "李碧华比陈凯歌是残忍多了。", "url": "pages/columns/essays/role-05.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-music-01", "sectionId": "music", "title": "聲影紀事作曲家：紅燈趙季平", "url": "pages/columns/essays/music-01.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-music-02", "sectionId": "music", "title": "說的是一輩子：《霸王別姬》中的程蝶衣及其戲曲選段", "url": "pages/columns/essays/music-02.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-music-03", "sectionId": "music", "title": "胡说霸王别姬", "url": "pages/columns/essays/music-03.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-music-04", "sectionId": "music", "title": "別說我不懂，人生沒有你會不同。|《霸王別姬》之三：當愛已成往事", "url": "pages/columns/essays/music-04.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-music-05", "sectionId": "music", "title": "往事如烟，无处祭奠", "url": "pages/columns/essays/music-05.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-image-01", "sectionId": "image", "title": "影片解读 |《霸王别姬》里的小“心思”，你真的看到了吗", "url": "pages/columns/essays/image-01.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-image-02", "sectionId": "image", "title": "《霸王别姬》与精神分析理论", "url": "pages/columns/essays/image-02.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-image-03", "sectionId": "image", "title": "浅析电影《霸王别姬》中光线的作用", "url": "pages/columns/essays/image-03.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-image-04", "sectionId": "image", "title": "陈凯歌的90年代电影论之《霸王别姬》《风月》", "url": "pages/columns/essays/image-04.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-image-05", "sectionId": "image", "title": "顶级手稿！他的手稿让无数经典得以诞生《霸王别姬》《卧虎藏龙》……", "url": "pages/columns/essays/image-05.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-line-01", "sectionId": "line", "title": "《霸王别姬》|风华绝代张国荣，不疯魔，不成活", "url": "pages/columns/essays/line-01.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-line-02", "sectionId": "line", "title": "人得自个儿成全自个儿", "url": "pages/columns/essays/line-02.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-line-03", "sectionId": "line", "title": "电影小说的简单比较", "url": "pages/columns/essays/line-03.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-line-04", "sectionId": "line", "title": "人家是霸王別姬，而到你這裡成了姬別霸王─觀【霸王別姬】25周年修復版", "url": "pages/columns/essays/line-04.html", "publishedAt": "2026-12-21"},
    {"id": "fmc-line-05", "sectionId": "line", "title": "经典文艺片电影《霸王别姬》剧本台词文稿整理（节选）", "url": "pages/columns/essays/line-05.html", "publishedAt": "2026-12-21"}
  ],

  topics: [
    {
      id: "t01", section: "剧情", author: "豆瓣影评", time: "2026-12-08 20:10",
      cover: "f1",
      title: "从“我本是男儿郎”到“我本是女娇娥”",
      body: [
        "小豆子学戏时，总把《思凡》唱成“我本是男儿郎，又不是女娇娥”。师父打骂、师兄逼他改口；直到小石头把烟枪塞进他嘴里，他才第一次唱对。",
        "抖音百科在配乐条目里把这次改口看成“小豆子完成了性别转换”，也是程蝶衣“人戏不分”的起点。"
      ],
      sources: ["抖音百科《霸王别姬》配乐条目", "豆瓣影评《不疯魔不成活》"]
    },
    {
      id: "t02", section: "人物", author: "浙江传媒学院影评", time: "2026-12-09 19:40",
      cover: "a3",
      title: "假霸王，真虞姬",
      body: [
        "程蝶衣认为戏即人生，所以他并非演虞姬，他就是虞姬。段小楼说他“不疯魔，不成活”，也正因如此，他始终活在戏中，与现实世界格格不入。",
        "与程蝶衣相反，段小楼始终都是清醒的：清醒着演戏，清楚地知道戏非人生——他始终不懂程蝶衣，也一直都不是他的“真霸王”。"
      ],
      sources: ["浙江传媒学院新闻网《在碰撞中奏响时代悲歌》", "豆瓣影评《假霸王，真虞姬》"]
    },
    {
      id: "t03", section: "配乐", author: "音乐分析", time: "2026-12-09 22:05",
      cover: "o6",
      title: "《思凡》的三次出现",
      body: [
        "《思凡》在影片中出现了三次：第一次是小豆子在戏班学戏时唱错，第二次是那爷来戏班时仍唱错、被师兄用烟枪逼着改口，第三次是多年后两人重回舞台排练。",
        "第三次唱起时，蝶衣猛然醒悟，自己明明是“男儿郎”，却同唱词一样演了一辈子的“女娇娥”。"
      ],
      sources: ["人人文库《霸王别姬》配乐中戏曲元素的运用探析", "抖音百科《霸王别姬》音乐条目"]
    },
    {
      id: "t04", section: "画面", author: "光影分析", time: "2026-12-10 18:20",
      cover: "k3",
      title: "暖色、冷色与时代",
      body: [
        "开场，程蝶衣与段小楼穿着戏服走进灰暗的空间；开关声响后，惨白的灯光亮起，把人物和周围切开。",
        "抖音百科的摄影条目写：“暖色光的运用主要集中在展现人物关系上。”"
      ],
      sources: ["抖音百科《霸王别姬》摄影条目"]
    },
    {
      id: "t05", section: "台词", author: "浙江传媒学院影评", time: "2026-12-10 21:30",
      cover: "c1",
      title: "不疯魔，不成活",
      body: [
        "“不疯魔不成活”在片中由段小楼说出。浙江传媒学院的影评把它拆成两层：唱戏得疯魔，不假；可要是活着也疯魔，在这人世上、在这凡人堆里，咱们可怎么活呀？",
        "程蝶衣把戏里的“从一而终”搬进生活，最后只能在戏里自刎。"
      ],
      sources: ["浙江传媒学院新闻网《在碰撞中奏响时代悲歌》", "豆瓣影评《不疯魔不成活》"]
    },

    /* ---- 以下为站内讨论（课程作业自撰），没有来源字段 ---- */
    {
      id: "t06", section: "人物", author: "散场的人", time: "2026-12-13 20:40",
      cover: "a6",
      title: "菊仙是不是全片最清醒的人",
      body: [
        "她从花满楼赎身那天，把头上的珠翠一件件摘下来；进了段家的门，她也知道自己在赌什么。全片里她几乎从不糊涂——她算得清小楼的名声、蝶衣的分量，也算得清自己在这两个人中间的位置。",
        "可清醒并不等于赢。她越是看得明白，越没有退路。有人说她比蝶衣更懂这个世道，也有人说她只是把“想要一个家”这件事做到了尽头。你怎么看？"
      ]
    },
    {
      id: "t07", section: "剧情", author: "看戏的猫", time: "2026-12-14 21:15",
      cover: "w3",
      title: "段小楼那句“错了，又错了”到底在说什么",
      body: [
        "排练场上，蝶衣把词唱回了“我本是男儿郎”，小楼愣了一下，说“错了，又错了”。这句台词很短，却可能是全片最重的一句。",
        "有人听成提醒：戏该收场了；有人听成道歉：这些年是他先放手的。也有人觉得，他是在说自己——他这辈子唱对过几回？"
      ]
    },
    {
      id: "t08", section: "画面", author: "一排一座", time: "2026-12-15 19:05",
      cover: "l3",
      title: "这部片里最会演戏的是手",
      body: [
        "摘珠翠的手、勾脸的手、舞剑的手、递烟枪的手。镜头总在关键时刻落到手上，手比台词更早说出人物的处境。",
        "哪一场的手部特写最让你记住？"
      ]
    },
    {
      id: "t09", section: "配乐", author: "幕间休息", time: "2026-12-16 22:30",
      cover: "d1",
      title: "锣鼓停了，声音还在",
      body: [
        "台上的锣鼓点一停，戏外的空间忽然安静得让人不习惯。这部片的声音很克制：热闹是台上的，冷清是台下的。",
        "重看的时候留意一下，几场关键戏里几乎没有配乐，只有环境声。那种“空”是不是比任何旋律都更狠？"
      ]
    },
    {
      id: "t10", section: "台词", author: "午夜场", time: "2026-12-17 20:50",
      cover: "b1",
      title: "说好的一辈子，差一个时辰都不算",
      body: [
        "“说的一辈子，差一年、一个月、一天、一个时辰，都不算一辈子。”这句台词在片里说过不止一次，每次听的人不一样，意思也不一样。",
        "对蝶衣来说这是一句誓言，对小楼来说这是一句负担。同一句话，为什么两个人听出了两种人生？"
      ]
    },
    {
      id: "t11", section: "剧情", author: "北平旧客", time: "2026-12-18 18:45",
      cover: "w4",
      title: "如果那把剑没有找回来",
      body: [
        "蝶衣在袁四爷那里寻回师兄弟年少时看中的那把宝剑，抱去见小楼的时候，师哥身边已经站着菊仙。剑是信物，也是一句说不出口的话。",
        "如果那把剑当年就没找回来，故事会不会不一样？还是说，剑只是让他看清了结果？"
      ]
    },
    {
      id: "t12", section: "人物", author: "灯箱", time: "2026-12-19 21:20",
      cover: "w4",
      title: "袁四爷是知音还是玩家",
      body: [
        "他懂戏，懂到能看出蝶衣哪一步身段走得不顺；他也捧场，捧到把宝剑相送。可他终究是坐在台下的那个人。",
        "“懂戏”在台上和台下是不是两回事？你觉得袁四爷对蝶衣，是知音，还是另一种占有？"
      ]
    },
    {
      id: "t13", section: "剧情", author: "慢半拍", time: "2026-12-20 20:10",
      cover: "a6",
      title: "香港那场重逢，为什么不唱完",
      body: [
        "两个老人又有了同台的机会。勾脸的手发抖，舞剑的腰也弯不下去了。这一次唱完了别姬，他们还得各自过日子。",
        "很多人说结尾太冷。可如果不这样收，前面那些“从一而终”又该怎么落地？"
      ]
    },
    {
      id: "t14", section: "人物", author: "后台学徒", time: "2026-12-21 19:35",
      cover: "a3",
      title: "小四抢了谁的戏",
      body: [
        "当年跟在身边学艺的小四，后来扮上了杨子荣。台上只有一个虞姬，年轻人要上台，老人就得让位。",
        "他抢的是戏，还是位置？如果换成你坐在那个位置上，你会怎么做？"
      ]
    }
  ],

  /* 文章正文暂由组员分工后填写；这里只保留页面骨架，不代写正文 */
  article: {
    id: "article",
    title: "文章标题待组员填写",
    author: "待定",
    time: "2026-12-12",
    image: "images/bts.jpg",
    body: ["本文内容由组员在分工后填写。"]
  },

  /* 固定评论：公开影评/公开资料的短引，source 字段在页面上标出来源 */
  comments: {
    t01: [
      { id: "c_t01_1", user: "罗杰·伊伯特", source: "RogerEbert.com", time: "2026-12-08 21:10",
        text: "“令人惊叹的是它演奏般的自由与能量……这是当年最好的电影之一。”", quote: null },
      { id: "c_t01_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-09 09:15",
        text: "“他入了戏，痴了情，最后又在小楼口中一句‘错了，又错了’……”",
        quote: { id: "c_t01_1", user: "罗杰·伊伯特", text: "“这是当年最好的电影之一。”" } }
    ],
    t02: [
      { id: "c_t02_1", user: "浙江传媒学院影评", source: "浙江传媒学院新闻网", time: "2026-12-09 20:30",
        text: "“我本是假霸王，你是真虞姬。”", quote: null },
      { id: "c_t02_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-12 08:35",
        text: "“他入了戏，痴了情，最后又在小楼口中一句‘错了，又错了’……”",
        quote: { id: "c_local_1", user: "cupk游客", text: "“假霸王，真虞姬。”——豆瓣影评标题" } }
    ],
    t03: [
      { id: "c_t03_1", user: "资料摘录", source: "抖音百科", time: "2026-12-10 12:10",
        text: "“京胡主题音乐共出现了九次，从《启幕》到《落幕》，贯穿全剧。”", quote: null },
      { id: "c_t03_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-12 09:40",
        text: "“《思凡》唱段作为贯穿了整部电影以及主角程蝶衣的一生的昆曲唱段。”",
        quote: { id: "c_local_3", user: "cupk游客", text: "“京胡主题音乐共出现了九次，从《启幕》到《落幕》。”——抖音百科" } }
    ],
    t04: [
      { id: "c_t04_1", user: "资料摘录", source: "抖音百科", time: "2026-12-10 20:45",
        text: "“暖色光的运用主要集中在展现人物关系上。”", quote: null },
      { id: "c_t04_2", user: "资料摘录", source: "抖音百科", time: "2026-12-11 09:20",
        text: "“开场戏便是程蝶衣与段小楼穿着戏服走进灰暗的空间。”", quote: null }
    ],
    t05: [
      { id: "c_t05_1", user: "罗杰·伊伯特", source: "RogerEbert.com", time: "2026-12-11 09:05",
        text: "“《霸王别姬》展示了一部伟大史诗可以如何运作。”", quote: null },
      { id: "c_t05_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-11 18:40",
        text: "“不疯魔不成活。”", quote: null }
    ],

    /* 我（cupk游客）发起的话题 u1 下面，站内讨论的几条评论 */
    u1: [
      { id: "c_u1_1", user: "白糖糕", time: "2026-12-11 22:15",
        text: "“纯粹到他的世界里就只有戏剧和小楼”，这一句就把蝶衣说尽了。可纯粹的人在现实里，总是最先被磕破的那一个。",
        quote: null },
      { id: "c_u1_2", user: "散场的人", time: "2026-12-12 21:40",
        text: "他不是不懂人情世故，是不肯把戏里的东西拿到戏外去换。", quote: null },
      { id: "c_u1_3", user: "四九城", time: "2026-12-13 10:05",
        text: "可这份纯粹也是菊仙输给他的地方——她太懂事了，懂事的人先退场。", quote: null }
    ],

    /* ---- 站内讨论（课程作业自撰）：没有 source 字段，页面不标来源 ---- */
    t06: [
      { id: "c_t06_1", user: "白糖糕", time: "2026-12-13 21:05",
        text: "她清醒得让人心疼。别人都在戏里，只有她一直在算账——算到最后发现账算不平。", quote: null },
      { id: "c_t06_2", user: "四九城", time: "2026-12-13 22:40",
        text: "我不觉得她比蝶衣更懂世道。她只是更知道自己输不起什么。", quote: null },
      { id: "c_t06_3", user: "字幕组小周", time: "2026-12-14 09:20",
        text: "摘珠翠那场戏我看了很多遍。她不是在下决心，她是在给自己找一个回不了头的理由。",
        quote: { id: "c_t06_2", user: "四九城", text: "我不觉得她比蝶衣更懂世道。她只是更知道自己输不起什么。" } },
      { id: "c_t06_4", user: "看戏的猫", time: "2026-12-14 20:15",
        text: "清醒和幸福是两回事。她什么都看明白了，还是跳进了同一个坑里。", quote: null },
      { id: "c_t06_5", user: "灯箱", time: "2026-12-15 10:30",
        text: "同意楼上。她要的不是道理，是一个家。",
        quote: { id: "c_t06_4", user: "看戏的猫", text: "清醒和幸福是两回事。她什么都看明白了，还是跳进了同一个坑里。" } },
      { id: "c_t06_6", user: "散场的人", time: "2026-12-15 12:05",
        text: "所以她才那么怕小楼出事。她算得清自己，算不清他。",
        quote: { id: "c_t06_4", user: "看戏的猫", text: "清醒和幸福是两回事。她什么都看明白了，还是跳进了同一个坑里。" } },
      { id: "c_t06_7", user: "四九城", time: "2026-12-15 21:40",
        text: "一个家要两个人都肯让。她让了，小楼没接。",
        quote: { id: "c_t06_5", user: "灯箱", text: "同意楼上。她要的不是道理，是一个家。" } }
    ],
    t07: [
      { id: "c_t07_1", user: "午夜场", time: "2026-12-14 21:40",
        text: "我一直听成道歉。他这辈子说过太多“对”，只有这一句是认输。", quote: null },
      { id: "c_t07_2", user: "慢半拍", time: "2026-12-15 08:50",
        text: "提醒的成分更多。蝶衣唱回男儿郎，是把自己从戏里往外拽，小楼听出来了。", quote: null },
      { id: "c_t07_3", user: "北平旧客", time: "2026-12-15 19:30",
        text: "也可能是在说自己。他早就不唱了，那句“错了”里有多少是对自己的？",
        quote: { id: "c_t07_1", user: "午夜场", text: "我一直听成道歉。他这辈子说过太多“对”，只有这一句是认输。" } },
      { id: "c_t07_4", user: "一排一座", time: "2026-12-16 12:05",
        text: "两个都对。这句台词妙就妙在它两面都成立。", quote: null }
    ],
    t08: [
      { id: "c_t08_1", user: "慢半拍", time: "2026-12-15 20:00",
        text: "递烟枪那一下，我到现在还记得。", quote: null },
      { id: "c_t08_2", user: "白糖糕", time: "2026-12-16 09:30",
        text: "还有菊仙摘珠翠的手，一件一件，特别稳。", quote: null }
    ],
    t09: [
      { id: "c_t09_1", user: "看戏的猫", time: "2026-12-17 08:20",
        text: "对，那种空是配乐写不出来的。", quote: null }
    ],
    t10: [
      { id: "c_t10_1", user: "散场的人", time: "2026-12-17 21:30",
        text: "誓言和负担其实是一回事：都因为对方没接住。", quote: null },
      { id: "c_t10_2", user: "白糖糕", time: "2026-12-18 10:15",
        text: "小楼不是不想接，是他接不住。他连自己那一份都保不住。", quote: null },
      { id: "c_t10_3", user: "后台学徒", time: "2026-12-18 20:40",
        text: "所以这句台词每次出现，听的人都在变。第一次是誓言，最后一次是遗言。",
        quote: { id: "c_t10_2", user: "白糖糕", text: "小楼不是不想接，是他接不住。他连自己那一份都保不住。" } }
    ],
    t11: [
      { id: "c_t11_1", user: "四九城", time: "2026-12-18 20:15",
        text: "剑找回来，只是让他看清了结果。不找回来，他还能骗自己几年。", quote: null }
    ],
    t12: [
      { id: "c_t12_1", user: "幕间休息", time: "2026-12-19 22:00",
        text: "懂戏的人坐在台下，就注定只能看。他要是真懂，就该知道蝶衣不会下台。", quote: null },
      { id: "c_t12_2", user: "午夜场", time: "2026-12-20 11:40",
        text: "他把宝剑送出去那一刻，我信他是知音。占有的人不会送东西。", quote: null }
    ],
    t13: [
      { id: "c_t13_1", user: "看戏的猫", time: "2026-12-20 20:50",
        text: "不唱完才是真的唱完了。真让他们把别姬唱圆，前面那些年就白折腾了。", quote: null },
      { id: "c_t13_2", user: "四九城", time: "2026-12-21 09:10",
        text: "我倒觉得结尾冷得刚好。生活里哪有什么收场，都是接着过。", quote: null },
      { id: "c_t13_3", user: "字幕组小周", time: "2026-12-21 21:25",
        text: "手抖那一下比任何台词都狠。",
        quote: { id: "c_t13_2", user: "四九城", text: "我倒觉得结尾冷得刚好。生活里哪有什么收场，都是接着过。" } }
    ],

    article: [
      { id: "c_art_1", user: "豆瓣影评", source: "豆瓣", time: "2026-12-12 10:20",
        text: "“明知自己要的那份从一而终不可能实现，仍然执迷不悔。”", quote: null },
      { id: "c_art_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-12 11:05",
        text: "“他入了戏，痴了情。”",
        quote: { id: "c_art_1", user: "豆瓣影评", text: "“明知自己要的那份从一而终不可能实现，仍然执迷不悔。”" } }
    ],

    /* 文章《霸王别姬》电影浅析 下的评论：一条是我写的，一条是回复我的（点通知能跳回文章里的评论） */
    "article:fmc-plot-01": [
      { id: "c_a_p01_1", user: "cupk游客", time: "2026-12-21 20:10",
        text: "“一个人若是活得太过纯粹，就注定被纷扰的世俗所埋葬。”——这篇影评的开头，一句话就把蝶衣的命说明白了。", quote: null },
      { id: "c_a_p01_2", user: "看戏的猫", time: "2026-12-21 21:05",
        text: "太对了。他把戏里的“从一而终”当真，现实就先输了一半。",
        quote: { id: "c_a_p01_1", user: "cupk游客", text: "“一个人若是活得太过纯粹，就注定被纷扰的世俗所埋葬。”——这篇影评的开头，一句话就把蝶衣的命说明白了。" } }
    ]
  }
};

/* 收藏你话题的人（演示用的站内通知）：topic 填话题 id，谁收藏了你的哪个话题 */
window.YZ.notices = [
  { actor: "看戏的猫", topic: "u1", time: "2026-12-12 09:05" },
  { actor: "一排一座", topic: "u1", time: "2026-12-14 19:30" }
];


// 保持现有目录和内容页使用的影片接口。
window.YZ.film = window.YZ.films[0];
