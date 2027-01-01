# LYX · AI 实践

这是 LYX 的个人博客候选版本，用 [Hexo](https://hexo.io/) 和开源主题 [Butterfly](https://github.com/jerryc127/hexo-theme-butterfly) 5.7.3 搭建。

- 站点标题：LYX · AI 实践
- 计划上线地址：https://lyx2491796415-boop.github.io/
- 主题许可证：Apache License 2.0，原文在 `themes/butterfly/LICENSE`
- 主题作者：Jerry，文档见 https://butterfly.js.org/

首页顶图使用 NASA / JPL-Caltech / GALEX 的仙女座星系图（PIA15416，公有领域），可商用。页脚保留了来源说明。

## 本地预览

需要 Node.js 18 或更高版本。

```bash
npm install
npx hexo server
```

浏览器打开 http://localhost:4000/ 。

生成静态文件：

```bash
npx hexo clean
npx hexo generate
```

生成结果在 `public/`。

## 怎么写新文章

1. 在仓库根目录运行：

```bash
npx hexo new post "文章标题"
```

2. 打开 `source/_posts/` 里新生成的 Markdown，改标题、日期、分类、标签和摘要。
3. 正文用 Markdown。小标题用 `##`，这样文章页右侧会出现目录。代码块用三个反引号，并写上语言，例如 `bash`。
4. 提示框可以这样写：

```md
{% note info %}
**提示标题**
提示内容。
{% endnote %}
```

5. 本地用 `npx hexo server` 看效果，确认后再提交。

文件名会变成文章地址的一部分，例如 `source/_posts/my-new-post.md` 对应 `/posts/my-new-post/`。

## 启用评论

评论用主题自带的 Giscus，默认关闭。现在 `_config.butterfly.yml` 里已经填了仓库名和仓库 ID，但 `comments.use` 是空的，所以文章页不会加载评论，也不会请求 Giscus。

要打开评论：

1. 打开本仓库的 GitHub Discussions。
2. 安装 [Giscus GitHub App](https://github.com/apps/giscus)。
3. 打开 https://giscus.app/zh-CN ，仓库填 `lyx2491796415-boop/lyx2491796415-boop.github.io`，选一个 Discussions 分类。
4. 把页面给出的 `data-category-id` 填进 `_config.butterfly.yml` 的 `giscus.category_id`。如果页面给出的 `data-repo-id` 和现在写的不一样，以页面为准。
5. 把 `comments.use` 改成 `Giscus`。
6. 提交到 `main`，等 GitHub Actions 重新发布。

## 合并后怎么上线

这个分支不会改 GitHub Pages 设置。合并到 `main` 之后，需要你自己把 Pages 来源改成 GitHub Actions：

1. 打开仓库 Settings → Pages。
2. Build and deployment 的 Source 选 **GitHub Actions**。
3. 等 Actions 里的「构建并发布博客」跑完。
4. 打开 https://lyx2491796415-boop.github.io/ 检查首页。

在改成 GitHub Actions 之前，旧的静态站发布方式可能还会继续用 `main` 上的文件，新博客不会按 Hexo 构建结果上线。

## 目录说明

```
source/_posts/          已发布文章
source/about/           关于页
source/projects/        项目页
source/_data/           从旧站迁过来的资料 JSON
source/img/             头像、顶图、封面
_config.yml             站点配置
_config.butterfly.yml   主题配置
themes/butterfly/       Butterfly 主题源码和许可证
.github/workflows/      合并到 main 后构建并发布
```
