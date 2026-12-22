/* ==========================================================================
   data.js —— 站点内容数据（v0.4）
   默认影片：霸王别姬（1993，陈凯歌）
   说明：话题说明与评论均取自公开资料/公开影评的短引，页面标注来源；
        不整段搬运影评，也不把网友的原话伪造成本站用户原创。
   ========================================================================== */

window.YZ = {

  nick: "cupk游客",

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
      title: "从“我本是男儿郎”到“我本是女娇娥”",
      body: [
        "小豆子学戏时，总把《思凡》唱成“我本是男儿郎，又不是女娇娥”。师父打骂、师兄逼他改口；直到小石头把烟枪塞进他嘴里，他才第一次唱对。",
        "抖音百科在配乐条目里把这次改口看成“小豆子完成了性别转换”，也是程蝶衣“人戏不分”的起点。"
      ],
      sources: ["抖音百科《霸王别姬》配乐条目", "豆瓣影评《不疯魔不成活》"]
    },
    {
      id: "t02", section: "人物", author: "浙江传媒学院影评", time: "2026-12-09 19:40",
      title: "假霸王，真虞姬",
      body: [
        "程蝶衣认为戏即人生，所以他并非演虞姬，他就是虞姬。段小楼说他“不疯魔，不成活”，也正因如此，他始终活在戏中，与现实世界格格不入。",
        "与程蝶衣相反，段小楼始终都是清醒的：清醒着演戏，清楚地知道戏非人生——他始终不懂程蝶衣，也一直都不是他的“真霸王”。"
      ],
      sources: ["浙江传媒学院新闻网《在碰撞中奏响时代悲歌》", "豆瓣影评《假霸王，真虞姬》"]
    },
    {
      id: "t03", section: "配乐", author: "音乐分析", time: "2026-12-09 22:05",
      title: "《思凡》的三次出现",
      body: [
        "《思凡》在影片中出现了三次：第一次是小豆子在戏班学戏时唱错，第二次是那爷来戏班时仍唱错、被师兄用烟枪逼着改口，第三次是多年后两人重回舞台排练。",
        "第三次唱起时，蝶衣猛然醒悟，自己明明是“男儿郎”，却同唱词一样演了一辈子的“女娇娥”。"
      ],
      sources: ["人人文库《霸王别姬》配乐中戏曲元素的运用探析", "抖音百科《霸王别姬》音乐条目"]
    },
    {
      id: "t04", section: "画面", author: "光影分析", time: "2026-12-10 18:20",
      title: "暖色、冷色与时代",
      body: [
        "开场，程蝶衣与段小楼穿着戏服走进灰暗的空间；开关声响后，惨白的灯光亮起，把人物和周围切开。",
        "抖音百科的摄影条目写：“暖色光的运用主要集中在展现人物关系上。”"
      ],
      sources: ["抖音百科《霸王别姬》摄影条目"]
    },
    {
      id: "t05", section: "台词", author: "浙江传媒学院影评", time: "2026-12-10 21:30",
      title: "不疯魔，不成活",
      body: [
        "“不疯魔不成活”在片中由段小楼说出。浙江传媒学院的影评把它拆成两层：唱戏得疯魔，不假；可要是活着也疯魔，在这人世上、在这凡人堆里，咱们可怎么活呀？",
        "程蝶衣把戏里的“从一而终”搬进生活，最后只能在戏里自刎。"
      ],
      sources: ["浙江传媒学院新闻网《在碰撞中奏响时代悲歌》", "豆瓣影评《不疯魔不成活》"]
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
      { id: "c_t02_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-10 08:30",
        text: "“他入了戏，痴了情，最后又在小楼口中一句‘错了，又错了’……”",
        quote: { id: "c_local_1", user: "cupk游客", text: "“假霸王，真虞姬。”——豆瓣影评标题" } }
    ],
    t03: [
      { id: "c_t03_1", user: "资料摘录", source: "抖音百科", time: "2026-12-10 12:10",
        text: "“京胡主题音乐共出现了九次，从《启幕》到《落幕》，贯穿全剧。”", quote: null },
      { id: "c_t03_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-10 13:25",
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
    article: [
      { id: "c_art_1", user: "豆瓣影评", source: "豆瓣", time: "2026-12-12 10:20",
        text: "“明知自己要的那份从一而终不可能实现，仍然执迷不悔。”", quote: null },
      { id: "c_art_2", user: "豆瓣影评", source: "豆瓣", time: "2026-12-12 11:05",
        text: "“他入了戏，痴了情。”",
        quote: { id: "c_art_1", user: "豆瓣影评", text: "“明知自己要的那份从一而终不可能实现，仍然执迷不悔。”" } }
    ]
  }
};

// 保持现有目录和内容页使用的影片接口。
window.YZ.film = window.YZ.films[0];
