// v1.3 Liquid Glass 交互：头部滚动折叠、阅读进度、分段控件滑块、指针高光、按压光晕、Dock 放大与当前区块高亮。
// 纯原生 JS，无依赖；所有动效都尊重 prefers-reduced-motion。
(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const motionOK = () => !reduceMotion.matches;
  const desktopFX = () => finePointer.matches && !reduceMotion.matches;

  /* ---------- 头部滚动折叠 + 阅读进度 + 滚动高光位移 ---------- */
  const header = document.querySelector(".site-header");
  let scrollTick = false;
  function updateScroll() {
    scrollTick = false;
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-scrolled", y > 36);
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, y / max));
    root.style.setProperty("--scroll-progress", p.toFixed(4));
    // 0 → 1 循环的柔和高光位移，随滚动缓慢扫过玻璃边缘
    root.style.setProperty("--scroll-shift", ((y % 900) / 900).toFixed(4));
  }
  window.addEventListener("scroll", () => {
    if (!scrollTick) { scrollTick = true; requestAnimationFrame(updateScroll); }
  }, { passive: true });
  window.addEventListener("resize", updateScroll, { passive: true });
  updateScroll();

  /* ---------- 分段控件：滑动玻璃滑块 ---------- */
  const SPRING = "cubic-bezier(0.34, 1.4, 0.64, 1)";
  function setupSegmented(group) {
    if (!group || group.dataset.segmented === "1") return;
    const tabs = () => [...group.querySelectorAll(".filter-tab")];
    if (!tabs().length) return;
    group.dataset.segmented = "1";
    group.classList.add("segmented");
    const pill = document.createElement("span");
    pill.className = "segment-pill";
    pill.setAttribute("aria-hidden", "true");
    group.prepend(pill);

    const place = (animate) => {
      const active = group.querySelector('.filter-tab[aria-pressed="true"]') || tabs()[0];
      if (!active || !active.offsetWidth) return;
      if (!animate || !motionOK()) pill.style.transition = "none";
      pill.style.width = active.offsetWidth + "px";
      pill.style.transform = "translateX(" + active.offsetLeft + "px)";
      if (!animate || !motionOK()) {
        void pill.offsetWidth;
        pill.style.transition = "";
      }
      pill.classList.add("is-ready");
    };
    // 初次定位不做动画
    requestAnimationFrame(() => place(false));

    group.addEventListener("click", (e) => {
      if (e.target.closest(".filter-tab")) requestAnimationFrame(() => place(true));
    });

    // 键盘：左右方向键在分段之间移动并选中，Home / End 跳到两端
    group.addEventListener("keydown", (e) => {
      const list = tabs();
      const i = list.indexOf(document.activeElement);
      if (i === -1) return;
      let next = -1;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % list.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + list.length) % list.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = list.length - 1;
      if (next === -1) return;
      e.preventDefault();
      list[next].focus();
      list[next].click();
    });

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(() => place(false));
      ro.observe(group);
      tabs().forEach((t) => ro.observe(t));
    }
    window.addEventListener("resize", () => place(false), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(false));
  }
  const groups = [...document.querySelectorAll(".filter-tabs")];
  groups.forEach((g) => {
    setupSegmented(g);
    // 筛选按钮由 main.js 异步渲染，渲染完成后再初始化
    new MutationObserver(() => setupSegmented(g)).observe(g, { childList: true });
  });

  /* ---------- 指针动态高光（仅桌面精确指针） ---------- */
  const SHEEN = ".site-header .header-inner, .hero-panel, .project-tier-featured .project-card, .post-card, .theme-toggle, .btn, .segmented, .dock, .link-card, .pager-link";
  let sheenTick = false;
  let lastPointer = null;
  document.addEventListener("pointermove", (e) => {
    if (!desktopFX() || e.pointerType === "touch") return;
    lastPointer = e;
    if (sheenTick) return;
    sheenTick = true;
    requestAnimationFrame(() => {
      sheenTick = false;
      const ev = lastPointer;
      const target = ev.target instanceof Element ? ev.target.closest(SHEEN) : null;
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty("--mx", (ev.clientX - r.left).toFixed(1) + "px");
      target.style.setProperty("--my", (ev.clientY - r.top).toFixed(1) + "px");
    });
  }, { passive: true });

  /* ---------- 按压：从触点扩散的柔光 + 弹簧回弹 ---------- */
  const PRESS = ".btn, .filter-tab, .theme-toggle, .project-card, .post-card, .link-card, .panel-row, .pager-link, .template-item, .dock a, .site-nav a, .template-fold > summary, .back-link";
  let pressed = null;
  function release() {
    if (pressed) pressed.classList.remove("is-pressed");
    pressed = null;
  }
  document.addEventListener("pointerdown", (e) => {
    const t = e.target instanceof Element ? e.target.closest(PRESS) : null;
    if (!t) return;
    release();
    const r = t.getBoundingClientRect();
    t.style.setProperty("--px", (e.clientX - r.left).toFixed(1) + "px");
    t.style.setProperty("--py", (e.clientY - r.top).toFixed(1) + "px");
    t.classList.add("is-pressed");
    pressed = t;
  }, { passive: true });
  ["pointerup", "pointercancel", "pointerleave"].forEach((n) => window.addEventListener(n, release, { passive: true }));
  document.addEventListener("keydown", (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    const t = document.activeElement;
    if (t && t.matches && t.matches(PRESS)) {
      t.style.setProperty("--px", "50%");
      t.style.setProperty("--py", "50%");
      t.classList.add("is-pressed");
      pressed = t;
    }
  });
  document.addEventListener("keyup", release);

  /* ---------- 镜面倾斜（首屏概览卡，桌面，≤4°）+ 主按钮磁吸（≤4px） ---------- */
  const panel = document.querySelector(".hero-panel");
  if (panel) {
    panel.addEventListener("pointermove", (e) => {
      if (!desktopFX() || e.pointerType === "touch") return;
      const r = panel.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      panel.style.setProperty("--tilt-x", (-dy * 8).toFixed(2) + "deg");
      panel.style.setProperty("--tilt-y", (dx * 8).toFixed(2) + "deg");
      panel.classList.add("is-tilting");
    }, { passive: true });
    panel.addEventListener("pointerleave", () => {
      panel.classList.remove("is-tilting");
      panel.style.setProperty("--tilt-x", "0deg");
      panel.style.setProperty("--tilt-y", "0deg");
    });
  }
  const cta = document.querySelector(".hero-actions .btn-primary");
  if (cta) {
    cta.addEventListener("pointermove", (e) => {
      if (!desktopFX() || e.pointerType === "touch") return;
      const r = cta.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const clamp = (v) => Math.max(-4, Math.min(4, v * 4));
      cta.style.setProperty("--mag-x", clamp(dx).toFixed(2) + "px");
      cta.style.setProperty("--mag-y", clamp(dy).toFixed(2) + "px");
    }, { passive: true });
    cta.addEventListener("pointerleave", () => {
      cta.style.setProperty("--mag-x", "0px");
      cta.style.setProperty("--mag-y", "0px");
    });
  }

  /* ---------- 底部 Dock：放大（桌面）+ 当前区块高亮 ---------- */
  const dock = document.querySelector("[data-dock]");
  if (dock) {
    const links = [...dock.querySelectorAll("a[data-dock-target]")];
    const pill = dock.querySelector(".dock-pill");

    const movePill = (animate) => {
      if (!pill) return;
      const active = dock.querySelector("a.is-active") || links[0];
      if (!active) return;
      if (!animate || !motionOK()) pill.style.transition = "none";
      pill.style.width = active.offsetWidth + "px";
      pill.style.transform = "translateX(" + active.offsetLeft + "px)";
      if (!animate || !motionOK()) { void pill.offsetWidth; pill.style.transition = ""; }
      pill.classList.add("is-ready");
    };
    const setActive = (key) => {
      let changed = false;
      links.forEach((a) => {
        const on = a.dataset.dockTarget === key;
        if (on !== a.classList.contains("is-active")) changed = true;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "location");
        else if (a.getAttribute("aria-current") === "location") a.removeAttribute("aria-current");
      });
      if (changed) movePill(true);
    };

    const sections = ["home", "projects", "posts", "links"].map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length && "IntersectionObserver" in window) {
      const visible = new Map();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => visible.set(en.target.id, en.isIntersecting ? en.intersectionRatio : 0));
        // 页面接近底部时固定高亮最后一个区块
        const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 4;
        if (atBottom) return setActive(sections[sections.length - 1].id);
        let best = null, bestRatio = 0;
        sections.forEach((s) => {
          const ratio = visible.get(s.id) || 0;
          if (ratio > bestRatio) { bestRatio = ratio; best = s.id; }
        });
        if (best) setActive(best);
        else if (window.scrollY < 40) setActive(sections[0].id);
      }, { rootMargin: "-30% 0px -45% 0px", threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
      sections.forEach((s) => io.observe(s));
      setActive(sections[0].id);
    } else {
      const current = dock.querySelector('a[aria-current="page"]');
      if (current) current.classList.add("is-active");
      else links[0] && links[0].classList.add("is-active");
    }
    requestAnimationFrame(() => movePill(false));
    window.addEventListener("resize", () => movePill(false), { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(() => movePill(false)).observe(dock);

    // Dock 放大：指针靠近哪个，哪个放大，邻居次之（仅桌面）
    dock.addEventListener("pointermove", (e) => {
      if (!desktopFX() || e.pointerType === "touch") return;
      links.forEach((a) => {
        const r = a.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const s = 1 + 0.14 * Math.max(0, 1 - d / 110);
        a.style.setProperty("--dock-scale", s.toFixed(3));
      });
    }, { passive: true });
    dock.addEventListener("pointerleave", () => links.forEach((a) => a.style.setProperty("--dock-scale", "1")));
  }

  /* ---------- 桌面顶部导航：Dock 放大 ---------- */
  const topNav = document.querySelector(".site-nav");
  if (topNav) {
    const navLinks = [...topNav.querySelectorAll("a")];
    topNav.addEventListener("pointermove", (e) => {
      if (!desktopFX() || e.pointerType === "touch") return;
      navLinks.forEach((a) => {
        const r = a.getBoundingClientRect();
        const d = Math.abs(e.clientX - (r.left + r.width / 2));
        const sc = 1 + 0.1 * Math.max(0, 1 - d / 90);
        a.style.setProperty("--dock-scale", sc.toFixed(3));
      });
    }, { passive: true });
    topNav.addEventListener("pointerleave", () => navLinks.forEach((a) => a.style.setProperty("--dock-scale", "1")));
  }
})();
