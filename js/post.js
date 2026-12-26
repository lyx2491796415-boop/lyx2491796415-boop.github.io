// 主题切换：默认浅色，用户选择保存在 localStorage。
(function () {
  const root = document.documentElement;
  const btn = document.querySelector(".theme-toggle");
  if (!btn) return;
  const sync = () => {
    const dark = root.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "切换到浅色模式" : "切换到深色模式");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#111416" : "#f7f6f2");
  };
  btn.addEventListener("click", () => {
    const dark = root.dataset.theme === "dark";
    // 切换期间关闭所有过渡，避免背景和文字颜色不同步造成的闪烁
    root.classList.add("theme-switching");
    if (dark) delete root.dataset.theme;
    else root.dataset.theme = "dark";
    try { localStorage.setItem("lyx-theme", dark ? "light" : "dark"); } catch (e) {}
    sync();
    // 强制重排，让新主题在无过渡状态下立即生效，再恢复过渡
    void root.offsetHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
  });
  sync();
})();

// 文章页：根据 ?slug= 从 data/posts.json 读取并渲染文章。
(function () {
  const article = document.getElementById("post-article");
  const pager = document.getElementById("post-pager");

  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v);
    }
    for (const c of [].concat(children)) if (c !== null && c !== undefined) node.append(c);
    return node;
  };

  function renderSection(s) {
    switch (s.type) {
      case "heading":
        return el(s.level === 3 ? "h3" : "h2", { text: s.text });
      case "paragraph":
        return el("p", { text: s.text });
      case "list": {
        const list = el(s.ordered ? "ol" : "ul");
        (s.items || []).forEach((item) => list.append(el("li", { text: item })));
        return list;
      }
      case "table": {
        const table = el("table");
        if (s.caption) table.append(el("caption", { text: s.caption }));
        if (Array.isArray(s.headers)) {
          const tr = el("tr");
          s.headers.forEach((h) => tr.append(el("th", { scope: "col", text: h })));
          table.append(el("thead", {}, [tr]));
        }
        const tbody = el("tbody");
        (s.rows || []).forEach((row) => {
          const tr = el("tr");
          row.forEach((cell, i) => tr.append(el("td", { text: cell, "data-label": Array.isArray(s.headers) ? s.headers[i] : null })));
          tbody.append(tr);
        });
        table.append(tbody);
        return el("div", { class: "table-wrap", tabindex: "0", role: "region", "aria-label": s.caption || "表格" }, [table]);
      }
      case "callout": {
        const tone = ["note", "example", "warning"].includes(s.tone) ? s.tone : "note";
        return el("aside", { class: "callout callout-" + tone }, [
          s.title ? el("strong", { class: "callout-title", text: s.title }) : null,
          el("p", { text: s.text }),
        ]);
      }
      case "code":
        return el("div", { class: "code-block" }, [
          s.language ? el("span", { class: "code-lang", text: s.language }) : null,
          el("pre", {}, [el("code", { text: s.code })]),
        ]);
      default:
        return null;
    }
  }

  function renderPost(post) {
    document.title = post.title + " · LYX";
    // 规范链接与 og:url 指向正式站点地址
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
    ]);
    const header = el("header", { class: "post-header" }, [
      meta,
      el("h1", { text: post.title }),
      post.summary ? el("p", { class: "post-lead", text: post.summary }) : null,
      el("ul", { class: "tag-list", "aria-label": "标签" }, (post.tags || []).map((t) => el("li", { text: "#" + t }))),
    ]);

    const banner = post.isExample
      ? el("div", { class: "example-banner", role: "note" }, [
          el("p", {}, [
            el("strong", { text: "示例 / 草稿结构" }),
            " · 本篇为结构示例，后续将更新为真实实测数据。",
          ]),
        ])
      : null;

    const body = el("div", { class: "post-body" }, (post.sections || []).map(renderSection));
    article.replaceChildren(header, ...(banner ? [banner] : []), body);
  }

  function pagerLink(post, dir) {
    if (!post) return el("span", { class: "pager-empty", "aria-hidden": "true" });
    return el("a", { class: "pager-link " + dir, href: "./post.html?slug=" + encodeURIComponent(post.slug), rel: dir }, [
      el("span", { class: "pager-dir", text: dir === "prev" ? "← 上一篇" : "下一篇 →" }),
      el("span", { class: "pager-title", text: post.title }),
    ]);
  }

  function renderPager(posts, index) {
    if (posts.length < 2) return;
    // 列表按新到旧排列：上一篇 = 更新的一篇，下一篇 = 更早的一篇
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
  }

  async function init() {
    const slug = new URLSearchParams(location.search).get("slug");
    try {
      const res = await fetch("./data/posts.json", { cache: "no-cache" });
      if (!res.ok) throw new Error("posts.json " + res.status);
      const data = await res.json();
      const posts = Array.isArray(data.posts) ? data.posts : [];
      const index = posts.findIndex((p) => p.slug === slug);
      if (index === -1) return renderNotFound(slug);
      renderPost(posts[index]);
      // 上一篇 / 下一篇只在同类条目之间切换：正式文章之间，或写作模板之间
      const group = posts.filter((p) => !!p.isExample === !!posts[index].isExample);
      renderPager(group, group.indexOf(posts[index]));
    } catch (err) {
      console.error(err);
      article.replaceChildren(el("p", { class: "notice", text: "文章加载失败，请稍后刷新。" }));
    }
  }

  init();
})();
