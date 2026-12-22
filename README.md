# Web-for-2027.CUPK
web课设协作（陈昊，韩景博，陈燊哲）

## v13 画面专栏 · 2026 年 12 月 22 日

完整解压后，打开 [画面专栏](影脏影腑网站/pages/columns/image.html) 即可查看「镜头阵列」。也可以从 [首页](影脏影腑网站/index.html) 搜索「霸王别姬」，在 [电影目录](影脏影腑网站/catalog.html) 进入各个专栏。

**画面**　从「虞姬入画」开始，左右拖动浏览 16 幅电影画面。松手后阵列减速停稳，左上角的标题、两行文字和底部红点同步切换。左右方向键可逐幅切换。向下滚动进入三篇精选帖和两篇普通图文。

**配乐**　保留 [唱片集](影脏影腑网站/pages/columns/music.html) 的七张封面。悬停时所选封面向右滑出，点击展开黑胶并试听。按 `/` 检索全部 46 段合成试听小样。

### 给组长的合并说明

本版基于完整 v12。若已合入 v12，网站内只需同步下表中的画面文件和更新后的说明。

| 文件 | 用途 |
| --- | --- |
| [pages/columns/image.html](影脏影腑网站/pages/columns/image.html) | 将静态首屏替换为镜头阵列，沿用原顶栏、返回键和文章区 |
| [css/columns/image.css](影脏影腑网站/css/columns/image.css) | 首屏尺寸、触控区域与画面字体 |
| [javascript/columns/frames.js](影脏影腑网站/javascript/columns/frames.js) | 16 幅剧照的取景、说明、绘制与交互 |
| `css/columns/fonts/Frames-*` | 两个字体子集及许可文件 |

- 16 幅剧照全部复用 v12 站内资源。电影目录的卡片动画由 `javascript/columns/image.js` 处理，请保留该文件。
- 公共脚本、25 篇正式文章、其余四个专栏、目录和部署配置与 v12 一致。请保留 v11 在 [data.js](影脏影腑网站/javascript/data.js) 的 `window.YZ.articles` 中登记的 25 篇文章，以便个人中心、收藏和「回复我的」定位原文。
- 从更早的工程合并时，配乐、台词和其他专栏的资源清单及联调方法见 [网站 README](影脏影腑网站/README.md)。
