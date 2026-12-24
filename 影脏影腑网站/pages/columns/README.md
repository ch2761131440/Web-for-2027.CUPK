# 霸王别姬 · c6.6 专栏与阅读页

本说明对应 2026 年 12 月 25 日的电脑端版本。完整解压后打开[电影目录](../../catalog.html)，点击「进入专题」。上层的 c4 说明记录的是早期版本，当前文件位置和交互以本页为准。

## 从页面追踪交互

五个专栏的 HTML 都按顶栏、目录、专栏首屏、精选帖子、探索更多的顺序排列。文章标题、配图和地址直接写在链接里。可先从一个元素入手，在对应脚本中找到它绑定的事件，再回到 CSS 看显示效果。

| 首屏 | 页面结构 | 交互逻辑 | 画面变化 |
| --- | --- | --- | --- |
| 剧情 | [plot.html](plot.html) 的章节按钮 | [plot.js](../../javascript/columns/hero/plot.js) 用按钮的 aria-controls 找到剧照，并计算章名中心 | [plot.css](../../css/columns/plot.css) 在该高度展开剧照，邻行保留描边 |
| 人物 | [role.html](role.html) 的头像区域和姓名 | [role.js](../../javascript/columns/hero/role.js) 标出选中人物，同步显示演员信息 | [role.css](../../css/columns/role.css) 通过透明度切换群像和单人照 |
| 配乐 | [music.html](music.html) 的封面和署名 | [music.js](../../javascript/columns/hero/music.js) 读取当前图片的 alt 和外层的 data-credit | [music.css](../../css/columns/music.css) 负责封面位移与竖排文字 |
| 画面 | [image.html](image.html) 的两层胶片 | [image.js](../../javascript/columns/hero/image.js) 用滚动距离除以首屏高度 | [image.css](../../css/columns/image.css) 让两层蒙版向相反方向移动 |
| 台词 | [line.html](line.html) 的 16 组台词和圆点 | [line.js](../../javascript/columns/hero/line.js) 计算当前下标、更新位置并重新计时 | [line.css](../../css/columns/line.css) 按 data-place 控制位置、大小和透明度 |

以台词为例，最后一组的下标是 15。点击下一句时，16 对 16 取余得到 0，第一组重新成为当前组。此时最后一组的相对距离为 1，因而保留在左侧。手动点击和自动切换调用同一个函数，圆点也跟着下标更新。

## 页面与交互

| 页面 | 保留的内容 | 操作 |
| --- | --- | --- |
| [剧情](plot.html) | 十章原著目录、十幅剧照 | 鼠标移入章名时显示章号和剧照，移出目录恢复全貌 |
| [人物](role.html) | 五人群像 | 悬停头像或姓名查看角色和演员 |
| [配乐](music.html) | 七张封面、竖排曲名与署名 | 悬停时向右抽出封面并换曲名，顶栏音乐由全站脚本控制 |
| [画面](image.html) | 霸王、虞姬两条胶片 | 随页面滚动反向移动 |
| [台词](line.html) | 16 组竖排台词 | 每 5.5 秒向左轮换。左箭头直接返回上一组，右箭头向前播放，圆点只显示位置 |

系统开启「减少动态效果」时，台词改为手动切换。五个专栏均保留首屏底部的半圆和展开后的「精选帖子」标题。

## 固定文章入口

每栏的 `#featuredGrid` 内有三个精选帖子，`#moreList` 内有两篇普通文章。封面、标题、链接与返回位置都直接写在该栏 HTML 中。悬停时图片恢复原色，入口整体略微放大，显示红框和红色标题。阅读页保留原有导语与正文。

- [shelf.js](../../javascript/columns/shelf.js) 只控制精选切换、箭头对齐和返回居中。按钮悬停只改变底色和箭头颜色。平移时临时补一张不含链接的卡片，结束后换回原卡片。连续点击不会排队。
- [unfold.js](../../javascript/columns/unfold.js) 只检测「精选帖子」标题是否进入窗口。专栏没有顶部进度线。
- [reader.js](../../javascript/columns/reader.js) 计算正文的阅读进度。正文末尾进入窗口时进度达到 100%，评论不计入。
- 阅读页的「返回」优先沿用小组的浏览历史处理。直接打开文章时，链接仍指向所属专栏的 `#slot-1` 至 `#slot-5`。原文章路径、评论键和收藏键保持不变。

