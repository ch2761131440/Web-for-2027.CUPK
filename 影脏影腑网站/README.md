# 影脏影腑 · c4 网站交接

完整解压，保留目录结构。从 [index.html](index.html) 搜索「霸王别姬」，或直接打开 [catalog.html](catalog.html)。网页可以离线浏览。25 篇文章均在站内阅读，原文网址保留在专栏数据清单中。

若需检查跨页面收藏、评论和个人中心，建议从同一个本地地址访问整站。在本目录有 Python 3 的环境下运行以下命令，浏览器打开 [本地首页](http://127.0.0.1:8000/index.html)。直接双击 HTML 时，各浏览器对不同本地文件的存储共享行为可能不同。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## 专栏内容

| 专栏 | 首屏 | 文章 |
| --- | --- | --- |
| [剧情](pages/columns/plot.html) | 十章，悬停或点选显示章号与剧照 | 3 篇精选，2 篇探索更多 |
| [人物](pages/columns/role.html) | 五人群像，悬停显示单人剧照、角色名和演员名 | 3 篇精选，2 篇探索更多 |
| [配乐](pages/columns/music.html) | 七张封面，悬停向右抽出，竖排曲名和署名同步更新 | 3 篇精选，2 篇探索更多 |
| [画面](pages/columns/image.html) | 两条斜向胶片，随页面滚动反向移动 | 3 篇精选，2 篇探索更多 |
| [台词](pages/columns/line.html) | 16 组竖排台词，每 5.5 秒向左轮换，点击圆点选句 | 3 篇精选，2 篇探索更多 |

c4 接续 c3。五栏共用同一套文章列表。悬停精选图片可看摘要，左右按钮每次切换一张。已取消拖动切换和专栏自定义快捷键。浏览器仍可用 Tab 定位、按回车打开链接、按 Esc 关闭目录。

### 顶栏和精选帖子

- 五个专栏和 25 篇正式文章共用 [masthead.css](css/columns/masthead.css) 和 [masthead.js](javascript/columns/masthead.js)。左侧为「返回」和「目录」，中央显示所属专栏名，右侧为背景音乐、首页和个人中心。窄屏收为图标。点击栏目名可进入影片目录。
- 专栏的「返回」指向电影目录中的对应卡片，如[台词](catalog.html#card-line)。文章的「返回」按本篇的专栏和序号定位到原帖，即使直接打开文章也能使用。文章进度线由 [reader.js](javascript/columns/reader.js) 按正文长度计算，评论不计入进度。
- 顶栏音乐按钮只控制小组的背景音乐。若浏览器限制自动播放，可点击该按钮开启。
- 五个专栏的名称居中显示在顶栏。配乐首屏展示当前曲名，画面首屏展示霸王与虞姬，台词首屏以红字强调关键词。
- 下滚时，首屏下沿的红色半圆展开为「精选帖子」与两侧横线，上滚时收拢。五栏共用 [stage.css](css/columns/stage.css) 和 [unfold.js](javascript/columns/unfold.js)。短屏先显示完整首屏内容，滚到交界处再展开。开启系统的「减少动态效果」后直接切换状态。

## 公共文章清单

v11 在 [javascript/data.js](javascript/data.js) 的 `window.YZ.articles` 中登记了 25 篇文章。小组最新包已包含这些记录，c4 原样保留公共数据和脚本。网页演示样稿《散场以后》单独保留，不计入正式文章。下表以第一篇剧情文章为例。

| 字段 | 实际值 | 用途 |
| --- | --- | --- |
| `id` | `fmc-plot-01` | 稳定的文章标识，改标题时不改 ID |
| `sectionId` | `plot` | 对应全站的 `sections`，目录据此分栏 |
| `title` | 《霸王别姬》电影浅析 | 目录、收藏和个人中心的正式标题 |
| `url` | `pages/columns/essays/plot-01.html` | 相对网站根目录的阅读页路径 |
| `publishedAt` | `2026-12-21` | 沿用 v10.1 的本站收录日期，用于目录排序 |

- 五个 `sectionId` 分别是 `plot`、`role`、`music`、`image`、`line`。每栏编号为 `01` 到 `05`。保留已发布的文章 ID，避免已有评论和收藏失去对应关系。
- 专栏与正文按 `data.js` → `javascript/columns/registry.js` → `common.js` 的顺序加载。专栏清单为同一条记录补充 `slot`、`featured`、封面、摘要和原刊信息。原文日期用 `sourceDate`，原始网址用 `sourceUrl`，节选标记用 `sourcePartial`。后续换路径时同步更新两处清单与文章内的链接。
- 文章评论区的 `data-page` 与收藏的 `data-fav-key` 共用 `article:fmc-plot-01` 这样的键。评论跳转带评论 ID，文章顶栏返回 `pages/columns/plot.html#slot-1`。原 `pages/columns/article.html` 是旧模板，不计入 25 篇。
- 保留组员更新的首页、目录和目录动画。特别注意 `javascript/columns/line.js` 属于目录卡片。台词专栏自身使用 `dialogue.js`，两者不能相互覆盖。

## 剧情和人物素材

- [剧情](pages/columns/plot.html) 的章名和对应剧照由 `aria-controls` 与 `id` 配对。章号写在每个章名前的 `<em>` 中。c3 使用修复包中的网页图，第 2、8 章文件与原版相同。照片取景在 [plot.css](css/columns/plot.css) 的 `--focus` 调整。
- [人物](pages/columns/role.html) 由五张透明头像与对应原剧照组成。头像在 `images/columns/cast/`，以 `-portrait.png` 结尾。段小楼与画面栏共用新版霸王原照。小四在群像里隐藏水盆，悬停还原托盆的原图。c4 的桌面排位按 1432 × 828 窗口下的定稿设置，窄屏单独适配。排位在 [role.css](css/columns/role.css) 中维护，横坐标、纵坐标和图宽分别对应 `--x`、`--y` 和 `--width`。

## 配乐操作与维护

- [配乐专栏](pages/columns/music.html) 展示七张封面，第 3 张为《不懂》，第 7 张为《霸王别姬》。悬停抽出封面并更新右侧竖排曲名及署名。点击封面不展开、不播放。纯触屏设备显示默认曲目。顶栏背景乐仍由全站脚本控制。
- 修改各个 `.sleeve` 的图片、曲名 `alt`和署名 `data-credit`。多列署名用 `&#10;` 换列。调整第一张时同步更新右侧默认文字。样式和交互见 [music.css](css/columns/music.css) 与 [records.js](javascript/columns/records.js)。
- 原封面与曲目参考保留如下，供小组核对来源。七张图用于区分曲目。

- [滚石唱片 · 原声带曲表与《当爱已成往事》封面](https://shop.rockmall.com.tw/product_view.php?id=56984)
- [The Criterion Collection · 《霸王别姬》封面及电影剧照](https://www.criterion.com/films/34098-farewell-my-concubine)
- [Film Movement · 《贵妃醉酒》所用海报](https://filmmovement.com/product/farewell-my-concubine)
- [滚石唱片 · 《不懂》音乐视频缩略图](https://www.youtube.com/watch?v=wJtE17n0VIg)

## 画面操作与维护

- [画面专栏](pages/columns/image.html) 使用 v10 胶片样稿的「原接缝」。每格宽 1200 个设计单位，画窗宽 1182，首尾间隔 18。上下胶片沿用原间距比例。不同屏幕下的倾角和取景略有变化。
- 下滚时两条胶片反向移动，上滚时复原。样式和交互见 [image.css](css/columns/image.css) 与 [frames.js](javascript/columns/frames.js)。两张剧照已换成高清版 [霸王](images/columns/stills/still6.png) 和 [虞姬](images/columns/shot-2-18.png)。
- 电影目录的 `javascript/columns/music.js` 和 `image.js` 负责目录卡片，合并时保留。

## 台词操作与维护

- [台词专栏](pages/columns/line.html) 从「一辈子」开始。先读右列，再读左列。红字跟随所在列一起出现。《思凡》两组照常依次左移。纯黑背景在底部过渡到文章区底色。
- 下方 16 个圆点可直接选句。选中后重新计时，每组 5.5 秒，向下滚动不暂停。
- 开启系统的「减少动态效果」后可手动选句。顶栏音乐按钮只管背景乐。
- 修改 [line.html](pages/columns/line.html) 中 `#rail` 下的两列 `.phrase`，`<b>` 标红。每组 `.quote` 的字号从大到小可选 `largest`、`large`、`medium`、`small`。切换见 [dialogue.js](javascript/columns/dialogue.js)，样式见 [line.css](css/columns/line.css)。字体文件为 `css/columns/fonts/Dialogue.otf`，附[字体许可](css/columns/fonts/Dialogue-OFL.txt)。该字体仅含部分汉字，换词时可检查新增字的字体是否一致。

## 联调建议

1. 进入目录，逐一查看五个专题的文章标题。每栏有五条，点击标题进入站内文章，点击「进入专题」进入对应专栏。
2. 在两篇不同文章各留一条评论，检查两页独立显示。引用其中一条，收藏文章，从「我的发表」和「我的收藏」返回对应的评论和文章。
3. 「回复我的」只收录其他昵称引用当前用户评论的记录。自己引用自己不会出现在这里。本站使用浏览器本地数据，跨设备不会自动同步。
4. 在桌面和手机检查首尾章节、五位人物、快速切换精选帖和返回定位。检查台词首尾切换和画面胶片的滚动方向。

正文和署名沿用 v10.1。文章原始链接、节选情况和出处见 [registry.js](javascript/columns/registry.js)。阅读页保留收藏、评论与返回原帖。课程提交时仍需按实际使用情况核对引用、素材授权和报告。

---

<details>
<summary>原工程 v0.5 交接记录，保留备查</summary>

以下为小组早期记录，其中的栏头占位和未完成清单仅描述当时进度。当前专栏状态与数据约定以上方 c2 说明为准。

# 影脏影腑 v0.5 交接说明

默认影片：**《霸王别姬》**（1993，陈凯歌）。  
站点定位：不做豆瓣式影片简介，只围绕一部影片的剧情、人物、配乐、画面、台词做专栏；话题榜保留给泛泛而谈。

## 1. 目录结构

```
影脏影腑_v0.5/
├─ index.html                 首页
├─ catalog.html               目录页
├─ pages/
│  ├─ members.html            制作成员
│  ├─ account/               个人中心相关
│  │  ├─ personal.html
│  │  ├─ my-posts.html
│  │  ├─ replies.html
│  │  └─ favorites.html
│  ├─ discuss/               话题与评论
│  │  ├─ topic.html
│  │  └─ new-topic.html
│  └─ columns/               五个专栏 + 文章模板
│     ├─ plot.html
│     ├─ role.html
│     ├─ music.html
│     ├─ image.html
│     ├─ line.html
│     └─ article.html
├─ css/
│  ├─ base.css               字体、颜色、顶栏、按钮、表单
│  ├─ cards.css              我的发表/回复/收藏共用卡片
│  ├─ comments.css           话题/文章共用评论区
│  ├─ index.css
│  ├─ catalog.css
│  ├─ account/               personal / my-posts / replies / favorites
│  ├─ discuss/               topic / new-topic
│  └─ columns/               plot / role / music / image / line / article
├─ javascript/
│  ├─ data.js
│  └─ common.js
├─ images/
├─ music/
├─ video/
└─ README.md
```

## 2. 页面与 CSS 对应

| 页面 | CSS |
| --- | --- |
| `index.html` | `css/index.css` |
| `catalog.html` | `css/catalog.css` |
| `pages/members.html` | `css/members.css` |
| `pages/account/personal.html` | `css/account/personal.css` |
| `pages/account/my-posts.html` | `css/account/my-posts.css` + `css/cards.css` |
| `pages/account/replies.html` | `css/account/replies.css` + `css/cards.css` |
| `pages/account/favorites.html` | `css/account/favorites.css` + `css/cards.css` |
| `pages/discuss/topic.html` | `css/discuss/topic.css` + `css/comments.css` |
| `pages/discuss/new-topic.html` | `css/discuss/new-topic.css` |
| `pages/columns/plot.html` | `css/columns/plot.css` |
| `pages/columns/role.html` | `css/columns/role.css` |
| `pages/columns/music.html` | `css/columns/music.css` |
| `pages/columns/image.html` | `css/columns/image.css` |
| `pages/columns/line.html` | `css/columns/line.css` |
| `pages/columns/article.html` | `css/columns/article.css` + `css/comments.css` |

`pages/` 下的页面都带 `<base>`，所以 CSS、图片、JS 和页面链接仍按根目录写法；不要删除 `<base>`，否则会 404。

## 3. 内容与数据

- `javascript/data.js`：影片信息、五个话题、固定评论、文章模板。
- `javascript/common.js`：渲染、收藏、评论/引用、删除、搜索、个人列表、下拉筛选。
- 五个专栏页这一版只保留“栏头”，没有板块说明、没有话题列表，也不放别的专栏入口；专栏里面的文章由组员分工后另起页面。
- 话题说明末尾有“资料：……”；评论作者行有“来源：……”，这是为了标明真实公开资料，不要删。

### localStorage 键

`yz5_comments`、`yz5_topics`、`yz5_favs`、`yz5_seeded`。  
删除记录另放 `yz5_deleted_comments`、`yz5_deleted_topics`，只影响当前浏览器，不改 `data.js`。  
要重置演示数据，在控制台删除这些键再刷新。

## 4. 这一版改了什么

- 页面按功能分层到 `pages/account`、`pages/discuss`、`pages/columns`；CSS 同名分层到 `css/account`、`css/discuss`、`css/columns`。
- 目录页左栏改为“剧情专栏 / 人物专栏 / 配乐专栏 / 画面专栏 / 台词专栏”，点进去只有栏头，没有二级标题和文章列表。
- 海报放大到 400px 栏格，图片填满这个格子；片名单独吸顶，海报随页面滚动上移。
- 我的发表、话题页评论都增加“删除”：删除只写进浏览器，刷新仍生效；删除评论会同时清掉对应收藏。
- 首页搜索仍只匹配影片名。

## 5. 还没做的（给组员分工用）

1. 五个专栏的文章正文：每个专栏至少 1 篇，加上 `pages/columns/article.html` 共 6 篇；正文页数量要够 6 人。
2. 文章里的图文混排、HTML5 音频/视频：`music/audio.mp3`、`video/video.mp4` 已保留，但还没有放进正文。
3. 中文注释比例：目前仍低于课程要求的 20%，组员写文章和 CSS 时要继续补关键代码注释。
4. 六人真实姓名、教学班号、组号：成员表、报告贡献度排名、最终 ZIP 命名都要用。
5. 报告：按模板写 1 设计目的、2 概要设计、3 详细设计、4 效果展示、5 结论、6 附录；附录要写“借鉴内容说明”和主页手绘草图。
6. 最终 ZIP 命名：教学班号 + 组号 + 网站主题，组长提交。

## 6. 版权说明

《霸王别姬》影片、剧照、海报和豆瓣/报刊影评都不是公有领域，不能整段复制。本版只用了公开的事实信息、百科条目、公开影评的短引，并在页面标出来源。报告附录请继续列明出处；不要把本站说成“全部原创”。

</details>
