# Web-for-2027.CUPK
web课设协作（陈昊，韩景博，陈燊哲）

## v12 配乐专栏 · 2026 年 12 月 22 日

完整解压后，打开 [配乐专栏](影脏影腑网站/pages/columns/music.html) 即可试用。也可以从 [首页](影脏影腑网站/index.html) 搜索「霸王别姬」，进入 [影片目录](影脏影腑网站/catalog.html)，选择配乐。

本版在带返回键的 v11 上接入「唱片集 v3」。悬停时只有选中的封面水平向右滑出，移开后归位。点击封面展开黑胶并试听。点击空白处或按 Esc 收回封面，音乐继续播放。下滚看帖子时，可用底部播放器控制进度。

七张封面对应七首精选曲目。按 `/` 检索全部 46 首。工程沿用 v3 的 46 段合成试听小样，每段约 12～16 秒。曲名与署名按原曲展示，音频均为小样。换入本地音频仅在当前页面有效。

### 给组长的合并说明

- 相对 v11，更新 [配乐页面](影脏影腑网站/pages/columns/music.html) 和 [配乐样式](影脏影腑网站/css/columns/music.css)，新增 [播放器](影脏影腑网站/javascript/columns/records.js) 与 [文章返回处理](影脏影腑网站/javascript/columns/records-reader.js)。五篇配乐文章只增加一行脚本引用，正文、评论与收藏标识均沿用原版。
- 同步 `影脏影腑网站` 内的 `music/records/`、`images/columns/records/` 和 `css/columns/fonts/Records-*`。其他封面复用工程原图。目录动画脚本 `javascript/columns/music.js` 保持原样。
- 本次未改动公共脚本。保留 v11 在 [data.js](影脏影腑网站/javascript/data.js) 的 `window.YZ.articles` 中登记的 25 篇文章，每栏五篇。请保留 `id`、`sectionId`、`title`、`url`、`publishedAt` 五个字段，以便目录、个人中心和「回复我的」定位原文。
- 其余四个专栏、全站导航、精选帖子引导、目录、首页和部署配置沿用 v11。画面栏仍为「灯影里的戏台」。

操作和联调说明见 [网站 README](影脏影腑网站/README.md)。
