# LYX · AI 实践

LYX 的个人博客。这一版用 [Hexo](https://hexo.io/) 和开源主题 [Redefine](https://github.com/EvanNotFound/hexo-theme-redefine) 搭起来，作为候选版本，方便和其他主题对比。

- 线上地址（合并并改好 Pages 来源之后）：https://lyx2491796415-boop.github.io/
- 仓库：https://github.com/lyx2491796415-boop/lyx2491796415-boop.github.io
- 主题：hexo-theme-redefine 2.9.0，许可证 GPL-3.0，作者 EvanNotFound
- 主题许可证副本：`third_party/hexo-theme-redefine-LICENSE`

## 本地预览

需要 Node.js 20 或更新版本。

```bash
npm install
npx hexo server
```

浏览器打开 http://localhost:4000/ 。

只生成静态文件：

```bash
npx hexo generate
```

生成结果在 `public/`。

## 怎么写新文章

在仓库根目录执行：

```bash
npx hexo new "文章标题"
```

会在 `source/_posts/` 里生成一篇 Markdown。打开后改这些字段：

```yaml
---
title: 文章标题
date: 2027-01-01
categories:
  - 项目复盘
tags:
  - 软件测试
  - Python
description: 一两句话摘要，会出现在列表、搜索和 RSS 里。
---
```

正文直接写 Markdown。小标题用 `##`，代码块用三个反引号。保存后再运行 `npx hexo server` 就能看到。

文章文件名会变成网址的一部分。比如 `source/_posts/my-new-post.md` 发布后地址是 `/posts/my-new-post/`。

## 怎么开评论

评论默认关闭。主题已经按 giscus 留好配置，但仓库还没打开 Discussions，所以现在不会加载评论框。

要打开评论：

1. 打开仓库 Settings，勾选 Discussions。
2. 安装 [giscus GitHub App](https://github.com/apps/giscus)，并允许它访问这个仓库。
3. 打开 [giscus.app](https://giscus.app/zh-CN)，仓库填 `lyx2491796415-boop/lyx2491796415-boop.github.io`，选一个 Discussion 分类（建议 Announcements）。
4. 把页面给出的 `category` 和 `category_id` 填进 `_config.redefine.yml` 的 `comment.config.giscus`。`repo` 和 `repo_id` 已经填好：`lyx2491796415-boop/lyx2491796415-boop.github.io`、`R_kgDOWisfPQ`。
5. 把 `comment.enable` 改成 `true`，确认 `comment.system` 是 `giscus`。
6. 重新构建并发布。

## 合并后怎么上线

这个候选分支不会自动改线上网站。合并到 `main` 之后：

1. 打开仓库 Settings → Pages。
2. Build and deployment 的 Source 选 **GitHub Actions**。
3. 等 Actions 里的 “Deploy GitHub Pages” 跑完。
4. 打开 https://lyx2491796415-boop.github.io/ 检查首页、文章、搜索和归档。

站点根路径是 `/`，对应 `https://lyx2491796415-boop.github.io/`。

## 图片来源

首页星空图、头像和站点图标是为本站生成的原创图，可以商用。首屏图是深色星空加青色网格，没有使用主题自带的演示壁纸。

## 主题署名

本站界面来自开源主题 Redefine：

- 项目：https://github.com/EvanNotFound/hexo-theme-redefine
- 作者：EvanNotFound
- 许可证：GNU GPL-3.0

主题文件通过 npm 安装，没有改主题源码。站点配置写在 `_config.redefine.yml`。
