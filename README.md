# LYX · 个人网站

LYX 的个人网站，展示 GitHub 作品集和项目复盘文章。

- 线上地址：https://lyx2491796415-boop.github.io/
- 仓库：https://github.com/lyx2491796415-boop/lyx2491796415-boop.github.io

纯静态站点，使用 HTML、CSS 和原生 JavaScript，没有构建步骤。推送到 `main` 分支后由 GitHub Pages 发布。

## 目录结构

```
.
├── index.html          首页：介绍、作品集（代表项目 / 课程练习）、文章、社交链接
├── post.html           文章页，按 ?slug= 读取 data/posts.json 中的文章
├── 404.html            找不到页面时显示
├── css/style.css       全部样式（默认浅色，可切换深色）
├── js/main.js          首页渲染、分层与筛选
├── js/post.js          文章页渲染与上一篇 / 下一篇
├── data/profile.json   站主信息、关注方向、社交链接
├── data/projects.json  作品集
├── data/posts.json     文章与写作模板
├── assets/favicon.svg  站点图标
├── robots.txt          搜索引擎抓取规则
├── sitemap.xml         站点地图
└── .nojekyll           让 GitHub Pages 跳过 Jekyll 处理
```

## 本地预览

```bash
python3 -m http.server 8000
```

然后在浏览器打开 http://localhost:8000/ 。直接用 `file://` 打开时浏览器会拦截读取 JSON，列表无法加载。

## 添加文章

编辑 `data/posts.json`，在 `posts` 数组最前面插入一个新对象：

```json
{
  "slug": "my-new-post",
  "title": "文章标题",
  "summary": "一两句话摘要",
  "category": "项目复盘",
  "tags": ["软件测试", "Python"],
  "date": "2026-12-27",
  "status": "已发布",
  "isExample": false,
  "sections": [
    { "type": "heading", "text": "小标题" },
    { "type": "paragraph", "text": "一段正文" },
    { "type": "list", "ordered": false, "items": ["条目一", "条目二"] },
    { "type": "table", "caption": "表格说明（可省略）", "headers": ["列1", "列2"], "rows": [["a", "b"]] },
    { "type": "callout", "tone": "note", "title": "提示标题（可省略）", "text": "提示内容" },
    { "type": "code", "language": "bash", "code": "保留换行的代码" }
  ]
}
```

- `slug` 必须唯一，只用小写字母、数字和连字符，文章地址是 `post.html?slug=<slug>`。
- `isExample: true` 的条目不会出现在文章列表里，而是收进下方的「写作模板」折叠区，文章页会显示示例说明横幅。
- 正文按纯文本显示，不解析 Markdown。
- 新增正式文章后，把它的地址加进 `sitemap.xml`。

## 添加或更新作品

编辑 `data/projects.json` 的 `projects` 数组。`tier` 为 `featured` 时显示在「代表项目」，为 `coursework` 时显示在「课程练习」。`language` 决定语言筛选归类。介绍只写仓库里能核实的内容。
