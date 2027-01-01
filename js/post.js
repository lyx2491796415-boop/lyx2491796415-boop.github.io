// 文章页：读取 Markdown，渲染目录、代码高亮、复制按钮、上一篇 / 下一篇和评论占位。
(function () {
  const article = document.getElementById("post-article");
  const pager = document.getElementById("post-pager");
  const tocNav = document.getElementById("post-toc");
  const comments = document.getElementById("post-comments");
  const blog = window.LYXBlog;
  const el = blog.el;

  function slugify(text) {
    return String(text || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w\u4e00-\u9fff-]/g, "")
      .slice(0, 80) || "section";
  }

  function parseFrontMatter(raw) {
    if (!raw.startsWith("---")) return { meta: {}, body: raw };
    const end = raw.indexOf("\n---", 3);
    if (end < 0) return { meta: {}, body: raw };
    return { meta: {}, body: raw.slice(end + 4).replace(/^\n/, "") };
  }

  function enhanceMarkdown(html) {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;

    wrap.querySelectorAll("h2, h3").forEach((h) => {
      if (!h.id) h.id = slugify(h.textContent);
    });

    wrap.querySelectorAll("table").forEach((table) => {
      const headers = [...table.querySelectorAll("thead th")].map((th) => th.textContent);
      table.querySelectorAll("tbody tr").forEach((tr) => {
        [...tr.children].forEach((td, i) => td.setAttribute("data-label", headers[i] || ""));
      });
      const box = el("div", { class: "table-wrap", tabindex: "0", role: "region", "aria-label": "表格" });
      table.replaceWith(box);
      box.append(table);
    });

    wrap.querySelectorAll("blockquote").forEach((bq) => {
      const prev = bq.previousSibling;
      let tone = "note";
      if (prev && prev.nodeType === 8 && /callout:(\w+)/.test(prev.textContent || "")) {
        tone = RegExp.$1;
        prev.remove();
      }
      bq.classList.add("callout", "callout-" + tone);
    });

    wrap.querySelectorAll("pre code").forEach((code) => {
      const pre = code.parentElement;
      const lang = ([...code.classList].find((c) => c.startsWith("language-")) || "").replace("language-", "") || "text";
      if (window.hljs) {
        try { window.hljs.highlightElement(code); } catch (e) {}
      }
      const block = el("div", { class: "code-block" });
      const bar = el("div", { class: "code-bar" }, [
        el("span", { class: "code-lang", text: lang }),
        el("button", { class: "code-copy", type: "button", text: "复制" }),
      ]);
      pre.replaceWith(block);
      block.append(bar, pre);
      bar.querySelector(".code-copy").addEventListener("click", async () => {
        const btn = bar.querySelector(".code-copy");
        try {
          await navigator.clipboard.writeText(code.textContent || "");
          btn.textContent = "已复制";
        } catch (e) {
          btn.textContent = "复制失败";
        }
        setTimeout(() => { btn.textContent = "复制"; }, 1600);
      });
    });

    wrap.querySelectorAll("p").forEach((p) => {
      if (p.childNodes.length === 1 && p.firstChild && p.firstChild.nodeName === "EM" && /^\*.*\*$/.test(p.textContent) === false) {
        // captions written as *text* become italic paragraphs; keep as caption style when they sit above a table
      }
      const next = p.nextElementSibling;
      if (next && next.classList.contains("table-wrap") && p.querySelector("em") && p.childNodes.length === 1) {
        p.classList.add("table-caption");
      }
    });

    return wrap;
  }

  function buildToc(container) {
    if (!tocNav) return;
    const heads = [...container.querySelectorAll("h2, h3")];
    if (!heads.length) {
      tocNav.hidden = true;
      return;
    }
    const list = el("ol", { class: "toc-list" });
    heads.forEach((h) => {
      list.append(el("li", { class: h.tagName === "H3" ? "toc-sub" : "" }, [
        el("a", { href: "#" + h.id, text: h.textContent }),
      ]));
    });
    tocNav.replaceChildren(el("p", { class: "toc-title", text: "目录" }), list);
    tocNav.hidden = false;
  }

  function renderPost(post, bodyEl) {
    document.title = post.title + " · LYX";
    const canonicalUrl = "https://lyx2491796415-boop.github.io/post.html?slug=" + encodeURIComponent(post.slug);
    let canon = document.querySelector('link[rel="canonical"]');
    if (!canon) { canon = document.createElement("link"); canon.setAttribute("rel", "canonical"); document.head.append(canon); }
    canon.setAttribute("href", canonicalUrl);
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) { ogUrl = document.createElement("meta"); ogUrl.setAttribute("property", "og:url"); document.head.append(ogUrl); }
    ogUrl.setAttribute("content", canonicalUrl);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", post.title + " · LYX");
    const desc = document.querySelector('meta[name="description"]');
    if (desc && post.summary) desc.setAttribute("content", post.summary);

    const meta = el("div", { class: "post-meta" }, [
      post.category ? el("span", { class: "post-category", text: post.category }) : null,
      post.isExample ? el("span", { class: "badge-example", text: "示例 / 草稿结构" }) : null,
      post.date ? el("time", { datetime: post.date, text: post.date }) : (!post.isExample && post.status ? el("span", { text: post.status }) : null),
      el("span", { class: "post-readtime", text: blog.readingLabel(post) }),
    ]);
    const header = el("header", { class: "post-header" }, [
      meta,
      el("h1", { text: post.title }),
      post.summary ? el("p", { class: "post-lead", text: post.summary }) : null,
      el("ul", { class: "tag-list", "aria-label": "标签" }, (post.tags || []).map((t) =>
        el("li", {}, [el("a", { href: "./tags.html?tag=" + encodeURIComponent(t), text: "#" + t })])
      )),
    ]);
    const banner = post.isExample
      ? el("div", { class: "example-banner", role: "note" }, [
          el("p", {}, [
            el("strong", { text: "示例 / 草稿结构" }),
            " · 本篇为结构示例，后续将更新为真实实测数据。",
          ]),
        ])
      : null;
    const body = el("div", { class: "post-body" }, [...bodyEl.childNodes]);
    article.replaceChildren(header, ...(banner ? [banner] : []), body);
    buildToc(body);
  }

  function pagerLink(post, dir) {
    if (!post) return el("span", { class: "pager-empty", "aria-hidden": "true" });
    return el("a", { class: "pager-link " + dir, href: blog.postHref(post.slug), rel: dir }, [
      el("span", { class: "pager-dir", text: dir === "prev" ? "← 上一篇" : "下一篇 →" }),
      el("span", { class: "pager-title", text: post.title }),
    ]);
  }

  function renderPager(posts, index) {
    if (posts.length < 2) return;
    pager.replaceChildren(pagerLink(posts[index - 1], "prev"), pagerLink(posts[index + 1], "next"));
    pager.hidden = false;
  }

  function renderNotFound(slug) {
    document.title = "没有找到文章 · LYX";
    article.replaceChildren(el("div", { class: "not-found" }, [
      el("h1", { text: "没有找到这篇文章" }),
      el("p", { text: slug ? "没有 slug 为「" + slug + "」的文章，可能已被移动或删除。" : "链接里没有指定文章。" }),
      el("a", { class: "btn", href: "./index.html#posts", text: "返回文章列表" }),
    ]));
    if (tocNav) tocNav.hidden = true;
  }

  function giscusReady(cfg) {
    return cfg && cfg.enabled && cfg.repo && cfg.repoId && cfg.category && cfg.categoryId;
  }

  async function setupComments(post) {
    if (!comments) return;
    comments.hidden = true;
    comments.replaceChildren();
    try {
      const cfg = await blog.loadJSON("./data/giscus.json");
      if (!giscusReady(cfg)) return;
      comments.hidden = false;
      comments.append(el("h2", { class: "comments-title", text: "评论" }));
      const mount = el("div", { class: "giscus" });
      comments.append(mount);
      const s = document.createElement("script");
      s.src = "https://giscus.app/client.js";
      s.async = true;
      s.crossOrigin = "anonymous";
      s.setAttribute("data-repo", cfg.repo);
      s.setAttribute("data-repo-id", cfg.repoId);
      s.setAttribute("data-category", cfg.category);
      s.setAttribute("data-category-id", cfg.categoryId);
      s.setAttribute("data-mapping", cfg.mapping || "specific");
      s.setAttribute("data-term", post.slug);
      s.setAttribute("data-strict", cfg.strict || "0");
      s.setAttribute("data-reactions-enabled", cfg.reactionsEnabled || "1");
      s.setAttribute("data-emit-metadata", cfg.emitMetadata || "0");
      s.setAttribute("data-input-position", cfg.inputPosition || "bottom");
      s.setAttribute("data-theme", document.documentElement.dataset.theme === "dark" ? "dark" : "light");
      s.setAttribute("data-lang", cfg.lang || "zh-CN");
      s.setAttribute("data-loading", cfg.loading || "lazy");
      mount.append(s);
    } catch (err) {
      console.error(err);
    }
  }

  async function init() {
    const slug = new URLSearchParams(location.search).get("slug");
    try {
      const data = await blog.loadJSON("./data/posts.json");
      const posts = Array.isArray(data.posts) ? data.posts : [];
      const index = posts.findIndex((p) => p.slug === slug);
      if (index === -1) return renderNotFound(slug);
      const post = posts[index];
      const res = await fetch("./" + post.file, { cache: "no-cache" });
      if (!res.ok) throw new Error(post.file + " " + res.status);
      const raw = await res.text();
      const { body } = parseFrontMatter(raw);
      const html = window.marked.parse(body);
      const rendered = enhanceMarkdown(html);
      renderPost(post, rendered);
      const group = posts.filter((p) => !!p.isExample === !!post.isExample);
      renderPager(group, group.indexOf(post));
      await setupComments(post);
    } catch (err) {
      console.error(err);
      article.replaceChildren(el("p", { class: "notice", text: "文章加载失败，请稍后刷新。" }));
    }
  }

  init();
})();
