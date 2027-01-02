/* ==========================================================================
   痞帅 · AI 实践与作品集 — 核心交互引擎
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.SITE_DATA;
  const VIEWS = ["overview", "intel", "projects", "toolbox", "lab", "about"];

  const state = {
    view: "overview",
    theme: localStorage.getItem("ps-theme") || "blueprint",
    archiveQuery: "",
    archiveSort: "newest",
    archiveMode: "list",
    archiveTag: "全部",
    projectLang: "全部",
    labMode: "orbit",
    labCount: 480
  };

  // ---------------- 工具函数 ----------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2100);
  }

  function copyText(text, label = "已复制到剪贴板") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label)).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(label);
    } catch {
      showToast("复制失败，请手动复制");
    }
    ta.remove();
  }

  function calcUptimeDays() {
    const start = new Date(DATA.profile.launchDate + "T00:00:00");
    const now = new Date();
    return Math.max(1, Math.floor((now - start) / 86400000));
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 6) return "夜深了";
    if (h < 12) return "早上好";
    if (h < 14) return "中午好";
    if (h < 18) return "下午好";
    return "晚上好";
  }

  // ---------------- 16 套双极配色方案（致敬 Styrigx） ----------------
  const PALETTES = [
    // 8 套浅色主题
    { id: "blueprint", name: "战术蓝图", mode: "light", bg: "#f3f6fb", elev: "rgba(255,255,255,0.88)", solid: "#ffffff", s2: "#e9eff8", text: "#0f172a", muted: "#475569", dim: "#64748b", accent: "#1d4ed8", accent2: "#0891b2", ink: "#ffffff", mbg: "#0f172a", mfg: "#f8fafc", dot: "#16a34a" },
    { id: "cream", name: "奶油白", mode: "light", bg: "#f2f0eb", elev: "rgba(255,253,249,0.88)", solid: "#fffdf9", s2: "#e8e3d9", text: "#231f1a", muted: "#5c5346", dim: "#807566", accent: "#b45309", accent2: "#d97706", ink: "#ffffff", mbg: "#231f1a", mfg: "#f7f3eb", dot: "#15803d" },
    { id: "glacier", name: "冰川蓝", mode: "light", bg: "#e0f4fc", elev: "rgba(248,253,255,0.88)", solid: "#f8fdff", s2: "#cdeaf7", text: "#0c2233", muted: "#33546b", dim: "#567891", accent: "#0284c7", accent2: "#0d9488", ink: "#ffffff", mbg: "#0c2233", mfg: "#e0f4fc", dot: "#0ea5e9" },
    { id: "haze", name: "雾霾蓝", mode: "light", bg: "#ebf1f5", elev: "rgba(252,253,255,0.9)", solid: "#fcfdff", s2: "#dce5ec", text: "#1e293b", muted: "#4b5e73", dim: "#6b7f95", accent: "#3b5998", accent2: "#64748b", ink: "#ffffff", mbg: "#1e293b", mfg: "#ebf1f5", dot: "#2563eb" },
    { id: "sage", name: "鼠尾草绿", mode: "light", bg: "#edf2e8", elev: "rgba(251,253,249,0.9)", solid: "#fbfdf9", s2: "#dce5d5", text: "#1f2b1c", muted: "#4d5e49", dim: "#6f826a", accent: "#3f6212", accent2: "#0f766e", ink: "#ffffff", mbg: "#1f2b1c", mfg: "#edf2e8", dot: "#65a30d" },
    { id: "champagne", name: "香槟金", mode: "light", bg: "#f7efe0", elev: "rgba(255,252,245,0.9)", solid: "#fffcf5", s2: "#ebe0ca", text: "#2c2214", muted: "#635139", dim: "#857258", accent: "#9a6700", accent2: "#b45309", ink: "#ffffff", mbg: "#2c2214", mfg: "#f7efe0", dot: "#ca8a04" },
    { id: "rose-dry", name: "干枯玫瑰", mode: "light", bg: "#faecec", elev: "rgba(255,250,250,0.9)", solid: "#fffafa", s2: "#f0d8d8", text: "#301919", muted: "#6b4747", dim: "#8c6666", accent: "#be123c", accent2: "#db2777", ink: "#ffffff", mbg: "#301919", mfg: "#faecec", dot: "#e11d48" },
    { id: "lilac", name: "丁香紫", mode: "light", bg: "#f8ebfb", elev: "rgba(253,248,255,0.9)", solid: "#fdf8ff", s2: "#ebd6f0", text: "#2b1633", muted: "#5f3f6b", dim: "#82618f", accent: "#7e22ce", accent2: "#c026d3", ink: "#ffffff", mbg: "#2b1633", mfg: "#f8ebfb", dot: "#a855f7" },
    // 8 套深色主题
    { id: "cyber", name: "极客荧碳", mode: "dark", bg: "#08090c", elev: "rgba(15,18,24,0.88)", solid: "#101319", s2: "#171c25", text: "#f4f7fa", muted: "#a6b0bf", dim: "#738096", accent: "#b8ff00", accent2: "#22d3ee", ink: "#08090c", mbg: "#b8ff00", mfg: "#08090c", dot: "#b8ff00" },
    { id: "stellar", name: "星海墨夜", mode: "dark", bg: "#070b18", elev: "rgba(15,23,48,0.78)", solid: "#0f1730", s2: "#1c274a", text: "#eef4ff", muted: "#a5b6d6", dim: "#7488ad", accent: "#38bdf8", accent2: "#f5c451", ink: "#071022", mbg: "#173257", mfg: "#e0f2fe", dot: "#f5c451" },
    { id: "terracotta", name: "陶土", mode: "dark", bg: "#161412", elev: "rgba(33,26,22,0.9)", solid: "#211a16", s2: "#2e241d", text: "#f5ede6", muted: "#bfa998", dim: "#8f7a6a", accent: "#de7a58", accent2: "#f2a07c", ink: "#161412", mbg: "#de7a58", mfg: "#161412", dot: "#34d399" },
    { id: "lake", name: "湖蓝", mode: "dark", bg: "#01172b", elev: "rgba(5,34,60,0.88)", solid: "#05223c", s2: "#0a3357", text: "#e8f4fc", muted: "#9ec2dc", dim: "#6c92b0", accent: "#38bdf8", accent2: "#67e8f9", ink: "#01172b", mbg: "#0ea5e9", mfg: "#01172b", dot: "#2dd4bf" },
    { id: "matcha", name: "抹茶", mode: "dark", bg: "#0b1b00", elev: "rgba(19,38,5,0.88)", solid: "#132605", s2: "#1f3c0a", text: "#eef7e4", muted: "#b1c99a", dim: "#7f9968", accent: "#a3e635", accent2: "#4ade80", ink: "#0b1b00", mbg: "#84cc16", mfg: "#0b1b00", dot: "#a3e635" },
    { id: "teal", name: "青碧", mode: "dark", bg: "#001b1b", elev: "rgba(4,40,40,0.88)", solid: "#042828", s2: "#0a3d3d", text: "#e4fafa", muted: "#99cfcf", dim: "#689e9e", accent: "#2dd4bf", accent2: "#38bdf8", ink: "#001b1b", mbg: "#14b8a6", mfg: "#001b1b", dot: "#2dd4bf" },
    { id: "purple", name: "暮紫", mode: "dark", bg: "#180e30", elev: "rgba(34,20,66,0.88)", solid: "#221442", s2: "#311e5c", text: "#f3ecff", muted: "#bdaee0", dim: "#8f7eb5", accent: "#c084fc", accent2: "#f472b6", ink: "#180e30", mbg: "#a855f7", mfg: "#ffffff", dot: "#c084fc" },
    { id: "graphite", name: "石墨", mode: "dark", bg: "#12171b", elev: "rgba(24,31,37,0.9)", solid: "#181f25", s2: "#242e37", text: "#eef2f6", muted: "#a5b2bd", dim: "#748390", accent: "#94a3b8", accent2: "#38bdf8", ink: "#0f172a", mbg: "#334155", mfg: "#f8fafc", dot: "#38bdf8" }
  ];

  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const n = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  }

  function getActivePalette() {
    return PALETTES.find((p) => p.id === state.theme) || PALETTES[0];
  }

  function renderPalettePicker() {
    const makePill = (p) => `
      <button type="button" class="palette-pill ${state.theme === p.id ? "active" : ""}" data-palette-id="${p.id}" style="background:${p.bg};color:${p.text};" aria-pressed="${state.theme === p.id}">
        <span>${p.name}</span>
        <span class="palette-dots">
          <i style="background:${p.accent};"></i>
          <i style="background:${p.accent2};"></i>
          <i style="background:${p.dot};"></i>
          ${state.theme === p.id ? `<span class="palette-check" style="color:${p.accent};">✓</span>` : ""}
        </span>
      </button>
    `;
    const lightEl = $("#paletteLightGrid");
    const darkEl = $("#paletteDarkGrid");
    if (lightEl) lightEl.innerHTML = PALETTES.filter((p) => p.mode === "light").map(makePill).join("");
    if (darkEl) darkEl.innerHTML = PALETTES.filter((p) => p.mode === "dark").map(makePill).join("");
  }

  function applyTheme(themeId) {
    const p = PALETTES.find((x) => x.id === themeId) || PALETTES[0];
    state.theme = p.id;
    const root = document.documentElement;
    root.setAttribute("data-theme", p.id);
    root.style.colorScheme = p.mode;
    const aRgb = hexToRgb(p.accent);
    const tRgb = hexToRgb(p.text);

    root.style.setProperty("--bg", p.bg);
    root.style.setProperty("--bg-elev", p.elev);
    root.style.setProperty("--bg-solid", p.solid);
    root.style.setProperty("--surface-2", p.s2);
    root.style.setProperty("--text", p.text);
    root.style.setProperty("--text-muted", p.muted);
    root.style.setProperty("--text-dim", p.dim);
    root.style.setProperty("--border", p.mode === "dark" ? `rgba(${tRgb}, 0.13)` : `rgba(${tRgb}, 0.12)`);
    root.style.setProperty("--border-strong", `rgba(${aRgb}, 0.45)`);
    root.style.setProperty("--grid-line", `rgba(${aRgb}, ${p.mode === "dark" ? 0.055 : 0.065})`);
    root.style.setProperty("--accent", p.accent);
    root.style.setProperty("--accent-2", p.accent2);
    root.style.setProperty("--accent-ink", p.ink);
    root.style.setProperty("--accent-soft", `rgba(${aRgb}, 0.12)`);
    root.style.setProperty("--marquee-bg", p.mbg);
    root.style.setProperty("--marquee-fg", p.mfg);
    root.style.setProperty("--marquee-accent", p.mode === "dark" && p.mbg === p.accent ? p.ink : p.accent2);
    root.style.setProperty("--dot", p.dot);
    root.style.setProperty("--code-bg", p.mode === "dark" ? "#05070c" : "#0f172a");
    root.style.setProperty("--code-fg", p.mode === "dark" ? p.text : "#e2e8f0");

    localStorage.setItem("ps-theme", p.id);
    const nameEl = $("#paletteActiveName");
    if (nameEl) nameEl.textContent = p.name;
    const resetBtn = $("#paletteResetBtn");
    if (resetBtn) resetBtn.disabled = p.id === "blueprint";

    renderPalettePicker();
    if (audioEngine.playing) audioEngine.switchMood(p.mode === "light" ? "blueprint" : p.id === "cyber" ? "cyber" : "stellar");
  }

  // ---------------- 开场共鸣加载动画（可跳过 / 可重播） ----------------
  let bootTimer = null;
  function playBootIntro() {
    const overlay = $("#bootOverlay");
    const bar = $("#bootBar");
    const pct = $("#bootPercent");
    const label = $("#bootLabel");
    if (!overlay) return;

    overlay.classList.remove("hidden");
    let progress = 0;
    clearInterval(bootTimer);
    bar.style.width = "0%";
    pct.textContent = "000%";
    label.textContent = "SYSTEM SYNCHRONIZING";

    bootTimer = setInterval(() => {
      progress = Math.min(100, progress + Math.floor(Math.random() * 14) + 9);
      bar.style.width = progress + "%";
      pct.textContent = String(progress).padStart(3, "0") + "%";
      if (progress >= 65) label.textContent = "LINKING AI MODULES";
      if (progress >= 100) {
        clearInterval(bootTimer);
        label.textContent = "RESONANCE LOCKED";
        setTimeout(() => overlay.classList.add("hidden"), 260);
      }
    }, 55);
  }

  function skipBootIntro() {
    clearInterval(bootTimer);
    $("#bootOverlay")?.classList.add("hidden");
  }

  // ---------------- 频道导航 ----------------
  function navigateTo(view, updateHash = true) {
    if (!VIEWS.includes(view)) view = "overview";
    state.view = view;
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + view));
    $$("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("nav-item") || btn.classList.contains("mtab")) {
        btn.classList.toggle("active", btn.dataset.nav === view);
      }
    });
    if (updateHash) history.replaceState(null, "", "#" + view);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (view === "lab") resizeLabCanvas();
  }

  // ---------------- 背景交互画布（点击放流星） ----------------
  const ambientCanvas = $("#ambientCanvas");
  const aCtx = ambientCanvas.getContext("2d");
  let aW = 0, aH = 0;
  const ambientParticles = [];
  const meteors = [];
  const pointer = { x: -999, y: -999 };

  function resizeAmbient() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    aW = window.innerWidth;
    aH = window.innerHeight;
    ambientCanvas.width = aW * dpr;
    ambientCanvas.height = aH * dpr;
    aCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientParticles() {
    ambientParticles.length = 0;
    const count = Math.min(170, Math.floor((window.innerWidth * window.innerHeight) / 9000));
    for (let i = 0; i < count; i++) {
      ambientParticles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 2.8 + 1.6,
        alpha: Math.random() * 0.5 + 0.45
      });
    }
  }

  function spawnMeteor(x, y) {
    const angle = Math.PI * 0.18 + (Math.random() - 0.5) * 0.25;
    const speed = 9 + Math.random() * 5;
    meteors.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      len: 115 + Math.random() * 75
    });
    // 添加星光散落
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      meteors.push({
        x,
        y,
        vx: Math.cos(a) * (1.8 + Math.random() * 2.5),
        vy: Math.sin(a) * (1.8 + Math.random() * 2.5),
        life: 0.7,
        len: 8,
        spark: true
      });
    }
  }

  function getThemeColors() {
    const p = getActivePalette();
    return { p: hexToRgb(p.accent), m: hexToRgb(p.accent2) };
  }

  function tickAmbient() {
    aCtx.clearRect(0, 0, aW, aH);
    const { p, m } = getThemeColors();

    for (let i = 0; i < ambientParticles.length; i++) {
      const pt = ambientParticles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      if (pt.x < -10) pt.x = aW + 10;
      if (pt.x > aW + 10) pt.x = -10;
      if (pt.y < -10) pt.y = aH + 10;
      if (pt.y > aH + 10) pt.y = -10;

      const dx = pt.x - pointer.x;
      const dy = pt.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 230 && dist > 1) {
        aCtx.strokeStyle = `rgba(${p}, ${(1 - dist / 230) * 0.75})`;
        aCtx.lineWidth = 1.9;
        aCtx.beginPath();
        aCtx.moveTo(pt.x, pt.y);
        aCtx.lineTo(pointer.x, pointer.y);
        aCtx.stroke();
      }

      for (let j = i + 1; j < ambientParticles.length; j++) {
        const q = ambientParticles[j];
        const ddx = pt.x - q.x, ddy = pt.y - q.y;
        const dd = Math.hypot(ddx, ddy);
        if (dd < 120) {
          aCtx.strokeStyle = `rgba(${p}, ${(1 - dd / 120) * 0.30})`;
          aCtx.lineWidth = 1.1;
          aCtx.beginPath(); aCtx.moveTo(pt.x, pt.y); aCtx.lineTo(q.x, q.y); aCtx.stroke();
        }
      }
      aCtx.shadowColor = `rgba(${p}, 0.9)`;
      aCtx.shadowBlur = dist < 230 ? 14 : 7;
      aCtx.fillStyle = `rgba(${p}, ${Math.min(1, pt.alpha + (dist < 230 ? 0.35 : 0))})`;
      aCtx.beginPath();
      aCtx.arc(pt.x, pt.y, dist < 230 ? pt.r * 1.45 : pt.r, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.shadowBlur = 0;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const mt = meteors[i];
      mt.x += mt.vx;
      mt.y += mt.vy;
      mt.life -= mt.spark ? 0.045 : 0.024;
      if (mt.life <= 0) {
        meteors.splice(i, 1);
        continue;
      }
      if (mt.spark) {
        aCtx.fillStyle = `rgba(${m}, ${mt.life})`;
        aCtx.beginPath();
        aCtx.arc(mt.x, mt.y, 3.1 * mt.life, 0, Math.PI * 2);
        aCtx.fill();
      } else {
        const tailX = mt.x - (mt.vx / 12) * mt.len;
        const tailY = mt.y - (mt.vy / 12) * mt.len;
        const grad = aCtx.createLinearGradient(mt.x, mt.y, tailX, tailY);
        grad.addColorStop(0, `rgba(${m}, ${mt.life})`);
        grad.addColorStop(1, `rgba(${p}, 0)`);
        aCtx.strokeStyle = grad;
        aCtx.lineWidth = 3.6;
        aCtx.beginPath();
        aCtx.moveTo(mt.x, mt.y);
        aCtx.lineTo(tailX, tailY);
        aCtx.stroke();
      }
    }

    requestAnimationFrame(tickAmbient);
  }

  // ---------------- Web Audio 离线环境音合成器 ----------------
  const audioEngine = {
    ctx: null,
    gain: null,
    oscs: [],
    playing: false,
    chords: {
      blueprint: [220, 277.18, 329.63, 440],
      cyber: [110, 164.81, 207.65, 246.94],
      stellar: [174.61, 220, 261.63, 329.63]
    },
    start(mood) {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          showToast("当前浏览器不支持 Web Audio");
          return;
        }
        this.ctx = new AudioCtx();
        this.gain = this.ctx.createGain();
        this.gain.gain.value = parseFloat($("#musicVolume")?.value || "0.25") * 0.14;
        this.gain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
      this.stopOscs();
      const freqs = this.chords[mood] || this.chords.blueprint;
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        osc.type = mood === "cyber" ? "sawtooth" : "sine";
        osc.frequency.value = f;
        osc.detune.value = (idx - 1.5) * 6;
        filter.type = "lowpass";
        filter.frequency.value = mood === "cyber" ? 420 : 680;
        osc.connect(filter);
        filter.connect(this.gain);
        osc.start();
        this.oscs.push(osc);
      });
      this.playing = true;
      $("#musicPlayBtn").textContent = "❚❚";
    },
    stopOscs() {
      this.oscs.forEach((o) => {
        try { o.stop(); o.disconnect(); } catch {}
      });
      this.oscs = [];
    },
    stop() {
      this.stopOscs();
      this.playing = false;
      $("#musicPlayBtn").textContent = "▶";
    },
    switchMood(mood) {
      if (this.playing) this.start(mood);
    },
    setVolume(v) {
      if (this.gain) this.gain.gain.value = v * 0.14;
    }
  };

  // ---------------- 打字机标题 ----------------
  function startTypewriter() {
    const el = $("#typewriterText");
    if (!el) return;
    const phrases = DATA.profile.headlines;
    let pIdx = 0, cIdx = 0, deleting = false;

    function step() {
      const current = phrases[pIdx];
      if (!deleting) {
        cIdx++;
        el.textContent = current.slice(0, cIdx);
        if (cIdx >= current.length) {
          deleting = true;
          return setTimeout(step, 2200);
        }
        setTimeout(step, 80);
      } else {
        cIdx--;
        el.textContent = current.slice(0, cIdx);
        if (cIdx <= 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          return setTimeout(step, 350);
        }
        setTimeout(step, 40);
      }
    }
    step();
  }

  // ---------------- 渲染封面视觉 ----------------
  function renderVisualHTML(type) {
    if (type === "testcase") {
      return `<div class="project-visual vis-testcase"><div class="vis-bar w80"></div><div class="vis-bar w60"></div><div class="vis-bar w90"></div><div class="vis-bar w60"></div></div>`;
    }
    if (type === "mqtt") {
      return `<div class="project-visual vis-mqtt"><div class="vis-node"></div><div class="vis-node center"></div><div class="vis-node"></div></div>`;
    }
    if (type === "particle") {
      return `<div class="project-visual vis-particle"><div class="vis-ring"></div></div>`;
    }
    return `<div class="project-visual vis-testcase" style="background:linear-gradient(135deg,#0f172a,#334155);"><div class="vis-bar w60"></div><div class="vis-bar w90"></div><div class="vis-bar w80"></div></div>`;
  }

  // ---------------- 渲染首页总览 ----------------
  function renderProfileAndOverview() {
    $("#profileGreeting").textContent = `${getGreeting()}，${DATA.profile.name}`;
    $("#profileSubtitle").textContent = DATA.profile.subtitle;
    $("#profileBio").textContent = DATA.profile.bio;
    $("#profileCoords").textContent = DATA.profile.coords;
    $("#githubProfileLink").href = DATA.profile.github;
    $("#aboutEmail").textContent = DATA.profile.email;
    $("#aboutGithub").href = DATA.profile.github;

    const stats = [
      { value: String(DATA.articles.length).padStart(2, "0"), label: "文章记录" },
      { value: String(DATA.projects.length).padStart(2, "0"), label: "开源仓库" },
      { value: String(DATA.toolbox.length).padStart(2, "0"), label: "常用工具" },
      { value: String(calcUptimeDays()), label: "运行天数" }
    ];
    $("#heroStats").innerHTML = stats.map((s) => `<div class="stat-tile"><strong>${s.value}</strong><span>${s.label}</span></div>`).join("");

    // 旗舰卡片
    const flag = DATA.projects[0];
    $("#flagshipCard").innerHTML = `
      <div>
        <div class="flagship-kicker mono">${flag.badge} · FLAGSHIP SYSTEM</div>
        <h3>${flag.title}</h3>
        <p>${flag.summary}</p>
        <div class="tags-row" style="margin-bottom:0.8rem;">
          ${flag.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
        </div>
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" data-open-article="${flag.articleSlug}">阅读深度复盘 →</button>
          <a class="btn btn-ghost" href="${flag.repo}" target="_blank" rel="noopener noreferrer">GitHub 仓库 ↗</a>
        </div>
      </div>
      <div class="flagship-visual">${renderVisualHTML(flag.visual).replace('class="project-visual ', 'style="height:100%;border:none;border-radius:0;" class="project-visual ')}</div>
    `;

    // 跑马灯（复制两份形成无缝循环）
    const marqueeHTML = DATA.marqueeItems.map((it) => `<span><span class="marquee-dot">●</span>${it}</span>`).join("");
    $("#marqueeTrack").innerHTML = marqueeHTML + marqueeHTML;

    // 最新文章预览
    $("#overviewArticles").innerHTML = DATA.articles.map((a) => `
      <button type="button" class="compact-row" data-open-article="${a.slug}">
        <span class="row-idx">${a.index}</span>
        <div>
          <h4>${a.title}</h4>
          <p>${a.summary}</p>
        </div>
        <span class="row-date mono">${a.date}</span>
      </button>
    `).join("");

    // 迷你知识地图
    $("#overviewKnowledge").innerHTML = DATA.knowledgeMap.map((k) => `
      <button type="button" class="mini-k-card" data-jump-tag="${k.tag}">
        <div class="mini-k-top mono"><span>${k.id}</span><span>${k.count}</span></div>
        <strong>${k.title}</strong>
      </button>
    `).join("");
  }

  // ---------------- 渲染文章档案 ----------------
  function getAllArticleTags() {
    const set = new Set(["全部"]);
    DATA.articles.forEach((a) => a.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }

  function renderArchive() {
    const tags = getAllArticleTags();
    $("#archiveTags").innerHTML = tags.map((t) => `
      <button type="button" class="filter-pill ${state.archiveTag === t ? "active" : ""}" data-archive-tag="${t}">#${t}</button>
    `).join("");

    const q = state.archiveQuery.trim().toLowerCase();
    let list = DATA.articles.filter((a) => {
      const tagOk = state.archiveTag === "全部" || a.tags.includes(state.archiveTag);
      const textOk = !q || (a.title + " " + a.summary + " " + a.tags.join(" ") + " " + a.category).toLowerCase().includes(q);
      return tagOk && textOk;
    });

    list = list.slice().sort((a, b) => state.archiveSort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
    $("#archiveCount").textContent = `${String(list.length).padStart(2, "0")} 份记录`;

    const container = $("#archiveContainer");
    container.className = "archive-list" + (state.archiveMode === "grid" ? " grid-mode" : "");

    if (!list.length) {
      container.innerHTML = `<div class="panel corner-frame liquid" style="text-align:center;color:var(--text-muted);">没有匹配的文章，换个关键词或重置标签试试。</div>`;
      return;
    }

    container.innerHTML = list.map((a) => `
      <article class="article-card corner-frame liquid liquid-glow" data-open-article="${a.slug}">
        <div class="article-card-top mono">
          <span><span class="article-cat">${a.index} · ${a.category}</span> · ${a.date}</span>
          <span>${a.readTime}</span>
        </div>
        <h3>${a.title}</h3>
        <p>${a.summary}</p>
        <div class="article-card-foot">
          <div class="tags-row">${a.tags.map((t) => `<span class="tag">#${t}</span>`).join("")}</div>
          <span class="read-more">阅读全文 →</span>
        </div>
      </article>
    `).join("");
  }

  // ---------------- 渲染作品集 ----------------
  function renderProjects() {
    const langs = ["全部", "Python", "Vue", "HTML"];
    $("#projectLangFilters").innerHTML = langs.map((l) => {
      const cnt = l === "全部" ? DATA.projects.length : DATA.projects.filter((p) => p.lang === l).length;
      return `<button type="button" class="filter-pill ${state.projectLang === l ? "active" : ""}" data-proj-lang="${l}">${l} ${cnt}</button>`;
    }).join("");

    const filtered = state.projectLang === "全部" ? DATA.projects : DATA.projects.filter((p) => p.lang === state.projectLang);
    const featured = filtered.filter((p) => p.group === "featured");
    const course = filtered.filter((p) => p.group === "course");

    const cardTpl = (p, rainbow) => `
      <div class="project-card corner-frame liquid liquid-glow${rainbow ? " liquid-rainbow" : ""}" data-open-project="${p.id}">
        ${renderVisualHTML(p.visual)}
        <div class="project-head mono">
          <span class="lang-chip">${p.lang}</span>
          <span>${p.pushed}</span>
        </div>
        <h3>${p.title}</h3>
        <p>${p.summary}</p>
        <div class="tags-row">${p.tags.slice(0, 4).map((t) => `<span class="tag">${t}</span>`).join("")}</div>
        <div class="project-foot mono">
          <span>${p.name}</span>
          <span style="color:var(--accent);font-weight:700;">按步骤看完 →</span>
        </div>
      </div>
    `;

    $("#featuredProjectsGrid").innerHTML = featured.length ? featured.map((p) => cardTpl(p, true)).join("") : `<div class="panel corner-frame liquid" style="color:var(--text-dim);">当前语言筛选下暂无代表项目</div>`;
    $("#courseProjectsGrid").innerHTML = course.length ? course.map((p) => cardTpl(p, false)).join("") : `<div class="panel corner-frame liquid" style="color:var(--text-dim);">当前语言筛选下暂无课程练习</div>`;
  }

  // ---------------- 渲染知识地图 & 工具箱 & 关于 ----------------
  function renderKnowledgeToolboxAndAbout() {
    $("#fullKnowledgeGrid").innerHTML = DATA.knowledgeMap.map((k) => `
      <button type="button" class="k-card corner-frame liquid liquid-glow" data-jump-tag="${k.tag}">
        <div class="k-card-top mono"><span>DOMAIN // ${k.id}</span><span>${k.count}</span></div>
        <h3>${k.title}</h3>
        <p>${k.desc}</p>
      </button>
    `).join("");

    $("#toolboxGrid").innerHTML = DATA.toolbox.map((t) => `
      <div class="tool-card corner-frame liquid">
        <span class="eyebrow mono">${t.group}</span>
        <h4>${t.name}</h4>
        <p>${t.desc}</p>
      </div>
    `).join("");

    $("#skillsContainer").innerHTML = DATA.skills.map((s) => `
      <div>
        <div class="skill-top"><span>${s.name}</span><span class="mono" style="color:var(--accent);">${s.level}%</span></div>
        <div class="skill-track"><div class="skill-fill" style="width:${s.level}%;"></div></div>
      </div>
    `).join("");

    $("#timelineContainer").innerHTML = DATA.timeline.map((tl) => `
      <div class="tl-item">
        <div class="tl-date mono">${tl.date}</div>
        <h4>${tl.title}</h4>
        <p>${tl.desc}</p>
      </div>
    `).join("");
  }

  // ---------------- 弹窗：文章阅读器（含进度条、TOC、复制代码） ----------------
  function openArticle(slug) {
    const a = DATA.articles.find((x) => x.slug === slug);
    if (!a) return;
    $("#articleModalMeta").textContent = `${a.index} · ${a.category} · ${a.date} · ${a.readTime}`;
    const bodyHTML = `
      <h1>${a.title}</h1>
      <div class="tags-row" style="margin-bottom:1.1rem;">${a.tags.map((t) => `<span class="tag">#${t}</span>`).join("")}</div>
      ${a.sections.map((sec) => `
        <section id="sec-${sec.id}">
          <h2>${sec.heading}</h2>
          ${sec.body.map((p) => `<p>${p}</p>`).join("")}
          ${sec.code ? `
            <div class="code-block">
              <div class="code-head">
                <span>${sec.code.label}</span>
                <button type="button" class="copy-code-btn" data-copy-code="${encodeURIComponent(sec.code.content)}">复制代码</button>
              </div>
              <pre><code>${sec.code.content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>
            </div>
          ` : ""}
        </section>
      `).join("")}
    `;
    $("#articleContent").innerHTML = bodyHTML;
    $("#articleToc").innerHTML = `
      <h4 class="mono">TABLE OF CONTENTS</h4>
      ${a.sections.map((sec) => `<a href="#sec-${sec.id}" data-toc-target="sec-${sec.id}">${sec.heading}</a>`).join("")}
    `;
    const scrollBox = $("#articleScrollBody");
    scrollBox.scrollTop = 0;
    $("#articleProgressBar").style.width = "0%";
    $("#articleModal").classList.add("open");
    $("#articleModal").setAttribute("aria-hidden", "false");
  }

  // ---------------- 弹窗：作品详情 ----------------
  function esc(s) {
    return String(s).replace(/[&<>]/g, (c) => {
      if (c === "&") return "&" + "amp;";
      if (c === "<") return "&" + "lt;";
      return "&" + "gt;";
    });
  }

  function openProject(id) {
    const list = DATA.projects;
    const index = list.findIndex((x) => x.id === id);
    const p = list[index];
    if (!p) return;
    const steps = p.steps || [];
    const prev = list[index - 1];
    const next = list[index + 1];

    $("#walkToc").innerHTML = `
      <p class="mono">往下看 · ${steps.length} 步</p>
      ${steps.map((step, i) => `<a href="#step-${p.id}-${i}" data-step-link="step-${p.id}-${i}"><b>${String(i + 1).padStart(2, "0")}</b> ${esc(step.title)}</a>`).join("")}
    `;
    $("#walkArticle").innerHTML = `
      <button type="button" class="walk-back" data-nav="projects">← 返回作品集</button>
      <p class="mono walk-kicker">${esc(p.badge)} · ${esc(p.pushed)}</p>
      <h2 class="walk-title">${esc(p.title)}</h2>
      <p class="walk-summary">${esc(p.summary)}</p>
      <div class="tags-row">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      <div class="walk-rail">
        ${steps.map((step, i) => `
          <section class="walk-step" id="step-${p.id}-${i}">
            <div class="walk-no mono">${String(i + 1).padStart(2, "0")}</div>
            <div class="walk-card corner-frame liquid">
              <h3>${esc(step.title)}</h3>
              <p>${esc(step.body)}</p>
              ${step.error ? `<div class="walk-error"><strong>做到这里遇到的问题</strong><p>${esc(step.error)}</p></div>` : ""}
            </div>
          </section>
        `).join("")}
      </div>
      <div class="walk-end">
        <a class="btn btn-primary" href="${p.repo}" target="_blank" rel="noopener noreferrer">打开仓库 ↗</a>
        ${p.articleSlug ? `<button type="button" class="btn btn-outline liquid-btn" data-open-article="${p.articleSlug}">相关笔记</button>` : ""}
      </div>
      <div class="walk-pager">
        ${prev ? `<button type="button" data-open-project="${prev.id}">← ${esc(prev.title)}</button>` : `<span></span>`}
        ${next ? `<button type="button" data-open-project="${next.id}">${esc(next.title)} →</button>` : `<span></span>`}
      </div>
    `;

    $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-walk"));
    $$("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("nav-item") || btn.classList.contains("mtab")) {
        btn.classList.toggle("active", btn.dataset.nav === "projects");
      }
    });
    state.view = "projects";
    history.replaceState(null, "", "#project/" + id);
    window.scrollTo(0, 0);
    markWalk();
  }

  function markWalk() {
    if (!$("#view-walk")?.classList.contains("active")) return;
    const links = $$("#walkToc a");
    const sections = $$("#walkArticle .walk-step");
    if (!links.length || !sections.length) return;
    let current = sections[0].id;
    sections.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= 140) current = sec.id;
    });
    links.forEach((a) => a.classList.toggle("is-active", a.dataset.stepLink === current));
  }

  function closeModal(id) {
    const el = $("#" + id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  // ---------------- ⌘K 命令面板 ----------------
  function renderCmdResults(query = "") {
    const q = query.trim().toLowerCase();
    const groups = [];

    const navActions = [
      { label: "总览 · Overview", sub: "频道", run: () => navigateTo("overview") },
      { label: "文章档案 · Archive", sub: "频道", run: () => navigateTo("intel") },
      { label: "开源作品集 · Projects", sub: "频道", run: () => navigateTo("projects") },
      { label: "知识地图与工具箱 · Toolbox", sub: "频道", run: () => navigateTo("toolbox") },
      { label: "粒子实验终端 · Lab", sub: "互动", run: () => navigateTo("lab") },
      { label: "关于我与时间线 · About", sub: "频道", run: () => navigateTo("about") }
    ].filter((i) => !q || i.label.toLowerCase().includes(q));

    const quickActions = [
      ...PALETTES.slice(0, 6).map((p) => ({ label: `切换配色：${p.name}（${p.mode === "light" ? "浅色" : "深色"}）`, sub: "外观", run: () => applyTheme(p.id) })),
      { label: "切换配色：陶土 / 湖蓝 / 抹茶 / 奶油白…", sub: "16套", run: () => { $("#palettePopover").classList.add("open"); $("#paletteTrigger").setAttribute("aria-expanded", "true"); } },
      { label: "发射一道流星雨", sub: "彩蛋", run: () => { for (let i = 0; i < 4; i++) spawnMeteor(Math.random() * aW * 0.7, Math.random() * aH * 0.45); showToast("流星已发射 ✦"); } },
      { label: "重播开场共鸣动画", sub: "互动", run: () => playBootIntro() },
      { label: "复制联系邮箱", sub: DATA.profile.email, run: () => copyText(DATA.profile.email, "邮箱已复制：" + DATA.profile.email) }
    ].filter((i) => !q || i.label.toLowerCase().includes(q));

    const matchedArticles = DATA.articles
      .filter((a) => !q || (a.title + " " + a.tags.join(" ")).toLowerCase().includes(q))
      .map((a) => ({ label: `${a.index} · ${a.title}`, sub: "文章", run: () => openArticle(a.slug) }));

    const matchedProjects = DATA.projects
      .filter((p) => !q || (p.title + " " + p.name + " " + p.tags.join(" ")).toLowerCase().includes(q))
      .map((p) => ({ label: p.title, sub: p.lang, run: () => openProject(p.id) }));

    if (matchedArticles.length) groups.push({ title: "ARTICLES · 文章", items: matchedArticles });
    if (matchedProjects.length) groups.push({ title: "PROJECTS · 作品", items: matchedProjects });
    if (navActions.length) groups.push({ title: "NAVIGATION · 频道", items: navActions });
    if (quickActions.length) groups.push({ title: "COMMANDS · 快捷操作", items: quickActions });

    const container = $("#cmdResults");
    container.innerHTML = groups.length
      ? groups.map((g, gi) => `
          <div class="cmd-group-label">${g.title}</div>
          ${g.items.map((it, ii) => `<button type="button" class="cmd-item" data-cmd-g="${gi}" data-cmd-i="${ii}"><span>${it.label}</span><small class="mono">${it.sub}</small></button>`).join("")}
        `).join("")
      : `<div style="padding:1.2rem;text-align:center;color:var(--text-dim);">未找到匹配项</div>`;

    container.onclick = (e) => {
      const btn = e.target.closest("[data-cmd-g]");
      if (!btn) return;
      const g = groups[Number(btn.dataset.cmdG)];
      const it = g && g.items[Number(btn.dataset.cmdI)];
      if (it) {
        closeModal("cmdModal");
        it.run();
      }
    };
  }

  function openCmdPalette(prefill = "") {
    $("#cmdInput").value = prefill;
    renderCmdResults(prefill);
    $("#cmdModal").classList.add("open");
    $("#cmdModal").setAttribute("aria-hidden", "false");
    setTimeout(() => $("#cmdInput").focus(), 40);
  }

  // ---------------- 实验终端：迷你粒子宇宙（致敬 particle-ultra） ----------------
  const labCanvas = $("#labCanvas");
  const lCtx = labCanvas.getContext("2d");
  let lW = 0, lH = 0;
  let labParticles = [];
  const labMouse = { x: -999, y: -999, active: false };
  let labTime = 0, lastFpsTime = performance.now(), frames = 0;

  function resizeLabCanvas() {
    const rect = labCanvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    lW = rect.width;
    lH = rect.height;
    labCanvas.width = lW * dpr;
    labCanvas.height = lH * dpr;
    lCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initLabParticles();
  }

  function initLabParticles() {
    labParticles = [];
    for (let i = 0; i < state.labCount; i++) {
      labParticles.push({
        x: Math.random() * (lW || 700),
        y: Math.random() * (lH || 430),
        vx: 0,
        vy: 0,
        phase: (i / state.labCount) * Math.PI * 2,
        row: i % 24,
        col: Math.floor(i / 24),
        hue: (i * 0.7) % 360
      });
    }
  }

  function triggerLabBurst() {
    const cx = lW / 2, cy = lH / 2;
    labParticles.forEach((p) => {
      const dx = p.x - cx, dy = p.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      const force = 7 + Math.random() * 8;
      p.vx += (dx / d) * force;
      p.vy += (dy / d) * force;
    });
  }


  let _labTextPts = null;
  function labTextPoints() {
    if (_labTextPts) return _labTextPts;
    const c = document.createElement("canvas"); c.width = c.height = 160;
    const g = c.getContext("2d"); g.font = "bold 128px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("帅", 80, 86);
    const d = g.getImageData(0, 0, 160, 160).data, pts = [];
    for (let y = 0; y < 160; y += 3) for (let x = 0; x < 160; x += 3)
      if (d[(y * 160 + x) * 4 + 3] > 120) pts.push([x / 160, y / 160]);
    _labTextPts = pts.length ? pts : [[0.5, 0.5]];
    return _labTextPts;
  }
  function tickLab(now) {
    requestAnimationFrame(tickLab);
    if (state.view !== "lab" || !lW) return;
    labTime += 0.018;
    frames++;
    if (now - lastFpsTime >= 600) {
      const fps = Math.round((frames * 1000) / (now - lastFpsTime));
      $("#labTelemetry").textContent = `FPS ${fps} · NODES ${labParticles.length}`;
      frames = 0;
      lastFpsTime = now;
    }

    lCtx.fillStyle = "rgba(6, 9, 19, 0.22)";
    lCtx.fillRect(0, 0, lW, lH);

    const cx = lW / 2, cy = lH / 2;
    const cols = Math.max(1, Math.ceil(labParticles.length / 20));

    for (let i = 0; i < labParticles.length; i++) {
      const p = labParticles[i];
      let tx = cx, ty = cy;

      const ratio = i / labParticles.length, R = Math.min(lW, lH);
      if (state.labMode === "orbit") {
        const radius = R * (0.30 + (i % 4) * 0.065);
        const angle = p.phase + labTime * (i % 2 === 0 ? 1 : -0.7);
        tx = cx + Math.cos(angle) * radius; ty = cy + Math.sin(angle) * radius * 0.62;
      } else if (state.labMode === "matrix") {
        const gx = (i % cols) / Math.max(1, cols - 1);
        const gy = Math.floor(i / cols) / Math.max(1, Math.ceil(labParticles.length / cols) - 1);
        tx = 64 + gx * (lW - 128); ty = 54 + gy * (lH - 110) + Math.sin(labTime * 2 + gx * 6) * 12;
      } else if (state.labMode === "sphere") {
        const th = Math.acos(1 - 2 * ratio), ph = p.phase * 8 + labTime * 0.8;
        tx = cx + Math.sin(th) * Math.cos(ph) * R * 0.46; ty = cy + Math.cos(th) * R * 0.46;
      } else if (state.labMode === "spiral") {
        const a = ratio * Math.PI * 10 + labTime, r = ratio * R * 0.48;
        tx = cx + Math.cos(a) * r; ty = cy + Math.sin(a) * r * 0.8;
      } else if (state.labMode === "heart") {
        const t = p.phase, sc = R * 0.027;
        tx = cx + 16 * Math.pow(Math.sin(t), 3) * sc;
        ty = cy - (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * sc + Math.sin(labTime*3)*4;
      } else if (state.labMode === "text") {
        const pts = labTextPoints(); const q = pts[i % pts.length] || [0.5, 0.5];
        tx = cx + (q[0] - 0.5) * R * 1.05; ty = cy + (q[1] - 0.5) * R * 1.05;
      } else if (state.labMode === "galaxy") {
        const arm = i % 3, a = ratio * 7 + arm * 2.1 + labTime * 0.6, r = Math.pow(ratio, 0.7) * R * 0.5;
        tx = cx + Math.cos(a) * r; ty = cy + Math.sin(a) * r * 0.55;
      } else if (state.labMode === "grid") {
        const gx = (i % cols) / Math.max(1, cols - 1), gy = Math.floor(i / cols) / Math.max(1, Math.ceil(labParticles.length / cols) - 1);
        tx = 50 + gx * (lW - 100); ty = 44 + gy * (lH - 88) + Math.sin(labTime * 2.4 + gx * 9 + gy * 7) * 7;
      } else if (state.labMode === "fireworks") {
        const cyc = (labTime * 0.55 + (i % 5) * 0.2) % 1, boom = cyc < 0.75 ? cyc / 0.75 : 1;
        const ox = cx + ((i % 5) - 2) * lW * 0.17, oy = cy - R * 0.08 + ((i % 3) - 1) * 26;
        tx = ox + Math.cos(p.phase) * boom * R * 0.22; ty = oy + Math.sin(p.phase) * boom * R * 0.22 + boom * boom * 34;
      } else {
        tx = 42 + ratio * (lW - 84);
        ty = cy + Math.sin(ratio * 10 + labTime * 3.2) * 80 * Math.cos(ratio * 3 - labTime);
      }

      p.vx += (tx - p.x) * 0.032;
      p.vy += (ty - p.y) * 0.032;

      if (labMouse.active) {
        const dx = labMouse.x - p.x;
        const dy = labMouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 150 && dist > 1) {
          p.vx += (dx / dist) * 0.9;
          p.vy += (dy / dist) * 0.9;
        }
      }

      p.vx *= 0.87;
      p.vy *= 0.87;
      p.x += p.vx;
      p.y += p.vy;

      lCtx.fillStyle = state.theme === "cyber"
        ? `hsla(${75 + (i % 45)}, 100%, 62%, 0.9)`
        : state.theme === "stellar"
        ? `hsla(${195 + (i % 65)}, 95%, 68%, 0.9)`
        : `hsla(${205 + (i % 55)}, 95%, 68%, 0.9)`;
      lCtx.beginPath();lCtx.arc(p.x,p.y,2.1,0,7);lCtx.fill();
    }
  }


  // ---------------- 实验终端：三项目切换 + 演示 ----------------
  const LAB_PROJECTS = ["particle-ultra", "ai-testcase-studio", "mqtt-demo"];
  function renderLabAside(id) {
    const proj = DATA.projects.find((x) => x.id === id); if (!proj) return;
    $("#labAside").innerHTML = `
      <div class="eyebrow mono">FLAGSHIP · 代表项目</div>
      <h3>${proj.title}</h3>
      <p class="section-desc" style="font-size:0.88rem;margin:0.5rem 0;">${proj.summary}</p>
      <div class="lab-aside-tags">${(proj.tags || []).map((t) => `<span class="tag">${t}</span>`).join("")}</div>
      <ul style="margin:0;padding-left:1.1rem;font-size:0.86rem;line-height:1.9;">${(proj.highlights || []).slice(0, 3).map((h) => `<li>${h}</li>`).join("")}</ul>
      <div class="lab-aside-links">
        <a class="btn btn-primary" href="${proj.repo}" target="_blank" rel="noopener">GitHub 仓库 ↗</a>
        ${proj.articleSlug ? `<button type="button" class="btn btn-outline" data-open-article="${proj.articleSlug}">读对应文章 →</button>` : ""}
      </div>`;
  }
  function switchLabProject(id) {
    $$("[data-lab-project]").forEach((b) => b.classList.toggle("active", b.dataset.labProject === id));
    $$("[data-lab-panel]").forEach((pn) => pn.classList.toggle("active", pn.dataset.labPanel === id));
    renderLabAside(id);
    if (id === "particle-ultra") requestAnimationFrame(resizeLabCanvas);
    if (id === "mqtt-demo") startIotSim();
    if (id === "ai-testcase-studio" && !$("#tcResults .tc-table")) genTestCases();
  }
  // 测例工坊 mock
  let tcMethod = "等价类划分";
  function genTestCases() {
    const req = ($("#tcReq").value || "未命名需求").trim().slice(0, 40);
    const bank = {
      "等价类划分": [["有效输入正常提交","填入合法参数并提交","提交成功，进入下一步","P0"],["无效输入被拦截","填入非法参数并提交","提示错误，不提交","P0"],["空输入校验","留空直接提交","提示必填","P1"],["超长输入截断/报错","输入超长文本","按规则截断或报错","P1"],["特殊字符处理","输入符号与空格组合","正确转义或提示","P2"]],
      "边界值分析": [["下边界值","取最小允许值提交","正常通过","P0"],["下边界-1","取最小值减一","被拦截并提示","P0"],["上边界值","取最大值提交","正常通过","P0"],["上边界+1","取最大值加一","被拦截并提示","P0"],["临界时间点","在过期临界秒提交","按规则判定有效/失效","P1"],["次数临界","第 3 次失败后重试","触发锁定","P1"]],
      "判定表": [["条件全满足","所有条件为真时提交","执行主动作","P0"],["单条件不满足","逐一置假其余为真","给出对应提示","P0"],["多条件不满足","两个以上条件为假","提示优先级正确","P1"],["条件互斥组合","构造互斥条件","不崩溃，提示明确","P1"]],
      "场景法": [["主流程走通","按正常路径完整操作","全流程成功","P0"],["中途放弃再回来","操作一半退出重进","状态恢复或明确重置","P1"],["重复提交","连点提交按钮","只生效一次","P1"],["网络中断恢复","断网操作后恢复","有重试且数据不丢","P2"],["异常分支","触发锁定/过期分支","进入异常流程并可恢复","P0"]]
    };
    const rows = bank[tcMethod] || bank["等价类划分"];
    $("#tcResults").innerHTML = `<p class="lab-note">需求：${req}… · 方法：${tcMethod} · 演示数据</p>
      <table class="tc-table"><thead><tr><th>复核</th><th>用例标题</th><th>步骤</th><th>预期</th><th>优先级</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td><input type="checkbox" class="tc-check" aria-label="复核通过"></td><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody></table>`;
    $$(".tc-check").forEach((c) => c.addEventListener("change", () => c.closest("tr").classList.toggle("done", c.checked)));
  }
  // 物联网模拟
  const iot = { timer: null, running: true, hist: [0,1,2].map((k)=>Array.from({length:40},(_,j)=>26+k*1.4+Math.sin(j/5+k*2)*2.2+Math.random()*0.8)), devs: [
    { id: "sensor-01", t: 26.5, h: 58 }, { id: "sensor-02", t: 28.2, h: 61 }, { id: "sensor-03", t: 24.8, h: 55 }] };
  function iotTick() {
    iot.devs.forEach((d, i) => {
      d.t = Math.max(18, Math.min(36, d.t + (Math.random() - 0.46) * 1.6));
      d.h = Math.max(30, Math.min(85, d.h + (Math.random() - 0.5) * 4));
      iot.hist[i].push(d.t); if (iot.hist[i].length > 40) iot.hist[i].shift();
      if (d.t > 30) {
        const li = document.createElement("li");
        li.textContent = `${new Date().toLocaleTimeString("zh-CN", { hour12: false })} ${d.id} 温度 ${d.t.toFixed(1)}°C 超阈值`;
        const ul = $("#iotAlerts"); const em=ul.querySelector(".iot-empty"); if(em) em.remove(); ul.prepend(li); while (ul.children.length > 6) ul.lastChild.remove();
      }
    });
    $("#iotCards").innerHTML = iot.devs.map((d) => `<div class="iot-card ${d.t > 30 ? "hot" : ""}"><span class="mono">${d.id}</span><b>${d.t.toFixed(1)}°C</b><span>湿度 ${d.h.toFixed(0)}% · ${d.t > 30 ? "告警" : "在线"}</span></div>`).join("");
    const cv = $("#iotChart"), g = cv.getContext("2d"), W = cv.width, H = cv.height;
    const L=38,Rr=12,T=24,B=24,pw=W-L-Rr,ph=H-T-B,lo=15,hi=40;
    const Y=(v)=>T+ph-(v-lo)/(hi-lo)*ph, X=(j)=>L+j/39*pw;
    g.clearRect(0, 0, W, H); g.font="11px monospace";
    [15,20,25,30,35,40].forEach((v)=>{g.strokeStyle="rgba(148,163,184,.22)";g.beginPath();g.moveTo(L,Y(v));g.lineTo(W-Rr,Y(v));g.stroke();g.fillStyle="#94a3b8";g.fillText(v+"°",6,Y(v)+4);});
    g.fillStyle="#94a3b8";g.fillText("近 48 秒 →",W-92,H-6);
    g.strokeStyle = "rgba(239,68,68,.85)"; g.setLineDash([5, 5]); g.beginPath();
    g.moveTo(L, Y(30)); g.lineTo(W-Rr, Y(30)); g.stroke(); g.setLineDash([]);
    g.fillStyle="#ef4444";g.fillText("阈值 30°C",L+4,Y(30)-5);
    ["#38bdf8", "#a78bfa", "#2dd4bf"].forEach((color, i) => {
      g.strokeStyle = color; g.lineWidth = 2.2; g.beginPath();
      iot.hist[i].forEach((v, j) => { j ? g.lineTo(X(j), Y(v)) : g.moveTo(X(j), Y(v)); });
      g.stroke();
      g.fillStyle=color;g.fillRect(L+i*118,7,14,4);g.fillStyle="#cbd5e1";g.fillText(iot.devs[i].id,L+i*118+19,13);
    });
    const ul0=$("#iotAlerts"); if(ul0 && !ul0.querySelector("li:not(.iot-empty)")) ul0.innerHTML='<li class="iot-empty">暂无告警，温度都在阈值内</li>';
  }
  function startIotSim() { if (!iot.timer) { iotTick(); iot.timer = setInterval(() => { if (iot.running) iotTick(); }, 1200); } }

  // ---------------- QA 小工具：边界值速算器 ----------------
  function updateBoundaryValues() {
    const min = parseInt($("#bvMin").value, 10);
    const max = parseInt($("#bvMax").value, 10);
    const out = $("#bvResults");
    if (isNaN(min) || isNaN(max) || min >= max) {
      out.innerHTML = `<span class="bv-bad">请输入有效的整数区间（MIN &lt; MAX）</span>`;
      return;
    }
    const mid = Math.floor((min + max) / 2);
    const rows = [
      { label: "下越界 (MIN - 1)", val: min - 1, cls: "bv-bad" },
      { label: "下边界 (MIN)", val: min, cls: "bv-ok" },
      { label: "次下边界 (MIN + 1)", val: min + 1, cls: "bv-ok" },
      { label: "中间正常值 (MID)", val: mid, cls: "bv-ok" },
      { label: "次上边界 (MAX - 1)", val: max - 1, cls: "bv-ok" },
      { label: "上边界 (MAX)", val: max, cls: "bv-ok" },
      { label: "上越界 (MAX + 1)", val: max + 1, cls: "bv-bad" }
    ];
    out.innerHTML = rows.map((r) => `<div class="bv-line"><span>${r.label}</span><span class="${r.cls}">${r.val}</span></div>`).join("");
  }

  // ---------------- 实时时钟 ----------------
  function startClock() {
    const el = $("#statusClock");
    const update = () => {
      const now = new Date();
      el.textContent = now.toTimeString().slice(0, 8);
    };
    update();
    setInterval(update, 1000);
  }

  // ---------------- 事件绑定 ----------------
  function bindEvents() {
    // 右上角 16 色外观配色选择器
    const palTrigger = $("#paletteTrigger");
    const palPop = $("#palettePopover");
    palTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !palPop.classList.contains("open");
      palPop.classList.toggle("open", willOpen);
      palTrigger.setAttribute("aria-expanded", String(willOpen));
    });
    $("#paletteResetBtn").addEventListener("click", () => {
      applyTheme("blueprint");
      showToast("已恢复默认配色：战术蓝图");
    });
    palPop.addEventListener("click", (e) => {
      const pill = e.target.closest("[data-palette-id]");
      if (pill) {
        applyTheme(pill.dataset.paletteId);
        const active = getActivePalette();
        showToast(`已切换配色：${active.name}`);
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".palette-wrap") && palPop.classList.contains("open")) {
        palPop.classList.remove("open");
        palTrigger.setAttribute("aria-expanded", "false");
      }
    });

    // 开场动画跳过 / 重播
    $("#bootOverlay").addEventListener("click", skipBootIntro);
    $("#replayIntroBtn").addEventListener("click", playBootIntro);

    // 导航
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        navigateTo(navBtn.dataset.nav);
        return;
      }

      const openArt = e.target.closest("[data-open-article]");
      if (openArt) {
        openArticle(openArt.dataset.openArticle);
        return;
      }

      const openArtClose = e.target.closest("[data-open-article-close]");
      if (openArtClose) {
        closeModal("projectModal");
        openArticle(openArtClose.dataset.openArticleClose);
        return;
      }

      const openProj = e.target.closest("[data-open-project]");
      if (openProj) {
        openProject(openProj.dataset.openProject);
        return;
      }

      const jumpTag = e.target.closest("[data-jump-tag]");
      if (jumpTag) {
        state.archiveTag = jumpTag.dataset.jumpTag;
        renderArchive();
        navigateTo("intel");
        return;
      }

      const aTag = e.target.closest("[data-archive-tag]");
      if (aTag) {
        state.archiveTag = aTag.dataset.archiveTag;
        renderArchive();
        return;
      }

      const pLang = e.target.closest("[data-proj-lang]");
      if (pLang) {
        state.projectLang = pLang.dataset.projLang;
        renderProjects();
        return;
      }

      const vt = e.target.closest("[data-archive-view]");
      if (vt) {
        state.archiveMode = vt.dataset.archiveView;
        $$("[data-archive-view]").forEach((b) => b.classList.toggle("active", b === vt));
        renderArchive();
        return;
      }

      const closeBtn = e.target.closest("[data-close]");
      if (closeBtn) {
        closeModal(closeBtn.dataset.close);
        return;
      }

      const copyCodeBtn = e.target.closest("[data-copy-code]");
      if (copyCodeBtn) {
        copyText(decodeURIComponent(copyCodeBtn.dataset.copyCode), "代码已复制");
        return;
      }

      const tocLink = e.target.closest("[data-toc-target]");
      if (tocLink) {
        e.preventDefault();
        const target = document.getElementById(tocLink.dataset.tocTarget);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      // 点击空白背景发射流星
      if (!e.target.closest("button, a, input, select, .corner-frame, .topbar-inner, .statusbar, .mobile-tabbar, .modal, #rightside, .pet")) {
        for (let i = 0; i < 4; i++) spawnMeteor(e.clientX + (Math.random() - 0.5) * 160, e.clientY + (Math.random() - 0.5) * 90);
      }
    });

    // 头像脉冲
    $("#avatarPulseBtn").addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      for (let i = 0; i < 3; i++) spawnMeteor(r.left + r.width / 2, r.top + r.height / 2);
      showToast("星光脉冲已发射 ✦");
    });

    // 邮箱复制
    ["#copyEmailBtnHero", "#aboutCopyEmail", "#statusCopyEmail"].forEach((sel) => {
      $(sel)?.addEventListener("click", () => copyText(DATA.profile.email, "邮箱已复制：" + DATA.profile.email));
    });

    // Hero 内联搜索
    const heroSearch = $("#heroSearchInput");
    heroSearch.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        openCmdPalette(heroSearch.value);
      }
    });
    heroSearch.addEventListener("input", () => {
      $("#heroSearchClear").style.display = heroSearch.value ? "block" : "none";
    });
    $("#heroSearchClear").addEventListener("click", () => {
      heroSearch.value = "";
      $("#heroSearchClear").style.display = "none";
    });

    // 文章搜索 & 排序
    $("#archiveSearch").addEventListener("input", (e) => {
      state.archiveQuery = e.target.value;
      renderArchive();
    });
    $("#archiveSort").addEventListener("change", (e) => {
      state.archiveSort = e.target.value;
      renderArchive();
    });

    // ⌘K 命令面板
    $("#cmdTrigger").addEventListener("click", () => openCmdPalette());
    $("#cmdInput").addEventListener("input", (e) => renderCmdResults(e.target.value));

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openCmdPalette();
      } else if (e.key === "Escape") {
        ["cmdModal", "articleModal", "projectModal"].forEach(closeModal);
        $("#palettePopover")?.classList.remove("open");
        $("#paletteTrigger")?.setAttribute("aria-expanded", "false");
      }
    });

    // 文章阅读进度条
    $("#articleScrollBody").addEventListener("scroll", (e) => {
      const box = e.currentTarget;
      const pct = box.scrollHeight > box.clientHeight ? (box.scrollTop / (box.scrollHeight - box.clientHeight)) * 100 : 100;
      $("#articleProgressBar").style.width = pct.toFixed(1) + "%";
    });

    $("#projectScrollBody").addEventListener("scroll", (e) => {
      const box = e.currentTarget;
      const pct = box.scrollHeight > box.clientHeight ? (box.scrollTop / (box.scrollHeight - box.clientHeight)) * 100 : 100;
      $("#projectProgressBar").style.width = pct.toFixed(1) + "%";
      markStep(box);
    });
    $("#walkToc").addEventListener("click", (e) => {
      const link = e.target.closest("[data-step-link]");
      if (!link) return;
      e.preventDefault();
      document.getElementById(link.dataset.stepLink)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // 全屏
    $("#fullscreenBtn").addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    });

    // 状态栏 NEXT →
    $("#nextViewBtn").addEventListener("click", () => {
      const idx = (VIEWS.indexOf(state.view) + 1) % VIEWS.length;
      navigateTo(VIEWS[idx]);
    });

    // 音乐播放器
    $("#musicPlayBtn").addEventListener("click", () => {
      if (audioEngine.playing) {
        audioEngine.stop();
      } else {
        audioEngine.start($("#musicTrackSelect").value);
        showToast("环境音已开启（离线合成）");
      }
    });
    $("#musicTrackSelect").addEventListener("change", (e) => {
      audioEngine.switchMood(e.target.value);
    });
    $("#musicVolume").addEventListener("input", (e) => {
      audioEngine.setVolume(parseFloat(e.target.value));
    });

    // 实验终端控制
    $$("[data-lab-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.labMode = btn.dataset.labMode;
        $$("[data-lab-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        $("#labModeLabel").textContent = "MODE: " + state.labMode.toUpperCase();
      });
    });
    $("#labBurstBtn").addEventListener("click", triggerLabBurst);
    $("#labCountRange").addEventListener("input", (e) => {
      state.labCount = parseInt(e.target.value, 10);
      initLabParticles();
    });
    labCanvas.addEventListener("mousemove", (e) => {
      const r = labCanvas.getBoundingClientRect();
      labMouse.x = e.clientX - r.left;
      labMouse.y = e.clientY - r.top;
      labMouse.active = true;
    });
    labCanvas.addEventListener("mouseleave", () => { labMouse.active = false; });
    labCanvas.addEventListener("click", triggerLabBurst);


    $$("[data-lab-project]").forEach((btn) => btn.addEventListener("click", () => switchLabProject(btn.dataset.labProject)));
    $$("[data-tc-method]").forEach((btn) => btn.addEventListener("click", () => {
      tcMethod = btn.dataset.tcMethod;
      $$("[data-tc-method]").forEach((b) => b.classList.toggle("active", b === btn));
    }));
    $("#tcGenBtn").addEventListener("click", genTestCases);
    $("#iotToggleBtn").addEventListener("click", (e) => {
      iot.running = !iot.running;
      e.currentTarget.textContent = iot.running ? "暂停" : "开始";
    });
    renderLabAside("particle-ultra");
    // 边界值计算器
    ["#bvMin", "#bvMax"].forEach((sel) => $(sel).addEventListener("input", updateBoundaryValues));
    $("#bvCopyBtn").addEventListener("click", () => {
      const min = parseInt($("#bvMin").value, 10);
      const max = parseInt($("#bvMax").value, 10);
      if (isNaN(min) || isNaN(max) || min >= max) return showToast("请输入有效区间");
      const mid = Math.floor((min + max) / 2);
      const txt = `边界值测试清单 [${min}, ${max}]:\n下越界: ${min - 1}\n下边界: ${min}\n次下边界: ${min + 1}\n中间值: ${mid}\n次上边界: ${max - 1}\n上边界: ${max}\n上越界: ${max + 1}`;
      copyText(txt, "边界值清单已复制");
    });

    // 鼠标坐标 HUD & 全局滚动进度
    window.addEventListener("mousemove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      const hud = $("#cursorHud");
      if (hud) hud.textContent = `X ${String(e.clientX).padStart(4, "0")} · Y ${String(e.clientY).padStart(4, "0")}`;
    });

    window.addEventListener("scroll", () => {
      const doc = document.documentElement;
      const pct = doc.scrollHeight > doc.clientHeight ? (window.scrollY / (doc.scrollHeight - doc.clientHeight)) * 100 : 0;
      $("#scrollProgress").style.width = pct.toFixed(1) + "%";
      const sp = $("#scrollPercent");
      if (sp) sp.textContent = String(Math.round(pct));
      markWalk();
    });

    window.addEventListener("resize", () => {
      resizeAmbient();
      if (state.view === "lab") resizeLabCanvas();
    });
  }

  // ---------------- 右下角：Live2D + Butterfly 圆钮 ----------------
  function initRightside() {
    const hide = $("#rightside-config-hide");
    const gear = $("#rightside-config");
    const up = $("#go-up");
    if (!hide || !gear || !up) return;

    gear.addEventListener("click", () => {
      const open = hide.classList.toggle("show");
      gear.classList.toggle("is-open", open);
      gear.setAttribute("aria-expanded", String(open));
    });

    $("#darkmode").addEventListener("click", () => {
      const dark = getActivePalette().mode === "dark";
      applyTheme(dark ? "blueprint" : "cyber");
    });

    $("#hide-aside-btn").addEventListener("click", () => {
      const on = document.body.classList.toggle("aside-single");
      $("#hide-aside-btn").classList.toggle("is-on", on);
    });

    up.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initPet() {
    const imgs = [
      "data:image/jpeg;base64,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",
      "data:image/jpeg;base64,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",
      "data:image/jpeg;base64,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",
      "data:image/jpeg;base64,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",
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAIIAggDASIAAhEBAxEB/8QAHAAAAgIDAQEAAAAAAAAAAAAAAQIAAwQFBgcI/8QASBAAAQQABAQEAgcGBAMGBwEAAQACAxEEEiExBUFRYQYTInEygRQjQlKRobEHFTNicsEkJUPRNDWCFlOi4fDxJkRUY3OSspP/xAAZAQEBAQEBAQAAAAAAAAAAAAAAAQIDBAX/xAAlEQEBAAICAgICAgMBAAAAAAAAAQIRAzESITJBBBNCURQiUmH/2gAMAwEAAhEDEQA/ANhuoltMvI9YhEJUzEVyvi8f4nb/AEmn/wAS08FmGQH7pH5LeeKwfpQobw6/Jy0sDM7so0sLxcvzezi+Dmo/gb7KwbKoaacx/unB0XqnTzXsVELUtREJQtQqsqhnFAlC1OSAIFRREApHbp0jhRQISltFxS2gKV2hC3HhzC4TG8RZFxB0jcPRzGPdbeTgXCXOPlzTBvR5UuWljU4CJsb5Gjeg5VzurHO9lvccGYeF54fgonBwDXSl1kUtE4Z8a4faDbpTtY9i4C3z48BiQBpCGE30Xn/7bOHSSYvDY2Npc1rMj65L0HwoT+5cNfKMFJx/DMxbQ14DgRsV6cPUebP3Xg/hLgc/H+JNwkLxG0glzyNAvQvCnhfF+GOOfSBNHNKxpyBo0srp+DcIiwIL8PE1hJ1yhb6TDeY0ytAa8Dkuu3ORrG8Y40Q6R2HjAHUbrFxPHuKy4eRv0aIh7Sz8Qun4a9hwTW4yPO+9wa0VPFW4QR3hoi2tx1UafNeNe6OeSJtBzXFrj01WvxLMwGY/NdB4rwLsD4hx2ZpYx7/MF9CtBiZ2kAMFro5tbKzKoxl6r0Xwp4Ch47wnC8QnxssQlu42MGlHqsfx74Rg8PMwb8E+R2HkBa8vNnMFna6cVGwgjst/wTh+Oa4Y36JKMD8BnI9OY7BZfh3w3NxaIYkMc3CxvGd9VmHQLueP4Yw+F3tikfHGyWM+WD6T8lnPpvCe2oxYy4HDsadA9xPzWV4U04zGP5D+iw8UM+Fjdtbj+iyfDFjjcPSj+i+fPk+hl8XeBMEo1TWvQ8pgiktG0Dgp2qobqwHVUXMNKxpVAKcFBeCmBVTVYED7opQiSgKhQBtRACoiUFAEQUCoFVMUiJSkoiIHVSxsgilUUUQQpSUSldSqJaiCigppOBolrVMEUtG07UCOiLVFc94rB+kwnrC4fmtVhQA5hvcUtv4s/j4SubHhabDWTGvDz/N7OH4OSeCJpATdOI/NEJ8ZTcbiANhI79VWCvVOnmy7olQIIhEQpE6QikAKChJQVEOigQcUAdEQVW8piUjjaCpxSWU7kppBZBjJMFIXxAE1zWJNxTEySuc59A9FY6jusaWJpGiuoOlijd50Ja52V8QcRfNLKPMxkhacrg2tFnODcLJgmPOr4G0Fg42Ms4hKeRAKn0kvt674RkLuEQsOoDALWRi7E3YbKjwcAeDYQ9Ygs/GxW8Fq74dOWfazAAGM31WXHpY2CphZ5cQV0JvRdHOleKZpSAjDm+oIy6ClW99Nq0Hnn7YuCGbAx8UwwaBAzLMDzHIrx/DYKXFPAha59mrGw919M4uGLF4d8OIY2WJ4pzXCwQvOOJ8OwvDOJYmLBwshhzAhrVqZek06/wAPcOZwvg2EwcRtsbAL6ncrPlgimAE0bJANQHtBCmEIOFhPVgP5K1ZCfR4xhpI2Ma1taNaKAXJ+NYzF4enIGgc0n8V2sIskdlznj2C/DeKJGlt/UKVvHtwmKJGFi7PP6LM8OEDjEHsf0WLi6OCjcT6s39ldwI1xjDdz/ZeH+T3ZfF3wOmiiDdgiu7zIjSACZBLTNVadpQWt3VjSqmnVPdKi5pVjVQ0q1rtUFwUKXNopaCJrKVFAbUQQtAVEtqWgloFRRACEt9EzjokCKjilTFKUREDqpaiAKKFRBW3VEBBgTqbaBEKIhBz/AIrFSYJ23xi/ktHh3aN12W/8Wt+pwjv/ALhH5LnIbDapeL8j5PZwfFz3E6/eWJrbPaxgsrjFN4jNQqyD+Sww5ejDqPPn8qdNeiQFS1dsmzJXO6oIO2Ta6GwlcVECiA7ZK00oSlKppC5KSigiFclTFId0FU4IFhY2Y3RWW8A7qks6KjpcZiXYzH4E+WGiLDtbm6qYx3mY0joFi4WRvmwFsgJ8qiOhVw1xFnUlS+oknt654IcHcBwY6R1+a3co9fdaLwN/yHCnkLH5roXAH1Lvh05cnasvOgTROp4UIBCqJyvC6OaSPc6fLyVcppFx+stVTndBM+i8/wDFjj++pwdi0FdsHkDVcB4unLePv00MYpEd3wp4fw7DO6xhZRWt8POz8Hwjv5FslRkYIXML6LU/tAjH/ZXHkbtAI/FbfBf8Q0HmsHx2y/C/Eh0jv8wmmse3lUtvwLSd87f0WZwMD97YY8839ljPFcP/AOpp/JXcFNcTw1feXz/5Pffi74bI2l5KBd481G0bSXqjaIYmwiClRCKsCsGqqCsaqLGqxqRqcILRsoDSDSiUE35o6pUbQHVE7IWgSgNIKWpVoIidkDohugB1SpiaQtACkOqYlKlAqkQoUEBUQBUQKoClDtFBuo0cIhAIhBpfFg/wUB6TBc3DvZvddP4qH+VX0kafzXMPcI3uadw5eP8AJ7ev8f4ue46B+8ZCCTYC162HHBlx7tb9IWvtdsPjHDk+VEHVMCk5o3oqh/mg4hJaBQNaU7oc0TsqhTugVLQJKpUQKhJSkogFISiTqktXQhSOFbJi7VC7VF/Dj/ixf3StvtKPZafAf8WzuCtw7SRqxl21i9V8BODvDsAvUPcPzXSDQEFcl+z6xwUdpXLqyd134+nn5e0LqWNNuCrHOBKx530aXTbEhwbdqqcSdU7Toq59QmzTBmk0IC5Hxdhs3k4ivUDlJ7LqpRqVp/Ekebhp6g2kSxsfCDs3AMP2sfmt0FofBdjgjGnk9wW+C0jIwn8eP3Vfjdg/7K8UNWRASnwx+uj90/jOMu8K8WA/+ncizt49Kc/D7GlBh/JPwU/5nhtfthUPflwAYdfq2G03Bj/mWF/rC+f/ACfQvT0W9FAkB17JrXd5qhGqihKFhVBzUU4KpOpTtQWgqxipCsaishqcKppVjTaCwdkbQaNEaQRRSlEBGqNd0oRQSlEOaKCUgSAmtKRaBSbSWmI0pJlpAbQQRsqohQUvqpYRQOiiBUQVpmJEw2WWlgTBKE42QajxYP8AJZP6guSxBBxDupAP5LsfE7b4NKO4K4nEBwmzbAsb+i8f5Pcevg6rVeIS04sODaJYLWqBtbLjus0bjr6FrQN124/jHHk+VMiRogidlpgCEFCUFFQoONBFK5WFAoKJSVWUJSFyJ2VZSAlyUlQoLSAVFFEWLcIaxUdd1uH7tK0uGNYqL3W3kvMxc8m8XqH7OHtdwp7TuJSuqefWelriv2dOvCSgfZk/su0JBLrXfivp5+XtVIa1WNLTtVkubm0VEzcopdK5xGihuq5HelWtHoVEvwlSLWDM71FYfFI8+Ak7arMkHqKrxYH0CYnotRmqPC3pwLx0eVvW6rReGTmgnA2Dv7LdsPIqoviNSM7OCzvFQ83wxxQDc4Z/6LXsPrb7rP487/4e4j1+jP8A/wCVqLHh83qwkeU6eSy0/CfTj8N/WEkRzcOY6hboWn803CxeOw/9YXz/AOT3/wAXot7hRqA3KI2K7R5zEIUgDqibVQaCYKutUwCCwJ2qoK1hRVzaVrVUzZO1BcwpkjNk1oGpDRS7QQRS1FEEUtAoEqoObVS0lqFFEoEpbUKCFAlApSUQyCGZQ6qpsrnUVFTiDkaXONNAslRF2tATAIA6pwsNiEUpUQYPiE3wmX5LicRIXyQtLdPLH5LtePa8LkHcfquOkDWw4c88pH5ryfk9x6vx+q0vHtPo46tP6rUgrc8e9UeH2sZgtId104vjHPl+RwUwVYTro5g4qEoOSkpoNaU7qWhakESlMlKqFOyrO6clIStRAQKBu0pQ2ZTmlA5qIq3D/wDExe63Dh6mLSwmp4v6lunGi1Yyaxehfs6NRYkdHt/Rdc+zI6tgVxX7NpAY8YDuC0ruqykkLtxdOHL2DTW6onNkq0nVVy6grrY5T0DD6FVKPSU7DTQkl1aULWDL8ZVeNBGAlA+6nefUVXj31hH9MqqMXwuabOO4K31LnPCr7lxDT0C6MaIC1Z/FyXcExg3vDv8A/wCVgA6lbLEtEnC5wTvC8f8AhSK8ShhycIa93/cAgf8AUq+HOIxMBH3wmhe5/D2g2QISPwKXAaTwf1t/VeG/J758Xow5pkqlrtHnREIApgqDzRGqW9UWlA/MKxoSDWlawILGg0rGpW7JrQOCm+arBT2UDgjqjuqwSnBpAULpQlISgY7pCUUhVQ1hQnRIogNhAuQWFxTimD4XGx+OmETXGmkjdUZrjoqnLTnxPwl49GMYU7eN4N4Jjka//qCuqm2D424xiOD8NilwZaJXvy2RdBcU3xvxgEZpmuHZtLd+OsXHjsBEwNdmD7aQbC89OHxN7aLckZtdPL4yxUjCJ7NitCouVlw09WW32tRXUTdfQQ3ToAKc1wdhCYBKiCorB44L4ZLXKv1XFSNzRRkX6XOau34xrw6f2/uuOxADIq5iS15fyO49XB1Wq43G04KN+xa4rQXqt/xwg4CyDYeKXPBa4fixzfIxUbuoiAurkDjqlKLt0LQAqWoUDoFBCULS5kCVUE6pCmOyVahClKRoid0FTQoIpSVERmkrP6gt2daWiB+sb7hbw/C1Zybxdr+zh3rxoG9NK9Ced15x+zR3+KxoPNjT+a9Hdt8l14nHl7V80j/hKbkqzsdV2riVnwBK7Ypo/gSm9URgP0cVTxE5sFLX3VfMPUVViG3h5B/KUGs8Jn/GTA82f3XVUuW8L6cQeOrD+q6tUJS2YGfhzx1jcPyK1wAtbXCDNhQOrSEHh+EZl4TYN/VyA/IrHwTqmhP8w/VZMXpwD2k7eaP/ABLDwpoxH+YfqvBl8nvx+L0oKFK0/omXaOCIoKKgpgEtp2lA7Nlc06KtuoTtQXNGiYaJQUQgsamKVpUu0BCdVhFAyFUgN1HHRVEvRITahQtAVCkLiEpcSFRJH0Fwf7TZicJhG/zldtKTS0fGeGYfiTGsxbC4NNijVKxHkmpUDiNiR813HE/C2Aw2BnxETpWujbYF2CuAnn8pocRYPILbGmSHyVWd/wCKcSyj7ZWEzFkj+DJXXdOMU3mHj3CptnNxMgH2a9lFgnEx/eUUH0GCjzVYKdp7Li7CopaFhBi8WH+Wz/0rjpgXRS3ykH6LsuJ+rh89fdK47Emopv8ApK8n5P09X4/TVcVGbhsp+64H81zl0uj4j/y6cfyg/mucO5V4ek5uxtG0vJS12cRJtAlRBAELCJSndRKBGqFIqFUKUEShstQKd1Cod0riqI7dISiSlJtEQGnNPcLeOPoaVoiapbz/AEgVjNvF2H7Nv+YYpvWL+69FkNlvsvNv2bO/zqZvWEr0ggnKey68TjygUmic6JdLXZwBml+6DhoSi3c+6JFhQa6b4kHi4nDsnnGoQIHlnuFRpfDunFaHNrgusAXJcBpvF2DqXBdeNqVqgtngDcAHutbstlw4+j5pB4hG3y4sSHGyZJmgfMrAw5/hk/eC2UjQzE4zMDpiJwPxK1UDvh9wvDn8nux+L05nwA9gmSRG4mH+UfonXVwRFBRUNQTAJQihtY0qxpVIdqrEF4TNVbdlY1EO3umApKOSJ3VUSeiIPVKFEQ6R5UtCwgW0UaSk0qA6tlWdAobKBKBHrFlbZWS5I5tqxK5fxTK5nC8SwfabS8mxjQIRfIr2HxbEP3VO4jZq8gx4+pHutxir8OAY210V+VU4fSJvsrrVUpa07gH5KIqIPeQmtBNS4OoWpujSIGiCrGj/AAU4/kP6LicULjm1HwA/mu3xlnCzd2H9FxeJbcT9LPlleX8j6en8f7anF+vCTt/kK5cnVdLJboZB1Y4aey5kbKcPRz/SxpsKHRBmyJ3XZwCypaNqbooBAhFQolIULpFI4rQYlIXIWgqsQ6pXFHklKpSlBMgUZI/Zb6PWBvcBaJ2xW8gP+GZ1oLGTWLqP2eHL4hrrE4L1Bxa1jSTQpea+AsFN+9W4jKQxrSL62u/xNuAa66HRJyTCJePzugmxbQDkbmIWFLjnC9QCqZ3BjiA5a2ebLZJsLjl+Rnk748GM7jNfxR7Qcr9SrIeLOGXzKd7LnJHh0tAn2W64Zw2SdrXvGVhPPdZx5s59tXhxv02LJ2Tmxp7lWuYTG4ActFl4fh8EN1qa0LlcWAGqAK6/5Vjl/iyub4TwrFw8QZiHspjXG9eS33nAH1Aild5haPyWNiZA95JHKlm/lZNf4uH9rmSseNCtnwenOcDtYWi0IFClkw4iXDUYyK6FdOP8r/pzz/F/5eX8Rd/nHEYm7NxUwH5rRRtIaLXb8U4P5OIxWJZb3zSulIrawVxRBDTfJZyyly3G8cdY6r0vDa4eL+hv6K1U4P8A4SA/yN/RXLs4VFLUUVQQVOaCKB2qwKoK1qItYaVoIVLT1VrUFgRJShRUMCoUuyOqAKKUgUAJpIXFP3SupUKSkcnISOQITqpahQGyqNJ4tr9y4on7q8ax+sIrqvZPGIrgWKvovGccagHutxisuEehtdE960qYLyN9lYbVU9qKu1FFfQCilIFcWzAolwVaiKmJ/wCGk/oP6Li5gXt0dXocPyXZzD/DS/0n9FxbyWmPJuSR+S83O9HB3Wqw7M7T7H9Fy7xlcRdrq4LaCDuVy04qR3us8H21zg3ZFK1ELs84oO2RQcdEC2VMyChVEvRVvKdI4KhRqgd0QoRa0oBBwRKh2UQiCKiqEcKBXQcLwz8WyGOOrcAtEGFxDWgknSgvTeA4FnCuGR5gfOc0E5hsued1G8JtvcC+LheAjiY+3gUT3WQMf5hp0mlWuTxGJL3h1+kGtVmYYnzibDr0Atea5bd9SNvNM1zvQwu7qYXhz8biA3JkZ1V2Dw75i3TQbkLfxYhuHjDWDXus6aJheEYbCk5gx7hzpZoZG5wO1dFW7EOdWcAXyCsidYvyz7pVB8NGx6m/oldAJNBdgrIa07h1joq3S5XOKzW4xZo3AitBeqxxFmcb5K2Sa3uGoVWYg6HdRVgjYKoWeiEkWbdO0PA5AJ8py8ge5VjNa+WMElrqIqlx3iXgMgdmw0IojZoXbutr7cQT2TFzJGlr2WegXbD05ZTbQYNrmYSBr9HBgBCsNrNxeHLWgsjIaFh816pdx5MppB3TJUQqghFBQKh26qwBVt0VgNIHarmbKlqtaURYoCltFAyYKu1LVDOcltTdBBEppNySE2gUlDmoUCVRCEKRtQKo0PjEf5FivZeL8R0iZXVez+ND/kOKrovGMf8AwW31W4xWVAD5TfZOlw/8JvsncqsCuyiYKKG3vyBRCi4upCiBaNIgUilm/hP/AKT+i4h5ox9nBdvN/Cd/Sf0XDvNsFdQvPz9O/B21sdnEEA3TiFzmP/4p46aLpmkMmeOYd/dczxIZcXJ3J/Vc+Dut8/ShqN6pAmC9DzGSuRQKAKKKIAlKNoEKhL0U3CJ00U5LS0p2Som6SoyJUAQUBpBs+ASRQcVw75hbQea7viOL8wk3vt7LzRjtbXY4XFjiOGZK0EOY0Nc325rjy47dePLXpMfI4YaomlzuQaLJW58LROkb5kttbXNV+GpY4eNNEjPMPlvytq6NaFb2JrsNhmMoNcdSAuXjqOm91mnEsiYBHmr3VL8S9zmBt6lYYlMkuU7BSB4k4g1ppwHJZvtd6dLhTnALtSOq2Mc8bNm13tYuGjaGtLnANPQrMf8ARfLrOG+6txWXTGxM/mOGQ81RPI5lFwWHNiIoZ8rZGvs6UVmMf9JZQF0uWUsdJZWJJIXEFOHWQllYQS0Cinw7GxODpFmKs8x2b1GgrQTILux7rAxuKja8URqsvAYectzgij1XTGMZUsz/ACxmoAKmOf1FzXj2pNjfNaSH1XstTLL5chJ+Fb057Zxx3nEtdYrTdY8rA02Lo9VrZZnRTEhwLXajqsjC4kSGpAV04svqscmMvtejaGl6bI0vS8wqKKIogqwahVtVjSiHZauG6qBVgKKsARKQFNdoiWoVECqJal6IKbICkJRcUiohSEJieiCCBFKiiNF40r9w4r2XjOPH1TPdeyeN3ZeBYjuvGuIfBGO66YsZMuAegeyzMFgpcbKWQ1YF6rDh+EeyyIp5YHZoXlh6hKrMdwbGsu4rHUFRPHxzHR/ba+vvBRB7PdIgpVFxdTg6p0gCZAJf4T/6T+i4FjrjK755+rd7FefMNwmuhXDn6ejh7YOIcRi5Bt6loeJ64p9jmt1izeKfXOv0Wm4oCJyuXD23zfFhooAqL0PMcIFC0btBALUdoE3JI42gVKSbTE6JDdqwQqKFClQEp2THZKiAoioqJsFuOB4p2Ggc5nOwQtOs/hp+qd2cpZtqV2Hh98LcUc9/SwAT6t75Lo5ZDIXE78gvPsVjocHxKeaOQGQatHetF0vA+JniWHjJFSDR/uufJhdbawzm9NvAwta93Olj8G+tx8mjs0fOtPxWe8NZA8jXSl1rmQ4PgHCsPFG0txMfnF4G7ueq544b9t5ZaauKLEyAtDg3TS1yniUcew0wjw2QtP2qsr0GGNsjWuBBcNKCOOw7cgLxROgCmOXjWrj5PMuGcK4vi8fHJK8sYAMwu/mvUsAyPDwMY1lmqJPMqvBYaLDQ5nNDRzWJxDjOFwRA8xpcdgVM7c76XHWE9tjNhI3PLzoOioxWGhOFIDvVWy1uG8UYbESZMorqtg6SGdujgCdgsXCztuZzJ5ji+Lz8P4tO2bDyOjiO4F6dlveH+NMPKPLhkJcPsuaQVuOI8NjlkogHNusfCcCwsMzZHRDM3nS6y42ONl2YcXbiI7dv0OhWh49I7KwxOLSXA11C6XE4SEyXkCpwnhyHjMWKe+Z0X0VpexoPxKYy5ejK67aTElj8MwjR1LFwbzs4kK7ERljGc+Sxo3BshFrOLVb+EfVt1vRPaxsE7NCFevXj7jy5dnUQU3WkEJ27pUzURYE4SNT2inadU4VIcrAdEDIKWiqgWo7ZA7pCUE5qFBS1RKCYKu0QUQTulKKBQc744/5BP7rx3Haxs917H44/5BOvG8doxnuumLNZ0A9A9lY9UwuOQX0Vt2qC06KIKLI96tEJQUwXJ1OEeSDUyBXC2O9l54xp8ogd16KfhK87jBLnDX4j+q483T0cPbW4nSWzzaCtRxj+KOtBbjEtqdn9NLUcYFTNrbKuPF23y/Fr0QoKpReh5UKiilIooEKWjaBSKCVMUqsAIUUu1FoKdkqhUCCKIWigi2HCwDhZfda8BZWHkEULmA24mz0C1hjcqzll4xXiYWvPqcs7w3xCTA49jHu+qdoT0WumkY5xbzWOSQRRK9OWMs080ysu3tOJe2HDW9woi9Oa6PhEjcX4Jw7WyDzcDMWUTqWO1XhmK8S4yeFkZAaGgCwd13XgXEHHxtcLJZvrovF+q4b29nnMr6d/hJxGA2wbV8T3YnEkFhAHMrBZE2GdrnWa2C2bZWNGYGiRdjdee4+3aZMTxHOYMC9rD6gOi8P4rxuR+Mqe3uuulL13xHiqgcHPzAjmF4zxlr34iXKWhpK9XFjJ283LlQ/f7GvDYi9r/deoeAcfLxHD552WWaBx5rx/AYTNMx0jWEXz3XsXhJww+HZHDGXaaUtc2MsThysrpMcNnaCuiDZ2vhp5IPdLMZHfGGt/VYeLLI3NAkzWNivFcXrmSnGYirDL91VgeLR8K4BjJC4PxWOm8iJt6taBqVhY6aPUtcQRy6rUcahAweHaDlxABmaD3On5Lpx+t1y5LtmyEyNG4pYmHg83EtA2O6r4fiH4lkTHnK89V0EMLIh6QL6phhurlnqHa1rQKURQJ1XoeceSHNFBAwKYJAiDSC5qdUg3Se0FmiNpLRCLtYiDqktS1UMTqlO6KCoClKWoUAUQJpLdoh1LSIhUc746dXA5+68cx3ws7L2Hx2f8jlXj2MOrPdbxZrJhJMYtXA0kjoMCerVIOYdVEA0KKNPegnalCdq4NrAigEQgh+FedxE+bIOjz+q9HrRecNP+KmH85/VcuXp34e2HimU6Nx52PzWm4y0h0RPQj81v+JUPLAGzitPxxn1MbvdcOK6ydeT4tKEUAivS8ogKWgSggilqKFALSuKBKlLSxLQtRQBDRSgEzggqiUiEFAgsibbxdp2kEvdVAnRY8jnCNwj+I6BWSkRMDRqQKXo4Z624cl96YJP1u+5TvJBoKmWwQRopI/UcydgurkcuIaV2fgrj54S1pxDCYtwG8/dc3FwyRsYfMAHn7Lth7psTI+I06tPurOWEy7axyuN3HsWC8S4XisLvJcGyfdvVFnGBDIIZXDzCLAvkvH48ZD5FMLo5fvN6rc4TFTcQe2eCcDiMUeUsdtM0dO6894f6dpy77dlxniv0nNFEwvPZcvPwTiuLJfhsDOWO2cInOv8AJWcD4352OijkgLCXBhsag3qCvQ5OI4h22KlaBs1riAPkmGNnaZXbzrC+GuMxkGThmKJb0hdquu4JFxKGmv4djW11hcFszj8VX/GYj/8A0KE3EMW6LKzHYhj/ALweStXHaS6VcQ4rJgq+kwTRXtnaRf4rQYrjQkJfG63E/grf8fFwbHR8W4lLjS63Nz2cv4rh8IzFueRFbQ46k7Bcrxe/TrOR0pxcmKxscIdQcczz91o3KwOKcZHEuISub6WA5Wew0CTxFjo+G4QcOwrrxkjbxMn3R93/AHXLYR7hMGje11x4pMXPLk3XqXhYtl4Y0uaC5jyASt0uC4bxyXAw+VG1tE5iCti3xlBFPDDio6Mjg3M07d1jwsXyldaFKQBsWEVFRRHkgiAnCACICoYBOAlToCiClUBUD2paQqWqHBUJS2igB3TWhSCqFcUqYm0pQojdMkG6ZVI5zx3X7jlXjuN+KP3XsPjr/kcq8dx3xxe63ilZzPhCcJGfCEypBJ10UQUUV78mCICK4OiDRG0CoAqGBXnGasZiNftn9V6OAvNpTWOxI/8AuO/VceXp24e6nENYc1aiTf5LUcYIOEbY50tpis/0aUbtztdr7LVcW1wI6h4Xn4/m9GfxaRRKmXseNLQu1FApQVCgULSAEoBREDuqoFREpS4DmFTYnZIVDI2t0AS46NcfkjIoFP5Mrh6Y3fNEYPEH7AA90UINZWhJih6ibACyY4H4e5ZKytBK0873zGxJQXo4unDk7V4l7vs6tW+4PgWwCPEYluaara0nRv8A5rW8Gwbp8ezO7NGz1v6UP/NbvFOJlOXRdXIJpy57rJDu6wsQQ74kJpg5/lyek8iqnyFrwx/PmqK5cMNHMvVGN0kbg5ji17TYPRPC8uOU7A0uh4J4U4lxlvmYeHLAHUZH6BZuUx91qY29BwPFtxWPikm9GLDhZA0k79ivQsyw4PA+F4dAyYmbEYhhBzDQX7LLlBY4rh+yZfF1/XcZ7Rzw1pLjQAuygHbEbLmfF0fEpvJPDjIWUQ5rDz7rb8GM37rwwxDXMmDKcHGzatTRPEUjmcHxT2aENXGYTFPwmAbxHFuBFluFhOgc77x7BegY3h82PwM0ELbc8Vrsr4/BeFniYMfHE9sbcrALBAWby449tTiyy6eLzySSzOlkeXSPJc5x5lbDhsJDPMeN9iux8Q+AfLie/hby94OkbunuuWljlwYMEjSx7NC0hdMOTHObjGWGWF9riRq4jRaTEN+kOfIBTx8BWfjcT5eCN6v20WHC4BgMmmi2y9W8J488Q4DhZn6ShuR47jRbhcJ4J4rHE84N7wGSG2Xycu7B0Xnymq643cMpSAKKyCiEEQqGaEwCVqdAEQgigJQpG0UCohAoWgcoA2lJ00QBpEM4KtMTaCoiYbJUCdEHPeOTfA5R7Lx7H/HEvXvG/wDyWb3C8f4gfrIl0xYyZ7NgiUkZsLbcGlwcT3/TmBzXDSxdKm2rUXVNwXB8RrDI1rjytRF9vWASig3XdPS4OoJhsgpzQMDqvOJ2f4/EV9936r0Ybrz3FacSnH85/VcuV14e6xMbqyRpqg1p/NaviumAd1zA6La40U54HOP+61eOBkwDxtoNfmvNj8novuNFWqhcBuR+KzGcPiv1OefmrG4GAfYB9169vLprRI2/iRz3sHH2C3DII2/Cxv4JstbABLkarRu806NheU7MPiHn4Q33K3OS91MgCnkeLWDATH4pGj2CsHDx9qZx9gs8NRDb6J5L4sJuBhbuHO9ynZhYQdIm/NZgYehUynonkaUCKMbMaPkmyjkFbkPZTJ1KmzSrKoW6qzKOqJATZpjYmPzIJGfeaQuafDpQIFLrHbE1stRBhrlmka1ryw2GnQElengvpw5ofhjmYDBuMoqWTWu3JY0vEWl9VoUJnxYmRzZ5XecBbgzYe5T4bDxzC4cP9Vze4r0uBCI8U30gkjmOSWHDYmWURPYSz/vDyWdC2NjnRQtysHxHqthhaklZA2gHuDd+6luiTd06T9n/AILhxpOPxuZ8DT6AdA4j+y9We2LC4VsULGsY3ZrRQWvwTmYPBQwRgNYxgAASyzl7ySdF8jm5LnX1OHCYYldjgJMjzV6ALnuM4prsTlbGW1uV0AmZGS7y2k9a1WNjcfDJC4SsYABzAWeLK41rkkyjmi+1ZCDK8NaLJOgWC6ZplfkILL0pZXD3SfSGGNpNHlyXut9beOT3p0fD8Ljo2Ftxsb3OqskjxrH28hzfvNKLjintAbla0jWyqmzPjJa5/pHPkvDnbk9mMmKyIF0lSen3XD+PuEebJ9Ow96CpO3ddXNiTLJlLvYjkqJoY5MNNHKcwe0iuqvDlcctxnlkzx08UxokbRc0kb6KqGGab1POVi20xLJZIhYAcRruFW5rzF9UW+aOR5hfXnubfMvr0ww9mHeC15tp0rqvVvDHEv3nwiKcn1j0O9wvKZxmoYmHKfvt2XY+AMZFhDNhJZQBIQ5l7E9FjknpvC+3ftTJGpivO6CoktEKhwUwKQJ2oGTApOtIglA2iNoUoQgVxQAtHLqptVIlKUpTlLSoGZQuRyKZEUCVAUwYToAiYXD7JQcx44d/ksw7ryDHCpor6r2HxvERwd4f6SToDzXkvFI8s0A6ldcemKyGfCExOiLY6G6bIlRWFFaGhRRdvfWo6qAJlxdSoHdMUEBG68+xgI4pNf33fqvQguB4k2uJT/wD5CuXL068XbCxbbkBN0WOC1jznw0jeWW1ucX/pUavMPyWoyny5B/Kf0Xl37enXpW1tgEUjlPZLDRiYTzaFZbdN16Xn0SiiG6JxlQc4bBEJSIA6KWibUXSAa7I2RtQQAKsawnlaGi+s/aUyjmSrA133UDG4nkETRMvdHIeScxHmQh5Y1t35oaLlrekjsoPxBWZWdSUCG8mkptVfpOnVaTiuHOHxMzIi4CmuLT1K6KBpdI0BnNYWPe2adzwATetdl6fx53Xn5700T8KKjjBDSTclbkrP88NiLQMrRo0LBifeImmO/wANJMRKW5Bfdet51zJMpIB3OqysDLkxcTr0DgdfdagSU4nqrI56cCpfZLqvehiGvgjLTmsBSaXyyAPa1x/hTjLJ+Fhj3XLHpXOuq2h4nG4F1i+hXy88NZe3vwz3G2mxNM9VEc1h4+bA+SHOFnnqtdNxGLLdgLRYviMOIcWF7AQfvKY4W303c9RkPcx0zvKGVl6LNwGPdgpCWiwRRWpjmhaP40f/AOyc4iHlNH/+y9WvWnn3726/CuxcjBLPI1kbtQBuq56fYMji3qSuYk8RsgyQSzsN6Cirzj3SxhzXDKedry5YWdu8zl6bpkkbNA78eiSTHNEMj9PSFzkmKe40DfUrW8b4u2DBvga4Z3aV0V48N3UTPLUaLH4nzcbK8ADM4nRVsnyPzLAdLd6qB6+nPU08Fu62csmeM1uRosThs5hxTSwnITRaTsUY33Bd6grHaDHM5/IGwlI9d8McROLw7opnZpWbE7kLcuOi818P410eJjmaSKIvuF6U2nsDhsRa8+U1XbG7gBOFAw3srWxE8isqUJxtorY4CTsVlMwd7kD3QYYFo5VsBgomj1zNQP0SP4n5vZBhBhPJHyieSyji8G34Yi5A8SA/hwD5qyWm1Aw7zs0lOMDM7ZhTHiWJcKaxrVUcVin7vr2CvjU2ubw+U/FlHuVYMAwfFMwLBLZ3nV7yrG4aQjW/mVfFPJkOhwkZ9U1+yqdPgmaZS5KMETurG4NrfidSsxNqnY6EaRwfik/eEjdWxtAV7oYG/E9v4ql78O3QUfYK6htx37QsdicXgWNc1vltdyGy8o4pm86Ozeui9r8ZvhHAJi2J2YkUcq8ixkUcrgXAgjYrUYqRWWi0xBWJeIj0a5rx3TDFOH8WNw7jVKkXl2qip89jzo4fNRRp9EUiiiFwdlZCgCYoDdVEOi4Pi2nEsR/+UrvHbrheODLxTEj+e1y5Z6deLti4gWIzp8f9lqSfU5rdSbC2s2sbL2zBahx8vEvA5OI/NeSz29f0TCRZsPGeoV7Yq5rGwUrfo7RrYJH5rIbJezSvQ89WeUOqhibzS5ncmqOL1EQsZ3RytVVOJ3Ryu6oLRlHQJhI0DdU5L3tEMAVU5mBPNAuB6qANHRMC1QIT2Q0HIJnPA2BKrLr2CqHDh0CDnE7JLKgzHmgsh/iAkkUtJJIc7mxirJWyxQkbh3mOy7otbBbZ8swyuOoXs/Hn+u3k5770w5ozDmJ3cbWuxji6bTkunxWF8yAgWL2K5zG4aWCUiRvzC7uSjNolzkc1WSb7Kt56oM/BcQmwkokheQe3NbXFeJZZIwQxoeNyFyzpOQKQZnc1i4y9rMrOm4xHGcXiWmMvytPRYbWE6kkn3SQtCyWjRWYydLcrVfk9yh5fcq9I5XSbUObWoK2PCuMy4QGOQGRg2F7LCcFQ8Us5YzLtZlp0s/iFxhIibkkPNaOad0ry95txNkrEBIO6YuTHCY9Lllcu1wcmDu6xw5O1x5BaY0y2v9BCy8OWyxua7lzWqdIG6X6jyWbgHABzXHVyVW74WfKoA206gr1rg+JidwvDOqyWBeOcOLo3NZIdBoPZeo+En+fwpgJ0Y6tVyzjeNb36WPsRI/SZT8LAPkmb5Ld3NVjZ4RtbvYLGm1bZcUdjXsE3l4mT4nOV7J7+CFx99ExxEgH+kz3cgqZgnuHqNn3VzMAPtUq34mTnOB/S1V+cD8UszvyVGYMFEzVzqREWFZu9pWC6WPlGT/U4lKMS4fCxjf8ApVRnOkwzfhaXHs1DzdPRh3n30WA/ESn7ZHsqXOcd3OPzQ22bp5GjRkbR3cqH4qT/AL2Nv9ItYFjmjoiMnzs3xzynsBShkiP2HP8A6nLGNcylzDkVU2yHYjJ8EMTe9Wqn4ya/jA7BoCr3SSMvYX7IbajxaXYng07ZJX0BYAK8mBLhZ/Veu8agLuG4j0OPpPJeRSnLtpRVSwjnhjspeL6Ih4rQrVcTdco9ljxzPZ8LnLTO27LWP+JoKi1rMc8fEAVFNLt9QWhaJCFLzvQljoopXdSlRFw3iIVxnEdND+S7mlxfioZeLP7saVz5fi6cXyavFGsOaG1fqtTKC3Ey/wBS2s2uFffIWtdM4OxMlbWP0Xky7eqdMbAAeXJ1Ejh+azGHsqMHQfiWgXUn9lcXarttwvayzyCDrPJQOHVQvARCCx0R+aR0gtEPRTBnUo5BzQzIEk7IGDQNkaAHJJTkrteYRDF4CUvBKXZAgcgVRC8Dkh5h5BSj91EX0Coshd9XLm3rQd0kHD2yvE07sh5ApZsZFhB66zkWFosRicTiZcxxQA6AL28PrB4ub5NxxHExxN8uF1gblaxobKwvk1c7mdgFjPic4OP0jUb2KtSXMzDMAfm01I5ro5xr8UxseYZrK1rwSTqtk+F0mqT6M1mrlVa5sJvZXNZQWS7KNknNEBjeitGgUamQQIOChNKZkFbgUharXFAIKHs0QwzM7i0jUaq8t1Vbs0bxIzkosF0LhoBry7rEkkdkJAykbgraefmyta0ku1poslYuPbq8luUncKKwYjmdbt1tMPKxoGawRsVrYWW8BZmSq0VI3uGxeHe1vmOdmHZegeBZRJhMRQJjzCrK8qicARovSf2eTB2ClYNrtc828XZtNbAJ/MeNjXsqQ6idQiHLm2tDnHck/NFV5gNSQPdB2KgYPrJ42/NEXbIF3dYE3FcGwaSl5/lasOXjsLBUcUjz1Oim2tN2Xd0M/dc6/jsx+GBjfc2qH8ZxTubW+wTyPF1Oe9krnVdkfMrkn8SxDv8AUd+Kx34mV59TifmnmeLr3zRt+KVg+apfjsO3/VB9guTL3ckrnuIqynmeLpZuLYZuxJKodxyMaNYucyndTKehU8zwjfu8QECmMFrGfx7EE6ED2WqEZO6mQDdPJfGM3GccndA9j3nK4UV51isE4yuMUuYE3RXX4xjTGRS0+SJvLVPOw8Y5nF4GewQwlYrsLM34mELq5i06AEDssZ7GnkStzkZvG5vyHjcKLoH4drhoPyUV/Yz+t9EFKmQpcnUEw2UpM0aIAuM8XMI4mw9Yx+q7XRcj4xafpeHd1YR+azn8XTj7c/IP8M8Hm0rVSkiS+oH6LbkAxV2K1OIOsZA0LAvJk9OPSnDOP0rEjqWn8llBuqxcIM2OmA5xtKzspXWdOV7KWIkWES1x5qCN1alGSBg7I0wDUo+VrqU3ltG5RVZczkoHDlasDWAp/SNggosnkoAT9lWucFW5xVALXdaSkdXIEk72hlJOgRE9IOpJUzgHQKeW7moYyFRi8UdmwjnGLMW6ekWVqocFiZoLazym9TuV1fC5IIJZPpUedjm1fRXnivDhOIo8gaAdCF3w5PGaefPDyrh5OGytcA95cT1CyZomxQxsFWG60t/jMZg5nB4cyuy1cuGbjXTnCFzsjRttZNBdcOXfcYy49fbTSvaBQWM83va3kHCMuIDcRGZNLIzFtLKwvCOEYrEGKWebAO5OmFt/FdfJjxcrks9kpFHQrupf2d8VkjMvCJcLxGLf6mQZvwXM8Q4PxHh0jmY7AYiAjcuYa/FNpqtYASNwpTroG1bkvk78FWRlN2ArtAIKFFEl3IikC4psCrRylLmN6JDI7kE2aZABpCm81Q0TyGo2OcejRaz8PwHjGIaXxYOXL3bSbi6Y0Rkjc7y5C0HokxTLgJGp6pp8DxHDEumw8rWt3OUq9j4zC4PabI0WStbABnBrZZ0NF4B1SxxegvoAbKzCANmF7bIi6Njc2rbXU+DuIDA/SGiPMdtSufka1gto+ayuBPcJHuJ0c5Yz6dMe3bP47iHH0sYz5WqXcTxUp1lcB0GiwmsKdrCO64eTr4rnTyOPqkcfcqsvcTumDCeSYM12WdtaKCVCNdVaB0Chb2RVJF81MquDewTBqDHDT3TZT0Kvy2mDQOSbRjhp6JhH2KyK7IoqhsfYD3TZAByTndAkUgrIHRI8bgNVpcbVbrPVBg4wOy6NK07g6yCwLc4xr60JWoex2Y25KKg2zWVTy3HZoTlgrR5QLNPjU2KzG7mWtUVgIHIqJ7XT3NRKUNVtg6YbJBqEaPVA2i5fxg31QO9wumIXOeLGkxRu5BymfTWHyc3BRBB5FafEu1jFciPzW0YTmcB1WtnF0D8Qe4LxZvZixsO7Jj+uaL9Cs7MTsFixR5cfBmqnMcFsmkNGzV1x9xxy7UjMQiGv5qxz2nlaXzGjkrpALb5qeWOqNtKl+6BCwbogCuaNEqZTyKAEApfSEXDTmkyZuqoLi0DcJc2gopxFQvREN6a+ygrzOpIS47LKDW1qCgWDkrBjxOILg7YqiXCxPv0hZb2N/wDZVBovmtxzvbBHDYW7MFLoMDFHgOGkRR/WSGyRpryWHhomyTsYRoSAVteIcSiwkzIJ8MWtF5HOGn4rrxTdcuS6YmKBZncWGWh6izc/Ja2N/n4bENiyuMhAAdy+SzcTxPCtaJMPbZSQ29wL5rVPxf03HuLcSxrGjywzm7ue69P24Wr3YJ2CcHYTFS4acAG2vy6racK8W+IMLhc2MxcWMw4BJZimB4I991z87Po7ZZcXH50uWizP/DHL3WBio5Tw6RjnZB5ereilqz1HY4Hx/wCH8QM2O8PCCQ7uw7rB+RW+wviHwfLHnfFGztNAF5RwoRuyCQNtootKbEGERyBjWOkzaC6oK6h5V69BxbwjNE6RmH4Z5TTlLnRVr02VM+N8HF1SYLBAHY5MtrzbhMH0rANMWTPh5iXB+2vMqrjHEY5XNaWOc4G3A6geyzezb0cnwYbHk4Fp91MG3wI2X6x+De8/YaCV5RPJDJGWsYxuoN6ArGb/AIfHRPaKGYaKyf2eT2vG+JfCPCnNjw0Dcx5RQLV4rxrC8H6Bw3fZ0zqH4BefStOILXuf5QDqzHksyV/0dkZzh0ZNNkDd+yf+Luszi3EuKcVidHK8MjN22IZQuPmhMRLCTfddfhpJJpC5kLnCtPMNAfJarxBgpA/6Q9wqtgFdaZ3tom6CkWn1iljucWP1+FXO9DmuG9WgzHykQ5TusrhZcI472D7J+a1+HkY6UGUWKWbwk53Oj5OlAb81ixuO2DBQI2ThnRWtia2hyVmQDZeTb1eKprB1TeWOpVjQE1abImlTYgE4a0DZNqhRVTQZQj6a0QoVqUE2D8gpogb5IEHomw2nVIS2+aBaUMjuqgjiClNoeWTumEZ6qhTm7JHNcdldlSkVyKbPbWY5jq9TlrHtYN7K3GOYD9nX3WvMWvwgfNS1ZGIWivSz80KeeVLNMZA3VeXXVwTa6UNiJFkkKLJGnMKKbNPaBC88kzcO88j+C2Z4hE3+Hh/yVL8fM4+iINXfxc9qY8FI77JVgwJB1oIOnxb+dDsFDFO/4nOP5J4mznCxget65nxmGx8OBjLTTgCL1XQPwUh3v5laTxRhMnCZi4bUQlx9LjfbgojUjvkVrcb6J5Dyz2tixtYg3tSwuIgOmkodCvDnHrxYvm58XhA7Si4fiFtWtFUQStLID52Gc3cShbsOrdbx6YynsC1vIIZLGjQmzC07SqyqbGb5BWhorlaV98ig1pJ3KlDVQ0/RAlo6X3TFtBVltnqkNoaOyWqKtZ2arA17vhaT7BUY2/IlRorYLNbhMS4W2KQj+lFuBm18wNYOr3AJo2wdDyr5qelu+qzzh8IwfW4uBp7OtUOfw5h9WJkd2YxVGKaPwtJStjLjeVZH0/h7TUUGIf3c4BK/jETdIsDCO73FyvlGbjayMBhvNkNkUBqkxkv1RdG+mt0LXjME+B4rJJHIJI4msBAAY2t1rsa98b3GLXNy5L18GMs283NbLpiSYuOXM12Bw0o39PpP5LWSTfRJHOwvDoYnn/U1cR7WsySLCl1nNFKdyAhK2eNv+HkZM3mDuvR4xx3WpbjXwlxka5+b4r5q6XGR4qMRmaQNP2XG1c/GRvOXFYbIR2WNM3AvvIcp9k8U2x5sO1pzRus9lPK80DN8Q+0FTJBp6JjXukZM+I0XAjsqNvwvz4YceIpS0vjaa5b0qp8JO3CvlkLM+YN0CnC5RKMQHA5fL/uhjsa0QZRycDSw0x24Bw+IWd0PoZdMHOdsQQCVZLxMPALGWa6rF850rrJrtaqN2JIswDhG1m7tS4lFvFmQySM8vNh3/Z5juO61cZjGjnlo50mDcNnsNfJ2U0u2zEocARxF2W7DTHr86T4phxmEMUbnyc8xFBYURl/0sO2MHm4LaYTOGESyOcSNhoENuPxLQCW1saVEbzZDtaWfxduTFv0FE2KWsNg3uispl2tnwLFNZxfCMkADM25Gx6rURvvY0VcMR5ZaPLLuZoXQWbNxcbqvWMh6qZSsPg+I+l8NgmYbBbX4LNo814L6r3z3NhlTNYVBojmKMj5Z6qCPqUMx5lEG9yrtNBkHVEho6IUlcPZVDW2+SBLeiXUBAkjkgbN2Sl3YJbJTalEC+ynuEQ0qbIpNUpJA5KwkfdQ05gKLprsUCdTssFzRexW1xZ00WufuT/dRZFOSzoAoYyBrQTZmj4lHPB2tRSZBzFqJXSdFEHv5hgZ8Tmj3Knm4VujXBx/lFrXNnaNWQRN9xaY42aqD8o6NAC9dedsW4jT6vDyu/wCmlDLKf9JjP63haozSv+N7z7lKCpsbJ8zvtYiFv9ILlovFI8/hU7fPlcct0GgBZhdfRYfFBnwcoGpLSEqx5w4/Wtrm1YuKaRK53Vque13mx1qbqk+PhliaGzRFjshIB3Xiznp7Ma0+MdkgEjBbmvadPdbdsZd0s91yWJ4pLEx5yhoA1FLqMN4j4jNCw4cYTDtLRWSEX+asnjPZl7uoyo8LNJpHE93s0rJbw7FV6oXD+rRamXimP3kx05PYgD8lhT4h8xzSSvf/AFPJTzxZ8L9uidhDGfrJoWe7wo1uBB+sx0bf6bK5jO2tgoJGhZ8/6h4/3XTuxHDIzTZJ5v6WV+qpk4jgmG2YN7v65P8AZc8cQ1mrnUqH8ShB9UjR81d53qGsZ26WXjsjR/hsLhIz1LC4/msc8c4m7/5kMHRkYauedxbAs1fiG32WPN4hwjSRH5jvkr48lPLCOjl4ji5RUmJmf7vWOZC462fdc27jxkNQwSn5IN4pxAn6vCO/6lf05XtP3Yzp0RNbmkr5GgalaLz+LzjRkbB7JTgOJy/HMR7K/p/upeX+o3Jla23OIA91U7HYcauewfNa+Pw9iJdZpnlXM8MMG7z8yteGE+2fPK/TfcPmZPwaSSAgkuzAjnSqZI4t+tdX9lmQ4ZmA4SyGFmZzASB7rAkdm9TgAea9/HJMZp4uS25e14a58frDHnsFhGBuf7vtonGHlLmyAkDsVe58zhT2MeBzO625sR8UYNSZnA7Zgqn8Nik/hjUrNJrTUdjsowxtcQ+P2IKbGsfwsRtstJ9itfiMKAcoBW8lAYS6JxHYrHGLZeWZgJ9ldDW4SJ0mFmgjvzLDtOYWI/CTNlDJRTj1K6rCw4eGQzwvbmfG6g7YHoVjYn/EzZJBE4tFgtCxe2o0rOHPZlc9zKP2bsqx+DAcQwWQdwtlIRC25dSNuqxWzSvkBiburEpIcIALkGqzIZnD0QQ3/wBKsbHiC5uoCvc3FMacpodVr0gNw2Ik9UsgYOiNRsIAe57hzJVcMU73/WPcQVeYWRO9A17rKuf8QxgPa+qBFLRk1sus4vhH4yEMjYXSWKAVvD/D+GwGHOJ4sRJQvKNh27lYyzmLphj5ORax7ovMa223V913nhvw1HFh4cRjc5nLbLLoBY/CeGy8Q4i3F4qAQ4OI/UQ1Q/Bdgfdebl5LfUejj49e6jGNjYGsAa0bABSwgT1U06rg7bA3yKFJiQBugCFYzsQFKPJHMOSGZWRNmpKdOiHzQOi1pNmB67KOIrQJbR3CaTZSVFMuvNQsvoooFwrRDMoYyEco5lVClyR71YWNQyNQa/FURqSsJwsrY4lpFgkV7LDcIxuTfZqysUOYUpYa0V4awnUP+alRjmfxUaY4gvqori5l6EqIr2DXslJNrmpPEs2X6qCJt9bKxn8fxzxXmhvZjQF38o5TGuuDndClfK1ur3tb7lcVLxDEyfHPIfdyxnTPdu5xU8ovhXbSY/CxC3Tt+Wq12I47hACA2R/XkuXLidwVVI6gTSlzPFr+JYlkeJEmHeQ3zLAI+FCTFYifEHFSvc50hsuPssXFuLnEEaKuduKkwX0eCZ7G9ANlxykrrLqNTiHQ4gyB5bbgR80o4vhsFBHGJM72tAIAukv7gc3+JK8uWVBwVjR8Oo5la1hrVTeXca93HHy/wcPK/wCSqdxLG3TMGR/UunhwOVoDdPkmOBcXW6yElwnUT/e91y3ncWmFMiaz5KxnDuLTD1zZR2K6yHBM5hZLYWsHZXzk6ieNvdcb/wBn8Q43LO8/Mq+Lw3F9svPuuwZECLCsbDe6zeTJZhHLx+G8Np9XZ7rKi8O4caljQujEXf8AAJxh711U86vjI08PCmQ15ZAroskYVhNvpxWw8gjaigWUdaHuVN00xWYeEbNDfkrGsYNmuKuLQD8Q+SmVo5FRVWRp/wBPTuUNB8MbPmr7A5ItIJAoJBq8ViSyd4JyiqvosNuWZxqq6jmthiMCDineY9pB1q1rfLbHPlgaWtq19TGakfOyu6yGMfYy6gaUr4fKGk0bw7qE8cRDQ4fNW+W4kENBS0Y8rGD4dj1CqEbZW+trbHRZ07Wsbb6utliGeOMCwCFYjAxOEDSMrjXMLFlbXxNBCGP4kxriGgX2K08nEiSQ1pAWtstg7EMbJGN2g7KkzsE/0hrso2IBWokxlyts029TV0qBj/iBaavdc721OnQteHm2NLgeuqyoMM8j1ODegWngOIdGHQSAtIWRA/GNd69Qtypp0GGjYwavt3JZoZFK0aFx7mgufZPJYsWVssLK+ugU2umbLG5tasaOyxfLJfQBcs/Ds80+oj5LZYbBxt1BFrNq6c8zCOc6pGEtO62OGwuGiHpbZH3jdfitrJh8osge6w42tzPcTzpcuWTW3Xiuro+fooHOKmeMc0RMOWq8unp3TUeiOQnso1xI2TAlVADDzKmQdUbcUQDfJWITJaOSgrAEcqbFBBvdSrV2X5JQAOaeSlDVCKVjct7pqaeSm10oBtEg8grSRegUCbTSk5j9lL6ugWQSa0KFGlNmmOQ4/wDsoY3Ebu+SuN+/zQcX8hSu101s8TtdXLFdGRu4hZmK8wk60sby3nd4pZWRSY2nmUvlxjnr7Kx7WN3kSZojzHyUVKaNnKKExH4cx/JRBujGEAwcldQRAPJdNisMKldwFbkcp5Z7JtFWg3spXi2n0rJazqhI0BppS1dNDNE7Oaaj5UjRfNZ0kRLttEfLBoAgnoFyrca9kJzAvqyswRNO29IyDK4ZmmxyV0T4yLLPxKbFQicTypOzDsPx181YX/cACB21IB/FEAsaz4AD7J2mIi3tp3dVivvOKOVpGoQM58bXabdlPNaBaUR5tmKeXWh0RBMxy+lloZ53DakwLWitPxREwA0cPYIK6lLac8j2Cby/TqXn5I+bZsu/JHzhW6BDGfsgqeW4blMXOIsKt0j+qLTUUzDRCrY517Epw5/IBWds1kYuJkkWTLbna2EkOAMhzPFu202VOAxUb3vfM7Kxp1PSkZfE2GYaw7bYOZG6+nOnz72zhw8ublAruVWcFLCSPiHXotc/xXAG0Xtb7rFk8XQsYcsjMx5krNVOJPLXnNuN1ocVM489OdpcXxqGeV7nTtLndAtbLiongkSWkShiBG31fmVr5pA80xqsdM2R3q9Xbkng30ZotIv4Fwh3EsZklBZAxpe945CtlrPozWyGvhzGva11nCMe7DMmw0mkMzHZDtldS590Ra0WPmov0aAOieDG6uy2keLpv1jTqtM9rmuDrNJ24uhRFlaRumTs0orNw720CXX81y4xQLgs/DyPeKaNFm7V1EGIa01nAWZFiTdNcSVz+Dic6Qdei3mHZ5WZ8hoDks+K7bPD4uRzalZ6dgUvl6neitQeJl8zRh2l8bTqR1W0hlErMwJB6FcuTGunHZD+ULTNAbsFLFbKaVsuD0HDkQUooBFrkDhFLm9lA7X/AGUDhMQkzBDOeQKocjTVLlUJeRsi1p3caWdrpAO4CBIHNMA3sVCW7ZU2aJfdS+6b03tqpQ50m11ChoPVTbknzNA1ISOkae6gDrDeSrdnLdDSsLxytVuea0CKwJY5HPILlX9Hy/avsr5XEOVBnI2/RT2vpDAwnVv5IiFg5BVukkdsXKsiR25/Epqm4yPLjHRRY+R3N1+yiapt0tN/9BQjoFccoCrc4DmtBKPREDuhn6aqZ+yaQ2UKOrKkLiVW/NV2mjbFxVjZY2d4OmifEZjduPyCxZASCA4/MrnXSL8rnutzgrBE0DRwWCA6hRWREwkalIVlNAH2hScFhOu3ZUhgA1TNaBzVZWXHrQNqiR5BsMKtD2t2b+KYyXyCIq8ySgBoEwa47u1SudeyFEpoMWAbuRDRXL3StYSmynmU0GaImjUWUnmBp0Ar2TiMAWSh6QdAPcqmwMrnG6JUDjdkAJTKOv4BJ5lnQJoqxzjfpC1/GsbJgsM1zQSXmtOSzgTuT+CoxTGSRlrm37rfHZMt1zzm45QcZ8klhilIdvQtZkWLw7yAIJnX0ajxDCuaA0zsjbzyt1pa44uLDtGHwb35Sd/icSvoS7jx2abSZzQQGYJpvnIVSGQCOT6a3DtB+FrNSsP934yZhL/NIPMmlinh80R1iDj/ADPVZZkkXChHmzN15c1hOHC81ZHD3tZELcTE4BuGw/4WlxeKBDm4vC5WkVmbyQYzX4HPTWile2WAfwwCfdYAwUL2l2HxAN7ArHLJsObkjPYhBtZHgg5jqDY7LNw+FZ5R9eatdloYvNx0scEN+a80Ast+PMQMEubO05dORCmzTPfgzIdapAcJiPxvA9lhsxZkZlLpG9CAozCTyvsSSBvVxoLQ2EXA4AbzX81soMFDGKsD3Wpje1h8pkzpZOjdVbM3HxsB8ux/MVLR0MMuHw0JedTypa/GTT4ltNY4RO3rdahmLxrW15APzROJ4g/UscxvPKLWdq2WEwIw5syZWnut9gJIiPq5A+t+q4WR0LzU2NnBOlObS2nB4o2TsZhZSZCdSTyTK+lxnv07Eakm9Eco6pWu0RzheKvXDe1psumpVd3sjqoGDfVyVgb1CqbaOvVDa0taeQRoEVdKoWiNFdKYuLSNSQETKPu37lLV80Pkpo2JkJ2ACUvd1R+SGyvjFAON6lEm0DohaiWgR0RAPNHMEC4IgE0ldZG9IOf0SFxpFm1MsZJvVVZS06bq95Nbmlju30JUagPzVuk05lPRpIWm1FT0qIUooOiqvtBDTramTqU3pA5LSEPYFSyPsps/IAqCzu38SrsDfdI8kN0CsIPYIObpqU2aa3FWbpYuuUrOnaCSscBoHJcsnSMfXkE7M9bELIZXTROK5AfNSLVTGudzV7IiRuiMpUNAaAlVjQeXrujl5AfNC3AdB2S6nqVRYGgbkJrbVAFIGuPQJ2tF72UAJrmAhmPUpyAhbRv+aIQjMdj8yiWDsi945EfJJncgBYL2QMWmw/FLJNWiQOLlRYWZRdhY8kgaTqE0jj3KxZo3Eega91qM1qMdwp+MxZm85z43HbYBb/hHC8IHeXw+ITvaNXN2B7laHiMWIfEWMc5t75VsPBONk4Dh8SzEBxje7Nmqza7/ALNTUcP17vt1f7gmkw9YiSOPnla2/wA1p8RwF7nEsljLR1YtxP4u4e5kcfntD3C/ZYQ47hGYVxllZQOmu643k5Pp3mGH9NIOFmHFZ3wh9DQxu/ssPHMDo3BrC7TZwordycewDAJGytcegK1HiDjEMuEcMPE4yEW1zRsV04+XPf8As458eP052XhjJCDES2XegoI5IoXmYhzW7goYeXEvjL5YwJeoKx34aeUgSySFt3XJd/Nx/XW58ORRxvOKygP2Z2S8QwMEmPlmfqZDdDqm4HGIC5tANOuqwuKRHEYwyOfRB0ynZTzjUxvRZhOPq8PGGMGl0liwM0zgJ5nEdL0VVYxgyslc9vRyzYy97SJw+JrRfpF2tTkiXjrbYDhWGhjzg5iOhWVPBTwWBkYujzzDstRguJee8wRNOHZ9941P+y6Lh7sDFiGF8rHyAbucsZ8nj01hx77YEOCmme4NjlfzvLQWXh+DY3yy5sFjoX6rcP45g4JQ0yMs6UCk/wC0mDwsZuRps7DUrh+7N1/Vi0GJZhogY+JwGLWrcLb+KxuHcNw0HEGzQPzMaLBBsWm8TcQk4zBNBh4y2NxBLyqeBYcYSMsL3vvqt/s9e2fDV9OnY8HbdW1fRYkTH8mmlcGPPZYbWDQpwQkbEeacMrmptdGBARLr6KNYK1T5Rl7qCsFG0S2u6lHoVdgtBdoAiWvCtiHpG3Pfqnc0huuXb802MUgoBtlZTgBY1I9kSGjQXVdE2rGy/igWAb2soU3LpYI1FbpcwDW0BqSoMbIDskLOqzC1pzAAbpC4ZSWgXdKNMZ0dbpSzosuQakgeqgqj1I9VbKDEMfdVvjCypHEsBIrUqglRVRA22S+lO4WUpCLCEAqJq7hRQbzLGBqbQBbyCNfyqa8gK7rW0TdS+gU1/lR1PM/JNqQ30/FK42N0zgOdlIQAE2aY0gBu7WOW2TpXusqQWVjvIadwudbggacr7KNYeqqdMR1StxBvQABSFZGQgqxoHRYudzjYBKsyPcPipaY2uOVu5AQ8xg7qsNa0et5UD4t2kn3VQ3mEn0MtS3nbT2QEjjo0UEfVWpARSuYebio1o6hTLZ3CYN03VQKo6C1Df3QnGg2/FFr1BUWOd9kBP5dDUj5IvldsG2q3ZjyoqhiGtPX3VMr2i6LfkFaIXH4iUroGc02aa+ZwI5FDD09jmULKynwR39lANjiPpbqpfZphzYBh1LGn5LExHC4ZGepjfwW789rW6tHzKpfiL2r5BZ3V01A4dE0NDImiudIzwsy5TR7LYuIk6/JVfRhqTQ7lXyqaa1zGtoNDGjqq3MZfxE+wWzGHzXQseyjoHEVQC15Hi1rWAatCQxc8q2fkOaqzA0nUmlfJPFghpLdgrWNJ9OZZORg0ABTBnQAJ5GmKzCeW8GrFrI+jQPdqxpPsrmsFeoghO1jQfSCFm0mOmP8Au+DNbY231pMcKy6yih2WWCWnXZQkWTWim61piuyRtoNGqkDjmBAodlcfUeStiABGlptNNhh3Wwaaq4E9EkJGUVQVtgbraWFo9Uwb3QzdkQeyJFgYEwrolB06KXqgYmuSGb+VQUdkSBz3VQzHHlSj367BKGjqjmA3UEL3uFZqCAL2jmQiZByCF2jSWfYdEA62gDSu6mp6IZe4QEPy36QSdEmZ2uUAImwNSUt0f90AJfd2bQF5rdZTF5HMKl73HYBA0gDhQ09yscx72Qnt/M0gQTpZU2uiENG9KVH1Fo5ddTomAb90uU2ulTiBVX+CiuyE7AD5qJuGmz+aBKntZQon/wB1rRtLHX8kRvpagH/qkdBzKsiWpqOSqfZ2VuYA6pHu5gUtaTbDlDm7LGdGSbcVlTZnailjkUfWVyybxY7mi1ZEGtN0EzvLvRpKZpA1y17rMaqFzr9NJmF53eB7JXSa0AT7BWZXO1DK/qVYB7W363Epm+WwW0ABHyrGpaD2QbGeQafdUHzAdhajTfxX+Cc5gNS0Dsp5hqgST2CgTy3uOg0UaxwOrvwCYTV8TQT3KbO9+xpvQBUEQ86J7k0gWtGhyfJHI7S/zSll7DMoCXC99OgQJ1sClaIgG7AHuVWco2dZ6AIpXW7mVWY3A2mcS7mVXmdtZRALCd/0S+QHdSepKEj5CaY0nuh9c4Vo0KifRmH4iPxRLI2aHL+qXyebni0hbrmJDQoLM4by07aKiUh7hlaPZMS0j4rHVVmTKPRX4KKj89UAVU7N9ogFOXPd1+QQcw8gAe5UFQzO0o6Ilp5hvzKtDdLdr8lMoG7R8yhVFA8xfZER2diVcXtGxHySmVUANJ0qk+SlA8OA1KbKTrlJHVEVXe2lc1Mzj8RJHsrC08tPZEMPP9UFYbewpXxxhxrVFoyqyL4rP5KjJiGVgFKwEdEo6USnDSdlqVkN0Q1EMdfJWsbW5CpojdOSbTlumLBuToiC0cwptdFDTyKYR5t7KJeOQsoZ3A6BXaGDA3YKEgbgJQXuO/5IlumqmwCQOlJS8fZBPyTgBH0jmm10XWtkpY5PnA5IGTshohjJ3U8sUjnPUKZu6i6KWaKpwynSlY891VmJCBTmKUgpy5I547lRSnpsgSQjm50lzk7Gvkij5mXmolBPMX8lERtQVC6lY1jRub9yoS0DQLoyqJJ2CAY8nU6K6/8A0UL1/wBk2ulYj53aV7TyVwBOwQeCAU2aYcgGuqpMe/NZEgN7D5ql95dSPxWMmoQEtOhAR0ItxtAMvkoIzeyxFWMkhGhJtMXMvQG0WRtArL+SsbGDpQF9VWapLr+yB8kWgu0DgB3VhY1h1IQcWEemrCqF8ohwtwcOyd7GRjNQPuUo99fdG9CNEADmHUMHyCYuPIfigLOgNeyVzTuXIJubc75JjVXdHoqXPo03UponyEHNXbRUMLfs1xTCJx3IYULN3dlC97UU7Ymgepxcep0S5msugP1VdgFRzrRCvdWzSSVX6rJDQPdM55rSlS97jpoFTYPa5x1dp2SiNt0dVWbB5kpS553tTQse1o00ruUgLALcAewSgNI1sFQxi+ZTQnnNJoNpCSTLo0NvrSYMAHQpSWuNUSVFVte551JIVpaCKDbPUqwOcBTWtaq3Mbf1j7Q0rLWM+0AegTDKRbW2i1rc1NbY6lW67CgmxSRJfpYGjqrWk1q6/ZEeXetk90zS3kAptdBlJ1CPlu3sD3TCQXRAATecy9KKCtrbOpsLLhEbtOfZUtlAOjWn3VkGKmZJbA1o/lCsRmBrA2/1KdpbX+yobkJzubRPdXMkby/RaQTZ2CIF7qF/QKAuO2iIOUIZBah7uQpvVUMC1vIFHP0CUZfspspKAeYoXE7EBHKB1KgaN9AgrIJ3JQAF7Eqxzmjmg2UdLQKSeigI5hMZL+ylzj7toDY5bKtxJ2VheSPhpV0VFJRKRzFcQ72QDD1CbVVVaDVAttXZW9rSlta2KUtNKSKG6UUN3fkrSNdygKOim10DaOwJUVgFaWoqjPDK+JN5YA5fMoZgB6jqkLwTpr8lUNttr8kBruSVAHHTQe5QyPrc/JVT2BypI8hDLR1NoFwGnNNCt50+G1jPeRyDVdLe9UseQaEWs1qCJGgamyoJDemypoczqlLa2NrCsvzBzeEwkFLFZXNWhwpaYOXZjZ/NJevM+wQDtdNVZ5oGhdvyVQBr2KYxZhdlQSWaCDnEbnRARFQ+OqQAA1JJQa4EXqmzNy6WqJQUsXogCOiDqq0EcaS5uVUodUta62hTihvugRYSkE8lKo7IFNDuq6cdco91Y89glDjVBtoK3NJ5/kq/KeT0CyC153FIeW7No4/JTZpSYW1RcSqnsdpk291liNmY5jfuUHOAoNb+Cm10xTG8NrLZ6kp4431oG/irX39qq6JAQdGsJQHJ3s9kDhxu4/iiZMpomuwU80u0DfmVFI/4aiFd1WwH7TrPZWBrjvaOXo2u5QIXDbIKRZkvnaJB50PZAubz1QWZWnUm0wa2uV9gqM5J0FBOx9mrQW+kD1BXxZANLWLm11orIhViVeNlAaKFnkFPVey0yfzD91FjidwgBoigbQ8qRGUctUoBRA11tVdHD65fgmzmuiA0GiBGt2oDubJTCioxo5pgQECvawGkuUA2E73NoWlDwdkNJaUu12TF7QNaVZkaoDZvmoXEGtEpcEpfXJXQdwLkpYRzQMpDbSufpzTRtCK1Kljqq3PSZiN00eS0v6WgHnt81Xn7IOcDyopo2eSUczSiodvqorqG21LW72SUwGmg1WQPLb2VbntvQLO2tKjnG9D2UDXHcmkznE/Z/FL6ieQ+aIfIAq3N6Jy09UmWjZJtWKrk0FLFfqSsmVmZUeUQNSAs1VGlIB1WrPJBOhREDSdXKLVTSCnLtNNVYImjunbCOdLcrmxC1xO9Dso2K+ZtZZblOloEj5q7NBGwhmpSFtbpiPVuQg40dbPyUBrTQ0mBAoGyUoII5tCABeazEhBYXDklLhsma2tA1QtBOqBToNxaAIF3ZPYIuY3NZKYkchSBbzGi0jumoDZLZdsaSZaNusoGdl5kJczQaaChbSDTVPNr7I/FAhvNZbZ90pEp55fZF0wvVoPskdia+zShtGxfeJKYRNrcql05PI12SmXKPXYUVY5tGgUzW6alzuyrbK2rDLT+c46UAEDAC/gA90XPY33VOe9HWQq84LvTGSgudODs02qyXOG34JyQ1tuaB81UJQ8kDbsgBzHQgpXAhWljgLIH4pA0uP8AsmxWXOtPHd6hOI9eqsaAN6TYVjRm6lZcYoBVN0NhlrIjdtbaQqxqsDQeaUEVsma8cwtMnyAbKFoAtEEDUKZwUCt3/wB05NDUpXO7JfU7c0FRYBevJR1VoNVGt/mUMZ3LlAAaCUvChZr8VqeX3VC+YegKBeTyVmSth+KIHUBBS4aWQbSta532VeYyTo8oCMjd6GiNbmBs0Ujm5dDqrXN7/glMQO7ldmlRdpXJSr50mMQbsbQDQCU8jSsiudqNDnHVWKUp5HirLK3QLddiVdWilWptdKCOyitdTDyUTZpsWsY3kQpcY2UUUaTO29ASprW1fNRRQTSt7S3m+EKKKwVSNIGpodlivcGu0H4lRRSrFZl6AJRK29bKiiyqxkpOgaE2Y10Kii2xRs9LPdTy3HUkDsooqhmgjmE5rLqoooAC2jTUtkN00UUQQA0hdqKIFc4dQks5t1FFQ+ZAuHO1FEFT7PLRKI21dElRRETLobAAVYZGDdj5qKIqF7c1NAPslfDnNuBUUWVKYGgVbj2CZrIwNWO07qKKCwNGXQNaFMoy6C+/JRRFUyDN8R0HJK06ehoA7KKIIWOJs6JmuLTuK7KKILA/TUJi7SqAUUUADiPhKvicTWyii1Eq/khraii0yDgTzTMsc1FFQ7e5TF1KKKA049AFLA0skqKIC03sFY27UUVUZSbBrRLqRoFFFAKKUhRRAPmUpFnbRRRQMWgbpTkGyiipVbiAdEpeb0AvuookCnMf/JLeXe1FFdJsj5CNlFFE0P/Z",
      "data:image/jpeg;base64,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"
    ];
    const lines = ["看你呢。", "点我换一张。", "拖我去哪都行。", "汪，今天也陪你。", "别戳脸啦。", "一起看博客。"];
    const pets = [...document.querySelectorAll(".pet[data-pet]")].map((el) => {
      const side = el.dataset.pet;
      const st = { el, img: el.querySelector("img"), bubble: el.querySelector(".pet-bubble"),
        idx: Number(el.dataset.start || 0), side, drag: null, timer: null,
        base: null, off: { x: 0, y: 0 }, target: { x: 0, y: 0 }, tilt: 0 };
      try {
        const pos = JSON.parse(localStorage.getItem("ps-pet-pos-" + side) || "null");
        if (pos && Number.isFinite(pos.left) && Number.isFinite(pos.top)) st.base = pos;
      } catch { /* ignore */ }
      st.img.src = imgs[st.idx];
      if (st.base) place(st, st.base.left, st.base.top);
      return st;
    });
    if (!pets.length) return;
    function place(st, left, top) {
      st.el.style.left = left + "px"; st.el.style.top = top + "px";
      st.el.style.right = "auto"; st.el.style.bottom = "auto";
    }
    function say(st, text) {
      st.bubble.hidden = false; st.bubble.textContent = text;
      clearTimeout(st.timer);
      st.timer = setTimeout(() => { st.bubble.hidden = true; }, 1800);
    }
    window.addEventListener("pointermove", (e) => {
      pets.forEach((st) => {
        if (st.drag) return;
        const r = st.el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const pull = Math.min(30, d * 0.06);
        st.target.x = (dx / d) * pull;
        st.target.y = (dy / d) * pull * 0.55;
        st.tilt = Math.max(-12, Math.min(12, dx / 55));
      });
    });
    (function follow() {
      pets.forEach((st) => {
        if (st.drag) return;
        st.off.x += (st.target.x - st.off.x) * 0.045;
        st.off.y += (st.target.y - st.off.y) * 0.045;
        st.img.style.transform = `translate(${st.off.x}px, ${st.off.y}px) rotate(${st.tilt}deg)`;
      });
      requestAnimationFrame(follow);
    })();
    pets.forEach((st) => {
      st.el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const r = st.el.getBoundingClientRect();
        st.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, left: r.left, top: r.top, moved: false };
        st.el.style.animation = "none";
        place(st, r.left, r.top);
        st.el.setPointerCapture(e.pointerId);
      });
      st.el.addEventListener("pointermove", (e) => {
        const drag = st.drag;
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (Math.hypot(dx, dy) > 8) drag.moved = true;
        if (!drag.moved) return;
        place(st,
          Math.max(-20, Math.min(window.innerWidth - 80, drag.left + dx)),
          Math.max(52, Math.min(window.innerHeight - 110, drag.top + dy)));
      });
      st.el.addEventListener("pointerup", (e) => {
        const drag = st.drag;
        if (!drag || e.pointerId !== drag.id) return;
        if (drag.moved) {
          st.base = { left: parseFloat(st.el.style.left), top: parseFloat(st.el.style.top) };
          localStorage.setItem("ps-pet-pos-" + st.side, JSON.stringify(st.base));
        } else {
          st.idx = (st.idx + 1) % imgs.length;
          st.img.src = imgs[st.idx];
          say(st, lines[st.idx % lines.length]);
          st.img.animate(
            [{ transform: "translateY(0) scale(1)" },
             { transform: "translateY(-22px) scale(1.07) rotate(-5deg)" },
             { transform: "translateY(0) scale(1)" }],
            { duration: 460, easing: "cubic-bezier(.2,.8,.2,1)" });
        }
        st.drag = null;
      });
      st.el.addEventListener("pointercancel", () => { st.drag = null; });
    });
    setTimeout(() => pets.forEach((st) => say(st, "点我换图，也能拖着走")), 900);
  }

  function initGlassGlow() {
    let hot = null;
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest(".liquid-glow");
      if (hot && hot !== el) hot.classList.remove("is-hot");
      hot = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
      el.classList.add("is-hot");
    });
  }

  // ---------------- 启动 ----------------
  function init() {
    applyTheme(state.theme);
    renderProfileAndOverview();
    renderArchive();
    renderProjects();
    renderKnowledgeToolboxAndAbout();
    updateBoundaryValues();
    bindEvents();
    initRightside();
    initPet();
    initGlassGlow();
    startTypewriter();
    startClock();
    resizeAmbient();
    initAmbientParticles();
    requestAnimationFrame(tickAmbient);
    requestAnimationFrame(tickLab);

    // 路由初始化
    const parts = location.hash.replace("#", "").split("/");
    if (parts[0] === "project" && parts[1]) openProject(parts[1]);
    else if (VIEWS.includes(parts[0])) navigateTo(parts[0], false);

    // 首次进入播放共鸣开场（可跳过、可重播）
    playBootIntro();
  }

  init();
})();
