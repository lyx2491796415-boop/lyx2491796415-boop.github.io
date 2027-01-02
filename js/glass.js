// 真正的液态玻璃：WebGL2 把导航和按钮当成透镜，边缘折射背后的画面并分开 RGB。
// 内容卡片仍然是实底。导航里的透镜用弹簧在选项之间滑动，移动时拉长，停下回弹。
(function () {
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reduceTransparency = matchMedia("(prefers-reduced-transparency: reduce)").matches;

  const header = document.querySelector(".site-header");
  if (header && !reduceMotion) {
    let last = scrollY;
    let compact = false;
    addEventListener("scroll", () => {
      const y = scrollY;
      const dy = y - last;
      if (y < 16) compact = false;
      else if (dy > 8) compact = true;
      else if (dy < -8) compact = false;
      header.classList.toggle("is-compact", compact);
      last = y;
    }, { passive: true });
  }

  const segSprings = [];
  let segRunning = false;
  let segLast = 0;
  function applySeg(s, stretch) {
    s.thumb.style.width = (s.w + stretch) + "px";
    s.thumb.style.height = s.h + "px";
    s.thumb.style.transform = "translate(" + (s.x - stretch * 0.5) + "px," + s.y + "px)";
  }
  function stepSeg(dt) {
    let moving = false;
    for (const s of segSprings) {
      if (!s.ready) continue;
      const k = reduceMotion ? 1 : 220;
      const damp = reduceMotion ? 1 : 21;
      s.vx += ((s.tx - s.x) * k - s.vx * damp) * dt;
      s.vy += ((s.ty - s.y) * k - s.vy * damp) * dt;
      s.vw += ((s.tw - s.w) * k - s.vw * damp) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.w += s.vw * dt;
      s.h += (s.th - s.h) * Math.min(1, dt * 16);
      const stretch = reduceMotion ? 0 : Math.min(28, Math.abs(s.vx) * 0.075);
      applySeg(s, stretch);
      if (Math.abs(s.vx) > 0.35 || Math.abs(s.vw) > 0.35 || Math.abs(s.tx - s.x) > 0.45) moving = true;
    }
    return moving;
  }
  function segFrame(t) {
    const dt = Math.min(0.032, (t - segLast) / 1000 || 0.016);
    segLast = t;
    if (stepSeg(dt)) requestAnimationFrame(segFrame);
    else segRunning = false;
  }
  function kickSeg() {
    if (segRunning) return;
    segRunning = true;
    segLast = performance.now();
    requestAnimationFrame(segFrame);
  }

  document.querySelectorAll(".filter-tabs").forEach((group) => {
    if (group.querySelector(".seg-thumb")) return;
    const thumb = document.createElement("span");
    thumb.className = "seg-thumb";
    thumb.setAttribute("aria-hidden", "true");
    group.prepend(thumb);
    group.classList.add("seg-live");
    const s = { thumb, x: 0, y: 0, w: 36, h: 28, vx: 0, vy: 0, vw: 0, tx: 0, ty: 0, tw: 36, th: 28, ready: false };
    segSprings.push(s);
    const move = () => {
      const on = group.querySelector('.filter-tab[aria-pressed="true"]');
      if (!on) { thumb.style.opacity = "0"; return; }
      const gr = group.getBoundingClientRect();
      const r = on.getBoundingClientRect();
      thumb.style.opacity = "1";
      s.tx = r.left - gr.left;
      s.ty = r.top - gr.top;
      s.tw = r.width;
      s.th = r.height;
      if (!s.ready || reduceMotion) {
        s.ready = true;
        s.x = s.tx; s.y = s.ty; s.w = s.tw; s.h = s.th;
        s.vx = s.vy = s.vw = 0;
        applySeg(s, 0);
        return;
      }
      kickSeg();
    };
    new MutationObserver(move).observe(group, {
      subtree: true, childList: true, attributes: true, attributeFilter: ["aria-pressed"],
    });
    addEventListener("resize", move);
    move();
  });

  if (reduceTransparency) return;

  const glCanvas = document.createElement("canvas");
  const gl = glCanvas.getContext("webgl2", {
    alpha: true, premultipliedAlpha: false, antialias: false, preserveDrawingBuffer: true,
  });
  if (!gl) return;

  const vs = `#version 300 es
  void main() {
    vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
    gl_Position = vec4(p, 0.0, 1.0);
  }`;
  const fs = `#version 300 es
  precision highp float;
  uniform sampler2D uScene;
  uniform vec2 uSceneSize;
  uniform vec2 uLocal;
  uniform vec2 uOrigin;
  uniform vec4 uRect[12];
  uniform vec4 uOpt[12];
  uniform vec4 uTint[12];
  uniform int uCount;
  uniform vec2 uLight;
  out vec4 o;
  float sdRound(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }
  void main() {
    vec2 local = vec2(gl_FragCoord.x, uLocal.y - gl_FragCoord.y);
    vec2 px = local + uOrigin;
    float best = 1.0;
    int hit = -1;
    vec2 hp; vec2 hb; float hrad; float hd;
    for (int i = 0; i < 12; i++) {
      if (i >= uCount) break;
      vec4 r = uRect[i];
      vec2 halfv = r.zw * 0.5;
      float rad = min(uOpt[i].x, min(halfv.x, halfv.y));
      vec2 p = px - (r.xy + halfv);
      float d = sdRound(p, halfv, rad);
      if (d < best) { best = d; hit = i; hp = p; hb = halfv; hrad = rad; hd = d; }
    }
    if (hit < 0 || hd > 1.0) { o = vec4(0.0); return; }
    float e = 1.4;
    vec2 g = vec2(
      sdRound(hp + vec2(e, 0.0), hb, hrad) - sdRound(hp - vec2(e, 0.0), hb, hrad),
      sdRound(hp + vec2(0.0, e), hb, hrad) - sdRound(hp - vec2(0.0, e), hb, hrad)
    );
    g = normalize(g + 1e-5);
    float edge = max(uOpt[hit].y, 1.0);
    float band = clamp(-hd / edge, 0.0, 1.0);
    float curve = pow(1.0 - band, 1.55);
    if (hd > 0.0) curve = 0.0;
    vec2 disp = g * curve * uOpt[hit].z * edge;
    vec2 ca = g * curve * uOpt[hit].w * 12.0;
    vec2 dpx = 1.0 / uSceneSize;
    vec2 base = px + disp;
    vec2 uv = base * dpx;
    vec2 cuv = ca * dpx;
    vec3 col;
    col.r = texture(uScene, uv + cuv).r;
    col.g = texture(uScene, uv).g;
    col.b = texture(uScene, uv - cuv).b;
    vec3 n = normalize(vec3(g * curve, 0.62));
    vec3 light = normalize(vec3(uLight - px, 220.0));
    float spec = pow(max(dot(n, light), 0.0), 20.0) * curve;
    float bezel = smoothstep(2.4, 0.2, abs(hd + 0.6));
    vec3 bent = col;
    vec3 face = mix(bent, uTint[hit].rgb, uTint[hit].a);
    col = mix(face, bent, clamp(curve * 0.92, 0.0, 1.0));
    col = mix(col, vec3(1.0), bezel * 0.55 * (1.0 - uTint[hit].a));
    col += vec3(1.0) * spec * 0.7;
    float alpha = 1.0 - smoothstep(0.0, 1.15, hd);
    o = vec4(col, alpha);
  }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  const prog = gl.createProgram();
  const vsh = compile(gl.VERTEX_SHADER, vs);
  const fsh = compile(gl.FRAGMENT_SHADER, fs);
  if (!vsh || !fsh) return;
  gl.attachShader(prog, vsh);
  gl.attachShader(prog, fsh);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(prog));
    return;
  }
  gl.bindVertexArray(gl.createVertexArray());
  gl.useProgram(prog);
  root.classList.add("lg-webgl");

  const scene = document.createElement("canvas");
  const sctx = scene.getContext("2d", { alpha: false });
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.uniform1i(gl.getUniformLocation(prog, "uScene"), 0);

  const loc = {
    res: gl.getUniformLocation(prog, "uSceneSize"),
    local: gl.getUniformLocation(prog, "uLocal"),
    origin: gl.getUniformLocation(prog, "uOrigin"),
    count: gl.getUniformLocation(prog, "uCount"),
    light: gl.getUniformLocation(prog, "uLight"),
    rect: gl.getUniformLocation(prog, "uRect"),
    opt: gl.getUniformLocation(prog, "uOpt"),
    tint: gl.getUniformLocation(prog, "uTint"),
  };

  function surface(el) {
    let c = el.querySelector(":scope > canvas.lg-surface");
    if (!c) {
      c = document.createElement("canvas");
      c.className = "lg-surface";
      c.setAttribute("aria-hidden", "true");
      el.prepend(c);
    }
    return c.getContext("2d");
  }

  const nav = document.querySelector(".site-nav");
  let lens = null;
  let hoverLink = null;
  const spring = { x: 0, y: 0, w: 36, h: 32, vx: 0, vy: 0, vw: 0 };
  if (nav) {
    lens = document.createElement("span");
    lens.className = "nav-lens";
    lens.setAttribute("aria-hidden", "true");
    nav.prepend(lens);
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("pointerenter", () => { hoverLink = a; });
      a.addEventListener("pointerleave", () => { if (hoverLink === a) hoverLink = null; });
    });
  }

  function sectionLink() {
    if (!nav) return null;
    const links = [...nav.querySelectorAll("a")];
    if (hoverLink && links.includes(hoverLink)) return hoverLink;
    const current = nav.querySelector('[aria-current="page"]');
    if (current) return current;
    let best = links[0] || null;
    let bestD = Infinity;
    for (const a of links) {
      const id = (a.getAttribute("href") || "").split("#")[1];
      if (!id) continue;
      const sec = document.getElementById(id);
      if (!sec) continue;
      const d = Math.abs(sec.getBoundingClientRect().top - 80);
      if (d < bestD) { bestD = d; best = a; }
    }
    return best;
  }

  const pointer = { x: innerWidth * 0.35, y: 80 };
  addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const lit = e.target.closest && e.target.closest(".btn, .theme-toggle, .site-header, .tabbar, .filter-tabs, .project-card, .post-card, .link-card, .panel-row");
    if (lit) {
      const r = lit.getBoundingClientRect();
      if (r.width) lit.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100) + "%");
      if (r.height) lit.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100) + "%");
    }
    const btn = e.target.closest && e.target.closest(".btn, .theme-toggle");
    document.querySelectorAll(".is-hot").forEach((el) => { if (el !== btn) el.classList.remove("is-hot"); });
    if (btn) btn.classList.add("is-hot");
    kick();
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    const el = e.target.closest && e.target.closest(".btn, .theme-toggle, .site-nav a, .tabbar a, .project-card, .post-card, .link-card, .filter-tab, .panel-row");
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width) el.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100) + "%");
    if (r.height) el.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100) + "%");
    el.classList.add("is-pressed");
    kick();
  }, { passive: true });
  const release = () => document.querySelectorAll(".is-pressed").forEach((el) => el.classList.remove("is-pressed"));
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);

  let sceneDirty = true;
  let running = false;
  let lastT = 0;
  const rects = new Float32Array(12 * 4);
  const opts = new Float32Array(12 * 4);
  const tints = new Float32Array(12 * 4);

  function paintScene() {
    const w = innerWidth;
    const h = innerHeight;
    scene.width = w;
    scene.height = h;
    const dark = root.dataset.theme === "dark";
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.fillStyle = dark ? "#070b14" : "#eef2f4";
    sctx.fillRect(0, 0, w, h);
    if (!dark) {
      const vg = sctx.createLinearGradient(0, 0, 0, h);
      vg.addColorStop(0, "#eef2f4");
      vg.addColorStop(1, "#d9e3e6");
      sctx.fillStyle = vg;
      sctx.fillRect(0, 0, w, h);
    }
    const blobs = dark
      ? [[w * 0.96, -0.1 * h, 640, "#1b4f5c"], [-0.12 * w, 0.08 * h, 560, "#16324a"]]
      : [[w * 1.08, -0.3 * h, 560, "#7dccc3"], [-0.18 * w, -0.1 * h, 520, "#9fd4e0"], [w * 0.5, h * 1.15, 700, "rgba(31,95,91,0.22)"]];
    for (const [x, y, rad, color] of blobs) {
      const g = sctx.createRadialGradient(x, y, rad * 0.3, x, y, rad);
      g.addColorStop(0, color);
      g.addColorStop(0.62, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, w, h);
    }
    sctx.fillStyle = dark ? "#121820" : "#f7fbfc";
    document.querySelectorAll(".project-card, .post-card, .link-card, .hero-panel, .template-item, .hud-card").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > innerHeight + 40) return;
      const rad = 18;
      sctx.beginPath();
      sctx.roundRect(r.left, r.top, r.width, r.height, rad);
      sctx.fill();
    });
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    sceneDirty = false;
  }

  function targets() {
    const list = [];
    if (header) list.push({ el: header, rad: 32, edge: 34, refract: 2.1, aberr: 1.15, tint: [1, 1, 1], amt: 0.0 });
    if (lens) list.push({ el: lens, rad: 999, edge: 20, refract: 2.4, aberr: 1.3, tint: [1, 1, 1], amt: 0.0 });
    const tabbar = document.querySelector(".tabbar");
    if (tabbar) list.push({ el: tabbar, rad: 32, edge: 22, refract: 1.7, aberr: 0.9, tint: [1, 1, 1], amt: 0.0 });
    const tabLens = document.querySelector(".tab-lens");
    if (tabLens) list.push({ el: tabLens, rad: 18, edge: 16, refract: 2.0, aberr: 1.05, tint: [1, 1, 1], amt: 0.0 });
    document.querySelectorAll(".btn").forEach((el) => {
      const primary = el.classList.contains("btn-primary");
      const hot = el.classList.contains("is-hot") || el.classList.contains("is-pressed");
      list.push({
        el,
        rad: 999,
        edge: 18,
        refract: hot ? 2.2 : 1.6,
        aberr: 1.1,
        tint: primary ? [0.122, 0.373, 0.357] : [1, 0.995, 0.98],
        amt: primary ? 0.82 : 0.08,
      });
    });
    const toggle = document.querySelector(".theme-toggle");
    if (toggle) list.push({ el: toggle, rad: 999, edge: 12, refract: 1.0, aberr: 0.45, tint: [1, 1, 1], amt: 0.14 });
    return list.slice(0, 12);
  }

  function render() {
    const sw = innerWidth;
    const sh = innerHeight;
    if (scene.width !== sw || scene.height !== sh) sceneDirty = true;
    if (sceneDirty) paintScene();
    const items = targets();
    const n = items.length;
    rects.fill(0); opts.fill(0); tints.fill(0);
    for (let i = 0; i < n; i++) {
      const r = items[i].el.getBoundingClientRect();
      rects.set([r.left, r.top, Math.max(1, r.width), Math.max(1, r.height)], i * 4);
      opts.set([items[i].rad, items[i].edge, items[i].refract, items[i].aberr], i * 4);
      tints.set([items[i].tint[0], items[i].tint[1], items[i].tint[2], items[i].amt], i * 4);
    }
    gl.useProgram(prog);
    gl.uniform2f(loc.res, sw, sh);
    gl.uniform1i(loc.count, n);
    gl.uniform2f(loc.light, pointer.x, pointer.y);
    gl.uniform4fv(loc.rect, rects);
    gl.uniform4fv(loc.opt, opts);
    gl.uniform4fv(loc.tint, tints);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    for (const item of items) {
      const r = item.el.getBoundingClientRect();
      const W = Math.max(1, Math.round(r.width));
      const H = Math.max(1, Math.round(r.height));
      if (W < 2 || H < 2) continue;
      if (glCanvas.width !== W || glCanvas.height !== H) {
        glCanvas.width = W;
        glCanvas.height = H;
      }
      gl.viewport(0, 0, W, H);
      gl.uniform2f(loc.local, W, H);
      gl.uniform2f(loc.origin, r.left, r.top);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const ctx = surface(item.el);
      const c = ctx.canvas;
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(glCanvas, 0, 0, W, H);
    }
  }

  function step(dt) {
    if (!lens || !nav) return false;
    const link = sectionLink();
    if (!link) return false;
    const nr = nav.getBoundingClientRect();
    const lr = link.getBoundingClientRect();
    const tx = lr.left - nr.left;
    const ty = lr.top - nr.top + (lr.height - spring.h) / 2;
    const tw = lr.width;
    const th = Math.max(28, lr.height - 6);
    const k = reduceMotion ? 1 : 170;
    const d = reduceMotion ? 1 : 18;
    spring.vx += ((tx - spring.x) * k - spring.vx * d) * dt;
    spring.vy += ((ty - spring.y) * k - spring.vy * d) * dt;
    spring.vw += ((tw - spring.w) * k - spring.vw * d) * dt;
    spring.x += spring.vx * dt;
    spring.y += spring.vy * dt;
    spring.w += spring.vw * dt;
    spring.h += (th - spring.h) * Math.min(1, dt * 14);
    const stretch = reduceMotion ? 0 : Math.min(42, Math.abs(spring.vx) * 0.09);
    lens.style.width = (spring.w + stretch) + "px";
    lens.style.height = spring.h + "px";
    lens.style.transform = "translate(" + (spring.x - stretch * 0.5) + "px," + spring.y + "px)";
    return Math.abs(spring.vx) > 0.4 || Math.abs(tx - spring.x) > 0.4 || Math.abs(spring.vw) > 0.4;
  }

  function frame(t) {
    const dt = Math.min(0.032, (t - lastT) / 1000 || 0.016);
    lastT = t;
    let moving = false;
    try {
      moving = step(dt);
      render();
    } catch (err) {
      root.classList.remove("lg-webgl");
      document.querySelectorAll("canvas.lg-surface").forEach((c) => c.remove());
      running = false;
      return;
    }
    if (moving) requestAnimationFrame(frame);
    else running = false;
  }
  function kick() {
    sceneDirty = true;
    if (!running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); }
  }

  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  kick();
})();
