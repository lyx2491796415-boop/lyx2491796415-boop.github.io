// 博客共用：读取文章索引、渲染卡片、日期与阅读时间。
(function (global) {
  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "dataset") Object.assign(node.dataset, v);
      else node.setAttribute(k, v);
    }
    for (const c of [].concat(children)) if (c !== null && c !== undefined) node.append(c);
    return node;
  };

  async function loadJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " 加载失败：" + res.status);
    return res.json();
  }

  function postHref(slug) {
    return "./post.html?slug=" + encodeURIComponent(slug);
  }

  function published(posts) {
    return (posts || []).filter((p) => !p.isExample);
  }

  function examples(posts) {
    return (posts || []).filter((p) => p.isExample);
  }

  function readingLabel(post) {
    const n = post.readingMinutes || 1;
    return "约 " + n + " 分钟";
  }

  function postCard(post) {
    const href = postHref(post.slug);
    const meta = el("div", { class: "post-meta" }, [
      post.category ? el("span", { class: "post-category", text: post.category }) : null,
      post.isExample ? el("span", { class: "badge-example", text: "示例 / 草稿结构" }) : null,
      post.date ? el("time", { datetime: post.date, text: post.date }) : (!post.isExample && post.status ? el("span", { text: post.status }) : null),
      el("span", { class: "post-readtime", text: readingLabel(post) }),
    ]);
    const tags = el("ul", { class: "tag-list", "aria-label": "标签" }, (post.tags || []).map((t) =>
      el("li", {}, [el("a", { href: "./tags.html?tag=" + encodeURIComponent(t), text: "#" + t })])
    ));
    return el("article", { class: "post-card hud-card" }, [
      el("div", { class: "post-card-body" }, [
        meta,
        el("h3", {}, [el("a", { href, text: post.title })]),
        el("p", { class: "post-summary", text: post.summary }),
        tags,
      ]),
      el("span", { class: "post-read", "aria-hidden": "true" }, ["阅读全文 ", el("span", { text: "→" })]),
    ]);
  }

  function templateItem(post) {
    return el("a", { class: "template-item", href: postHref(post.slug) }, [
      el("span", { class: "template-item-body" }, [
        el("span", { class: "post-meta" }, [
          post.category ? el("span", { class: "post-category", text: post.category }) : null,
          el("span", { class: "badge-example", text: "示例 / 草稿结构" }),
        ]),
        el("span", { class: "template-item-title", text: post.title }),
        el("span", { class: "template-item-summary", text: post.summary }),
      ]),
      el("span", { class: "template-item-arrow", "aria-hidden": "true", text: "→" }),
    ]);
  }

  function tagCounts(posts) {
    const map = new Map();
    for (const post of posts) {
      for (const tag of post.tags || []) map.set(tag, (map.get(tag) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"));
  }

  global.LYXBlog = {
    el,
    loadJSON,
    postHref,
    published,
    examples,
    readingLabel,
    postCard,
    templateItem,
    tagCounts,
  };
})(window);
