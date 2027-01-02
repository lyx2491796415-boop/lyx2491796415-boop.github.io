// 首页左下角作品轮盘。数据来自 data/projects.json，不写死别人的经历。
(function () {
  const root = document.querySelector(".orbit-dock");
  if (!root) return;
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  const nameEl = root.querySelector(".orbit-name");
  const card = root.querySelector(".orbit-card");
  const cardTitle = root.querySelector(".orbit-card-title");
  const cardText = root.querySelector(".orbit-card-text");
  const cardLink = root.querySelector(".orbit-card-link");
  const SHORT = {
    "ai-testcase-studio": "测例",
    "mqtt-demo": "物联",
    "particle-ultra": "粒子",
    "campus-idle-market": "闲置",
    "naiwa-management-system": "档案",
    "naidan-mall-admin": "奶单",
  };

  let items = [];
  let rot = 0;
  let vel = 0;
  let aim = null;
  let active = 0;
  let dragging = false;
  let moved = 0;
  let lastAng = 0;
  let lastT = 0;
  let quietUntil = 1e15;
  let dust = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;

  const css = (name, fallback) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(box.width * dpr));
    canvas.height = Math.max(1, Math.round(box.height * dpr));
  }

  function wrapIndex(i) {
    const n = items.length || 1;
    return ((i % n) + n) % n;
  }

  function focusOf(angle) {
    const n = items.length || 1;
    return wrapIndex(Math.round(angle / (TAU / n)));
  }

  function paint() {
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const R = Math.min(w, h) * 0.34;
    const accent = css("--accent", "#1f5f5b");
    const n = items.length;
    ctx.clearRect(0, 0, w, h);
    if (!n) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(1, w * 0.004);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.18, 0, TAU);
    ctx.stroke();
    const step = TAU / n;
    const nodes = [];
    for (let i = 0; i < n; i++) {
      const a = i * step - rot - Math.PI / 2;
      nodes.push({ i, x: Math.cos(a) * R, y: Math.sin(a) * R, a });
    }
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = Math.max(1, w * 0.003);
    nodes.forEach((p, i) => {
      const q = nodes[(i + 1) % n];
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.55;
    for (let k = 0; k < 28; k++) {
      const a = dust + k * 1.7;
      const rr = R * (0.25 + ((k * 37) % 100) / 140);
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.96, Math.max(0.8, w * 0.004), 0, TAU);
      ctx.fillStyle = accent;
      ctx.fill();
    }
    nodes.forEach((p) => {
      let d = Math.abs(p.i * step - rot);
      d = Math.min(d % TAU, TAU - (d % TAU));
      const near = 1 - d / Math.PI;
      const rad = w * (0.012 + Math.max(0, near) * 0.018);
      if (p.i === active) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 4.2);
        g.addColorStop(0, accent);
        g.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad * 4.2, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 0.45 + Math.max(0, near) * 0.55;
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.fillStyle = p.i === active ? accent : (dark ? "#d5e4e1" : "#1d3d3a");
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, TAU);
      ctx.fill();
    });
    ctx.restore();
  }

  function renderLabel() {
    if (!items.length) return;
    const item = items[active];
    if (nameEl.textContent !== item.short) nameEl.textContent = item.short;
    root.dataset.active = item.name;
  }

  function openCard(i) {
    const item = items[wrapIndex(i)];
    cardTitle.textContent = item.title;
    cardText.textContent = item.summary;
    cardLink.href = item.url;
    card.hidden = false;
    root.classList.add("is-open");
  }

  function closeCard() {
    card.hidden = true;
    root.classList.remove("is-open");
  }

  function stepTo(dir) {
    const n = items.length;
    if (!n) return;
    const step = TAU / n;
    aim = (Math.round(rot / step) + dir) * step;
    vel = 0;
    quietUntil = performance.now() + 5200;
  }

  function frame(t) {
    const dt = Math.min(34, t - lastT || 16);
    lastT = t;
    const n = items.length;
    if (n && !dragging) {
      if (aim != null) {
        const diff = aim - rot;
        rot += diff * (1 - Math.exp(-dt / 180));
        if (Math.abs(diff) < 0.004) {
          rot = aim;
          aim = null;
          quietUntil = t + 7000;
        }
      } else {
        rot += vel * dt;
        vel *= Math.exp(-dt / 220);
        if (Math.abs(vel) < 0.00005) vel = 0;
        if (!reduced && !root.classList.contains("is-open") && vel === 0 && t > quietUntil) {
          const step = TAU / n;
          aim = (Math.round(rot / step) + 1) * step;
        }
      }
    }
    if (!reduced) dust += dt * 0.00015;
    const next = n ? focusOf(rot) : 0;
    if (next !== active) {
      active = next;
      if (!card.hidden) openCard(active);
    }
    renderLabel();
    paint();
    requestAnimationFrame(frame);
  }

  function center() {
    const r = canvas.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 };
  }

  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    dragging = true;
    moved = 0;
    vel = 0;
    aim = null;
    const c = center();
    lastAng = Math.atan2(e.clientY - c.y, e.clientX - c.x);
    quietUntil = performance.now() + 6000;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const c = center();
    const ang = Math.atan2(e.clientY - c.y, e.clientX - c.x);
    let da = ang - lastAng;
    if (da > Math.PI) da -= TAU;
    if (da < -Math.PI) da += TAU;
    rot -= da;
    const dt = 16;
    vel = -da / dt;
    lastAng = ang;
    moved += Math.abs(da);
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    quietUntil = performance.now() + 5200;
    if (moved > 0.08) return;
    const c = center();
    const dx = e.clientX - c.x;
    const dy = e.clientY - c.y;
    if (dx * dx + dy * dy < (c.r * 0.28) * (c.r * 0.28)) {
      openCard(active);
      return;
    }
    openCard(active);
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", () => { dragging = false; });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const dir = Math.sign(e.deltaY || e.deltaX) || 1;
    stepTo(dir);
  }, { passive: false });

  root.querySelector(".orbit-core").addEventListener("click", () => openCard(active));
  root.querySelector(".orbit-card-x").addEventListener("click", closeCard);
  root.querySelector(".orbit-fold").addEventListener("click", () => {
    root.classList.add("is-folded");
    closeCard();
  });
  root.querySelector(".orbit-gem").addEventListener("click", () => root.classList.remove("is-folded"));
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { stepTo(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { stepTo(-1); e.preventDefault(); }
    else if (e.key === "Enter" && e.target.classList.contains("orbit-core")) openCard(active);
    else if (e.key === "Escape") closeCard();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCard();
  });
  window.addEventListener("resize", resize);
  resize();

  fetch("./data/projects.json")
    .then((r) => r.json())
    .then((data) => {
      items = (data.projects || [])
        .filter((p) => SHORT[p.name])
        .sort((a, b) => Object.keys(SHORT).indexOf(a.name) - Object.keys(SHORT).indexOf(b.name))
        .map((p) => ({
          name: p.name,
          short: SHORT[p.name],
          title: p.title || p.name,
          summary: p.summary || "",
          url: p.url,
        }));
      quietUntil = performance.now() + 6500;
      renderLabel();
      requestAnimationFrame(frame);
    })
    .catch(() => {
      root.hidden = true;
    });
})();
