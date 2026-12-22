# 影脏影腑 · v13 网站交接

完整解压，保留目录结构。从 [index.html](index.html) 搜索「霸王别姬」，或直接打开 [catalog.html](catalog.html)。网页可以离线浏览。点击文章的原文出处会访问外部网站。

若需检查跨页面收藏、评论和个人中心，建议从同一个本地地址访问整站。在本目录有 Python 3 的环境下运行以下命令，浏览器打开 [本地首页](http://127.0.0.1:8000/index.html)。直接双击 HTML 时，各浏览器对不同本地文件的存储共享行为可能不同。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## 专栏内容

| 专栏 | 首屏 | 文章 |
| --- | --- | --- |
| [剧情](pages/columns/plot.html) | 十章，悬停或点选看梗概与剧照 | 3 篇精选，2 篇探索更多 |
| [人物](pages/columns/role.html) | 五人群像，点选显示人物及原画 | 3 篇精选，2 篇探索更多 |
| [配乐](pages/columns/music.html) | 唱片集，七张封面向右抽出，46 段合成试听 | 3 篇精选，2 篇探索更多 |
| [画面](pages/columns/image.html) | 镜头阵列，左右拖动浏览 16 幅剧照 | 3 篇精选，2 篇探索更多 |
| [台词](pages/columns/line.html) | 追光浮尘，84 句台词与 30 幅剧照 | 3 篇精选，2 篇探索更多 |

本版保留精选卡片移出后红线残留的修复。台词配图沿用情境配图，部分台词共用相近镜头。

### 顶栏和精选帖子

- 五个专栏和 25 篇正式文章共用 [masthead.css](css/columns/masthead.css) 和 [masthead.js](javascript/columns/masthead.js)。左侧为「返回」和「目录」，中央显示所属专栏名，右侧为首页和个人中心。窄屏收为图标。点击栏目名可进入影片目录。
- 专栏的「返回」指向电影主页的 [五个专题](catalog.html#columns)。文章的「返回」按本篇的专栏和序号定位到原帖，即使直接打开文章也能使用。文章进度线由 [reader.js](javascript/columns/reader.js) 按正文长度计算，评论不计入进度。
- 配乐专栏的播放器独立运行，电影主页的背景音乐路径保持原样。
- 栏目名移到顶栏后，剧情、人物去掉原横标，台词去掉左上角的「台词」小章，保留说话人的落款。配乐首屏展示当前曲名，画面首屏展示当前镜头的标题和两行说明。
- 下滚时，首屏下沿的红色半圆展开为「精选帖子」与两侧横线，上滚时收拢。五栏共用 [stage.css](css/columns/stage.css) 和 [unfold.js](javascript/columns/unfold.js)。短屏先显示完整首屏内容，滚到交界处再展开。开启系统的「减少动态效果」后直接切换状态。

## 公共文章清单

v13 继续保留 v11 的公共文章清单，公共脚本没有新增改动。v11 合入时，仅 [javascript/data.js](javascript/data.js) 的 `window.YZ.articles` 从空数组改为 25 条记录。保留 [common.js](javascript/common.js)、[catalog.js](javascript/catalog.js)、影片、话题、原模板及原有存储键。这里以第一篇剧情文章为例。

| 字段 | 实际值 | 用途 |
| --- | --- | --- |
| `id` | `fmc-plot-01` | 稳定的文章标识，改标题时不改 ID |
| `sectionId` | `plot` | 对应全站的 `sections`，目录据此分栏 |
| `title` | 《霸王别姬》电影浅析 | 目录、收藏和个人中心的正式标题 |
| `url` | `pages/columns/essays/plot-01.html` | 相对网站根目录的阅读页路径 |
| `publishedAt` | `2026-12-21` | 沿用 v10.1 的本站收录日期，用于目录排序 |

- 五个 `sectionId` 分别是 `plot`、`role`、`music`、`image`、`line`。每栏编号为 `01` 到 `05`。保留已发布的文章 ID，避免已有评论和收藏失去对应关系。
- 专栏与正文按 `data.js` → `javascript/columns/registry.js` → `common.js` 的顺序加载。专栏清单为同一条记录补充 `slot`、`featured`、封面、摘要和原刊信息。原文日期用 `sourceDate`。后续换路径时同步更新两处清单与文章内的链接。
- 文章评论区的 `data-page` 与收藏的 `data-fav-key` 共用 `article:fmc-plot-01` 这样的键。评论跳转带评论 ID，文章顶栏返回 `pages/columns/plot.html#slot-1`。原 `pages/columns/article.html` 是旧模板，不计入 25 篇。
- 保留组员更新的首页、目录和目录动画。特别注意 `javascript/columns/line.js` 属于目录卡片。台词专栏自身使用 `dialogue.js`，两者不能相互覆盖。

## 画面操作与维护

[画面专栏](pages/columns/image.html) 的首屏使用「镜头阵列 v3」。起始画面为「虞姬入画」。主图在右侧，左侧各幅沿同一条水平中线逐级缩小。每幅剧照的取景保持固定，位置变化时标题、说明和圆点随之更新。

- **鼠标和触屏**　向右拖动时，左边的下一幅逐渐靠近并放大。反向拖动可退回上一幅。松手后按滑动速度减速归位，首尾循环。竖向手势和普通滚轮保留页面滚动。
- **键盘和触控板**　左右方向键逐幅切换，也支持触控板横向滚动和 Shift 加滚轮。目录打开或焦点位于精选轮播时，镜头阵列不接管方向键。
- **文章**　下滚进入 v12 原有的精选帖子和探索更多。五篇文章仍使用独立的页面和原有标识，顶栏返回键定位到原帖。
- **维护**　[frames.js](javascript/columns/frames.js) 开头的 `frames` 数组保存图片路径、水平焦点比例、标题与两行说明。图片路径以站点根目录为基准。第 12 幅「醉卧」和第 13 幅「相依」分别使用 `images/still-image.jpg`、`images/still-role.jpg`，其余图片位于 `images/columns/`。16 幅均沿用原图。
- **样式与字体**　[image.css](css/columns/image.css) 使用共用首屏高度，为顶栏和底部红色半圆留出空间。字体子集及许可在 `css/columns/fonts/Frames-*`。若修改图注，请确认字体覆盖新增字形。
- **文件分工**　电影目录的 `javascript/columns/image.js` 独立负责画面卡片动画。画面专栏只加载自己的 `frames.js` 和原有共用脚本。

## 配乐操作与维护

[唱片集](pages/columns/music.html) 沿用配乐 v3 的七张封面和 46 段合成试听。音频为约 12～16 秒的小样。曲名、创作者及封面用作选曲信息，完整说明见曲库中的「封面与曲目来源」。

1. 悬停封面，当前封面水平向右滑出，另外六张不动。右侧随之显示曲名与介绍。移动端直接点按封面。
2. 点击封面展开并播放。点按唱片或播放键可暂停、继续，拖动横线可定位进度。点击空白处或按 Esc 收回，播放继续。键盘可用 Tab 聚焦并按 Enter 选择。
3. 下滚时底部出现随身播放器。点击曲名回到首屏，点击播放键切换暂停。开始试听后打开本栏帖子，可以在阅读、评论和收藏时继续听，点击文章顶栏「返回」回到原先的列表位置。从目录或个人中心单独进入文章时沿用原来的链接和返回定位。
4. 在专栏按 `/` 打开曲库，按曲名、序号或创作者搜索。点击「换入音频」可临时试听本地文件，点击「恢复全部小样」或刷新页面即可还原。换入的文件只在浏览器中处理。

### 文件对应关系

- [records.js](javascript/columns/records.js) 管理绘制、选片和播放。七张封面按曲序 46、14、17、19、24、34、42 堆叠。首屏只预载这七张，曲库其余配图按需读取。悬停距离由 `layout()` 内的 `pullRight` 控制，`geometry()` 只在水平方向应用该位移。
- [music.css](css/columns/music.css) 负责首屏、窄屏、曲库和随身播放器。封面中有三张直接复用站内剧照，其余四张在 `images/columns/records/`。字体和许可位于 `css/columns/fonts/Records-*`。
- 音频位于 `music/records/01.mp3` 至 `46.mp3`。如替换为获授权的音源，请同步更新曲库文案、署名、资源说明和默认时长。播放时进度以实际音频时长为准。
- [records-reader.js](javascript/columns/records-reader.js) 由五篇配乐文章引用，仅当文章嵌入唱片集阅读区时接管返回。正文和评论区仍使用原来的正式阅读页。修改专栏时请保留目录卡片动画脚本 `javascript/columns/music.js`。

## 台词操作与维护

浮尘进入光柱后自动显示一句台词。鼠标悬停选中，点击显影。触屏先点选，再点同一粒。点击画面或按 Esc 返回。键盘聚焦画布后可用方向键选择，按回车显影。系统开启减少动态效果时会采用静止选取和短过渡。

- [dialogue.js](javascript/columns/dialogue.js) 保存台词、光柱、鼠标扰动、显影和回归逻辑。灰尘明暗周期由 4.5～8 秒改为约 2.1～3.6 秒，基础透明度变化上限从约 ±12% 增至约 ±41%。选中粒子的变化较轻。每粒的起始相位独立。
- `javascript/columns/dialogue-frames-1.js` 和 `dialogue-frames-2.js` 共同保存一张舞台底图与 30 张剧照。图像以本地数据 URL 加载，供画布读取颜色。请保留两卷及其加载顺序。字体为 `css/columns/fonts/Dialogue.otf`，同目录附字体许可。
- [line.css](css/columns/line.css) 负责台词首屏和窄屏适配，精选帖子仍使用五栏共用的 `shelf.css` 和 `shelf.js`。首屏离开视口后暂停绘制。

## 联调建议

1. 进入目录，逐一查看五个专题的文章标题。每栏有五条，点击标题进入原文，点击「进入专题」进入对应专栏。
2. 在两篇不同文章各留一条评论，检查两页独立显示。引用其中一条，收藏文章，从「我的发表」和「我的收藏」返回对应的评论和文章。
3. 「回复我的」只收录其他昵称引用当前用户评论的记录。自己引用自己不会出现在这里。本站使用浏览器本地数据，跨设备不会自动同步。
4. 在桌面和手机检查首尾章节、五位人物、快速切换精选帖和返回定位。台词页可在显影中途点击返回。

正文和署名沿用 v10.1。原文链接、节选情况和素材来源见对应阅读页及专栏清单。课程提交时仍需按实际使用情况核对引用、素材授权和报告。

---

<details>
<summary>原工程 v0.5 交接记录，保留备查</summary>

以下为小组早期记录，其中的栏头占位和未完成清单仅描述当时进度。当前专栏状态与数据约定以上方 v13 说明为准。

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
