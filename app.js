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
    const pet = $("#pet");
    const img = $("#petImg");
    const bubble = $("#petBubble");
    if (!pet || !img || !bubble) return;

    const lines = ["汪。", "看我。", "别戳脸。", "爪子给你。"];
    let i = 0;
    let timer = null;
    let drag = null;

    const saved = localStorage.getItem("ps-pet-pos");
    if (saved) {
      try {
        const pos = JSON.parse(saved);
        if (Number.isFinite(pos.left) && Number.isFinite(pos.top)) {
          pet.style.right = "auto";
          pet.style.bottom = "auto";
          pet.style.left = pos.left + "px";
          pet.style.top = pos.top + "px";
        }
      } catch { /* ignore */ }
    }

    function say(text) {
      bubble.hidden = false;
      bubble.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => { bubble.hidden = true; }, 1800);
    }

    function poke(clientX) {
      const r = img.getBoundingClientRect();
      const onPaw = clientX < r.left + r.width * 0.5;
      say(onPaw ? "汪，拍到了。" : lines[i % lines.length]);
      if (!onPaw) i += 1;
      img.animate(
        [
          { transform: "translateY(0) scale(1)" },
          { transform: "translateY(-28px) scale(1.08) rotate(-6deg)" },
          { transform: "translateY(0) scale(1) rotate(0deg)" }
        ],
        { duration: 460, easing: "cubic-bezier(.2,.8,.2,1)" }
      );
    }

    window.addEventListener("pointermove", (e) => {
      if (drag) return;
      const r = pet.getBoundingClientRect();
      if (!r.width) return;
      const dx = (e.clientX - (r.left + r.width * 0.62)) / 180;
      const dy = (e.clientY - (r.top + r.height * 0.4)) / 220;
      const cx = Math.max(-1, Math.min(1, dx));
      const cy = Math.max(-1, Math.min(1, dy));
      img.style.transform = `translate(${cx * 26}px, ${cy * 14}px) rotate(${cx * 14}deg)`;
    });

    pet.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const r = pet.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        left: r.left,
        top: r.top,
        moved: false
      };
      pet.style.animation = "none";
      pet.style.right = "auto";
      pet.style.bottom = "auto";
      pet.style.left = r.left + "px";
      pet.style.top = r.top + "px";
      pet.setPointerCapture(e.pointerId);
    });

    pet.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      if (Math.hypot(dx, dy) > 8) drag.moved = true;
      if (!drag.moved) return;
      const left = Math.max(-30, Math.min(window.innerWidth - 90, drag.left + dx));
      const top = Math.max(48, Math.min(window.innerHeight - 100, drag.top + dy));
      pet.style.left = left + "px";
      pet.style.top = top + "px";
    });

    pet.addEventListener("pointerup", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        localStorage.setItem("ps-pet-pos", JSON.stringify({
          left: parseFloat(pet.style.left),
          top: parseFloat(pet.style.top)
        }));
      } else {
        poke(e.clientX);
      }
      drag = null;
    });

    pet.addEventListener("pointercancel", () => { drag = null; });

    setTimeout(() => say("点我，也能拖着走"), 900);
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
