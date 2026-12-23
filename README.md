# Web-for-2027.CUPK
web课设协作（陈昊，韩景博，陈燊哲）

## v16 专栏整合 · 2026 年 12 月 23 日

完整解压，打开[网站首页](影脏影腑网站/index.html)搜索「霸王别姬」。也可从[电影目录](影脏影腑网站/catalog.html)进入各栏。

- [台词](影脏影腑网站/pages/columns/line.html)用两列竖排展示 16 组台词。第二列出现时已带好红字，读完向左移。底部仅保留选句圆点。
- [画面](影脏影腑网站/pages/columns/image.html)沿用双胶片和原接缝。[配乐](影脏影腑网站/pages/columns/music.html)为七张唱片和 46 段试听，单曲结束不切歌。
- [剧情](影脏影腑网站/pages/columns/plot.html)和[人物](影脏影腑网站/pages/columns/role.html)保留小组最新版。五个专栏沿用共同的精选帖子引导和 25 篇正式文章。

### 合并记录

底包为小组 12 月 23 日提供的 `Web-for-2027.CUPK-main (1).zip`（`2797732`）。保留首页、电影目录、背景音乐、网页演示、话题榜、个人中心、公共数据及部署配置。此次仅更新专栏相关文件及两份 README。

| 内容 | 文件位置（相对网站目录） |
| --- | --- |
| 台词和标红词 | [dialogue.js](影脏影腑网站/javascript/columns/dialogue.js) 开头的 `quotes` |
| 双胶片的剧照 | [image.html](影脏影腑网站/pages/columns/image.html) 的两张图片 |
| 唱片封面与试听 | [music.html](影脏影腑网站/pages/columns/music.html) 的封面和曲库，音频在 `music/records/` |
| 文章封面、摘要与正文 | [registry.js](影脏影腑网站/javascript/columns/registry.js) 及 `pages/columns/essays/` |

从小组包手动合并时，五篇配乐文章也要同步，已取消旧的跨页播放器引用。旧版专用文件 `javascript/columns/dialogue-frames-1.js`、`dialogue-frames-2.js`、`records-reader.js` 及 `css/columns/fonts/Frames-*` 不再使用。

文章登记和站内操作见[网站 README](影脏影腑网站/README.md)。原始素材记录见[素材清单](素材清单.md)。