个人中心通过 [registry.js](../../javascript/columns/registry.js) 给已登记的文章补上封面和短标题，便于识别收藏与评论记录。五个专栏的文章列表只用静态 HTML。公共脚本在专栏页负责返回位置，在文章页还负责收藏和评论。

## 阅读页与公共文件

以[剧情第一篇](essays/plot-01.html)为例，正文和讨论区都在 main 下，只有正文放入 article。[reader.css](../../css/columns/reader.css) 依次设置标题、收藏、正文、插图和讨论区的宽度。输入框、评论条数和楼中楼沿用小组的 [comments.css](../../css/comments.css) 和 [common.js](../../javascript/common.js)。[reader.js](../../javascript/columns/reader.js) 用正文底边计算剩余阅读距离，在页面显示、滚动或调整窗口大小时重新测量。

[scene.css](../../css/columns/scene.css) 引入 [masthead.css](../../css/columns/masthead.css)，共用目录由 [masthead.js](../../javascript/columns/masthead.js) 控制。五个专栏单独链接 [shelf.css](../../css/columns/shelf.css) 和 [stage.css](../../css/columns/stage.css)，阅读页不需要轮播和半圆样式。

## 合并范围

本次以小组最新工程接入 c6.5 的专栏和阅读页。顶栏保留小组的两字栏名和马善政字体。程蝶衣使用金扇剧照与对应剪影，人物首屏通过蒙版渐隐肩部，面部保持清晰。

整理范围包含五栏及 25 篇正式文章的 HTML、CSS 和 JS。五个首屏脚本移入 `javascript/columns/hero/`，按剧情、人物、配乐、画面、台词的顺序分别替代原来的 `chapters.js`、`players.js`、`records.js`、`frames.js`、`dialogue.js`。合并旧工程时请连同页面引用一起更新。

电影目录直接引用 `javascript/columns/` 下的同名文件。例如，目录卡片的 `line.js` 和专栏首屏的 `hero/line.js` 是两份独立脚本，需保留各自的路径。

