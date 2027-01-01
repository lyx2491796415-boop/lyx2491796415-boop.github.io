// iOS 系统手感：大标题随滚动收缩、主按钮磁吸、底部 Dock 放大与选中透镜弹簧。
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  const title = document.querySelector(".hero h1");
  if (title && !reduce) {
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, scrollY / 160));
      title.style.setProperty("--title-p", p.toFixed(3));
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const primary = document.querySelector(".btn-primary");
  if (primary && fine && !reduce) {
    primary.addEventListener("pointermove", (e) => {
      const r = primary.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      primary.style.setProperty("--mx", Math.max(-6, Math.min(6, x * 0.15)).toFixed(2) + "px");
      primary.style.setProperty("--my", Math.max(-4, Math.min(4, y * 0.18)).toFixed(2) + "px");
    });
    primary.addEventListener("pointerleave", () => {
      primary.style.setProperty("--mx", "0px");
      primary.style.setProperty("--my", "0px");
    });
  }

  addEventListener("pointerdown", (e) => {
    const el = e.target.closest && e.target.closest(".project-card, .post-card, .link-card, .panel-row, .btn, .tabbar a, .filter-tab");
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width) el.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100) + "%");
    if (r.height) el.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100) + "%");
    el.classList.add("is-pressed");
  }, { passive: true });
  const release = () => document.querySelectorAll(".is-pressed").forEach((el) => el.classList.remove("is-pressed"));
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);

  if (!document.querySelector(".tabbar")) {
    const bar = document.createElement("nav");
    bar.className = "tabbar";
    bar.setAttribute("aria-label", "页面分区");
    const href = (id) => {
      if (document.getElementById(id)) return "#" + id;
      if (document.body.classList.contains("page-404")) return "/#" + id;
      return "./index.html#" + id;
    };
    const current = document.body.classList.contains("page-post") ? "posts" : "home";
    const items = [
      ["home", "首页", '<path fill="currentColor" d="M4.2 10.6 12 4.2l7.8 6.4V20a1 1 0 0 1-1 1h-4.6v-6.2h-4.4V21H5.2a1 1 0 0 1-1-1z"/>'],
      ["projects", "作品", '<path fill="currentColor" d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5A1.5 1.5 0 0 1 12 5.5v5A1.5 1.5 0 0 1 10.5 12h-5A1.5 1.5 0 0 1 4 10.5zm8 0A1.5 1.5 0 0 1 13.5 4h5A1.5 1.5 0 0 1 20 5.5v5a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 12 10.5zM4 13.5A1.5 1.5 0 0 1 5.5 12h5a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 10.5 20h-5A1.5 1.5 0 0 1 4 18.5zm8 0a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5z"/>'],
      ["posts", "文章", '<path fill="currentColor" d="M7 3.2h6.4c.3 0 .6.1.8.3l3.3 3.3c.2.2.3.5.3.8V19.8c0 .9-.7 1.6-1.6 1.6H7c-.9 0-1.6-.7-1.6-1.6V4.8c0-.9.7-1.6 1.6-1.6zm6 1.6v3.4h3.4M8.2 12.2h7.6v1.5H8.2zm0 3.3h5.2v1.5H8.2z"/>'],
      ["links", "链接", '<path fill="currentColor" d="M10.2 13.8a4 4 0 0 1 0-5.6l2.2-2.2a4 4 0 0 1 5.6 5.6l-1.2 1.2-1.4-1.4 1.2-1.2a2 2 0 0 0-2.8-2.8l-2.2 2.2a2 2 0 0 0 0 2.8zM13.8 10.2a4 4 0 0 1 0 5.6l-2.2 2.2a4 4 0 1 1-5.6-5.6l1.2-1.2 1.4 1.4-1.2 1.2a2 2 0 1 0 2.8 2.8l2.2-2.2a2 2 0 0 0 0-2.8z"/>'],
    ];
    bar.innerHTML = '<span class="tab-lens" aria-hidden="true"></span>' + items.map(([id, label, path]) => {
      const cur = id === current ? ' aria-current="page"' : "";
      return '<a href="' + href(id) + '" data-section="' + id + '"' + cur + '><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + path + '</svg><span>' + label + '</span></a>';
    }).join("");
    document.body.appendChild(bar);
  }

  const tabbar = document.querySelector(".tabbar");
  if (!tabbar) return;

  if (matchMedia("(max-width: 720px)").matches) {
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY;
      const goingDown = y > lastY + 6;
      const goingUp = y < lastY - 6;
      if (y < 24) tabbar.classList.remove("is-hidden");
      else if (goingDown) tabbar.classList.add("is-hidden");
      else if (goingUp) tabbar.classList.remove("is-hidden");
      lastY = y;
    }, { passive: true });
  }
  const links = [...tabbar.querySelectorAll("a")];
  const lens = tabbar.querySelector(".tab-lens");
  const spring = { x: 8, w: 72, vx: 0, vw: 0, tx: 8, tw: 72 };
  let running = false;
  let last = 0;

  function place(link, snap) {
    if (!link) return;
    const br = tabbar.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    spring.tx = r.left - br.left + 4;
    spring.tw = Math.max(44, r.width - 8);
    if (snap || reduce) {
      spring.x = spring.tx;
      spring.w = spring.tw;
      spring.vx = spring.vw = 0;
      paint(0);
      return;
    }
    kick();
  }
  function paint(stretch) {
    if (!lens) return;
    lens.style.width = (spring.w + stretch) + "px";
    lens.style.transform = "translate3d(" + (spring.x - stretch * 0.5) + "px,0,0)";
  }
  function frame(t) {
    const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
    last = t;
    const k = 190;
    const damp = 18;
    spring.vx += ((spring.tx - spring.x) * k - spring.vx * damp) * dt;
    spring.vw += ((spring.tw - spring.w) * k - spring.vw * damp) * dt;
    spring.x += spring.vx * dt;
    spring.w += spring.vw * dt;
    const stretch = Math.min(24, Math.abs(spring.vx) * 0.08);
    paint(stretch);
    if (Math.abs(spring.vx) > 0.35 || Math.abs(spring.tx - spring.x) > 0.4 || Math.abs(spring.vw) > 0.35) {
      requestAnimationFrame(frame);
    } else running = false;
  }
  function kick() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function currentFromScroll() {
    const line = 200;
    let best = links[0] && links[0].dataset.section;
    let bestTop = -1e9;
    for (const a of links) {
      const sec = a.dataset.section && document.getElementById(a.dataset.section);
      if (!sec) continue;
      const top = sec.getBoundingClientRect().top;
      if (top <= line && top > bestTop) {
        bestTop = top;
        best = a.dataset.section;
      }
    }
    return best;
  }
  function mark(id, snap) {
    const link = links.find((a) => a.dataset.section === id) || links[0];
    links.forEach((a) => {
      if (a === link) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    place(link, snap);
  }

  if (fine && !reduce) {
    tabbar.addEventListener("pointermove", (e) => {
      let nearest = null;
      let best = Infinity;
      for (const a of links) {
        const r = a.getBoundingClientRect();
        const dist = Math.abs(e.clientX - (r.left + r.width / 2));
        const s = dist < 140 ? 1 + (1 - dist / 140) * 0.18 : 1;
        a.style.setProperty("--dock", s.toFixed(3));
        if (dist < best) { best = dist; nearest = a; }
      }
      if (nearest && best < 90) place(nearest, false);
    });
    tabbar.addEventListener("pointerleave", () => {
      links.forEach((a) => a.style.setProperty("--dock", "1"));
      const on = tabbar.querySelector('[aria-current="page"]') || links[0];
      place(on, false);
    });
  }

  const hasSections = links.some((a) => a.dataset.section && document.getElementById(a.dataset.section));
  if (hasSections) {
    let ticking = false;
    addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; mark(currentFromScroll(), false); });
    }, { passive: true });
    mark(currentFromScroll(), true);
  } else {
    const here = links.find((a) => a.getAttribute("aria-current") === "page") || links[0];
    mark(here && here.dataset.section, true);
  }
})();
