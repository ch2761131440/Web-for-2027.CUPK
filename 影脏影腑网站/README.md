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
