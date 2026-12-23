# Web-for-2027.CUPK
web课设协作（陈昊，韩景博，陈燊哲）

## c4 人物专栏 · 2026 年 12 月 23 日

完整解压，打开[网站首页](影脏影腑网站/index.html)搜索「霸王别姬」。也可从[电影目录](影脏影腑网站/catalog.html)进入各栏。

- [台词](影脏影腑网站/pages/columns/line.html)用两列竖排展示 16 组台词。第二列出现时已带好红字，读完向左移。底部仅保留选句圆点。
- [画面](影脏影腑网站/pages/columns/image.html)沿用双胶片和原接缝。[配乐](影脏影腑网站/pages/columns/music.html)展示七张唱片，悬停时封面向右抽出，右侧竖排曲名和署名。
- [剧情](影脏影腑网站/pages/columns/plot.html)和[人物](影脏影腑网站/pages/columns/role.html)保留十章与五人群像，选章时章号浮现在章名左侧。五个专栏共用精选帖子引导、单格切换与 25 篇正式文章。

### 合并记录

c4 使用排位工具确认的群像构图，悬停头像或姓名可查看单人镜头。其他专栏和小组公共脚本保留 c3 版本。

c3 接续 c2。剧情更新目录底图和八张剧照，第 2、8 章沿用原图。画面换用高清霸王与虞姬。人物按草图调整前后位置，悬停显示原剧照、角色名和演员。配乐只保留竖排曲名与署名。

c2 以 v18 为基线。小组于 12 月 23 日提供了 `Web-for-2027.CUPK-main (1).zip`（`2797732`）。保留首页、电影目录、背景音乐、网页演示、话题榜、个人中心、公共数据及部署配置。c2 统一台词轮播节奏，交换《不懂》和《霸王别姬》的位置。精选帖以箭头切换，悬停可读摘要。专栏移除了自定义键盘快捷键。25 篇文章沿用 v18，原始信息保留在专栏清单。

| 内容 | 文件位置（相对网站目录） |
| --- | --- |
| 台词和标红词 | [line.html](影脏影腑网站/pages/columns/line.html) 的 `#rail`，每组写两个 `.phrase`，用 `<b>` 标红，字号选用预设档位 |
| 五人群像与姓名 | [role.html](影脏影腑网站/pages/columns/role.html) 和 [role.css](影脏影腑网站/css/columns/role.css) |
| 双胶片的剧照 | [image.html](影脏影腑网站/pages/columns/image.html) 的两张图片 |
| 唱片封面、曲名与署名 | [music.html](影脏影腑网站/pages/columns/music.html) 的七个 `.sleeve` |
| 文章封面、摘要与正文 | [registry.js](影脏影腑网站/javascript/columns/registry.js) 及 `pages/columns/essays/` |

c4 仍不带曲库和专栏试听文件。需要回查合成小样时可使用 v17 的 `music/records/`。

文章登记和站内操作见[网站 README](影脏影腑网站/README.md)。原始素材记录见[素材清单](素材清单.md)。
