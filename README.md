# LYX · 个人网站

LYX 的个人网站，展示 GitHub 作品集和项目复盘文章。

- 线上地址：https://lyx2491796415-boop.github.io/
- 仓库：https://github.com/lyx2491796415-boop/lyx2491796415-boop.github.io

纯静态站点，使用 HTML、CSS 和原生 JavaScript，没有构建步骤。推送到 `main` 分支后由 GitHub Pages 发布。文章用 Markdown 编写，页面在浏览器里读取并渲染。第三方库放在 `js/vendor/`，不依赖境外 CDN。

## 目录结构

```
.
├── index.html              首页：星空首屏、文章、作品集、社交链接
├── post.html               文章页，按 ?slug= 读取 Markdown
├── archive.html            按年 / 月归档
├── tags.html               标签筛选
├── search.html             站内搜索
├── 404.html                找不到页面时显示
├── posts/                  Markdown 文章；_template.md 是写作模板
├── css/                    样式（含液态玻璃与科幻 HUD）
├── js/                     页面脚本
├── js/vendor/              本地保存的 Three.js、marked、highlight.js
├── data/profile.json       站主信息
├── data/projects.json      作品集
├── data/posts.json         文章索引（由脚本生成）
├── data/giscus.json        评论配置，默认关闭
├── scripts/generate-feeds.py  生成索引、RSS 和站点地图
├── feed.xml                RSS
├── sitemap.xml             站点地图
└── .nojekyll               让 GitHub Pages 跳过 Jekyll 处理
```

## 本地预览

```bash
python3 -m http.server 8000
```

然后在浏览器打开 http://localhost:8000/ 。直接用 `file://` 打开时浏览器会拦截读取 JSON 和 Markdown，列表无法加载。

## 怎么写新文章

1. 复制 `posts/_template.md`，改名为 `posts/<slug>.md`。`slug` 只用小写字母、数字和连字符，并与文件名一致。
2. 填写文首 YAML：`title`、`slug`、`summary`、`category`、`tags`、`date`（`YYYY-MM-DD`）、`status`、`isExample`。
3. 正文用 Markdown。小标题用 `##`，代码块用三个反引号。提示框可以写成：

```md
<!-- callout:note -->
> **提示标题**
> 提示内容。
```

4. 正式文章把 `isExample` 设为 `false`。示例或尚未实测的草稿设为 `true`，它们会出现在首页「写作模板」折叠区，不会进入 RSS。
5. 在仓库根目录运行：

```bash
python3 scripts/generate-feeds.py
```

脚本会重写 `data/posts.json`、`feed.xml` 和 `sitemap.xml`。把 Markdown 和这三个生成文件一起提交。

文章地址是 `post.html?slug=<slug>`。

## 启用评论

评论使用 [Giscus](https://giscus.app/zh-CN)，默认关闭。未填写配置时，文章页不会加载评论，也不会请求外部服务。

1. 打开仓库的 GitHub Discussions。
2. 安装 [Giscus GitHub App](https://github.com/apps/giscus)。
3. 打开 https://giscus.app/zh-CN ，填入仓库 `lyx2491796415-boop/lyx2491796415-boop.github.io`，选好 Discussions 分类。
4. 把页面给出的 `data-repo`、`data-repo-id`、`data-category`、`data-category-id` 填进 `data/giscus.json`，并把 `enabled` 改成 `true`。
5. 提交后重新发布。文章页会按文章 `slug` 对应讨论。

## 添加或更新作品

编辑 `data/projects.json` 的 `projects` 数组。`tier` 为 `featured` 时显示在「代表项目」，为 `coursework` 时显示在「课程练习」。`language` 决定语言筛选归类。介绍只写仓库里能核实的内容。
