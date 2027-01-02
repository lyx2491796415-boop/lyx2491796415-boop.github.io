// 从别人博客里学来的两件小技术，按这个站重写：
// 卡片聚光：指针位置写成 CSS 变量，径向渐变跟着走。
// 点击火花：全屏 canvas 不接点击，在按下的位置画几根短线再淡掉。
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  if (reduce || coarse) return;

  document.querySelectorAll(".post-card, .project-card").forEach(bindCard);
  const list = document.getElementById("post-list");
  const grid = document.getElementById("project-grid");
  const watch = new MutationObserver(() => {
    document.querySelectorAll(".post-card, .project-card").forEach(bindCard);
  });
  if (list) watch.observe(list, { childList: true, subtree: true });
  if (grid) watch.observe(grid, { childList: true, subtree: true });

  function bindCard(card) {
    if (card.dataset.spot === "1") return;
    card.dataset.spot = "1";
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sc-x", e.clientX - r.left + "px");
      card.style.setProperty("--sc-y", e.clientY - r.top + "px");
      card.classList.add("is-lit");
    });
    card.addEventListener("pointerleave", () => card.classList.remove("is-lit"));
  }

  const canvas = document.querySelector(".click-spark");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let sparks = [];
  let raf = 0;
  let started = 0;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  function frame(now) {
    raf = 0;
    const t = Math.min(1, (now - started) / 460);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const color = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#6fc2ba";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.globalAlpha = 1 - t;
    sparks.forEach((s) => {
      const dist = 8 + t * 28 * s.speed;
      const x = s.x + Math.cos(s.angle) * dist;
      const y = s.y + Math.sin(s.angle) * dist;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(s.angle) * 10 * (1 - t), y + Math.sin(s.angle) * 10 * (1 - t));
      ctx.stroke();
    });
    if (t < 1) raf = requestAnimationFrame(frame);
  }

  addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    sparks = Array.from({ length: 8 }, (_, i) => ({
      x: e.clientX,
      y: e.clientY,
      angle: (Math.PI * 2 * i) / 8 + Math.random() * 0.4,
      speed: 0.75 + Math.random() * 0.6,
    }));
    started = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  });
})();
