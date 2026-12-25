// 个人中心用这张表补齐收藏和评论记录的封面与短标题
// 五个专栏直接显示各自的 HTML 列表，进入专栏时不会加载这份脚本
(function () {
  const cards = {
    // 剧情栏，按专栏中五个入口的顺序排列
    "fmc-plot-01": {"cover": "images/columns/stills/scene-costumed-pair.jpg"},
    "fmc-plot-02": {"cover": "images/still-plot.jpg"},
    "fmc-plot-03": {"cover": "images/columns/stills/scene-sword-dance.jpg", "cardTitle": "陈凯歌和芦苇改动了什么？"},
    "fmc-plot-04": {"cover": "images/columns/essays/scene-public-trial.jpg", "cardTitle": "段小楼为什么会在批斗中改口？"},
    "fmc-plot-05": {"cover": "images/columns/essays/scene-blue-sword.jpg"},
    // 人物栏，按专栏中五个入口的顺序排列
    "fmc-role-01": {"cover": "images/columns/stills/scene-dieyi-on-stage.jpg", "cardTitle": "戏即人生，程蝶衣的虞姬"},
    "fmc-role-02": {"cover": "images/columns/scene-ju-xian-closeup.webp"},
    "fmc-role-03": {"cover": "images/still-role.jpg", "cardTitle": "段小楼爱过程蝶衣吗？"},
    "fmc-role-04": {"cover": "images/columns/essays/role-04-01.jpg", "cardTitle": "站在时间的岸边"},
    "fmc-role-05": {"cover": "images/columns/stills/scene-dieyi-reflection.jpg", "cardTitle": "李碧华比陈凯歌是残忍多了"},
    // 配乐栏，按专栏中五个入口的顺序排列
    "fmc-music-01": {"cover": "images/stage.jpg", "cardTitle": "赵季平谈《霸王别姬》的配乐"},
    "fmc-music-02": {"cover": "images/columns/essays/music-02-01.jpg", "cardTitle": "说的是一辈子，唱的是哪几出戏？"},
    "fmc-music-03": {"cover": "images/columns/stills/music-03-01.jpg"},
    "fmc-music-04": {"cover": "images/columns/essays/music-04-01.webp", "cardTitle": "当爱已成往事"},
    "fmc-music-05": {"cover": "images/columns/essays/music-05-01.jpg"},
    // 画面栏，按专栏中五个入口的顺序排列
    "fmc-image-01": {"cover": "images/still-line.jpg", "cardTitle": "《霸王别姬》里的小“心思”"},
    "fmc-image-02": {"cover": "images/columns/scene-sword-handoff.webp"},
    "fmc-image-03": {"cover": "images/columns/scene-golden-curtains.webp"},
    "fmc-image-04": {"cover": "images/columns/stills/scene-king-and-concubine.jpg", "cardTitle": "陈凯歌的九十年代影像"},
    "fmc-image-05": {"cover": "images/columns/essays/image-05-01.jpg", "cardTitle": "杨占家手稿里的电影世界"},
    // 台词栏，按专栏中五个入口的顺序排列
    "fmc-line-01": {"cover": "images/columns/stills/line-01-01.jpg", "cardTitle": "风华绝代张国荣，不疯魔，不成活"},
    "fmc-line-02": {"cover": "images/columns/stills/scene-douzi-by-wall.jpg"},
    "fmc-line-03": {"cover": "images/columns/stills/scene-backstage-embrace.jpg"},
    "fmc-line-04": {"cover": "images/columns/essays/scene-opera-duet.jpg", "cardTitle": "从霸王别姬到姬别霸王"},
    "fmc-line-05": {"cover": "images/bts.jpg", "cardTitle": "《霸王别姬》开场与戏班对白"}
  };

  // data.js 已登记文章编号、全名和链接，这里仅补充卡片需要的显示信息
  window.YZ.articles.forEach(function (article) {
    const card = cards[article.id];
    if (!card) return;
    article.cover = card.cover;
    // 没有另写短标题时，个人中心直接使用文章原名
    if (card.cardTitle) article.cardTitle = card.cardTitle;
  });
})();
