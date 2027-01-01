# LYX · AI 实践

LYX 的个人博客。站点标题是「LYX · AI 实践」，首页介绍是「我是 LYX，写代码、跑测试，也折腾 AI 工具和物联网。」

- 线上地址：https://lyx2491796415-boop.github.io/
- 仓库：https://github.com/lyx2491796415-boop/lyx2491796415-boop.github.io
- 主题：[Fuwari](https://github.com/saicaca/fuwari)（MIT，原作者 saicaca）。许可证见根目录 `LICENSE`，主题说明见 `docs/FUWARI.md`。

这是基于 Astro 的静态博客。改完内容后需要构建，不能再像以前那样直接丢 HTML 到 GitHub Pages。

## 本地预览

需要 Node.js 20+ 和 pnpm 9+。

```bash
pnpm install
pnpm dev
```

浏览器打开 http://localhost:4321/ 。开发模式下搜索是假结果，要测搜索请先构建再预览：

```bash
pnpm build
pnpm preview
```

## 怎么写新文章

1. 在仓库根目录运行：

```bash
pnpm new-post my-new-post
```

会生成 `src/content/posts/my-new-post.md`。也可以复制 `docs/post-template.md`，改名为 `src/content/posts/<slug>.md`。

2. 填写文首信息：

```yaml
---
title: 文章标题
published: 2027-01-01
description: 一两句话摘要
tags: [软件测试, Python]
category: 项目复盘
draft: false
lang: zh_CN
---
```

3. 正文用 Markdown。小标题用 `##`，代码块用三个反引号。提示框可以写成：

```md
:::note[提示标题]
提示内容。
:::
```

4. 还没写完就先把 `draft` 设为 `true`，正式发布再改回 `false`。
5. 提交后，合并到 `main` 会由 GitHub Actions 自动构建发布。

文章地址是 `/posts/<slug>/`。

## 改站点信息和作品

- 标题、介绍、主题色、横幅、社交链接：`src/config.ts`
- 关于页：`src/content/spec/about.md`
- 作品列表：`src/data/projects.json`

社交链接目前只放 GitHub 和 X。

## 启用评论

评论用 [Giscus](https://giscus.app/zh-CN)，默认关闭。没打开时，文章页不会出现评论区，也不会请求外部评论服务。

1. 打开本仓库的 GitHub Discussions。
2. 安装 [Giscus GitHub App](https://github.com/apps/giscus)。
3. 打开 https://giscus.app/zh-CN ，仓库填 `lyx2491796415-boop/lyx2491796415-boop.github.io`，选好 Discussions 分类。
4. 把页面给出的 `data-repo-id`、`data-category`、`data-category-id` 填进 `src/config.ts` 的 `commentConfig.giscus`。`repo` 已经写好了。
5. 把 `commentConfig.enable` 改成 `true`。
6. 提交并重新发布。文章页底部会出现评论区。

## 合并后怎么上线

这个候选版本还没合并。合并到 `main` 之后：

1. 打开仓库 Settings → Pages。
2. Source 选 **GitHub Actions**（不要再用原来的 Deploy from a branch）。
3. 等 Actions 里的 “Deploy to GitHub Pages” 跑完。
4. 打开 https://lyx2491796415-boop.github.io/ 检查首页、文章、搜索。

工作流文件是 `.github/workflows/deploy.yml`。站点根路径是 `/`，对应配置在 `astro.config.mjs`。

## 横幅来源

首页横幅使用 NASA / ESA / STScI 的哈勃超深空照片（2014），来自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:NASA-HS201427a-HubbleUltraDeepField2014-20140603.jpg)。NASA 图像一般可自由使用，页面上也标了出处。
