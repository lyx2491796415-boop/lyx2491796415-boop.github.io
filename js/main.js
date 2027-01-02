// 首页：站主信息、文章列表、作品集。主题由 js/theme.js 处理。
(function () {
  const LANG_ORDER = ["Vue", "Python", "HTML"];
  const blog = window.LYXBlog;
  const el = blog.el;

  async function loadJSON(path) {
    return blog.loadJSON(path);
  }

  function showError(container, message) {
    container.replaceChildren(el("p", { class: "notice", text: message }));
  }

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
    const name = document.querySelector('[data-profile="name"]');
    if (name && profile.name) name.textContent = profile.name;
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
    return el("article", { class: "project-card hud-card", dataset: { language: lang } }, [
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
        if (!items.length) continue;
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

  function renderPosts(data) {
    const listEl = document.getElementById("post-list");
    const filters = document.getElementById("post-filters");
    const fold = document.getElementById("post-templates");
    const templateList = document.getElementById("template-list");
    const all = Array.isArray(data.posts) ? data.posts : [];
    const list = blog.published(all);
    const templates = blog.examples(all);

    const summary = document.querySelector('[data-count="posts-summary"]');
    if (summary) summary.textContent = list.length + " 篇项目复盘 · " + templates.length + " 份写作模板";

    const cats = [...new Set(list.map((p) => p.category).filter(Boolean))];
    const items = [{ value: "all", label: "全部", count: list.length }].concat(
      cats.map((c) => ({ value: c, label: c, count: list.filter((p) => p.category === c).length }))
    );
    const draw = (value) => {
      const shown = value === "all" ? list : list.filter((p) => p.category === value);
      const cards = shown.map((post, index) => {
        const card = blog.postCard(post);
        if (index === 0) card.classList.add("post-card-lead");
        return card;
      });
      listEl.replaceChildren(...(cards.length ? cards : [el("p", { class: "empty", text: "这个分类下暂时没有文章。" })]));
    };
    if (cats.length > 1) buildFilters(filters, items, draw);
    draw("all");

    if (fold && templateList) {
      templateList.replaceChildren(...templates.map(blog.templateItem));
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
    const tally = document.querySelector("[data-tally]");
    if (tally && projects.status === "fulfilled" && posts.status === "fulfilled") {
      const writings = blog.published(posts.value.posts).length;
      const repos = (projects.value.projects || []).length;
      tally.textContent = writings + " 篇记录 · " + repos + " 个仓库";
    }
  }

  init();
})();
