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

// 首页：从 data/*.json 渲染站主信息、作品集和文章列表。所有路径都是相对路径。
(function () {
  const LANG_ORDER = ["Vue", "Python", "HTML"];

  const el = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "dataset") Object.assign(node.dataset, v);
      else node.setAttribute(k, v);
    }
    for (const c of [].concat(children)) if (c) node.append(c);
    return node;
  };

  async function loadJSON(path) {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(path + " 加载失败：" + res.status);
    return res.json();
  }

  function showError(container, message) {
    container.replaceChildren(el("p", { class: "notice", text: message }));
  }

  // 生成筛选按钮。items 为 [{ value, label, count }]
  function buildFilters(container, items, onChange) {
    container.replaceChildren();
    items.forEach((item, i) => {
      const btn = el("button", {
        type: "button",
        class: "filter-tab",
        "aria-pressed": String(i === 0),
        dataset: { value: item.value },
      }, [item.label, el("span", { class: "filter-count", text: String(item.count), "aria-hidden": "true" })]);
      btn.addEventListener("click", () => {
        container.querySelectorAll(".filter-tab").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        onChange(item.value);
      });
      container.append(btn);
    });
  }

  function renderProfile(profile) {
    if (!profile) return;
    if (profile.siteTitle) document.title = profile.siteTitle;
    const headline = document.querySelector('[data-profile="headline"]');
    if (headline && profile.headline) headline.textContent = profile.headline;
    const intro = document.querySelector('[data-profile="intro"]');
    if (intro && profile.intro) intro.textContent = profile.intro;
    const focus = document.querySelector('[data-profile="focus"]');
    if (focus && Array.isArray(profile.focus)) {
      focus.replaceChildren(...profile.focus.map((f) => el("li", { text: f })));
    }
  }

  function projectCard(p) {
    const lang = p.language || "";
    const badge = el("span", { class: "lang-badge lang-" + lang.toLowerCase() }, [
      el("span", { class: "lang-dot", "aria-hidden": "true" }),
      lang,
    ]);
    const tags = el("ul", { class: "tag-list", "aria-label": "技术栈" }, (p.stack || []).map((t) => el("li", { text: t })));
    const foot = el("div", { class: "project-foot" }, [
      el("span", { class: "project-date" }, ["最近推送 ", el("time", { datetime: p.updatedAt, text: p.updatedAt || "—" })]),
      el("span", { class: "project-link", "aria-hidden": "true" }, ["GitHub ", el("span", { text: "↗" })]),
    ]);
    return el("article", { class: "project-card", dataset: { language: lang } }, [
      el("div", { class: "project-top" }, [el("span", { class: "repo-name", text: p.name }), badge]),
      el("h3", {}, [el("a", {
        class: "project-title-link",
        href: p.url,
        target: "_blank",
        rel: "noopener noreferrer",
      }, [p.title || p.name, el("span", { class: "sr-only", text: "（在 GitHub 新窗口打开）" })])]),
      el("p", { class: "project-summary", text: p.summary }),
      tags,
      foot,
    ]);
  }

  function renderProjects(data) {
    const grid = document.getElementById("project-grid");
    const filters = document.getElementById("project-filters");
    const status = document.getElementById("project-filter-status");
    const list = Array.isArray(data.projects) ? data.projects : [];
    const count = document.querySelector('[data-count="projects"]');
    if (count) count.textContent = String(list.length);

    const langs = [...new Set(list.map((p) => p.language).filter(Boolean))].sort((a, b) => {
      const ia = LANG_ORDER.indexOf(a), ib = LANG_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
    const items = [{ value: "all", label: "全部", count: list.length }].concat(
      langs.map((l) => ({ value: l, label: l, count: list.filter((p) => p.language === l).length }))
    );

    const TIERS = [
      { key: "featured", title: "代表项目", desc: "相对完整的个人实践项目" },
      { key: "coursework", title: "课程练习", desc: "课程作业与前端组件练习" },
    ];
    const tierOf = (p) => (p.tier === "coursework" ? "coursework" : "featured");

    const draw = (value) => {
      const shown = value === "all" ? list : list.filter((p) => p.language === value);
      const blocks = [];
      for (const tier of TIERS) {
        const items = shown.filter((p) => tierOf(p) === tier.key);
        if (!items.length) continue; // 当前筛选下没有作品的分层，连同标题一起隐藏
        const gridEl = el("div", { class: "project-grid" + (tier.key === "coursework" ? " project-grid-compact" : "") },
          items.map((p) => {
            const card = projectCard(p);
            if (tier.key === "coursework") card.classList.add("project-card-compact");
            return card;
          }));
        blocks.push(el("div", { class: "project-tier project-tier-" + tier.key, dataset: { tier: tier.key } }, [
          el("div", { class: "tier-head" }, [
            el("h3", { class: "tier-title", text: tier.title }),
            el("span", { class: "tier-count", text: items.length + " 个" }),
            el("span", { class: "tier-desc", text: tier.desc }),
          ]),
          gridEl,
        ]));
      }
      grid.replaceChildren(...(blocks.length ? blocks : [el("p", { class: "empty", text: "这个分类下暂时没有作品。" })]));
      if (status) status.textContent = "当前显示 " + shown.length + " 个作品";
    };
    buildFilters(filters, items, draw);
    draw("all");
  }

  function postCard(post) {
    const href = "./post.html?slug=" + encodeURIComponent(post.slug);
    const meta = el("div", { class: "post-meta" }, [
      post.category ? el("span", { class: "post-category", text: post.category }) : null,
      post.isExample ? el("span", { class: "badge-example", text: "示例 / 草稿结构" }) : null,
      post.date ? el("time", { datetime: post.date, text: post.date }) : (!post.isExample && post.status ? el("span", { text: post.status }) : null),
    ]);
    const tags = el("ul", { class: "tag-list", "aria-label": "标签" }, (post.tags || []).map((t) => el("li", { text: "#" + t })));
    return el("article", { class: "post-card" }, [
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
    const href = "./post.html?slug=" + encodeURIComponent(post.slug);
    return el("a", { class: "template-item", href }, [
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

  function renderPosts(data) {
    const listEl = document.getElementById("post-list");
    const filters = document.getElementById("post-filters");
    const fold = document.getElementById("post-templates");
    const templateList = document.getElementById("template-list");
    const all = Array.isArray(data.posts) ? data.posts : [];
    const list = all.filter((p) => !p.isExample);
    const templates = all.filter((p) => p.isExample);

    const summary = document.querySelector('[data-count="posts-summary"]');
    if (summary) summary.textContent = list.length + " 篇项目复盘 · " + templates.length + " 份写作模板";

    const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
    const items = [{ value: "all", label: "全部", count: list.length }].concat(
      cats.map((c) => ({ value: c, label: c, count: list.filter((p) => p.category === c).length }))
    );
    const draw = (value) => {
      const shown = value === "all" ? list : list.filter((p) => p.category === value);
      listEl.replaceChildren(...(shown.length ? shown.map(postCard) : [el("p", { class: "empty", text: "这个分类下暂时没有文章。" })]));
    };
    if (cats.length > 1) buildFilters(filters, items, draw);
    draw("all");

    if (fold && templateList) {
      templateList.replaceChildren(...templates.map(templateItem));
      const c = document.getElementById("template-count");
      if (c) c.textContent = templates.length + " 份";
      fold.hidden = templates.length === 0;
      fold.open = false;
    }
  }

  async function init() {
    const [profile, projects, posts] = await Promise.allSettled([
      loadJSON("./data/profile.json"),
      loadJSON("./data/projects.json"),
      loadJSON("./data/posts.json"),
    ]);
    if (profile.status === "fulfilled") renderProfile(profile.value);
    if (projects.status === "fulfilled") renderProjects(projects.value);
    else {
      console.error(projects.reason);
      showError(document.getElementById("project-grid"), "作品集加载失败，请稍后刷新，或直接访问 GitHub 主页。");
    }
    if (posts.status === "fulfilled") renderPosts(posts.value);
    else {
      console.error(posts.reason);
      showError(document.getElementById("post-list"), "文章列表加载失败，请稍后刷新。");
    }
  }

  init();
})();
