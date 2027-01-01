# LYX · AI 实践

LYX 的个人博客。这是基于开源主题 [Firefly](https://github.com/CuteLeaf/Firefly) 的候选版本，方便和其他主题对比后再决定是否合并。

- 预览地址（合并并改好 Pages 设置后）：https://lyx2491796415-boop.github.io/
- 主题来源：https://github.com/CuteLeaf/Firefly
- 原模板：https://github.com/saicaca/fuwari
- 许可证：继续保留 Firefly / Fuwari 的 MIT 许可证和版权声明，见 `LICENSE`

## 本地预览

需要 Node.js 22 以上，以及 pnpm。

```bash
pnpm install
pnpm dev
```

浏览器打开 http://localhost:4321/

正式构建和预览：

```bash
pnpm build
pnpm preview
```

## 怎么写新文章

1. 复制 `templates/post.md`，放到 `src/content/posts/`，文件名用英文短横线，例如 `src/content/posts/my-new-post.md`。
2. 改文首这些字段：
   - `title`：标题
   - `published`：日期，格式 `YYYY-MM-DD`
   - `description`：摘要
   - `tags`：标签
   - `category`：分类
   - `slug`：网址里的短名，建议和文件名一致
   - `draft`：写成 `true` 时不会公开发布
3. 正文直接写 Markdown。代码块用三个反引号。提示框可以写成：

```md
> [!NOTE]
> 提示内容
```

4. 本地运行 `pnpm dev` 检查效果，确认后再提交。

文章列表、分类、标签、归档、搜索和 RSS 都会自动更新，不用再手写索引。

## 怎么开评论

评论默认关闭，页面不会加载 giscus，也不会请求外部评论服务。

开启步骤：

1. 打开本仓库的 GitHub Discussions。
2. 安装 [Giscus GitHub App](https://github.com/apps/giscus)。
3. 打开 https://giscus.app/zh-CN ，仓库填 `lyx2491796415-boop/lyx2491796415-boop.github.io`，选好 Discussions 分类。
4. 编辑 `src/config/commentConfig.ts`：
   - 把 `type` 从 `"none"` 改成 `"giscus"`
   - 把页面给出的 `repoId`、`category`、`categoryId` 填进 `giscus` 那一段
   - `repo` 已经写成 `lyx2491796415-boop/lyx2491796415-boop.github.io`
5. 提交并重新构建发布。

## 合并后怎么上线

这个候选分支**不会**自动改 GitHub Pages 设置。合并到 `main` 之后，需要仓库主人自己做一步：

1. 打开仓库 Settings → Pages
2. Source 选 **GitHub Actions**
3. 等 `.github/workflows/deploy.yml` 跑完

工作流会在推送到 `main` 后构建站点，并发布到根路径 `/`，对应 https://lyx2491796415-boop.github.io/ 。

在改成 GitHub Actions 之前，线上仍会继续显示现在的旧站，这是正常的。

## 常用配置

- 站点标题、默认深色、导航：`src/config/siteConfig.ts`
- 头像、签名、GitHub / X：`src/config/profileConfig.ts`
- 首页壁纸和首屏文字：`src/config/backgroundWallpaper.ts`
- 评论：`src/config/commentConfig.ts`
- 项目：`src/content/projects/`
- 关于页：`src/content/spec/about.md`

社交链接目前只放了 GitHub 和 X。没有加统计代码，也没有广告。