要核对跨页收藏和评论，请在「影脏影腑网站」目录下运行 `python -m http.server 8000 --bind 127.0.0.1`，从[同一本地地址](http://127.0.0.1:8000/catalog.html)访问。不同浏览器对双击打开的本地文件可能采取不同的存储隔离策略。

## 文章出处

下表按各栏原有顺序列出原刊信息，仅供课程引用和核对。

| 站内文章 | 原刊及作者 | 日期 | 原文 |
| --- | --- | --- | --- |
| [剧情 1](essays/plot-01.html) | 哔哩哔哩 · 柒诺芷依 | 2020-10-22 | [《霸王别姬》电影浅析](https://www.bilibili.com/read/cv8051965/) |
| [剧情 2](essays/plot-02.html) | 豆瓣电影 · psyduck | 2006-02-14 | [关于《霸王别姬》](https://movie.douban.com/review/1025873/) |
| [剧情 3](essays/plot-03.html) | 豆瓣读书 · 路過小盧 | 2023-11-09 | [原著好，但还不够好，陈凯歌的改编确实该吹一辈子。](https://book.douban.com/review/15549875/) |
| [剧情 4](essays/plot-04.html) | 知乎 · 路汀 | 2020-07-15 | [在《霸王别姬》中，为何段小楼在被日军抓捕时宁死不屈，却在后期动乱中不惜出卖蝶衣菊仙以求自保？](https://www.zhihu.com/tardis/bd/ans/1340916280) |
| [剧情 5](essays/plot-05.html) | 豆瓣读书 · 微安夏尔 | 2006-01-04 | [虞兮奈若何](https://book.douban.com/review/1018616/) |
| [人物 1](essays/role-01.html) | 哔哩哔哩 · 冰糖马蹄羹 | 2023-05-15 | [戏即人生——浅谈《霸王别姬》中程蝶衣的人物形象](https://www.bilibili.com/opus/795766494222876672) |
| [人物 2](essays/role-02.html) | 豆瓣音乐 · 刘刘刘刘 | 2018-05-20 | [菊仙小姐的角色很有层次感](https://music.douban.com/review/9382355/) |
| [人物 3](essays/role-03.html) | 知乎 · 路汀 | 2020-07-19 | [《霸王别姬》的段小楼到底有没有爱过程蝶衣，还是对他只有兄弟情？](https://www.zhihu.com/tardis/bd/ans/1347796045) |
| [人物 4](essays/role-04.html) | 荣光无限 · — | 2008-03-28 | [站在时间的岸边—《霸王别姬》](https://leslie.org.cn/article/movie/art-476.html) |
| [人物 5](essays/role-05.html) | 豆瓣读书 · 何日君回来 | 2019-10-08 | [李碧华比陈凯歌是残忍多了。](https://book.douban.com/review/10562154/) |
| [配乐 1](essays/music-01.html) | 蓝色电影梦 · gaspar | 2009-07-11 | [聲影紀事作曲家：紅燈趙季平](https://4bluestones.biz/wp/?p=390) |
| [配乐 2](essays/music-02.html) | Giloo · 映画案內所 | 2022-04-14 | [說的是一輩子：《霸王別姬》中的程蝶衣及其戲曲選段](https://giloo.ist/zh-CN/spotlight/68516) |
| [配乐 3](essays/music-03.html) | 豆瓣电影 · — | — | [胡说霸王别姬](https://movie.douban.com/review/1356540/) |
| [配乐 4](essays/music-04.html) | 方格子 · 夢客 | 2024-08-30 | [別說我不懂，人生沒有你會不同。&#124;《霸王別姬》之三：當愛已成往事](https://vocus.cc/article/66d14dc5fd89780001fadc30) |
| [配乐 5](essays/music-05.html) | 豆瓣音乐 · 末路书童 | 2014-02-04 | [往事如烟，无处祭奠](https://music.douban.com/review/6534862/) |
| [画面 1](essays/image-01.html) | 影视工业网 · 曲奇 | 2018-05-30 | [影片解读 &#124;《霸王别姬》里的小“心思”，你真的看到了吗](https://cinehello.com/articles/1886) |
| [画面 2](essays/image-02.html) | 豆瓣电影 · 桃花岛有腿弟子 | 2014-10-20 | [《霸王别姬》与精神分析理论](https://movie.douban.com/review/7156608/) |
| [画面 3](essays/image-03.html) | 烟台理工学院建筑工程学院 · — | 2021-03-11 | [浅析电影《霸王别姬》中光线的作用](https://jz.yitsd.edu.cn/info/1143/2186.htm) |
| [画面 4](essays/image-04.html) | 荣光无限 · 倪震 | 2014-08-13 | [陈凯歌的90年代电影论之《霸王别姬》《风月》](https://www.leslie.org.cn/article/movie/art-1116.html) |
| [画面 5](essays/image-05.html) | 影视工业网 · 侯雅倩 | 2022-04-08 | [顶级手稿！他的手稿让无数经典得以诞生《霸王别姬》《卧虎藏龙》……](https://cinehello.com/stream/144259) |
| [台词 1](essays/line-01.html) | 知乎 · 小鸽子 | 2020-04-06 | [《霸王别姬》&#124;风华绝代张国荣，不疯魔，不成活](https://www.zhihu.com/tardis/sogou/art/81908663) |
| [台词 2](essays/line-02.html) | 豆瓣读书 · ziiiiii.y | 2009-04-24 | [人得自个儿成全自个儿](https://book.douban.com/review/1988013/) |
| [台词 3](essays/line-03.html) | 豆瓣读书 · 扫兴了 | 2014-11-02 | [电影小说的简单比较](https://book.douban.com/review/7175794/) |
| [台词 4](essays/line-04.html) | 方格子 · 華纓 | 2018-12-25 | [人家是霸王別姬，而到你這裡成了姬別霸王─觀【霸王別姬】25周年修復版](https://vocus.cc/article/5f30b8dffd89780001c68f66) |
| [台词 5](essays/line-05.html) | 哔哩哔哩 · 影视台词君 | 2023-03-29 | [经典文艺片电影《霸王别姬》剧本台词文稿整理](https://www.bilibili.com/opus/778352678169215044)（节选） |
