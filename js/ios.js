// iOS 系统手感：底部标签栏高亮、桌面导航靠近放大、大标题随滚动收一点。
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tabs = document.querySelector(".tab-bar");
  if (tabs) {
    const links = [...tabs.querySelectorAll("a")];
    const mark = () => {
      const y = scrollY + 90;
      let on = links[0];
      for (const a of links) {
        const id = (a.getAttribute("href") || "").split("#")[1];
        const sec = id && document.getElementById(id);
        if (sec && sec.offsetTop <= y) on = a;
      }
      links.forEach((a) => a.classList.toggle("is-on", a === on));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }

  const nav = document.querySelector(".site-nav");
  if (nav && !reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const links = [...nav.querySelectorAll("a")];
    nav.addEventListener("pointermove", (e) => {
      links.forEach((a) => {
        const r = a.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const near = Math.abs(e.clientX - cx) < r.width * 0.9;
        a.classList.toggle("is-near", near);
      });
    });
    nav.addEventListener("pointerleave", () => links.forEach((a) => a.classList.remove("is-near")));
  }

  const title = document.getElementById("hero-title");
  if (title && !reduce) {
    const onScroll = () => {
      const p = Math.min(1, scrollY / 160);
      title.style.transform = "scale(" + (1 - p * 0.06) + ")";
      title.style.transformOrigin = "left center";
      title.style.opacity = String(1 - p * 0.18);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
