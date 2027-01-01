# LYX · AI 实践

这是 LYX 个人博客的 **Devosfera 主题候选版**。站点基于开源主题 [Astro Devosfera](https://github.com/0xdres/astro-devosfera)（MIT，源自 AstroPaper）搭建，保留了原来的终端风格、网格背景和光效。

- 预览地址（合并并改好 Pages 来源之后）：https://lyx2491796415-boop.github.io/
- 仓库：https://github.com/lyx2491796415-boop/lyx2491796415-boop.github.io
- 主题来源：https://github.com/0xdres/astro-devosfera
- 许可证：见根目录 `LICENSE`

## 本地预览

需要 Node.js 22+ 和 pnpm。

```bash
pnpm install
pnpm run build
pnpm run preview
```

开发时可以用 `pnpm run dev`。全文搜索依赖 Pagefind，要先 `pnpm run build` 才会生成索引。

## 怎么写新文章

1. 复制 `src/data/blog/_template.md`，放到 `src/data/blog/en/`，文件名用小写英文和连字符，例如 `my-new-post.md`。
2. 填写文首信息：
   - `title`：标题
   - `description`：摘要
   - `pubDatetime`：发布时间，例如 `2027-01-01T08:00:00+08:00`
   - `category`：分类
   - `tags`：标签列表
   - `featured`：要不要出现在首页精选
   - `draft`：`true` 时不会出现在正式站点
3. 正文用 Markdown。二级、三级标题会自动生成目录。代码块用三个反引号，并写上语言名。
4. 提交后，合并到 `main` 会自动构建发布。

文章地址是 `/posts/<文件名>/`。

## 启用评论

评论用 [Giscus](https://giscus.app/zh-CN)，默认关闭。关闭时文章页不会加载评论，也不会请求外部服务。

1. 打开本仓库的 GitHub Discussions。
2. 安装 [Giscus GitHub App](https://github.com/apps/giscus)。
3. 打开 https://giscus.app/zh-CN ，仓库填 `lyx2491796415-boop/lyx2491796415-boop.github.io`，选好 Discussions 分类。
4. 把页面给出的 `data-repo`、`data-repo-id`、`data-category`、`data-category-id` 填进 `src/data/giscus.json`，并把 `enabled` 改成 `true`。
5. 提交后重新发布。

## 合并后怎么上线

这个候选版不会改 GitHub Pages 设置。合并到 `main` 之后，需要你自己把 Pages 来源改成 **GitHub Actions**：

1. 打开仓库 Settings → Pages。
2. Source 选 **GitHub Actions**。
3. 等 Actions 里的 “Deploy to GitHub Pages” 跑完。

工作流文件是 `.github/workflows/deploy.yml`。站点是用户主页，路径是根路径 `/`。

## 目录说明

```
src/data/blog/en/     Markdown 文章
src/data/blog/_template.md  写作模板
src/pages/            页面：首页、文章、分类、标签、归档、作品、关于
src/config.ts         站点标题、简介、功能开关
src/data/giscus.json  评论配置，默认关闭
data/profile.json     从旧站迁过来的站主信息
data/projects.json    作品集
```
