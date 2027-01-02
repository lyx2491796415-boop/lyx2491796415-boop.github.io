// 主题：有保存选择时用保存值；否则跟随系统 prefers-color-scheme。
(function () {
  const root = document.documentElement;
  const KEY = "lyx-theme";

  function savedTheme() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function systemDark() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function apply(theme) {
    if (theme === "dark") root.dataset.theme = "dark";
    else delete root.dataset.theme;
    const dark = theme === "dark";
    const btn = document.querySelector(".theme-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(dark));
      btn.setAttribute("aria-label", dark ? "切换到浅色模式" : "切换到深色模式");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#070b14" : "#eef2f4");
  }

  function current() {
    const saved = savedTheme();
    if (saved === "dark" || saved === "light") return saved;
    return systemDark() ? "dark" : "light";
  }

  apply(current());

  const btn = document.querySelector(".theme-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.classList.add("theme-switching");
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      void root.offsetHeight;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("theme-switching")));
    });
  }

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const saved = savedTheme();
      if (saved === "dark" || saved === "light") return;
      apply(systemDark() ? "dark" : "light");
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
})();
