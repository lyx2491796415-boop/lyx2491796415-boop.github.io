(function () {
  const root = document.getElementById("archive-root");
  const blog = window.LYXBlog;
  const el = blog.el;

  function monthLabel(ym) {
    const [y, m] = ym.split("-");
    return y + " 年 " + Number(m) + " 月";
  }

  async function init() {
    try {
      const data = await blog.loadJSON("./data/posts.json");
      const posts = blog.published(data.posts || []);
      const dated = posts.filter((p) => p.date);
      const undated = posts.filter((p) => !p.date);
      const years = new Map();
      for (const post of dated) {
        const year = post.date.slice(0, 4);
        const month = post.date.slice(0, 7);
        if (!years.has(year)) years.set(year, new Map());
        const months = years.get(year);
        if (!months.has(month)) months.set(month, []);
        months.get(month).push(post);
      }
      const blocks = [];
      [...years.keys()].sort().reverse().forEach((year) => {
        const months = years.get(year);
        const monthBlocks = [...months.keys()].sort().reverse().map((ym) => {
          const list = months.get(ym);
          return el("section", { class: "archive-month" }, [
            el("h3", { text: monthLabel(ym) }),
            el("ul", { class: "archive-list" }, list.map((p) => el("li", {}, [
              el("time", { datetime: p.date, text: p.date }),
              el("a", { href: blog.postHref(p.slug), text: p.title }),
            ]))),
          ]);
        });
        blocks.push(el("section", { class: "archive-year hud-card" }, [
          el("h2", { text: year + " 年" }),
          ...monthBlocks,
        ]));
      });
      if (undated.length) {
        blocks.push(el("section", { class: "archive-year hud-card" }, [
          el("h2", { text: "未标注日期" }),
          el("ul", { class: "archive-list" }, undated.map((p) => el("li", {}, [
            el("a", { href: blog.postHref(p.slug), text: p.title }),
          ]))),
        ]));
      }
      root.replaceChildren(...(blocks.length ? blocks : [el("p", { class: "empty", text: "暂时没有可归档的文章。" })]));
    } catch (err) {
      console.error(err);
      root.replaceChildren(el("p", { class: "notice", text: "归档加载失败，请稍后刷新。" }));
    }
  }
  init();
})();
