(function () {
  const input = document.getElementById("search-input");
  const listEl = document.getElementById("search-results");
  const status = document.getElementById("search-status");
  const blog = window.LYXBlog;
  const el = blog.el;
  let posts = [];

  function norm(s) {
    return String(s || "").toLowerCase();
  }

  function draw(q) {
    const query = q.trim();
    const shown = !query ? posts : posts.filter((p) => {
      const hay = norm([p.title, p.summary, p.category, (p.tags || []).join(" "), p.searchText].join(" "));
      return hay.includes(norm(query));
    });
    listEl.replaceChildren(...(shown.length ? shown.map(blog.postCard) : [el("p", { class: "empty", text: query ? "没有找到匹配的文章。" : "输入关键词开始搜索。" })]));
    if (status) status.textContent = query ? "找到 " + shown.length + " 篇" : "可搜索标题、摘要、标签和正文";
  }

  async function init() {
    try {
      const data = await blog.loadJSON("./data/posts.json");
      posts = blog.published(data.posts || []);
      const initial = new URLSearchParams(location.search).get("q") || "";
      if (input) input.value = initial;
      draw(initial);
      input.addEventListener("input", () => {
        const q = input.value;
        const url = new URL(location.href);
        if (q) url.searchParams.set("q", q);
        else url.searchParams.delete("q");
        history.replaceState(null, "", url);
        draw(q);
      });
    } catch (err) {
      console.error(err);
      listEl.replaceChildren(el("p", { class: "notice", text: "搜索索引加载失败，请稍后刷新。" }));
    }
  }
  init();
})();
