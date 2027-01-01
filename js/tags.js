(function () {
  const cloud = document.getElementById("tag-cloud");
  const listEl = document.getElementById("tag-posts");
  const status = document.getElementById("tag-status");
  const blog = window.LYXBlog;
  const el = blog.el;

  async function init() {
    try {
      const data = await blog.loadJSON("./data/posts.json");
      const posts = blog.published(data.posts || []);
      const counts = blog.tagCounts(posts);
      const current = new URLSearchParams(location.search).get("tag") || "";

      const draw = (tag) => {
        const shown = tag ? posts.filter((p) => (p.tags || []).includes(tag)) : posts;
        listEl.replaceChildren(...(shown.length ? shown.map(blog.postCard) : [el("p", { class: "empty", text: "这个标签下暂时没有文章。" })]));
        if (status) status.textContent = tag ? "标签「" + tag + "」共 " + shown.length + " 篇" : "全部文章 " + shown.length + " 篇";
        cloud.querySelectorAll("a").forEach((a) => {
          a.setAttribute("aria-current", a.dataset.tag === tag ? "page" : "false");
        });
        const url = new URL(location.href);
        if (tag) url.searchParams.set("tag", tag);
        else url.searchParams.delete("tag");
        history.replaceState(null, "", url);
      };

      cloud.replaceChildren(
        el("a", { class: "tag-chip", href: "./tags.html", dataset: { tag: "" }, text: "全部" }),
        ...counts.map(([tag, n]) => el("a", {
          class: "tag-chip",
          href: "./tags.html?tag=" + encodeURIComponent(tag),
          dataset: { tag },
        }, [tag, el("span", { class: "filter-count", text: String(n) })]))
      );
      cloud.addEventListener("click", (e) => {
        const a = e.target.closest("a");
        if (!a) return;
        e.preventDefault();
        draw(a.dataset.tag || "");
      });
      draw(current);
    } catch (err) {
      console.error(err);
      listEl.replaceChildren(el("p", { class: "notice", text: "标签加载失败，请稍后刷新。" }));
    }
  }
  init();
})();
