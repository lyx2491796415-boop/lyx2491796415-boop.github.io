# LYX · 个人网站（AI 实践与作品集）

纯静态站点：HTML + CSS + 原生 JavaScript，没有构建步骤。所有资源都用相对路径（`./css/...`、`./data/...`、`./post.html?slug=...`），放在域名根目录或 GitHub Pages 的子路径（`/<仓库名>/`）下都能正常打开。

> 当前状态：本地第一版草稿。尚未创建 GitHub 仓库，也没有推送或发布。

## 目录结构

```
personal-site/
├── index.html          首页：介绍、GitHub 作品集、AI 实测 / 笔记、社交链接
├── post.html           文章阅读页，按 ?slug= 从 data/posts.json 读取文章
├── css/style.css       全部样式（默认浅色，可切换深色）
├── js/main.js          首页渲染与筛选
├── js/post.js          文章页渲染与上一篇 / 下一篇
├── data/profile.json   站主信息、关注方向、社交链接
├── data/projects.json  GitHub 作品集
├── data/posts.json     AI 实测文章 / 笔记
├── assets/favicon.svg  站点图标
├── preview/            预览截图（不参与页面运行）
└── raw/                搭建时从 GitHub 公开 API 拉取的原始仓库信息与 README（备查）
```

## 本地预览

```bash
cd /workspace/personal-site
python3 -m http.server 8765
# 浏览器打开 http://localhost:8765/
```

直接双击用 `file://` 打开时，浏览器会拦截读取 JSON 的请求，页面无法加载列表，请通过本地服务器访问。

## 给 @站点发布：追加文章

只需要编辑 `data/posts.json`，在 `posts` 数组**最前面**插入一个新对象（首页按数组顺序显示，越靠前越新）。

```json
{
  "slug": "my-new-post",
  "title": "文章标题",
  "summary": "一两句话摘要，显示在卡片和文章开头",
  "category": "工具实测",
  "tags": ["AI 工具", "Agent"],
  "date": "2026-12-26",
  "status": "已发布",
  "isExample": false,
  "sections": [
    { "type": "heading", "text": "小标题" },
    { "type": "paragraph", "text": "一段正文" },
    { "type": "list", "ordered": false, "items": ["条目一", "条目二"] },
    { "type": "table", "caption": "表格说明（可省略）", "headers": ["列1", "列2"], "rows": [["a", "b"]] },
    { "type": "callout", "tone": "note", "title": "提示标题（可省略）", "text": "提示内容" },
    { "type": "code", "language": "text", "code": "保留换行的代码或配置" }
  ]
}
```

规则：

- `slug` 必须唯一，只用小写字母、数字和连字符。文章地址是 `./post.html?slug=<slug>`。
- `date` 用 `YYYY-MM-DD`；没有日期时写 `null`，卡片会显示「未发布」或 `status`。
- `isExample: true` 会在卡片和文章页显示「示例 / 草稿结构」标记，文章页还会显示说明横幅。把示例条目替换成真实文章时，改成 `false` 或删掉这个字段。
- `callout.tone` 可选 `note`、`example`、`warning`。
- 正文按纯文本渲染（不会解析 HTML 或 Markdown），换行请拆成多个 paragraph。
- 现有两篇示例：`open-source-i2v-vram-guide`（开源图生视频模型按显存选型笔记）、`ai-agent-workflow-test-template`（AI 工具与 Agent 工作流实测记录模板）。

更新作品集时编辑 `data/projects.json`。`summary` 只根据仓库 README 或源码据实填写；`updatedAt` 取 GitHub API 的 `pushed_at`，按北京时间（UTC+8）换算成日期。不要填写星标数等未经核实的数据。

## 给 @网站管家：检查要点

- 页面：`index.html`、`post.html?slug=open-source-i2v-vram-guide`、`post.html?slug=ai-agent-workflow-test-template`。
- 三个 JSON 必须是合法 JSON；`posts[].slug` 不重复。
- 所有站内路径保持相对路径，不要改成以 `/` 开头的绝对路径，否则在 GitHub Pages 子路径下会 404。
- 基础可访问性：`lang="zh-CN"`、跳到主要内容的 skip link、筛选按钮带 `aria-pressed`、可见的键盘焦点样式、外链带 `rel="noopener noreferrer"`。
- SEO 基础：`<title>`、`meta description`、Open Graph 标签。站点正式地址确定后，可补 `og:url` 和 `og:image`。
- 内容真实性：站内不应出现虚构的邮箱、星标、经历或奖项。
- 390px 宽度下不应出现横向滚动。
